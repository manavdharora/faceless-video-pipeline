// ep07 scenes D-H, built into the same topic world at their own x positions (the camera cuts between them under light leaks).
//   D x=40  HBM: an AI GPU whose HBM stacks build layer by layer, then the margin bars (aam RAM 20-30% vs HBM 70%+)
//   E x=80  FACTORY: a wafer + Samsung / SK Hynix / Micron tags + a Micron clip; a conveyor whose chips get switched to AI
//   F x=120 SHORTAGE: a RAM shelf emptying, a supply gauge into the red, a split-flap 2026 -> 2027 card
//   G x=160 CTA: ABHI vs 2027 choice cards
//   H x=200 SOUNDTRACK: a turntable spinning the Mehsoos record, neon title, a 2 AM code editor, an equaliser
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import * as WD from './world.js';
import * as TX from './textures.js';
import * as T2 from './textures2.js';
import * as M from './media.js';
const hash = (i) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const tex = (c) => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
const basic = (c, o = {}) => new THREE.MeshBasicMaterial({ map: tex(c), transparent: true, toneMapped: false, ...o });
const std = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.5, ...o });
let scene; const R = {}; let TIMES = {};
function add(o, x, y, z, p) { o.position.set(x, y, z); (p || scene).add(o); return o; }
const plane = (w, h, m) => new THREE.Mesh(new THREE.PlaneGeometry(w, h), m);
const box = (w, h, d, m) => new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m);

export const S2 = { pkgO: 0, hbmK: 0, gpuSpin: 0, pkgBack: 0, mBarO: 0, mBarK: 0, scrD: 0,
  wafO: 0, wafSpin: 0, tag1: 0, tag2: 0, tag3: 0, scrE: 0, beltO: 0, shiftK: 0,
  shelfO: 0, stockK: 0, gaugeK: 0, yearO: 0, yearFlip: 0, scrF: 0,
  chA: 0, chB: 0, recO: 0, eqK: 0, edO: 0, edK: 0, clockO: 0, notesK: 0, neonO: 0 };

function screen(x, y, z, ry, clips) {                                // a floating screen playing real footage (frame-exact via media.js)
  const c = document.createElement('canvas'); c.width = 304; c.height = 540; const g = c.getContext('2d'), t = tex(c);
  const grp = add(new THREE.Group(), x, y, z); grp.rotation.y = ry;
  grp.add(new THREE.Mesh(new RoundedBoxGeometry(1.62, 2.82, 0.06, 4, 0.05), std(0x101016, { metalness: 0.6, roughness: 0.3 })));
  const scr = plane(1.52, 2.7, new THREE.MeshBasicMaterial({ map: t, toneMapped: false, color: 0xb0b0b0, transparent: true })); scr.position.z = 0.035; grp.add(scr);
  const rim = plane(1.72, 2.92, new THREE.MeshBasicMaterial({ color: 0x5fe3ff, transparent: true, opacity: 0.25, toneMapped: false })); rim.position.z = -0.04; grp.add(rim);
  return { grp, draw(tt, k) { grp.visible = k > 0.01; if (!grp.visible) return; grp.scale.setScalar(Math.max(0.001, k)); let id = clips[0][0]; for (const [cid, ts] of clips) if (tt >= ts) id = cid;
    g.fillStyle = '#000'; g.fillRect(0, 0, 304, 540); M.draw(g, id, 0, 0, 304, 540, { fit: 'cover' }); t.needsUpdate = true; } };
}

