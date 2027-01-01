// Tech ki Tapri v2 TOPIC world (ep07 test: "Phone mehenga kyun hua? AI ne tumhari RAM kha li"). The big frame belongs to the
// topic, full motion-graphics (bang-motion: state-driven Three.js, the GSAP timeline tweens `state`, render(t) draws film time t).
//   A  the phone: a 3D phone playing the real Redmi launch film, a split-flap price board, a red arrow shooting up
//   B  the market: a wall of 40 phones turning red, a brand carousel, a calendar card, 3D bars
//   C  inside: push through the wall into a phone board; the AI orb rises from a server farm and eats the RAM
// Street flavour stays in the type (hand-painted boards, truck-art borders) and in the Tapri cam window (cam.js).
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import * as TX from './textures.js';
import { makePass } from './transitions.js';
import * as LK from './look.js';
import * as FXQ from './fx.js';
// LAB (2026-11-30, #8): the purple nebula, synthwave grid, blue dust and floating icon tiles are gone. The world is the tapri at night:
// a tin-sheet wall, a chalkboard in a wooden frame per scene, one warm tube light, a steel counter. Bloom is cut to a trace.

export const W = 1080, H = 1920;
export const state = {
  camX: 0, camY: 0.4, camZ: 15, tX: 0, tY: 0.2, tZ: 0, fov: 44, roll: 0, shake: 0, sway: 1, glitch: 0, bloom: 0.8, dark: 0,
  phoneO: 1, phoneX: 0, phoneY: 0.2, phoneZ: -28, phoneRY: 7.2, phoneRX: 0.3, phoneS: 1, screenRed: 0,
  cardO: 0, cardFlip: 0, lineK: 0, arrowK: 0, icons: 0, flow: 0, flowV: 0,
  wallO: 0, wallRed: 0, calO: 0, ringO: 0, ringRot: 0, barsK: 0, barsO: 0,
  pcbO: 0, traceRed: 0, orbO: 0, orbX: 0, orbY: -0.2, orbZ: -29, orbS: 1, orbPulse: 0, ramO: 0, bite: 0, crumbs: 0,
};
let renderer, scene, camera, composer, bloomPass, finalPass, transPass, rtFrom; const R = {};
export const TRANS = [];                                            // [{ at, d, kind }]: shader transition from the frame just before `at` into the live world
let seekFn = null; export const setSeek = (f) => (seekFn = f);
export const hooks = [];                                            // extra scenes (scenes2.js) update themselves here each frame
export const three = () => ({ scene, camera, renderer });
const hash = (i) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const canvasTex = (c) => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
const basic = (c, o = {}) => new THREE.MeshBasicMaterial({ map: canvasTex(c), transparent: true, toneMapped: false, ...o });
function plane(w, h, m, x, y, z, p) { const q = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m); q.position.set(x, y, z); (p || scene).add(q); return q; }
function box(w, h, d, m, x, y, z, p) { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, y, z); (p || scene).add(b); return b; }

