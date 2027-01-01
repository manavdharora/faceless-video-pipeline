// Tech ki Tapri v2 world: a rainy Mumbai night street around the tapri, in Three.js. State-driven (bang-motion architecture):
// the GSAP timeline tweens numbers in `state`; render(t) draws the frame for film time t. No clocks, no accumulation.
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { Reflector } from 'three/addons/objects/Reflector.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import * as TX from './textures.js';

export const W = 1080, H = 1920;
export const state = {
  camX: 0.6, camY: 3.1, camZ: 3.2, tX: 0, tY: 3.3, tZ: 0.9, fov: 52, roll: 0, shake: 0, sway: 1,
  glitch: 0, bloom: 0.85, dark: 0, signOn: 0, neonOn: 1, rain: 1, lights: 1,
  phoneO: 0, phoneX: 0.45, phoneY: 0.7, phoneZ: 1.5, phoneRY: -1.2, phoneRX: 0.2, phoneS: 0.62, priceFlip: 0, screenRed: 0,
  ramO: 0, ramX: 3, ramY: 2.1, ramZ: 1.3, ramRY: -0.6, ramRZ: 0.1, bite: 0, crumbs: 0,
  orbO: 0, orbX: 0, orbY: 2.3, orbZ: 1.4, orbS: 1, orbPulse: 0,
};
let renderer, scene, camera, composer, bloomPass, finalPass, presTex, presPlane;
const R = {};                                                       // handles to things render() moves
const hash = (i) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

const FinalShader = {                                               // chromatic glitch + scanlines + vignette + grain (deterministic)
  uniforms: { tDiffuse: { value: null }, uGlitch: { value: 0 }, uTime: { value: 0 }, uDark: { value: 0 } },
  vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
  fragmentShader: `uniform sampler2D tDiffuse; uniform float uGlitch, uTime, uDark; varying vec2 vUv;
    float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898,78.233))) * 43758.5453); }
    void main(){
      vec2 uv = vUv; float fr = floor(uTime * 30.0);
      float row = floor(uv.y * 46.0); float jump = step(1.0 - uGlitch * 0.45, h(vec2(row, fr)));
      uv.x += jump * (h(vec2(row + 3.1, fr)) - 0.5) * 0.12 * uGlitch;
      float sh = 0.0016 + uGlitch * 0.014;
      vec3 c = vec3(texture2D(tDiffuse, uv + vec2(sh, 0.0)).r, texture2D(tDiffuse, uv).g, texture2D(tDiffuse, uv - vec2(sh, 0.0)).b);
      c *= 0.94 + 0.06 * sin(vUv.y * 1920.0 * 1.5708);
      float v = smoothstep(1.15, 0.35, length((vUv - vec2(0.5, 0.48)) * vec2(1.0, 1.25)));
      c *= mix(0.55, 1.0, v) * (1.0 - uDark * 0.45);
      c += (h(vUv * vec2(1080.0, 1920.0) + fr) - 0.5) * 0.045;
      gl_FragColor = vec4(c, 1.0);
    }`,
};

function mat(color, o = {}) { return new THREE.MeshStandardMaterial({ color, roughness: 0.8, metalness: 0.0, ...o }); }
function box(w, h, d, m, x, y, z, parent) { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, y, z); (parent || scene).add(b); return b; }
function plane(w, h, m, x, y, z, parent) { const p = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m); p.position.set(x, y, z); (parent || scene).add(p); return p; }
const canvasTex = (c) => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; };
const glowMat = (c, o = {}) => new THREE.MeshBasicMaterial({ map: canvasTex(c), transparent: true, depthWrite: false, toneMapped: false, ...o });