export function init(times) {
  TIMES = times; scene = WD.three().scene; Object.assign(WD.state, S2);
  // ---------- D: HBM ----------
  R.pkg = add(new THREE.Group(), 40, -0.3, 0);
  R.pkg.add(new THREE.Mesh(new RoundedBoxGeometry(4.4, 0.16, 3.4, 3, 0.05), std(0x0f3a26, { metalness: 0.3 })));
  const gpuT = tex(T2.gpuTop()), dk = std(0x18181e);
  R.pkg.add(add(new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.24, 1.8), [dk, dk, new THREE.MeshStandardMaterial({ map: gpuT, emissive: 0xffffff, emissiveMap: gpuT, emissiveIntensity: 0.6 }), dk, dk, dk]), 0, 0.2, 0, R.pkg));
  R.layers = [];
  for (const [sx, sz] of [[-1.55, -0.8], [-1.55, 0.8], [1.55, -0.8], [1.55, 0.8]]) for (let k = 0; k < 8; k++) {
    const m = std(k % 2 ? 0x1c2c40 : 0x24384e, { emissive: 0x5fe3ff, emissiveIntensity: 0.25 + (k % 2) * 0.2, metalness: 0.4 });
    const l = add(box(0.82, 0.07, 0.6, m), sx, 0.14 + k * 0.085, sz, R.pkg); l.userData.k = k; R.layers.push(l); }
  R.hbmLbl = add(plane(1.6, 0.62, basic(T2.label('HBM ×4', '#5FE3FF', { w: 640, h: 248, font: '400 110px Bungee' }))), 0, 1.6, 0.4, R.pkg);
  R.bars = add(new THREE.Group(), 40, -2.2, 1.4);
  R.mbar = [[-0.9, 1.1, 0xe8b07a, 'AAM RAM', '20–30%', '#E8B07A'], [0.9, 2.9, 0x5fe3ff, 'HBM', '70%+', '#5FE3FF']].map(([x, h, col, n, v, c]) => {
    const b = add(box(1.0, 1, 0.8, std(col, { emissive: col, emissiveIntensity: 0.45 })), x, 0, 0, R.bars); b.userData.h = h;
    const lb = add(plane(1.5, 0.75, basic(T2.label(v, c, { w: 640, h: 320, font: '400 120px Bungee', sub: n }))), x, 0, 0.45, R.bars); b.userData.lb = lb; return b; });
  R.scrD = screen(42.9, 1.6, -2.4, -0.35, [['gp', 0]]);
  // ---------- E: factory ----------
  const wt = tex(T2.wafer()), wd = std(0x202028, { metalness: 0.8, roughness: 0.25 });
  R.wafer = add(new THREE.Mesh(new THREE.CylinderGeometry(2.1, 2.1, 0.05, 72), [wd, new THREE.MeshStandardMaterial({ map: wt, metalness: 0.65, roughness: 0.2, emissive: 0xffffff, emissiveMap: wt, emissiveIntensity: 0.25 }), wd]), 80, 1.2, 0);
  R.tags = [['SAMSUNG', '#5FA8FF', 78.75, 3.35], ['SK HYNIX', '#FF7A2A', 80, 3.75], ['MICRON', '#8DFF6A', 81.25, 3.35]].map(([n, c, x, y]) => add(plane(1.35, 0.45, basic(T2.label(n, c, { w: 768, h: 256, font: '400 100px Bungee' }))), x, y, 0.8));
  R.scrE = screen(82.6, 0.8, -1.7, -0.4, [['wf', 0], ['cv', times.tCv ?? 1e9]]);
  R.belt = add(new THREE.Group(), 0, 0, 0);
  const beltM = std(0x2a2a34, { metalness: 0.5 }), A = new THREE.Vector3(78.0, -2.25, 1.5), J = new THREE.Vector3(80.4, -2.25, 1.5), BP = new THREE.Vector3(82.4, -2.25, 2.7), BA = new THREE.Vector3(82.4, -2.25, 0.3);
  R.path = { A, J, BP, BA };
  const seg = (a, b) => { const d = b.clone().sub(a), m = box(d.length(), 0.08, 0.5, beltM); m.position.copy(a).add(b).multiplyScalar(0.5).add(new THREE.Vector3(0, -0.07, 0)); m.rotation.y = -Math.atan2(d.z, d.x); R.belt.add(m); };
  seg(A, J); seg(J, BP); seg(J, BA);
  R.signP = add(plane(1.7, 0.57, basic(T2.label('PHONE RAM', '#E8B07A', { w: 768, h: 256, font: '400 96px Bungee' }))), 82.55, -1.55, 2.75, R.belt);
  R.signPX = add(plane(1.7, 0.57, basic(T2.label('PHONE RAM ✕', '#FF4F4F', { w: 768, h: 256, font: '400 90px Bungee', bg: 'rgba(60,8,8,0.9)' }))), 82.55, -1.55, 2.76, R.belt);
  R.signA = add(plane(1.7, 0.57, basic(T2.label('AI SERVERS', '#5FE3FF', { w: 768, h: 256, font: '400 96px Bungee' }))), 82.55, -1.55, 0.3, R.belt);
  R.gate = add(box(0.9, 0.18, 0.08, std(0xf7c531, { emissive: 0xf7c531, emissiveIntensity: 0.6 })), 80.7, -2.05, 1.5, R.belt);
  R.chips = []; for (let i = 0; i < 26; i++) { const c = add(box(0.17, 0.05, 0.22, std(0x15151a, { emissive: 0x8dff6a, emissiveIntensity: 0.0 })), 0, 0, 0, R.belt); R.chips.push(c); }
  // ---------- F: shortage ----------
  R.shelf = add(new THREE.Group(), 120, 0, 0);
  R.shelf.add(add(box(4.2, 3.4, 0.1, std(0x1a1520)), 0, 0.4, -0.6));
  for (const y of [-1.0, 0.2, 1.4]) R.shelf.add(add(box(4.2, 0.08, 0.7, std(0x5a3a26)), 0, y, -0.3));
  const ramT = tex(TX.ram(0)); R.sticks = [];
  for (let r = 0; r < 3; r++) for (let k = 0; k < 4; k++) { const p = add(plane(0.95, 0.29, new THREE.MeshStandardMaterial({ map: ramT, transparent: true, alphaTest: 0.5, side: THREE.DoubleSide, emissive: 0xffffff, emissiveMap: ramT, emissiveIntensity: 0.3 })), -1.5 + k * 1.0, -0.8 + r * 1.2, -0.2, R.shelf);
    p.userData = { i: r * 4 + k, x: p.position.x, y: p.position.y }; R.sticks.push(p); }
  R.gauge = add(new THREE.Group(), 120.6, 2.85, 0.6); R.gauge.add(plane(2.0, 1.33, basic(T2.gauge())));
  R.needle = add(new THREE.Group(), 0, -0.45, 0.02, R.gauge); R.needle.add(add(box(0.05, 0.62, 0.02, new THREE.MeshBasicMaterial({ color: 0xf6e7cf, toneMapped: false })), 0, 0.31, 0));
  R.year = add(new THREE.Group(), 119.0, 3.0, 0.9);
  R.yearF = add(plane(1.6, 1.8, basic(T2.yearCard(2026, false), { color: 0xc0c0c0 })), 0, 0, 0.01, R.year);
  R.yearB = add(plane(1.6, 1.8, basic(T2.yearCard(2027, true), { color: 0xc0c0c0 })), 0, 0, -0.01, R.year); R.yearB.rotation.x = Math.PI;
  R.scrF = screen(117.4, 0.6, -1.8, 0.4, [['md', 0]]);
  // ---------- G: CTA ----------
  R.chA = add(plane(2.0, 2.56, basic(T2.choice('VIEW', 'pehla frame', '#5FE3FF'), { color: 0xd0d0d0 })), 158.95, 1.3, 0); R.chA.rotation.y = 0.28;
  R.chB = add(plane(2.0, 2.56, basic(T2.choice('ENGAGED', 'tap + dekha', '#F7C531'), { color: 0xd0d0d0 })), 161.05, 1.3, 0); R.chB.rotation.y = -0.28;
  // ---------- H: soundtrack ----------
  R.tt = add(new THREE.Group(), 200, -0.35, 0.4); R.tt.rotation.x = 1.05;
  R.tt.add(new THREE.Mesh(new RoundedBoxGeometry(3.6, 0.3, 2.9, 3, 0.06), std(0x2a1d16, { roughness: 0.6 })));
  R.tt.add(add(new THREE.Mesh(new THREE.CylinderGeometry(1.32, 1.32, 0.08, 64), std(0x8a8f96, { metalness: 0.8, roughness: 0.3 })), -0.25, 0.19, 0));
  R.vinyl = add(new THREE.Group(), -0.25, 0.25, 0, R.tt);
  const vl = new THREE.MeshStandardMaterial({ color: 0x111114, roughness: 0.3, metalness: 0.2 });
  R.vinylTop = new THREE.MeshStandardMaterial({ roughness: 0.35, metalness: 0.1 }); R.vinyl.add(new THREE.Mesh(new THREE.CylinderGeometry(1.25, 1.25, 0.03, 72), [vl, R.vinylTop, vl]));
  R.arm = add(new THREE.Group(), 1.35, 0.35, -1.1, R.tt); R.arm.add(add(box(0.08, 0.06, 1.6, std(0xc0c4ca, { metalness: 0.9 })), 0, 0, 0.8)); R.arm.rotation.y = 0.45;
  R.neon = add(plane(2.9, 0.97, new THREE.MeshBasicMaterial({ map: tex(TX.neon('FILLET MIGNION', '#F7C531')), transparent: true, depthWrite: false, toneMapped: false })), 200, 2.75, 0.2);
  R.artists = add(plane(3.0, 0.5, basic(T2.label('KR$NA · SEEDHE MAUT · RAFTAAR', '#FF4F9A', { w: 1280, h: 214, font: '400 70px Bungee', sub: "prod. CALM · DON'T TRY THIS AT HOME" }))), 200, 2.0, 0.25);
  R.eq = []; for (let k = 0; k < 18; k++) { const b = add(box(0.16, 1, 0.16, std(0x1a4a5a, { emissive: k % 3 ? 0x2a9ab8 : 0xb8306a, emissiveIntensity: 0.55 })), 198.3 + k * 0.2, -2.4, 1.8); R.eq.push(b); }
  R.edC = T2.editor(0, 0); R.edT = tex(R.edC); R.ed = add(plane(2.2, 1.71, new THREE.MeshBasicMaterial({ map: R.edT, transparent: true, toneMapped: false, color: 0xd0d0d0 })), 198.7, 0.9, -0.6); R.ed.rotation.y = 0.32; R.edKey = '';
  R.clock = add(plane(1.2, 0.6, basic(T2.clock(0))), 200.45, 1.9, -0.3); R.clock.rotation.y = -0.3;
  const noteC = document.createElement('canvas'); noteC.width = noteC.height = 128; const ng = noteC.getContext('2d'); ng.font = '400 100px Bungee'; ng.textAlign = 'center'; ng.textBaseline = 'middle'; ng.fillStyle = '#F7C531'; ng.shadowColor = '#F7C531'; ng.shadowBlur = 16; ng.fillText('♪', 64, 70);
  const nt = tex(noteC); R.notes = []; for (let k = 0; k < 12; k++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: nt, transparent: true, depthWrite: false, toneMapped: false })); scene.add(s); R.notes.push(s); }
  R.coverDone = false;
  WD.hooks.push(render);
}