const FinalShader = {
  uniforms: { tDiffuse: { value: null }, uGlitch: { value: 0 }, uTime: { value: 0 }, uDark: { value: 0 } },
  vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
  fragmentShader: `uniform sampler2D tDiffuse; uniform float uGlitch, uTime, uDark; varying vec2 vUv;
    float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898,78.233))) * 43758.5453); }
    void main(){ vec2 uv = vUv; float fr = floor(uTime * 30.0); float row = floor(uv.y * 46.0);
      uv.x += step(1.0 - uGlitch * 0.45, h(vec2(row, fr))) * (h(vec2(row + 3.1, fr)) - 0.5) * 0.12 * uGlitch;
      float sh = 0.0016 + uGlitch * 0.014;
      vec3 c = vec3(texture2D(tDiffuse, uv + vec2(sh, 0.0)).r, texture2D(tDiffuse, uv).g, texture2D(tDiffuse, uv - vec2(sh, 0.0)).b);
      float v = smoothstep(1.15, 0.35, length((vUv - vec2(0.5, 0.48)) * vec2(1.0, 1.25))); c *= mix(0.62, 1.0, v) * (1.0 - uDark * 0.4);
      c += (h(vUv * vec2(1080.0, 1920.0) + fr) - 0.5) * 0.04; gl_FragColor = vec4(c, 1.0); }`,
};
const NebulaShader = { uniforms: { uT: { value: 0 }, uDark: { value: 0 }, uFlow: { value: 0 } },
  vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
  fragmentShader: `uniform float uT, uDark, uFlow; varying vec2 vUv;
    float h(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7))) * 43758.5453); }
    float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f); return mix(mix(h(i), h(i+vec2(1,0)), f.x), mix(h(i+vec2(0,1)), h(i+vec2(1,1)), f.x), f.y); }
    float fbm(vec2 p){ float a = 0.5, s = 0.0; for (int i = 0; i < 5; i++){ s += a * n(p); p *= 2.03; a *= 0.5; } return s; }
    void main(){ vec2 p = vUv * vec2(3.0, 5.0) + vec2(0.0, uFlow * 0.045); float f = fbm(p + vec2(uT * 0.02, -uT * 0.015)), g = fbm(p * 1.7 - vec2(uT * 0.03, 0.0) + f);
      vec3 c = mix(vec3(0.02, 0.02, 0.06), vec3(0.16, 0.05, 0.22), smoothstep(0.35, 0.8, f));
      c = mix(c, vec3(0.05, 0.22, 0.32), smoothstep(0.55, 0.9, g) * 0.7);
      c += vec3(0.55, 0.22, 0.08) * exp(-pow((vUv.y - 0.32) * 4.0, 2.0)) * 0.35 * f; c *= 1.0 + 0.9 * smoothstep(0.5, 0.85, fbm(p * 0.6 + uFlow * 0.03));
      gl_FragColor = vec4(c * (1.0 - uDark * 0.5), 1.0); }` };

