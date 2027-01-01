// "Tapri cam": the street stall as a small live window (bottom right). Its own lightweight renderer and scene:
// bhaiya at the counter, string lights, the hand-painted board, neighbouring neon, rain. The topic owns the big frame.
import * as THREE from 'three';
import * as TX from './textures.js';
const hash = (i) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
let renderer, scene, camera, presTex; const R = {};
const canvasTex = (c) => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; };
const mat = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.8, ...o });
function box(w, h, d, m, x, y, z, p) { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, y, z); (p || scene).add(b); return b; }
function plane(w, h, m, x, y, z, p) { const q = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m); q.position.set(x, y, z); (p || scene).add(q); return q; }

export function init(canvas, presenterCanvas) {
  renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true });
  renderer.setPixelRatio(1); renderer.setSize(canvas.width, canvas.height, false);
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.0; renderer.outputColorSpace = THREE.SRGBColorSpace;
  scene = new THREE.Scene(); scene.background = new THREE.Color(0x0c0a14); scene.fog = new THREE.FogExp2(0x1a1030, 0.06);
  camera = new THREE.PerspectiveCamera(38, canvas.width / canvas.height, 0.05, 80);
  scene.add(new THREE.HemisphereLight(0x6a5aa0, 0x120c10, 0.7));
  const warm = new THREE.PointLight(0xffa860, 6, 6, 1.6); warm.position.set(0, 2.6, 1.6); scene.add(warm);
  const cyan = new THREE.PointLight(0x4fd8ff, 5, 8, 1.5); cyan.position.set(-2.5, 2, 2); scene.add(cyan);
  // facade + neighbouring shops + neon
  box(12, 6, 0.4, new THREE.MeshStandardMaterial({ color: 0x241c26, emissive: 0xffffff, emissiveMap: canvasTex(TX.windows(1)), emissiveIntensity: 0.6 }), 0, 6.0, -1.5);
  for (const i of [-1, 1]) plane(3.3, 2.9, new THREE.MeshStandardMaterial({ map: canvasTex(TX.shopFront(i)) }), i * 3.5, 1.45, -1.18);
  R.neons = [['RECHARGE', '#5FE3FF', -3.4, 3.4], ['मोबाइल रिपेयर', '#FF4F9A', 3.4, 3.4]].map(([t, c, x, y]) => plane(2.4, 0.8, new THREE.MeshBasicMaterial({ map: canvasTex(TX.neon(t, c)), transparent: true, depthWrite: false, toneMapped: false }), x, y, -1.1));
  // stall
  const wood = mat(0x5a3a26), woodDk = mat(0x3e2819), front = new THREE.MeshStandardMaterial({ map: canvasTex(TX.counterFront()), roughness: 0.75 });
  const counter = new THREE.Mesh(new THREE.BoxGeometry(3.4, 1.05, 0.7), [woodDk, woodDk, wood, woodDk, front, woodDk]); counter.position.set(0, 0.525, 0.35); scene.add(counter);
  box(3.5, 0.06, 0.8, mat(0x8a8f96, { metalness: 0.7, roughness: 0.35 }), 0, 1.08, 0.35);
  plane(3.6, 3.0, new THREE.MeshStandardMaterial({ map: canvasTex(TX.backWall()) }), 0, 1.5, -0.9);
  for (const x of [-1.75, 1.75]) box(0.1, 2.9, 0.1, woodDk, x, 1.45, 0.65);
  const roof = box(4.2, 0.05, 2.0, new THREE.MeshStandardMaterial({ map: canvasTex(TX.tin()), metalness: 0.6, roughness: 0.45 }), 0, 2.92, 0.05); roof.rotation.x = 0.1;
  plane(3.4, 0.95, new THREE.MeshStandardMaterial({ map: canvasTex(TX.signboard()), roughness: 0.8, color: 0xc8c0b8 }), 0, 3.42, 1.0);
  R.bulbs = []; for (let k = 0; k < 12; k++) { const u = (k + 0.5) / 12, b = new THREE.Mesh(new THREE.SphereGeometry(0.06, 10, 8), new THREE.MeshBasicMaterial({ color: [0xffb060, 0xff5a3c, 0x8dff6a, 0x5fe3ff][k % 4], toneMapped: false })); b.position.set(-1.9 + 3.8 * u, 2.8 - Math.sin(u * Math.PI) * 0.2, 1.08); scene.add(b); R.bulbs.push(b); }
  const steel = mat(0xa7a9ac, { metalness: 0.85, roughness: 0.3 }); const kettle = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.2, 0.32, 20), steel); kettle.position.set(1.25, 1.27, 0.35); scene.add(kettle);
  R.steam = []; const st = canvasTex(TX.puff()); for (let k = 0; k < 8; k++) { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: st, transparent: true, depthWrite: false, opacity: 0.3 })); scene.add(sp); R.steam.push(sp); }
  presTex = canvasTex(presenterCanvas); presTex.anisotropy = 8;
  const ph = 3.43, pw = ph * presenterCanvas.width / presenterCanvas.height;
  plane(pw, ph, new THREE.MeshBasicMaterial({ map: presTex, transparent: true, alphaTest: 0.02, color: 0xf2e6dc }), 0.05, 0.98, -0.32);
  box(10, 0.02, 6, mat(0x1a1820, { roughness: 0.35, metalness: 0.4 }), 0, 0, 1.5);                       // wet ground
  const N = 500, rp = new Float32Array(N * 6); R.seed = []; for (let i = 0; i < N; i++) R.seed.push([hash(i) * 6 - 3, hash(i + 0.5) * 5, hash(i + 0.25) * 3 + 0.8, 0.12 + hash(i + 0.75) * 0.15]);
  R.rainGeo = new THREE.BufferGeometry(); R.rainGeo.setAttribute('position', new THREE.BufferAttribute(rp, 3));
  scene.add(new THREE.LineSegments(R.rainGeo, new THREE.LineBasicMaterial({ color: 0xaac4ff, transparent: true, opacity: 0.35 })));
}
export function render(t, { zoom = 0 } = {}) {
  camera.position.set(0.1 + Math.sin(t * 0.6) * 0.03, 1.85 + Math.sin(t * 0.8) * 0.02, 3.15 - zoom * 0.9); camera.lookAt(0.02, 1.7 + zoom * 0.1, 0);
  R.neons.forEach((n, i) => (n.material.opacity = 0.8 + 0.2 * Math.sin(t * 9 + i * 2)));
  R.bulbs.forEach((b, i) => b.material.color.setHex([0xffb060, 0xff5a3c, 0x8dff6a, 0x5fe3ff][i % 4]).multiplyScalar(0.4 + 0.6 * (0.5 + 0.5 * Math.sin(t * 3 + i * 1.7))));
  R.steam.forEach((p, k) => { const u = (t * 0.35 + k / R.steam.length) % 1; p.position.set(1.06 - u * 0.12, 1.42 + u * 1.0, 0.35); p.scale.setScalar(0.16 + u * 0.45); p.material.opacity = 0.35 * Math.sin(u * Math.PI); });
  const a = R.rainGeo.attributes.position.array; R.seed.forEach(([x, y0, z, len], i) => { const y = 5 - ((y0 + t * 8 * (0.8 + len)) % 5); a.set([x, y, z, x - 0.04, y + len, z], i * 6); }); R.rainGeo.attributes.position.needsUpdate = true;
  presTex.needsUpdate = true; renderer.render(scene, camera);
}