function render(t, s) {
  // D
  R.pkg.visible = s.pkgO > 0.01; R.pkg.scale.setScalar(Math.max(0.001, clamp(s.pkgO)) * 0.7); R.pkg.rotation.set(0.62, -0.45 + s.gpuSpin + Math.sin(t * 0.5) * 0.05, 0); R.pkg.position.set(40 - s.pkgBack * 0.4, -0.3 + s.pkgBack * 1.9, -s.pkgBack * 2.2);
  const nL = s.hbmK * 8; R.layers.forEach((l) => { const k = l.userData.k, v = clamp(nL - k); l.visible = v > 0; l.position.y = 0.14 + k * 0.085 + (1 - v) * 0.6; l.scale.setScalar(Math.max(0.001, v)); });
  R.hbmLbl.visible = s.hbmK > 0.95 && s.pkgBack < 0.2; R.hbmLbl.quaternion.copy(WD.three().camera.quaternion);
  R.bars.visible = s.mBarO > 0.01; R.mbar.forEach((b, i) => { const h = Math.max(0.001, b.userData.h * clamp(s.mBarK * 1.4 - i * 0.3)); b.scale.y = h; b.position.y = h / 2; b.userData.lb.position.y = h + 0.5; b.userData.lb.material.opacity = clamp((h / b.userData.h - 0.6) * 3); });
  R.scrD.draw(t, s.scrD);
  // E
  R.wafer.visible = s.wafO > 0.01 && s.beltO < 0.5; R.wafer.scale.setScalar(Math.max(0.001, clamp(s.wafO)) * 0.72); R.wafer.rotation.set(1.05, s.wafSpin + t * 0.4, 0.15);
  R.tags.forEach((m, i) => { const k = clamp(s['tag' + (i + 1)]); m.visible = k > 0.01; m.scale.setScalar(Math.max(0.001, k)); m.position.y = [2.9, 3.25, 2.9][i] + Math.sin(t * 1.3 + i) * 0.06; });
  R.scrE.draw(t, s.scrE);
  R.belt.visible = s.beltO > 0.01; R.gate.rotation.y = s.shiftK * 0.9 - 0.45; R.signPX.material.opacity = clamp(s.shiftK); R.signP.material.opacity = 1 - clamp(s.shiftK);
  const { A, J, BP, BA } = R.path, per = 3.2, tS = TIMES.tShift ?? 1e9;
  R.chips.forEach((c, i) => { const u = ((t / per) + i / R.chips.length) % 1, tj = t - (u - 0.5) * per, ai = tj > tS; let p;
    if (u < 0.5) p = A.clone().lerp(J, u / 0.5); else p = J.clone().lerp(ai ? BA : BP, (u - 0.5) / 0.5);
    c.position.copy(p).add(new THREE.Vector3(0, 0.02, 0)); c.material.emissive.setHex(u < 0.5 ? 0x8dff6a : ai ? 0x5fe3ff : 0xe8b07a); c.material.emissiveIntensity = 1.4; });
  // F
  R.shelf.visible = s.shelfO > 0.01; R.shelf.scale.setScalar(Math.max(0.001, clamp(s.shelfO)));
  R.sticks.forEach((p) => { const k = clamp(s.stockK * 15 - ((p.userData.i * 5) % 12)); p.position.y = p.userData.y + k * 2.5; p.material.opacity = 1 - k; p.visible = k < 1; });
  R.gauge.visible = s.shelfO > 0.5; R.needle.rotation.z = 1.3 - 2.6 * clamp(s.gaugeK) + Math.sin(t * 13) * 0.02 * s.gaugeK;
  R.year.visible = s.yearO > 0.01; R.year.scale.setScalar(Math.max(0.001, clamp(s.yearO))); R.year.rotation.set(Math.PI * s.yearFlip, 0.25, -0.04);
  R.scrF.draw(t, s.scrF);
  // G
  for (const [m, k, x0] of [[R.chA, s.chA, 158.95], [R.chB, s.chB, 161.05]]) { m.visible = k > 0.01; m.scale.setScalar(Math.max(0.001, 0.82 * clamp(k))); m.position.y = 1.3 + Math.sin(t * 1.4 + x0) * 0.08; }
  // H
  if (!R.coverDone && M.img('cover')) { R.vinylTop.map = tex(T2.vinylLabel(M.img('cover'))); R.vinylTop.needsUpdate = true; R.coverDone = true; }
  R.tt.visible = s.recO > 0.01; R.tt.scale.setScalar(Math.max(0.001, clamp(s.recO))); R.vinyl.rotation.y = -t * 3.4;
  R.neon.visible = R.artists.visible = s.neonO > 0.01; R.neon.material.opacity = clamp(s.neonO) * (0.85 + 0.15 * Math.sin(t * 11)); R.artists.material.opacity = clamp(s.neonO);
  const beat = TIMES.drop ? Math.max(0, t - TIMES.drop) : 0;
  R.eq.forEach((b, k) => { const h = 0.15 + s.eqK * (0.6 + 0.9 * Math.abs(Math.sin(t * (3 + (k % 5)) + k * 1.3)) * (beat > 0 ? 1.6 : 0.6)); b.scale.y = h; b.position.y = -2.4 + h / 2; b.visible = s.recO > 0.5; });
  R.ed.visible = s.edO > 0.01; R.ed.scale.setScalar(Math.max(0.001, clamp(s.edO)));
  const ek = `${Math.round(s.edK * 120)}|${Math.floor(t * 2.5) % 2}`; if (R.ed.visible && ek !== R.edKey) { T2.editor(t, s.edK, R.edC); R.edT.needsUpdate = true; R.edKey = ek; }
  R.clock.visible = s.clockO > 0.01; R.clock.scale.setScalar(Math.max(0.001, clamp(s.clockO)));
  R.notes.forEach((n, k) => { const u = (t * 0.3 + k / R.notes.length) % 1; n.visible = s.notesK > 0.01; n.position.set(199.0 + hash(k) * 2.6 + Math.sin(u * 6 + k) * 0.2, -0.4 + u * 3.6, 0.6 + hash(k + 3)); n.scale.setScalar(0.35 + 0.2 * hash(k + 5)); n.material.opacity = Math.sin(u * Math.PI) * s.notesK; });
}
export const GPU_POS = [40, -0.1, 0], GATE_POS = [80.7, -2.05, 1.5], GAUGE_POS = [121.0, 3.0, 0.6];