export function init(canvas, videoCanvas) {
  renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true });
  renderer.setPixelRatio(1); renderer.setSize(W, H, false);
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.95;   // ep11: +0.15 (blind review: lift brightness a little) renderer.outputColorSpace = THREE.SRGBColorSpace;
  scene = new THREE.Scene(); scene.fog = new THREE.FogExp2(0x15120f, 0.02); scene.background = new THREE.Color(0x15120f);
  camera = new THREE.PerspectiveCamera(44, W / H, 0.05, 300);
  R.neb = new THREE.Mesh(new THREE.PlaneGeometry(160, 240), new THREE.ShaderMaterial({ ...NebulaShader, depthWrite: false, fog: false })); R.neb.visible = false; scene.add(R.neb);
  const ND = 1400, dp = new Float32Array(ND * 3); R.dustSeed = []; for (let i = 0; i < ND; i++) R.dustSeed.push([hash(i) * 40 - 20, hash(i + 0.3) * 30 - 12, hash(i + 0.6) * 70 - 50]);
  R.dustGeo = new THREE.BufferGeometry(); R.dustGeo.setAttribute('position', new THREE.BufferAttribute(dp, 3));
  R.dust = new THREE.Points(R.dustGeo, new THREE.PointsMaterial({ map: canvasTex(TX.puff()), size: 0.09, transparent: true, depthWrite: false, opacity: 0.7, color: 0xbfd8ff })); R.dust.visible = false; scene.add(R.dust);
  R.grid = new THREE.Mesh(new THREE.PlaneGeometry(120, 120), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uO: { value: 0.35 }, uRed: { value: 0 }, uFlow: { value: 0 } },
    vertexShader: 'varying vec3 vW; void main(){ vec4 w = modelMatrix * vec4(position,1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
    fragmentShader: `uniform float uO, uRed, uFlow; varying vec3 vW; void main(){ vec2 q = vW.xz * 0.5 + vec2(0.0, uFlow * 0.5); vec2 g = abs(fract(q - 0.5) - 0.5) / fwidth(q); float l = 1.0 - min(min(g.x, g.y), 1.0);
      float fade = exp(-length(vW.xz - cameraPosition.xz) * 0.06); vec3 col = mix(vec3(0.35, 0.85, 1.0), vec3(1.0, 0.35, 0.3), uRed); gl_FragColor = vec4(col, l * fade * uO); }` }));
  R.grid.rotation.x = -Math.PI / 2; R.grid.position.y = -3.2; R.grid.visible = false; scene.add(R.grid);
  buildTapri();
  scene.add(new THREE.HemisphereLight(0xfff0dc, 0x2a2016, 1.0));
  const key = new THREE.DirectionalLight(0xfff4e6, 1.5); key.position.set(3, 5, 6); scene.add(key);
  // the tube light (follows the camera's x: every scene is lit by its own tube) + a kerosene-warm fill from the stove side.
  // ep11: the template had both lights commented out by accident (scene.add sat inside the comment); added back, gently (TUBE/FILL).
  R.rimA = new THREE.PointLight(0xfff2dc, 40, 18, 1.2); R.rimA.position.set(-3, 1, 2); scene.add(R.rimA);
  R.rimB = new THREE.PointLight(0xff9a5a, 6, 12, 1.6); R.rimB.position.set(3, -1, 1.5); scene.add(R.rimB);
  R.orbLight = new THREE.PointLight(0x5fe3ff, 0, 9, 1.4); scene.add(R.orbLight);
  R.icons = []; const glyphs = [['▶', '#FF4F9A'], ['+1', '#F7C531'], ['VIEW', '#5FE3FF'], ['♪', '#8DFF6A'], ['◉', '#B48CFF'], ['30s', '#1ED760'], ['♥', '#FF6A5A'], ['TAP', '#F7C531']];
  for (let i = 0; i < 34; i++) { const [gl, col] = glyphs[i % glyphs.length], m = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.62), basic(TX.iconTile(gl, col), { depthWrite: false, opacity: 0.7 }));
    m.userData = { x: hash(i + 10) * 16 - 8, y: hash(i + 11) * 18 - 8, z: -4 - hash(i + 12) * 26, sp: 0.15 + hash(i + 13) * 0.35, ph: hash(i) * 6 }; scene.add(m); R.icons.push(m); }

  // ---- A: the phone ----
  R.phone = new THREE.Group(); scene.add(R.phone);
  R.phone.add(new THREE.Mesh(new RoundedBoxGeometry(1.7, 3.6, 0.17, 6, 0.16), new THREE.MeshPhysicalMaterial({ color: 0x14141a, metalness: 0.7, roughness: 0.22, clearcoat: 1, clearcoatRoughness: 0.08 })));
  R.vidTex = canvasTex(videoCanvas); R.screen = plane(1.56, 3.44, new THREE.MeshBasicMaterial({ map: R.vidTex, toneMapped: false, color: 0xbdbdbd }), 0, 0, 0.088, R.phone);
  const lens = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.06, 20), new THREE.MeshPhysicalMaterial({ color: 0x050508, roughness: 0.1, clearcoat: 1 })); lens.rotation.x = Math.PI / 2; lens.position.set(-0.45, 1.35, -0.1); R.phone.add(lens);
  R.card = new THREE.Group(); scene.add(R.card);
  R.cardF = plane(2.3, 1.44, basic(TX.priceTag('₹399', { top: 'HAR MAHINA', old: 'GOOGLE AI PLUS' }), { color: 0xc4c4c4 }), 0, 0, 0.01, R.card);
  R.cardB = plane(2.3, 1.44, basic(TX.priceTag('₹0', { green: true, top: 'STUDENT HO?', old: '12 MAHINE FREE' }), { color: 0xa8a8a8 }), 0, 0, -0.01, R.card); R.cardB.rotation.x = Math.PI;
  const curve = new THREE.QuadraticBezierCurve3(new THREE.Vector3(-0.6, 0.9, 0.1), new THREE.Vector3(-1.2, 1.1, 0.3), new THREE.Vector3(-1.5, 1.15, 0.5));
  R.lineGeo = new THREE.TubeGeometry(curve, 40, 0.02, 6); R.line = new THREE.Mesh(R.lineGeo, new THREE.MeshBasicMaterial({ color: 0x5fe3ff, toneMapped: false })); scene.add(R.line);
  const ash = new THREE.Shape(); ash.moveTo(-0.35, 0); ash.lineTo(0.35, 0); ash.lineTo(0.35, 5); ash.lineTo(0.9, 5); ash.lineTo(0, 6.4); ash.lineTo(-0.9, 5); ash.lineTo(-0.35, 5); ash.closePath();
  R.arrow = new THREE.Mesh(new THREE.ExtrudeGeometry(ash, { depth: 0.3, bevelEnabled: true, bevelSize: 0.05, bevelThickness: 0.05, bevelSegments: 2 }), new THREE.MeshStandardMaterial({ color: 0xe2533b, emissive: 0xff3a2a, emissiveIntensity: 0.8, roughness: 0.4 }));
  R.arrow.position.set(1.9, -9, -2.5); scene.add(R.arrow);

  // ---- B: the market ----
  const COLS = 10, ROWS = 4, NW = COLS * ROWS; R.NW = NW;
  R.wallBody = new THREE.InstancedMesh(new RoundedBoxGeometry(0.72, 1.5, 0.08, 3, 0.07), new THREE.MeshPhysicalMaterial({ color: 0x1a1a22, metalness: 0.6, roughness: 0.3, clearcoat: 1 }), NW);
  R.wallScr = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.64, 1.38), new THREE.MeshBasicMaterial({ map: canvasTex(TX.wallScreen()), toneMapped: false }), NW);
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler();
  for (let i = 0; i < NW; i++) { const c = i % COLS, r = Math.floor(i / COLS), x = (c - (COLS - 1) / 2) * 0.98, y = (r - (ROWS - 1) / 2) * 1.82 + 0.4, z = -9 + x * x * 0.045;
    q.setFromEuler(e.set(0, -x * 0.09, 0)); m4.compose(new THREE.Vector3(x, y, z), q, new THREE.Vector3(1, 1, 1)); R.wallBody.setMatrixAt(i, m4);
    m4.compose(new THREE.Vector3(x, y, z + 0.045), q, new THREE.Vector3(1, 1, 1)); R.wallScr.setMatrixAt(i, m4); R.wallScr.setColorAt(i, new THREE.Color(0.75, 0.85, 1.0)); }
  scene.add(R.wallBody, R.wallScr);
  R.cal = plane(1.5, 1.64, basic(TX.calendar('DEC', '31', 'LAST DATE · REDEEM'), { color: 0xb0b0b0 }), -1.0, 0.9, -2.6);
  R.ring = new THREE.Group(); R.ring.position.set(0, 0.0, -4.6); scene.add(R.ring);
  const brands = [['SAMSUNG', '+3.1–9.5%', '#5FA8FF'], ['XIAOMI', '+4.3–18.75%', '#FF7A2A'], ['REDMI', '₹18,999', '#FF4F4F'], ['GALAXY', 'SAMSUNG', '#5FE3FF'], ['POCO', 'XIAOMI', '#F7C531'], ['40+', 'VARIANTS', '#8DFF6A']];
  R.ringCards = brands.map(([n, s, c], k) => { const a = (k / brands.length) * Math.PI * 2, p = plane(1.5, 2.05, basic(TX.brandCard(n, s, c), { side: THREE.DoubleSide }), Math.sin(a) * 2.6, 0, Math.cos(a) * 2.6, R.ring); p.rotation.y = a; return p; });
  R.bars = [1.0, 1.6, 2.3, 3.2].map((h, k) => { const b = box(0.62, 1, 0.62, new THREE.MeshStandardMaterial({ color: 0x8a1f18, emissive: 0xff3a2a, emissiveIntensity: 0.5 + k * 0.15, roughness: 0.4 }), -1.35 + k * 0.9, -2.4, -2.2); b.userData.h = h; return b; });

  // ---- C: inside the phone ----
  R.pcb = new THREE.Group(); scene.add(R.pcb);
  const pcbT = canvasTex(TX.pcb()); pcbT.wrapS = pcbT.wrapT = THREE.RepeatWrapping;
  const maskT = canvasTex(TX.pcbMask()); R.pcbMat = new THREE.MeshStandardMaterial({ map: pcbT, emissive: 0x5fe3ff, emissiveMap: maskT, emissiveIntensity: 0.5, roughness: 0.5, metalness: 0.3 });
  const board = plane(12, 24, R.pcbMat, 0, -2.0, -21, R.pcb); board.rotation.x = -Math.PI / 2;
  const pt = canvasTex(TX.pulse()); pt.wrapS = pt.wrapT = THREE.RepeatWrapping; pt.repeat.set(1, 5); R.pulseTex = pt;
  R.pulseMat = new THREE.MeshBasicMaterial({ map: pt, alphaMap: maskT, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false, color: 0x5fe3ff });
  const pl = plane(12, 24, R.pulseMat, 0, -1.99, -21, R.pcb); pl.rotation.x = -Math.PI / 2;
  const dark = () => new THREE.MeshStandardMaterial({ color: 0x15151a, roughness: 0.5 });
  const chipM = (l, s) => { const t = canvasTex(TX.chipTop(l, s)); return [dark(), dark(), new THREE.MeshStandardMaterial({ map: t, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: 0.9, roughness: 0.4 }), dark(), dark(), dark()]; };
  for (const [l, s, x, z, w] of [['SoC', '4nm', -1.4, -17.5, 1.5], ['5G', 'MODEM', 1.8, -15.8, 0.9], ['PMIC', 'POWER', -2.6, -21.5, 0.8], ['NAND', '128 GB', -1.0, -23.5, 1.2]]) { const c = new THREE.Mesh(new THREE.BoxGeometry(w * 1.25, 0.3, w * 1.25), chipM(l, s)); c.position.set(x, -1.84, z); R.pcb.add(c); }
  box(2.2, 0.16, 0.18, new THREE.MeshStandardMaterial({ color: 0x1a1a1a }), 1.3, -1.92, -20.4, R.pcb);
  for (let k = 0; k < 7; k++) box(0.95, 3.6, 1.0, new THREE.MeshStandardMaterial({ color: 0x0c0e14, emissive: 0xffffff, emissiveMap: canvasTex(TX.rackFront(k)), emissiveIntensity: 0.9 }), -3.3 + k * 1.1, -0.2, -31, R.pcb);
  R.ram = new THREE.Group(); R.ram.position.set(1.3, -1.56, -20.4); scene.add(R.ram);
  R.ramC = TX.ram(0); R.ramTex = canvasTex(R.ramC); R.ramKey = -1;
  plane(1.9, 0.56, new THREE.MeshStandardMaterial({ map: R.ramTex, transparent: true, alphaTest: 0.5, side: THREE.DoubleSide, emissive: 0xffffff, emissiveMap: R.ramTex, emissiveIntensity: 0.3, roughness: 0.5 }), 0, 0, 0, R.ram);
  R.crumbs = []; const crM = new THREE.MeshStandardMaterial({ color: 0x1f6b3a, emissive: 0x0a3a1a });
  for (let k = 0; k < 22; k++) { const c = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.06, 0.02), crM); c.visible = false; scene.add(c); R.crumbs.push(c); }
  R.orb = new THREE.Group(); scene.add(R.orb);
  R.orbMat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uT: { value: 0 }, uO: { value: 0 }, uP: { value: 0 } },
    vertexShader: 'varying vec3 vN; varying vec3 vP; void main(){ vN = normalize(normalMatrix * normal); vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
    fragmentShader: `uniform float uT, uO, uP; varying vec3 vN; varying vec3 vP; void main(){ float f = pow(1.0 - abs(vN.z), 2.2);
      float sw = 0.5 + 0.5 * sin(vP.x * 9.0 + uT * 3.0 + sin(vP.y * 7.0 - uT * 2.0) * 2.0); vec3 core = mix(vec3(0.03, 0.25, 0.5), vec3(0.55, 0.95, 1.0), sw * (0.6 + uP));
      vec3 c = core * (0.5 + 0.6 * uP) + vec3(0.5, 0.95, 1.0) * f * 1.4; gl_FragColor = vec4(c * uO * 0.85, uO * (0.7 + 0.3 * f)); }` });
  R.orb.add(new THREE.Mesh(new THREE.SphereGeometry(0.55, 48, 32), R.orbMat));
  R.orbRings = [[0.8, 0x5fe3ff], [0.95, 0xff4f9a], [1.12, 0xf7c531]].map(([r, c]) => { const m = new THREE.Mesh(new THREE.TorusGeometry(r, 0.012, 8, 96), new THREE.MeshBasicMaterial({ color: c, transparent: true, toneMapped: false })); R.orb.add(m); return m; });

  FXQ.init(scene);
  composer = new EffectComposer(renderer); composer.setPixelRatio(1); composer.setSize(W, H);
  composer.addPass(new RenderPass(scene, camera));
  transPass = makePass(W, H); composer.addPass(transPass);
  rtFrom = new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType });
  bloomPass = new UnrealBloomPass(new THREE.Vector2(W / 2, H / 2), 0.12, 0.4, 0.92); composer.addPass(bloomPass);
  finalPass = new ShaderPass(FinalShader); composer.addPass(finalPass); composer.addPass(new OutputPass());
}

