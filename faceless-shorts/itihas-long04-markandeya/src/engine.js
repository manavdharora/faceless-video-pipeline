// Long-form #2 engine core (1920x1080). One WebGL frame composites everything:
//   STAGE  a 2D canvas (epic rig + painted sets, drawn per frame) mapped onto a full-frame plane at the back
//   FX     Three.js objects in front of it (serpent arrows, astras, particles, clouds) - share the stage's camera move
//   POST   UnrealBloom (threshold >= 0.6, only auras/astras bloom) -> grade (warm/cold tint, vignette, grain, chroma) -> output
// DOM HUD (verse cards, kinetic type, stamps) sits above the canvas and is composited by the browser (captured by CDP).
// Everything is a pure function of film time t (bang-motion law #2): no Date.now, no Math.random.
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';

export const W = 1920, H = 1080;
export const hash = (i) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
export const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
export const lerp = (a, b, k) => a + (b - a) * k;
export const eio = (k) => (k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2);

// Global look state, tweened by the GSAP timeline (film.js) and read in render(t).
export const look = { bloom: 0.7, bloomR: 0.5, thr: 0.66, tintR: 1, tintG: 1, tintB: 1, warm: 0, cold: 0, dark: 0, flash: 0, chroma: 0.0012, vig: 1, grain: 0.05, shake: 0, sepia: 0 };

let renderer, scene, camera, composer, bloomPass, gradePass, stageTex, stageMesh;
export const STAGE = document.createElement('canvas'); STAGE.width = W; STAGE.height = H;
export const sg = STAGE.getContext('2d');
export const fx = [];                     // {update(t)} objects registered by scenes
export const three = () => ({ THREE, scene, camera, renderer });

const GradeShader = {
  uniforms: { tDiffuse: { value: null }, uT: { value: 0 }, uTint: { value: new THREE.Vector3(1, 1, 1) }, uWarm: { value: 0 }, uCold: { value: 0 }, uDark: { value: 0 },
    uFlash: { value: 0 }, uChroma: { value: 0.0012 }, uVig: { value: 1 }, uGrain: { value: 0.05 }, uSepia: { value: 0 } },
  vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
  fragmentShader: `uniform sampler2D tDiffuse; uniform float uT, uWarm, uCold, uDark, uFlash, uChroma, uVig, uGrain, uSepia; uniform vec3 uTint; varying vec2 vUv;
    float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898,78.233))) * 43758.5453); }
    void main(){ vec2 d = vUv - 0.5; float r = length(d);
      vec3 c = vec3(texture2D(tDiffuse, vUv + d * uChroma * 4.0).r, texture2D(tDiffuse, vUv).g, texture2D(tDiffuse, vUv - d * uChroma * 4.0).b);
      c *= uTint;
      c = mix(c, c * vec3(1.10, 0.98, 0.82) + vec3(0.03, 0.01, 0.0), uWarm);
      c = mix(c, c * vec3(0.80, 0.92, 1.12), uCold);
      float l = dot(c, vec3(0.299, 0.587, 0.114)); c = mix(c, vec3(l) * vec3(1.08, 0.94, 0.72), uSepia);
      float v = smoothstep(1.05, 0.25, length(d * vec2(1.0, 1.35))); c *= mix(1.0, mix(0.42, 1.0, v), uVig);
      c *= 1.0 - uDark; c = c * (1.0 + 1.4 * uFlash) + uFlash * 0.12 * vec3(1.0, 0.85, 0.6);   // flash = exposure burst, not a grey lift
      float fr = floor(uT * 24.0); vec2 gp = floor(vUv * vec2(1920.0, 1080.0)); vec3 g3 = fract(vec3(gp.xyx) * 0.1031 + mod(fr, 97.0) * 0.137); g3 += dot(g3, g3.yzx + 33.33); c += (fract((g3.x + g3.y) * g3.z) - 0.5) * uGrain;
      gl_FragColor = vec4(c, 1.0); }`,
};

export function init(canvas) {
  renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true });
  renderer.setPixelRatio(1); renderer.setSize(W, H, false);
  renderer.toneMapping = THREE.NoToneMapping; renderer.outputColorSpace = THREE.SRGBColorSpace;
  scene = new THREE.Scene(); scene.background = new THREE.Color('#05040a');
  // Orthographic-feeling perspective camera: the stage plane at z=0 fills the frame exactly at camera z = D.
  camera = new THREE.PerspectiveCamera(30, W / H, 0.1, 5000);
  camera.position.set(0, 0, stageDist()); camera.lookAt(0, 0, 0);
  stageTex = new THREE.CanvasTexture(STAGE); stageTex.colorSpace = THREE.SRGBColorSpace; stageTex.minFilter = THREE.LinearFilter; stageTex.generateMipmaps = false;
  stageMesh = new THREE.Mesh(new THREE.PlaneGeometry(W, H), new THREE.MeshBasicMaterial({ map: stageTex, toneMapped: false }));
  scene.add(stageMesh);
  composer = new EffectComposer(renderer); composer.setPixelRatio(1); composer.setSize(W, H);
  composer.addPass(new RenderPass(scene, camera));
  bloomPass = new UnrealBloomPass(new THREE.Vector2(W / 2, H / 2), 0.7, 0.5, 0.66); composer.addPass(bloomPass);
  gradePass = new ShaderPass(GradeShader); composer.addPass(gradePass);
  composer.addPass(new OutputPass());
}
// distance at which a W-wide plane fills the 30-degree vertical FOV
export const stageDist = () => (H / 2) / Math.tan((30 * Math.PI) / 360);
// stage pixel (x, y) -> world coords on the z=0 plane (y up)
export const S2W = (x, y) => [x - W / 2, H / 2 - y];

export function render(t) {
  stageTex.needsUpdate = true;
  for (const f of fx) f.update(t);
  const sk = look.shake; camera.position.set(sk * Math.sin(t * 83.1), sk * Math.cos(t * 71.3), stageDist()); camera.lookAt(camera.position.x, camera.position.y, 0);
  bloomPass.strength = look.bloom; bloomPass.radius = look.bloomR; bloomPass.threshold = look.thr;
  const u = gradePass.uniforms; u.uT.value = t; u.uTint.value.set(look.tintR, look.tintG, look.tintB); u.uWarm.value = look.warm; u.uCold.value = look.cold;
  u.uDark.value = look.dark; u.uFlash.value = look.flash; u.uChroma.value = look.chroma; u.uVig.value = look.vig; u.uGrain.value = look.grain; u.uSepia.value = look.sepia;
  composer.render();
}