export function init(canvas, presenterCanvas) {
  renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true });
  renderer.setPixelRatio(1); renderer.setSize(W, H, false);
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 0.92; renderer.outputColorSpace = THREE.SRGBColorSpace;
  scene = new THREE.Scene(); scene.fog = new THREE.FogExp2(0x1a1030, 0.035);
  camera = new THREE.PerspectiveCamera(52, W / H, 0.05, 200);

  // sky + far city glow
  const sky = plane(220, 120, new THREE.MeshBasicMaterial({ map: canvasTex(TX.sky()), fog: false, depthWrite: false }), 0, 30, -90);
  // lights
  scene.add(new THREE.HemisphereLight(0x6a5aa0, 0x120c10, 0.55));
  R.signLight = new THREE.PointLight(0xffa860, 5, 7, 1.8); R.signLight.position.set(0, 3.0, 1.6); scene.add(R.signLight);
  R.cyanLight = new THREE.PointLight(0x4fd8ff, 10, 12, 1.5); R.cyanLight.position.set(-3.2, 2.4, 2.4); scene.add(R.cyanLight);
  R.pinkLight = new THREE.PointLight(0xff4f9a, 8, 12, 1.5); R.pinkLight.position.set(3.4, 3.2, 1.0); scene.add(R.pinkLight);
  R.orbLight = new THREE.PointLight(0x5fe3ff, 0, 8, 1.4); scene.add(R.orbLight);
  const moon = new THREE.DirectionalLight(0x8090ff, 0.35); moon.position.set(-3, 8, 4); scene.add(moon);

  // wet street: a mirror under a semi-transparent asphalt skin
  const refl = new Reflector(new THREE.PlaneGeometry(60, 60), { textureWidth: 540, textureHeight: 960, color: 0x8a8a96 });
  refl.rotation.x = -Math.PI / 2; refl.position.y = 0.0; scene.add(refl);
  const asph = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), new THREE.MeshStandardMaterial({ map: canvasTex(TX.asphalt()), color: 0x2a2630, transparent: true, opacity: 0.72, roughness: 0.55, metalness: 0.1 }));
  asph.material.map.wrapS = asph.material.map.wrapT = THREE.RepeatWrapping; asph.material.map.repeat.set(10, 10);
  asph.rotation.x = -Math.PI / 2; asph.position.y = 0.01; scene.add(asph);
  // kerb / footpath under the stall
  box(7, 0.16, 2.6, mat(0x3a3540, { roughness: 0.9 }), 0, 0.08, -0.4);

  // the street: a facade row right behind the stall (shops on the ground floor, flats above), a skyline further back
  const winTex = [0, 1, 2].map((k) => { const t = canvasTex(TX.windows(k)); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; });
  for (let i = -3; i <= 3; i++) {
    const w = 3.6, h = 8 + hash(i + 20) * 5, x = i * w, m = new THREE.MeshStandardMaterial({ color: [0x2a1e28, 0x1e2230, 0x2a2420][(i + 9) % 3], emissive: 0xffffff, emissiveMap: winTex[(i + 9) % 3], emissiveIntensity: 0.8, roughness: 0.9 });
    m.emissiveMap = winTex[(i + 9) % 3].clone(); m.emissiveMap.repeat.set(1, 1.2); m.emissiveMap.offset.set(0, 0.25); m.emissiveMap.needsUpdate = true;
    box(w - 0.08, h, 0.6, m, x, 3.0 + h / 2, -1.5);                                    // upper floors start above the shops
    if (i !== 0) { const sh = plane(w - 0.3, 2.9, new THREE.MeshStandardMaterial({ map: canvasTex(TX.shopFront(i)), roughness: 0.8 }), x, 1.45, -1.18); }
  }
  box(26, 0.35, 0.9, mat(0x3a2a24), 0, 3.0, -1.1);                                    // the ledge over the shops
  for (let i = 0; i < 9; i++) { const h = 14 + hash(i + 40) * 14, w = 4 + hash(i + 41) * 3, m = new THREE.MeshStandardMaterial({ color: 0x120e18, emissive: 0xffffff, emissiveMap: winTex[i % 3], emissiveIntensity: 0.55, roughness: 0.9 });
    box(w, h, 4, m, -16 + i * 4 + hash(i) * 1.5, h / 2, -14 - hash(i + 2) * 6); }
  // neon shop signs on the facade (flicker)
  R.neons = [];
  const signs = [['RECHARGE', '#5FE3FF', -3.6, 3.75, -1.12, 0], ['मोबाइल रिपेयर', '#FF4F9A', 3.6, 3.75, -1.12, 0], ['CYBER CAFE', '#8DFF6A', -7.2, 3.75, -1.12, 0], ['24×7', '#FF5A3C', 7.2, 3.75, -1.12, 0], ['CHAI ₹10', '#FFB060', -2.2, 5.6, -1.16, 0], ['5G ⚡', '#5FA8FF', 2.4, 6.2, -1.16, 0]];
  for (const [txt, col, x, y, z, ry] of signs) { const p = plane(2.6, 0.86, glowMat(TX.neon(txt, col)), x, y, z); p.rotation.y = ry; R.neons.push(p); }
  // overhead cables sagging low over the street
  const cableM = new THREE.LineBasicMaterial({ color: 0x07070a });
  for (let i = 0; i < 7; i++) { const pts = []; const z0 = -1.2, z1 = 9, x0 = -6 + i * 2.2, y0 = 6.2 + hash(i) * 1.2; for (let k = 0; k <= 24; k++) { const u = k / 24; pts.push(new THREE.Vector3(x0 + (hash(i + 7) - 0.5) * 4 * u, y0 - Math.sin(u * Math.PI) * 1.1, z0 + (z1 - z0) * u)); } scene.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), cableM)); }
  // a parked Mumbai auto (black body, yellow top) in the left foreground
  const A = new THREE.Group(); A.position.set(-1.7, 0, 3.1); A.rotation.y = 0.75; scene.add(A);
  const blk = mat(0x15151a, { roughness: 0.4, metalness: 0.3 }), yel = mat(0xf2c21b, { roughness: 0.5 });
  box(1.1, 0.75, 2.0, blk, 0, 0.62, 0, A); box(1.16, 0.08, 2.1, yel, 0, 1.75, -0.05, A); box(1.1, 0.95, 0.08, yel, 0, 1.3, -1.0, A);
  for (const x of [-0.5, 0.5]) box(0.06, 0.8, 0.06, blk, x, 1.35, 0.6, A);
  box(0.5, 0.35, 0.3, blk, 0, 0.45, 1.15, A);
  const wheelG = new THREE.CylinderGeometry(0.26, 0.26, 0.14, 20), tyre = mat(0x0a0a0a);
  for (const [x, z] of [[-0.58, -0.6], [0.58, -0.6], [0, 1.15]]) { const wh = new THREE.Mesh(wheelG, tyre); wh.rotation.z = Math.PI / 2; wh.position.set(x, 0.26, z); A.add(wh); }
  R.autoLamp = new THREE.Mesh(new THREE.SphereGeometry(0.08, 12, 8), new THREE.MeshBasicMaterial({ color: 0xfff2c0, toneMapped: false })); R.autoLamp.position.set(0, 0.85, 1.32); A.add(R.autoLamp);

  // ---- the tapri stall ----
  const S = new THREE.Group(); scene.add(S); R.stall = S;
  const wood = mat(0x5a3a26), woodDk = mat(0x3e2819);
  const counterFront = new THREE.MeshStandardMaterial({ map: canvasTex(TX.counterFront()), roughness: 0.75 });
  const counter = new THREE.Mesh(new THREE.BoxGeometry(3.4, 1.05, 0.7), [woodDk, woodDk, wood, woodDk, counterFront, woodDk]); counter.position.set(0, 0.525, 0.35); S.add(counter);
  box(3.5, 0.06, 0.8, mat(0x8a8f96, { metalness: 0.7, roughness: 0.35 }), 0, 1.08, 0.35, S);                         // steel counter top
  plane(3.6, 3.0, new THREE.MeshStandardMaterial({ map: canvasTex(TX.backWall()), roughness: 0.9 }), 0, 1.5, -0.9, S);
  for (const x of [-1.75, 1.75]) box(0.1, 2.9, 0.1, woodDk, x, 1.45, 0.65, S);
  const roof = box(4.2, 0.05, 2.0, new THREE.MeshStandardMaterial({ map: canvasTex(TX.tin()), metalness: 0.6, roughness: 0.45 }), 0, 2.92, 0.05, S); roof.rotation.x = 0.1;
  R.sign = plane(3.4, 0.95, new THREE.MeshStandardMaterial({ map: canvasTex(TX.signboard()), emissive: 0xffffff, emissiveMap: canvasTex(TX.signboard()), emissiveIntensity: 0.05, roughness: 0.8, color: 0xb8b0a8 }), 0, 3.42, 1.0, S);
  R.signNeon = plane(3.4, 0.95, glowMat(TX.signNeon(), { opacity: 0 }), 0, 3.42, 1.02, S);
  // string lights along the roof edge
  R.bulbs = []; const bulbCols = [0xffb060, 0xff5a3c, 0x8dff6a, 0x5fe3ff];
  const wireM = new THREE.LineBasicMaterial({ color: 0x0a0a0e }); const wirePts = []; for (let k = 0; k <= 30; k++) { const u = k / 30; wirePts.push(new THREE.Vector3(-1.95 + 3.9 * u, 2.86 - Math.sin(u * Math.PI) * 0.22, 1.08)); }
  S.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(wirePts), wireM));
  for (let k = 0; k < 14; k++) { const u = (k + 0.5) / 14, m = new THREE.MeshBasicMaterial({ color: bulbCols[k % 4], toneMapped: false }); const b = new THREE.Mesh(new THREE.SphereGeometry(0.05, 12, 8), m);
    b.position.set(-1.95 + 3.9 * u, 2.80 - Math.sin(u * Math.PI) * 0.22, 1.08); S.add(b); R.bulbs.push(b); }
  // kettle + glasses + steam
  const steel = mat(0xa7a9ac, { metalness: 0.85, roughness: 0.3 });
  const kettle = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.2, 0.32, 24), steel); kettle.position.set(1.25, 1.27, 0.35); S.add(kettle);
  const spout = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.035, 0.22, 8), steel); spout.position.set(1.04, 1.32, 0.35); spout.rotation.z = 1.0; S.add(spout);
  for (let k = 0; k < 4; k++) { const gl = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.036, 0.11, 12), new THREE.MeshPhysicalMaterial({ color: 0xc8823a, roughness: 0.2, transmission: 0.3, thickness: 0.05 })); gl.position.set(-1.35 + k * 0.14, 1.165, 0.5); S.add(gl); }
  R.steam = []; const stTex = canvasTex(TX.puff());
  for (let k = 0; k < 10; k++) { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: stTex, transparent: true, depthWrite: false, opacity: 0.3, color: 0xffeedd })); S.add(sp); R.steam.push(sp); }
  // presenter: the 2D rig drawn into a canvas, on a plane behind the counter
  presTex = canvasTex(presenterCanvas); presTex.anisotropy = 8;
  const ph = 3.43, pw = ph * presenterCanvas.width / presenterCanvas.height;
  presPlane = plane(pw, ph, new THREE.MeshBasicMaterial({ map: presTex, transparent: true, alphaTest: 0.02, color: 0xf2e6dc }), 0.05, 0.98, -0.32, S);

  // ---- rain: short streaks, positions are a pure function of t ----
  const N = 1400, rp = new Float32Array(N * 6); R.rainSeed = [];
  for (let i = 0; i < N; i++) R.rainSeed.push([hash(i) * 14 - 7, hash(i + 0.5) * 12, hash(i + 0.25) * 18 - 12, 0.18 + hash(i + 0.75) * 0.22]);
  R.rainGeo = new THREE.BufferGeometry(); R.rainGeo.setAttribute('position', new THREE.BufferAttribute(rp, 3));
  R.rain = new THREE.LineSegments(R.rainGeo, new THREE.LineBasicMaterial({ color: 0xaac4ff, transparent: true, opacity: 0.32 })); scene.add(R.rain);
  // splashes on the street
  R.splash = []; const spTex = canvasTex(TX.ring());
  for (let k = 0; k < 40; k++) { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.3, 0.3), new THREE.MeshBasicMaterial({ map: spTex, transparent: true, depthWrite: false, opacity: 0, toneMapped: false, color: 0x99bbff })); m.rotation.x = -Math.PI / 2; m.position.y = 0.02; scene.add(m); R.splash.push(m); }

  // ---- hero objects ----
  R.phone = new THREE.Group(); scene.add(R.phone);
  R.phone.add(new THREE.Mesh(new RoundedBoxGeometry(0.9, 1.85, 0.09, 4, 0.08), new THREE.MeshPhysicalMaterial({ color: 0x15151a, metalness: 0.6, roughness: 0.25, clearcoat: 1, clearcoatRoughness: 0.1 })));
  R.screenC = TX.phoneScreen(0, 0); R.screenTex = canvasTex(R.screenC); R.screenKey = '';
  const scr = plane(0.82, 1.74, new THREE.MeshBasicMaterial({ map: R.screenTex, toneMapped: false, color: 0x9a9a9a }), 0, 0, 0.047, R.phone);
  R.ram = new THREE.Group(); scene.add(R.ram);
  R.ramC = TX.ram(0); R.ramTex = canvasTex(R.ramC); R.ramKey = -1;
  const rm = new THREE.MeshStandardMaterial({ map: R.ramTex, transparent: true, alphaTest: 0.5, side: THREE.DoubleSide, emissive: 0xffffff, emissiveMap: R.ramTex, emissiveIntensity: 0.25, roughness: 0.5, metalness: 0.3 });
  plane(1.9, 0.56, rm, 0, 0, 0, R.ram);
  R.crumbs = []; const crM = new THREE.MeshStandardMaterial({ color: 0x1f6b3a, roughness: 0.6 });
  for (let k = 0; k < 18; k++) { const c = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.05, 0.02), crM); c.visible = false; scene.add(c); R.crumbs.push(c); }
  R.orb = new THREE.Group(); scene.add(R.orb);
  R.orbMat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uT: { value: 0 }, uO: { value: 0 }, uP: { value: 0 } },
    vertexShader: 'varying vec3 vN; varying vec3 vP; void main(){ vN = normalize(normalMatrix * normal); vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
    fragmentShader: `uniform float uT, uO, uP; varying vec3 vN; varying vec3 vP;
      void main(){ float f = pow(1.0 - abs(vN.z), 2.2); float sw = 0.5 + 0.5 * sin(vP.x * 9.0 + uT * 3.0 + sin(vP.y * 7.0 - uT * 2.0) * 2.0);
        vec3 core = mix(vec3(0.05, 0.35, 0.6), vec3(0.6, 0.95, 1.0), sw * (0.6 + uP)); vec3 c = core * (0.55 + 0.6 * uP) + vec3(0.5, 0.95, 1.0) * f * 1.6;
        gl_FragColor = vec4(c * uO * 0.8, uO * (0.7 + 0.3 * f)); }` });
  R.orb.add(new THREE.Mesh(new THREE.SphereGeometry(0.55, 48, 32), R.orbMat));
  R.orbRing = new THREE.Mesh(new THREE.TorusGeometry(0.8, 0.012, 8, 96), new THREE.MeshBasicMaterial({ color: 0x5fe3ff, transparent: true, toneMapped: false })); R.orb.add(R.orbRing);
  R.orbRing2 = new THREE.Mesh(new THREE.TorusGeometry(0.95, 0.008, 8, 96), new THREE.MeshBasicMaterial({ color: 0xff4f9a, transparent: true, toneMapped: false })); R.orb.add(R.orbRing2);

  // ---- post ----
  composer = new EffectComposer(renderer); composer.setPixelRatio(1); composer.setSize(W, H);
  composer.addPass(new RenderPass(scene, camera));
  bloomPass = new UnrealBloomPass(new THREE.Vector2(W / 2, H / 2), 0.75, 0.55, 0.66); composer.addPass(bloomPass);
  finalPass = new ShaderPass(FinalShader); composer.addPass(finalPass);
  composer.addPass(new OutputPass());
}