// ---- LAB: the tapri set. A tin wall behind everything; per scene (x) a chalkboard in a wooden frame, a tube light above it and a
// steel counter in front (things stand on it, the Tapri cam window sits over its front edge). BOARDS[x] = the board group, so scenes
// can write chalk on it (chalk planes at z = BZ + 0.02).
export const BZ = -1.6, BOARDS = {};
// ep11: one set per beat (hook, window, rules, noise, power, receipts, cta, mytop + outro), 40 units apart on the same tin wall
export const SETS = [0, 40, 80, 120, 160, 200, 240, 280];
function buildTapri() {
  const tin = canvasTex(LK.tinTex()); tin.wrapS = tin.wrapT = THREE.RepeatWrapping; tin.repeat.set(760 / 9, 3);
  plane(760, 27, new THREE.MeshStandardMaterial({ map: tin, roughness: 0.7, metalness: 0.35 }), 330, 1.0, -5.5);
  const steelT = canvasTex(LK.steelTex()), wood = new THREE.MeshStandardMaterial({ color: LK.hex(LK.PAL.wood), roughness: 0.75 });
  const steel = new THREE.MeshStandardMaterial({ map: steelT, metalness: 0.75, roughness: 0.38 }), tinFront = canvasTex(LK.tinTex(512, 256)); tinFront.wrapS = THREE.RepeatWrapping; tinFront.repeat.set(3, 1);
  SETS.forEach((x, k) => {
    const g = new THREE.Group(); g.position.set(x, 0, 0); scene.add(g); BOARDS[x] = g;
    const bw = 5.4, bh = 6.2, by = 0.85;
    const b = plane(bw, bh, new THREE.MeshStandardMaterial({ map: canvasTex(LK.boardTex(k + 1)), roughness: 0.92 }), 0, by, BZ, g);
    for (const [w, h, px, py] of [[bw + 0.36, 0.18, 0, by + bh / 2 + 0.09], [bw + 0.36, 0.18, 0, by - bh / 2 - 0.09], [0.18, bh, -bw / 2 - 0.09, by], [0.18, bh, bw / 2 + 0.09, by]]) box(w, h, 0.12, wood, px, py, BZ + 0.02, g);
    box(bw + 0.8, 0.07, 0.07, new THREE.MeshStandardMaterial({ color: 0x8b8f93, metalness: 0.7, roughness: 0.4 }), 0, by + bh / 2 + 0.55, BZ + 0.45, g);          // the tube's batten
    box(bw * 0.7, 0.06, 0.06, new THREE.MeshBasicMaterial({ color: 0xfff6e6, toneMapped: false }), 0, by + bh / 2 + 0.5, BZ + 0.5, g);                          // the tube itself (a hard line, no halo)
    const top = box(9.0, 0.16, 3.1, steel, 0, -1.83, -0.05, g); top.material = steel;
    plane(9.0, 2.6, new THREE.MeshStandardMaterial({ map: tinFront, color: 0xb0a89a, roughness: 0.6, metalness: 0.4 }), 0, -3.2, 1.51, g);
    const glassM = new THREE.MeshPhysicalMaterial({ color: 0xd8dcdc, metalness: 0.2, roughness: 0.08, transmission: 0.6, transparent: true, opacity: 0.55 }), chaiM = new THREE.MeshStandardMaterial({ color: 0x9a5a2a, roughness: 0.4 });
    for (const [gx, gz] of [[2.75, 0.55], [3.05, 0.2]]) { const gl = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.1, 0.34, 20, 1, true), glassM); gl.position.set(gx, -1.58, gz); g.add(gl);
      const ch = new THREE.Mesh(new THREE.CylinderGeometry(0.118, 0.1, 0.22, 20), chaiM); ch.position.set(gx, -1.64, gz); g.add(ch); }
  });
}
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
export let TUBE = 6, FILL = 2; export const setLights = (a, b) => { TUBE = a; FILL = b; };
function update(t) {
  const s = state, sw = s.sway, sk = s.shake;
  camera.fov = s.fov; camera.updateProjectionMatrix();
  camera.position.set(s.camX + Math.sin(t * 0.7) * 0.05 * sw + Math.sin(t * 91.7) * 0.06 * sk, s.camY + Math.sin(t * 0.9 + 1) * 0.04 * sw + Math.cos(t * 83.3) * 0.06 * sk, s.camZ);
  camera.lookAt(s.tX, s.tY, s.tZ); camera.rotateZ(s.roll + Math.sin(t * 0.5) * 0.005 * sw);
  R.neb.position.set(camera.position.x, camera.position.y, camera.position.z - 70); R.neb.lookAt(camera.position); R.neb.material.uniforms.uT.value = t; R.neb.material.uniforms.uDark.value = s.dark; R.neb.material.uniforms.uFlow.value = s.flow; R.grid.material.uniforms.uFlow.value = s.flow;
  const BX = Math.round(camera.position.x / 40) * 40; R.grid.position.x = camera.position.x; const dp = R.dustGeo.attributes.position.array; R.dustSeed.forEach(([x, y, z], i) => { dp[i * 3] = BX + x + Math.sin(t * 0.3 + i) * 0.3; dp[i * 3 + 1] = ((y + t * 0.12 + 12) % 30) - 12; dp[i * 3 + 2] = -50 + ((z + 50 + s.flow * 1.6) % 66); }); R.dustGeo.attributes.position.needsUpdate = true; R.dust.material.size = 0.09 + Math.min(0.25, s.flowV || 0);
  R.grid.material.uniforms.uO.value = (0.32 + 0.5 * Math.min(1, s.flowV * 4)) * (1 - s.pcbO); R.grid.material.uniforms.uRed.value = s.wallRed;
  R.icons.forEach((m) => { const u = m.userData, z = -30 + ((u.z + 30 + s.flow * (0.7 + u.sp)) % (s.flow > 100 ? 30 : 44)); m.position.set(BX + u.x * (1 + Math.max(0, z - 2) * 0.08) + Math.sin(t * u.sp + u.ph) * 0.5, u.y * (1 + Math.max(0, z - 2) * 0.06) + Math.cos(t * u.sp * 0.8 + u.ph) * 0.4, z); m.quaternion.copy(camera.quaternion); m.rotateZ(Math.sin(t * 0.4 + u.ph) * 0.2); const near = camera.position.z - m.position.z; m.material.opacity = 0.6 * s.icons * Math.min(1, Math.max(0, (near - 2.5) / 2)); m.visible = s.icons > 0.01 && near > 2.5; });
  R.phone.visible = s.phoneO > 0.01; R.phone.position.set(s.phoneX, s.phoneY + Math.sin(t * 1.4) * 0.05, s.phoneZ); R.phone.rotation.set(s.phoneRX, s.phoneRY + Math.sin(t * 0.8) * 0.05, 0); R.phone.scale.setScalar(s.phoneS);
  R.screen.material.color.setRGB(0.74 + 0.26 * s.screenRed, 0.74 - 0.35 * s.screenRed, 0.74 - 0.35 * s.screenRed); R.vidTex.needsUpdate = true;
  R.card.visible = s.cardO > 0.01; R.card.position.set(s.phoneX - 0.95, s.phoneY + 1.7, s.phoneZ + 0.45); R.card.scale.setScalar(clamp(s.cardO) * (0.78 + 0.08 * clamp(s.cardO)));
  R.card.rotation.set(Math.PI * s.cardFlip, -0.22 + Math.sin(t * 0.9) * 0.05, -0.05);
  R.line.visible = s.lineK > 0.01; R.line.position.set(s.phoneX, s.phoneY, s.phoneZ); R.lineGeo.setDrawRange(0, Math.floor(R.lineGeo.index.count * clamp(s.lineK) / 3) * 3);
  R.arrow.visible = s.arrowK > 0.01; R.arrow.position.y = -9 + s.arrowK * 8; R.arrow.rotation.y = Math.sin(t * 1.2) * 0.3;
  R.wallBody.visible = R.wallScr.visible = s.wallO > 0.01;
  if (R.wallScr.visible) { const col = new THREE.Color(); for (let i = 0; i < R.NW; i++) { const k = clamp(s.wallRed * (R.NW + 8) - ((i * 7) % R.NW)); col.setRGB(0.8 + 0.6 * k, 0.9 - 0.75 * k, 1.0 - 0.85 * k).multiplyScalar(s.wallO * 0.75 * (0.85 + 0.15 * Math.sin(t * 3 + i))); R.wallScr.setColorAt(i, col); } R.wallScr.instanceColor.needsUpdate = true; }
  R.cal.visible = s.calO > 0.01; R.cal.material.opacity = clamp(s.calO); R.cal.rotation.set(-0.15 + (1 - clamp(s.calO)) * 1.2, 0.35, 0.06);
  R.ring.visible = s.ringO > 0.01; R.ring.rotation.y = s.ringRot; R.ring.scale.setScalar(Math.max(0.001, clamp(s.ringO))); R.ringCards.forEach((c) => (c.material.opacity = clamp(s.ringO)));
  R.bars.forEach((b, k) => { const h = Math.max(0.001, b.userData.h * clamp(s.barsK * 1.6 - k * 0.2)); b.scale.y = h; b.position.y = -2.4 + h / 2; b.visible = s.barsO > 0.01; });
  R.pcb.visible = s.pcbO > 0.01; R.pulseTex.offset.y = -t * 0.6; R.pcbMat.emissive.setRGB(0.37 + 0.63 * s.traceRed, 0.89 - 0.6 * s.traceRed, 1.0 - 0.8 * s.traceRed); R.pulseMat.color.copy(R.pcbMat.emissive);
  R.ram.visible = s.ramO > 0.01 && R.pcb.visible; R.ram.scale.setScalar(Math.max(0.001, clamp(s.ramO))); R.ram.rotation.y = Math.sin(t * 0.7) * 0.06;
  const bk = Math.floor(s.bite * 3 + 1e-6); if (bk !== R.ramKey) { TX.ram(bk, R.ramC); R.ramTex.needsUpdate = true; R.ramKey = bk; }
  R.crumbs.forEach((c, k) => { const u = s.crumbs; c.visible = u > 0 && u < 1; if (!c.visible) return; const a = hash(k) * 6.28, spd = 0.5 + hash(k + 1) * 1.1;
    c.position.set(R.ram.position.x + 0.8 + Math.cos(a) * spd * u, R.ram.position.y + 0.1 + Math.abs(Math.sin(a)) * spd * u - 1.6 * u * u, R.ram.position.z + 0.1 + hash(k + 4) * 0.5 * u); c.rotation.set(u * 9 + k, u * 7, u * 5); });
  R.orb.visible = s.orbO > 0.01; R.orb.position.set(s.orbX, s.orbY + Math.sin(t * 2.1) * 0.05, s.orbZ); R.orb.scale.setScalar(s.orbS * (0.6 + 0.4 * clamp(s.orbO)) * (1 + 0.05 * Math.sin(t * 6)));
  R.orbMat.uniforms.uT.value = t; R.orbMat.uniforms.uO.value = clamp(s.orbO); R.orbMat.uniforms.uP.value = s.orbPulse;
  R.orbRings.forEach((m, k) => { m.rotation.set(1.2 + t * (0.6 + k * 0.2), t * (0.9 - k * 0.3), k); m.material.opacity = clamp(s.orbO) * 0.9; });
  R.orbLight.position.set(s.orbX, s.orbY, s.orbZ + 0.5); R.orbLight.intensity = 9 * clamp(s.orbO) * (1 + s.orbPulse);
  R.rimA.intensity = TUBE * (1 - s.dark * 0.5); R.rimB.intensity = FILL * (1 - s.dark * 0.6);
  R.rimA.position.set(camera.position.x - 0.6, 3.4, 1.0); R.rimB.position.set(camera.position.x + 3, -1, 2.5);
  for (const h of hooks) h(t, s, camera);
  FXQ.update(t);
  bloomPass.strength = s.bloom * 0.15; finalPass.uniforms.uGlitch.value = s.glitch; finalPass.uniforms.uTime.value = t; finalPass.uniforms.uDark.value = s.dark;
}
const ease = (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
export function render(t) {
  const tr = TRANS.find((x) => t >= x.at && t < x.at + x.d);
  if (tr && seekFn) {                                               // freeze the outgoing frame, then render the live one through the transition
    const a = tr.at - 1 / 30; seekFn(a); update(a); renderer.setRenderTarget(rtFrom); renderer.clear(); renderer.render(scene, camera); renderer.setRenderTarget(null);
    seekFn(t); update(t); transPass.enabled = true; transPass.kind = tr.kind; transPass.progress = ease((t - tr.at) / tr.d); transPass.from = rtFrom.texture;
  } else { update(t); transPass.enabled = false; }
  composer.render();
}
export function project(x, y, z) { const v = new THREE.Vector3(x, y, z).project(camera); return [(v.x + 1) / 2 * W, (1 - v.y) / 2 * H, v.z]; }
export const RAM_POS = [1.3, -1.56, -20.4];