export function render(t) {
  const s = state;
  // camera: keyed position + handheld sway + beat shake
  const sw = s.sway, sk = s.shake;
  camera.fov = s.fov; camera.updateProjectionMatrix();
  camera.position.set(s.camX + Math.sin(t * 0.7) * 0.04 * sw + Math.sin(t * 91.7) * 0.05 * sk, s.camY + Math.sin(t * 0.9 + 1) * 0.03 * sw + Math.cos(t * 83.3) * 0.05 * sk, s.camZ);
  camera.lookAt(s.tX, s.tY, s.tZ); camera.rotateZ(s.roll + Math.sin(t * 0.5) * 0.004 * sw);
  // lights / neon / sign
  const flick = (k, i) => (k >= 1 ? 1 : k <= 0 ? 0 : (hash(Math.floor(t * 24) + i * 7) < k ? 1 : 0.08));
  R.neons.forEach((n, i) => { n.material.opacity = flick(s.neonOn, i) * (0.85 + 0.15 * Math.sin(t * 9 + i * 2)) * (1 - s.dark * 0.7); });
  R.signNeon.material.opacity = flick(s.signOn, 3) * (0.92 + 0.08 * Math.sin(t * 13)) * (1 - s.dark * 0.6);
  R.bulbs.forEach((b, i) => { const k = (0.55 + 0.45 * Math.sin(t * 3 + i * 1.7)) * s.lights * (1 - s.dark * 0.6); b.material.color.setHex([0xffb060, 0xff5a3c, 0x8dff6a, 0x5fe3ff][i % 4]).multiplyScalar(0.25 + 0.95 * k); });
  R.signLight.intensity = 5 * (0.3 + 0.7 * s.signOn) * (1 - s.dark * 0.7); R.cyanLight.intensity = 10 * (1 - s.dark * 0.5); R.pinkLight.intensity = 8 * (1 - s.dark * 0.6);
  // steam
  R.steam.forEach((p, k) => { const u = (t * 0.35 + k / R.steam.length) % 1; p.position.set(1.06 + Math.sin(u * 6 + k) * 0.08 * u - u * 0.12, 1.42 + u * 1.1, 0.35); p.scale.setScalar(0.18 + u * 0.5); p.material.opacity = 0.35 * Math.sin(u * Math.PI) * (1 - s.dark * 0.5); });
  // rain
  const a = R.rainGeo.attributes.position.array, span = 12;
  R.rainSeed.forEach(([x, y0, z, len], i) => { const y = span - ((y0 + t * 9.5 * (0.8 + len)) % span), dx = -0.06; a.set([x, y, z, x + dx, y + len, z], i * 6); });
  R.rainGeo.attributes.position.needsUpdate = true; R.rain.material.opacity = 0.32 * s.rain;
  R.splash.forEach((m, k) => { const per = 0.6 + hash(k) * 0.5, u = ((t + hash(k + 2) * per) % per) / per, cyc = Math.floor((t + hash(k + 2) * per) / per);
    m.position.x = hash(k * 3 + cyc) * 8 - 4; m.position.z = hash(k * 5 + cyc) * 7 - 2; m.scale.setScalar(0.2 + u * 1.2); m.material.opacity = 0.5 * (1 - u) * s.rain; });
  // phone
  R.phone.visible = s.phoneO > 0.01; R.phone.position.set(s.phoneX, s.phoneY + Math.sin(t * 1.6) * 0.03, s.phoneZ); R.phone.rotation.set(s.phoneRX, s.phoneRY + Math.sin(t * 0.8) * 0.04, 0); R.phone.scale.setScalar(s.phoneS * Math.min(1, s.phoneO));
  const key = `${Math.round(s.priceFlip * 20)}|${Math.round(s.screenRed * 10)}|${Math.floor(t * 30) % 3}`;
  if (key !== R.screenKey) { TX.phoneScreen(s.priceFlip, s.screenRed, R.screenC, t); R.screenTex.needsUpdate = true; R.screenKey = key; }
  // RAM + bites + crumbs
  R.ram.visible = s.ramO > 0.01; R.ram.position.set(s.ramX, s.ramY + Math.sin(t * 1.3 + 1) * 0.03, s.ramZ); R.ram.rotation.set(0, s.ramRY + Math.sin(t * 0.7) * 0.05, s.ramRZ); R.ram.scale.setScalar(Math.min(1, s.ramO));
  const bk = Math.floor(s.bite * 3 + 1e-6); if (bk !== R.ramKey) { TX.ram(bk, R.ramC); R.ramTex.needsUpdate = true; R.ramKey = bk; }
  R.crumbs.forEach((c, k) => { const u = s.crumbs; c.visible = u > 0 && u < 1 && R.ram.visible; if (!c.visible) return; const ang = hash(k) * 6.28, sp = 0.6 + hash(k + 1) * 1.2;
    c.position.set(s.ramX - 0.7 + Math.cos(ang) * sp * u, s.ramY + Math.sin(ang) * sp * u - 2.2 * u * u, s.ramZ + 0.1 + hash(k + 4) * 0.4 * u); c.rotation.set(u * 9 + k, u * 7, u * 5); });
  // orb
  R.orb.visible = s.orbO > 0.01; R.orb.position.set(s.orbX, s.orbY + Math.sin(t * 2.1) * 0.05, s.orbZ); R.orb.scale.setScalar(s.orbS * (0.6 + 0.4 * Math.min(1, s.orbO)) * (1 + 0.05 * Math.sin(t * 6)));
  R.orbMat.uniforms.uT.value = t; R.orbMat.uniforms.uO.value = Math.min(1, s.orbO); R.orbMat.uniforms.uP.value = s.orbPulse;
  R.orbRing.rotation.set(1.2 + t * 0.6, t * 0.9, 0); R.orbRing2.rotation.set(0.4 - t * 0.5, 0.8 + t * 0.4, 0); R.orbRing.material.opacity = R.orbRing2.material.opacity = Math.min(1, s.orbO) * 0.9;
  R.orbLight.position.set(s.orbX, s.orbY, s.orbZ + 0.4); R.orbLight.intensity = 5 * Math.min(1, s.orbO) * (1 + s.orbPulse);
  // presenter texture (redrawn by main before render)
  presTex.needsUpdate = true; presPlane.material.color.setScalar(1 - s.dark * 0.45);
  // post
  bloomPass.strength = s.bloom; finalPass.uniforms.uGlitch.value = s.glitch; finalPass.uniforms.uTime.value = t; finalPass.uniforms.uDark.value = s.dark;
  composer.render();
}
export function project(x, y, z) { const v = new THREE.Vector3(x, y, z).project(camera); return [(v.x + 1) / 2 * W, (1 - v.y) / 2 * H, v.z]; }
