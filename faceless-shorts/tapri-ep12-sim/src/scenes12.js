// ep12 "1 January se bina SIM ke WhatsApp band? Asli niyam" (24 Dec 2026) topic scenes on the tapri sets of world.js. New for this episode: the story is
// told with real 3D OBJECTS that act (phones with a live screen and a sliding SIM tray, a SIM card, app tiles, a cartoon scammer, a boom barrier,
// a shop sign), each driven straight from the caption-word times (TM.A), and the board carries only 2-3 chalk words per scene.
// Sources: PIB PRID 2348812 (12 Dec 2026), 2348099 (10 Dec 2026), 2197146 (1 Dec 2025). Generic icons only: no app logos.
//   x=0 HOOK  x=40 RULE  x=80 WHY  x=120 OLD ACCOUNTS (3 steps)  x=160 NEW ACCOUNT / LAPTOP  x=200 SEND (Mummy, Papa)  x=240 CTA  x=280 OUTRO
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import * as WD from './world.js';
import * as LK from './look.js';
import * as M from './media.js';
import * as FXQ from './fx.js';

const { PAL } = LK;
const TAU = Math.PI * 2;
const hash = (i) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const eo = (x) => 1 - Math.pow(1 - clamp(x), 3);
const cv = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };
const tex = (c) => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
const fmtIN = (n) => { const s = String(Math.round(n)); if (s.length <= 3) return s; const last = s.slice(-3), rest = s.slice(0, -3); return rest.replace(/\B(?=(\d{2})+(?!\d))/g, ',') + ',' + last; };
let scene; const R = {}; let ENV = null, TM = {};

// ---------- the live chalk layer of a board: 1100 x 1500 px over 4.4 x 6.0 units (250 px a unit), centred on the board ----------
// At the standard frame (camZ 7.6, camY = tY = 0.6, camX = set x) board px ~= screen px x 0.97 (screen = (px + 117) / 0.969 vertically).
// Keep chalk inside X 90-1000; the presenter cam (bottom-left) covers X < 346 below Y 1022; the counter hides Y > 1420.
const CW = 1100, CH = 1500, PPU = 250;
let ERODE = null;
function erodeMask() {                                              // the slate's grain, fixed (chalk does not flicker between frames)
  const [c, g] = cv(CW, CH); g.fillStyle = '#000';
  for (let i = 0; i < CW * CH / 70; i++) { const x = hash(i * 1.7 + 5) * CW, y = hash(i * 2.3 + 9.1) * CH, r = 0.6 + hash(i + 21) * 1.9; g.globalAlpha = 0.25 + 0.6 * hash(i * 0.7 + 3); g.fillRect(x, y, r, r * 0.7); }
  for (let i = 0; i < 60; i++) { g.globalAlpha = 0.16; g.fillRect(0, hash(i * 9.1 + 2) * CH, CW, 1); }
  g.globalAlpha = 1; return c;
}
function layer(setX) {
  const [c, g] = cv(CW, CH), t = tex(c);
  const m = new THREE.Mesh(new THREE.PlaneGeometry(CW / PPU, CH / PPU), new THREE.MeshStandardMaterial({ map: t, transparent: true, roughness: 0.95, depthWrite: false }));
  m.position.set(0, 0.85, WD.BZ + 0.02); WD.BOARDS[setX].add(m);
  return { c, g, t, m, key: null, x: setX };
}
const boardXY = (X, Y) => [X / PPU - 2.2, 3.85 - Y / PPU];          // board px -> set-local world (x, y)
function finish(L) { const g = L.g; g.save(); g.globalCompositeOperation = 'destination-out'; g.drawImage(ERODE, 0, 0); g.restore(); L.t.needsUpdate = true; }
function redraw(L, key, draw) { if (key === L.key) return; L.key = key; L.g.clearRect(0, 0, CW, CH); draw(L.g); finish(L); }

// chalk primitives (Kalam; a soft double print like the template's chalkText)
function ct(g, txt, x, y, size, { col = PAL.chalk, align = 'left', weight = 700, a = 1, k = 1 } = {}) {
  if (k <= 0 || a <= 0) return 0;
  g.save(); g.font = `${weight} ${size}px Kalam`; g.textAlign = align; g.textBaseline = 'alphabetic'; const w = g.measureText(txt).width;
  if (k < 1) { const x0 = align === 'center' ? x - w / 2 : align === 'right' ? x - w : x; g.beginPath(); g.rect(x0 - 10, y - size * 1.3, (w + 20) * k, size * 1.8); g.clip(); }
  g.fillStyle = col; for (const [dx, dy, al] of [[0, 0, 1], [1.6, 1.2, 0.33], [-1.2, 1.6, 0.22]]) { g.globalAlpha = a * al; g.fillText(txt, x + dx, y + dy); }
  g.restore(); return w;
}
function polyLen(p) { let L = 0; for (let i = 1; i < p.length; i++) L += Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]); return L; }
function cl(g, pts, { k = 1, w = 7, col = PAL.chalk, a = 1 } = {}) {   // a chalk stroke along pts, drawn on to fraction k of its length
  if (k <= 0 || pts.length < 2) return; const tot = polyLen(pts) * clamp(k);
  g.save(); g.lineCap = 'round'; g.lineJoin = 'round'; g.strokeStyle = col;
  for (const [dx, dy, al, ww] of [[0, 0, 1, 1], [1.5, 1, 0.35, 0.7]]) {
    g.globalAlpha = a * al; g.lineWidth = w * ww; g.beginPath(); g.moveTo(pts[0][0] + dx, pts[0][1] + dy); let acc = 0;
    for (let i = 1; i < pts.length; i++) { const sl = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
      if (acc + sl >= tot) { const u = (tot - acc) / (sl || 1); g.lineTo(pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * u + dx, pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * u + dy); break; }
      g.lineTo(pts[i][0] + dx, pts[i][1] + dy); acc += sl; }
    g.stroke(); }
  g.restore();
}
const arcPts = (cx, cy, r, a0, a1, n = 48, wob = 0, seed = 1) => Array.from({ length: n + 1 }, (_, i) => { const a = a0 + (a1 - a0) * i / n, rr = r * (1 + wob * (hash(i * 3.1 + seed) - 0.5)); return [cx + Math.cos(a) * rr, cy + Math.sin(a) * rr]; });
const rectPts = (x, y, w, h) => [[x, y], [x + w, y + 2], [x + w - 1, y + h], [x + 2, y + h - 1], [x, y]];
function note(g, x, y, s, rot, col) {                               // a drawn eighth note (no glyph / emoji)
  g.save(); g.translate(x, y); g.rotate(rot); g.scale(s, s); g.fillStyle = col; g.strokeStyle = col; g.lineWidth = 7; g.lineCap = 'round';
  g.beginPath(); g.ellipse(0, 0, 22, 16, -0.4, 0, TAU); g.fill(); g.beginPath(); g.moveTo(18, -6); g.lineTo(18, -78); g.quadraticCurveTo(40, -60, 46, -36); g.stroke(); g.restore();
}

const roundPts = (x, y, w, h, r, n = 8) => {
  const p = []; for (const [cx, cy, a0] of [[x + w - r, y + r, -Math.PI / 2], [x + w - r, y + h - r, 0], [x + r, y + h - r, Math.PI / 2], [x + r, y + r, Math.PI]])
    for (let i = 0; i <= n; i++) { const a = a0 + (Math.PI / 2) * i / n; p.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]); }
  p.push(p[0]); return p;
};
const tick = (g, x, y, k, s = 1, col = PAL.accentHi) => { if (k > 0) cl(g, [[x - 26 * s, y - 4 * s], [x - 6 * s, y + 20 * s], [x + 34 * s, y - 34 * s]], { k, w: 9 * s, col }); };
const cross = (g, x, y, k, r = 28, col = PAL.accent) => { if (k <= 0) return; cl(g, [[x - r, y - r], [x + r, y + r]], { k: clamp(k * 2), w: 8, col }); cl(g, [[x + r, y - r], [x - r, y + r]], { k: clamp(k * 2 - 1), w: 8, col }); };
const arrowTo = (g, pts, k, col = PAL.accent, w = 7) => {               // a chalk arrow along pts; the head appears at the end
  cl(g, pts, { k, w, col }); if (k < 0.98) return; const [a, b] = [pts[pts.length - 2], pts[pts.length - 1]], ang = Math.atan2(b[1] - a[1], b[0] - a[0]);
  cl(g, [[b[0] - 36 * Math.cos(ang - 0.5), b[1] - 36 * Math.sin(ang - 0.5)], b, [b[0] - 36 * Math.cos(ang + 0.5), b[1] - 36 * Math.sin(ang + 0.5)]], { w, col });
};
function chit(g, x, y, w, h, rot, drawIn) { g.save(); g.translate(x, y); g.rotate(rot); g.fillStyle = 'rgba(0,0,0,0.35)'; g.fillRect(-w / 2 + 8, -h / 2 + 10, w, h);
  g.fillStyle = '#EFE4CC'; g.fillRect(-w / 2, -h / 2, w, h); g.fillStyle = 'rgba(200,103,58,0.85)'; g.fillRect(-22, -h / 2 - 10, 44, 20); drawIn(g, w, h); g.restore(); }
function fig(g, x, y, sc, { col = PAL.chalk, a = 1, k = 1, cane = false, seed = 1 } = {}) {   // a chalk person standing on (x, y)
  if (k <= 0) return; const o = { w: 6, col, a };
  cl(g, arcPts(x, y - 150 * sc, 24 * sc, -1.6, -1.6 + TAU, 20, 0.06, seed), { ...o, k: clamp(k * 3) });
  cl(g, [[x, y - 124 * sc], [x + 2, y - 52 * sc]], { ...o, k: clamp(k * 3 - 1) });
  cl(g, [[x - 34 * sc, y - 76 * sc], [x, y - 106 * sc], [x + 34 * sc, y - 76 * sc]], { ...o, k: clamp(k * 3 - 1.5) });
  cl(g, [[x - 26 * sc, y], [x + 1, y - 52 * sc], [x + 26 * sc, y]], { ...o, k: clamp(k * 3 - 2) });
  if (cane) cl(g, [[x + 36 * sc, y - 76 * sc], [x + 44 * sc, y], [x + 44 * sc, y]], { ...o, k: clamp(k * 3 - 2) });
}


export const S12 = { mCard: 0, mFlip: 0, mArt: 0, mTitle: 0, mHi: -1, mSlide: 0, oTT: 0, oChalk: 0, oCredit: 0, oEq: 0, phoneO: 0 };
const COL = { chat: '#2E9E6B', tele: '#3C8FD0', sig: '#5B6BD6', snap: '#E8C22E', gold: '#D9A83A', red: '#D2452F', green: '#5DBB63' };
const lerp = (a, b, t) => a + (b - a) * t, io = (x) => { x = clamp(x); return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; }, ei = (x) => Math.pow(clamp(x), 2.4);
const bk = (x) => { x = clamp(x); const c = 1.9; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); };
const drop = (x) => { x = clamp(x); return x < 0.5 ? 1 - 4 * x * x : 0.16 * Math.sin(Math.PI * (x - 0.5) * 2) * (1 - x) * 2; };          // height 1 -> 0 with one small bounce
const kk = (t, a, d) => clamp((t - a) / d);
function simPath(g, x, y, w, h) { const c = w * 0.26, r = w * 0.07; g.beginPath(); g.moveTo(x + r, y); g.lineTo(x + w - c, y); g.lineTo(x + w, y + c); g.lineTo(x + w, y + h - r); g.quadraticCurveTo(x + w, y + h, x + w - r, y + h); g.lineTo(x + r, y + h); g.quadraticCurveTo(x, y + h, x, y + h - r); g.lineTo(x, y + r); g.quadraticCurveTo(x, y, x + r, y); g.closePath(); }
const std = (c, o = {}) => new THREE.MeshStandardMaterial({ color: new THREE.Color(c), roughness: 0.55, ...o });
const CTOP = -1.75;                                                              // counter top

// ---------- objects ----------
function simTex(col, num) { const [c, g] = cv(450, 600); g.fillStyle = col; g.fillRect(0, 0, 450, 600); g.fillStyle = 'rgba(255,255,255,0.16)'; g.beginPath(); g.moveTo(0, 0); g.lineTo(210, 0); g.lineTo(0, 330); g.fill();
  g.fillStyle = '#F6E7CF'; g.font = '800 88px Baloo'; g.textAlign = 'left'; g.fillText('SIM', 40, 118); if (num) { g.font = '700 46px JBM'; g.fillText(num, 40, 566); }
  g.fillStyle = COL.gold; g.beginPath(); g.roundRect(90, 180, 270, 300, 40); g.fill(); g.strokeStyle = '#7A5410'; g.lineWidth = 9; g.stroke(); g.beginPath(); for (const y of [255, 330, 405]) { g.moveTo(90, y); g.lineTo(180, y); g.moveTo(270, y); g.lineTo(360, y); } g.moveTo(180, 180); g.lineTo(180, 480); g.moveTo(270, 180); g.lineTo(270, 480); g.stroke(); return c; }
function mkSim(parent, { col = PAL.accent, num = '', s = 1 } = {}) { const G = new THREE.Group(), w = 0.9, h = 1.2, c = 0.24, sh = new THREE.Shape(); sh.moveTo(-w / 2, -h / 2); sh.lineTo(w / 2, -h / 2); sh.lineTo(w / 2, h / 2 - c); sh.lineTo(w / 2 - c, h / 2); sh.lineTo(-w / 2, h / 2); sh.closePath();
  const geo = new THREE.ExtrudeGeometry(sh, { depth: 0.05, bevelEnabled: true, bevelSize: 0.018, bevelThickness: 0.012, bevelSegments: 2 }); const uv = geo.attributes.uv, p = geo.attributes.position; for (let i = 0; i < p.count; i++) uv.setXY(i, (p.getX(i) + w / 2) / w, (p.getY(i) + h / 2) / h);
  const m = new THREE.Mesh(geo, [new THREE.MeshStandardMaterial({ map: tex(simTex(col, num)), roughness: 0.4, emissive: 0xffffff, emissiveMap: tex(simTex(col, num)), emissiveIntensity: 0.22 }), std(col, { roughness: 0.4 })]); m.position.z = -0.025; G.add(m); G.scale.setScalar(s); G.userData.s = s; parent.add(G); return G; }
function mkPhone(parent, { s = 1, col = '#1B1D24', tray = '#A3A7AB', simCol = PAL.accent } = {}) { const G = new THREE.Group(); G.scale.setScalar(s); parent.add(G);
  G.add(new THREE.Mesh(new RoundedBoxGeometry(1.74, 3.6, 0.2, 6, 0.1), new THREE.MeshPhysicalMaterial({ color: new THREE.Color(col), metalness: 0.5, roughness: 0.28, clearcoat: 1, clearcoatRoughness: 0.12 })));
  const [c, g] = cv(520, 1130), T0 = tex(c), scr = new THREE.Mesh(new THREE.PlaneGeometry(1.58, 3.43), new THREE.MeshBasicMaterial({ map: T0, toneMapped: false, color: 0xd6d6d6 })); scr.position.z = 0.102; G.add(scr);
  const tr = new THREE.Group(); G.add(tr); const tb = new THREE.Mesh(new RoundedBoxGeometry(0.62, 0.44, 0.06, 3, 0.02), std(tray, { metalness: 0.75, roughness: 0.3 })); tb.position.x = -0.31; tr.add(tb); const lip = new THREE.Mesh(new RoundedBoxGeometry(0.07, 0.5, 0.13, 3, 0.02), std(tray, { metalness: 0.75, roughness: 0.3 })); tr.add(lip); tr.position.set(0.87, 0.95, 0);
  const sm = mkSim(tr, { col: simCol, s: 0.36 }); sm.rotation.z = Math.PI / 2; sm.position.set(-0.32, 0, 0.045);
  return Object.assign(G, { ui: { g, T0, key: null }, tray: tr, traySim: sm, setTray: (k) => (tr.position.x = 0.87 + 0.62 * k) }); }
function paint(P, key, fn) { if (P.ui.key === key) return; P.ui.key = key; const g = P.ui.g; g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.clearRect(0, 0, 520, 1130); fn(g); P.ui.T0.needsUpdate = true; }
const B = (g, x, y, w, h, r, c) => { g.fillStyle = c; g.beginPath(); g.roundRect(x, y, w, h, r); g.fill(); };
const TX2 = (g, s, x, y, z, c = PAL.ink, al = 'left', w = 800) => { g.font = `${w} ${z}px Baloo`; g.fillStyle = c; g.textAlign = al; g.textBaseline = 'alphabetic'; g.fillText(s, x, y); };
function chatUI(g, { name = 'Chat', n = 4, grey = 0, col = COL.chat, q = 0, num = '' } = {}) { g.fillStyle = '#EFE7D8'; g.fillRect(0, 0, 520, 1130); B(g, 0, 0, 520, 170, 0, col); g.fillStyle = 'rgba(255,255,255,0.9)'; g.beginPath(); g.arc(76, 108, 38, 0, TAU); g.fill(); TX2(g, name, 134, num ? 100 : 124, 50, '#fff'); if (num) TX2(g, num, 134, 146, 34, 'rgba(255,255,255,0.85)', 'left', 600);
  const M0 = [[0, 'Khana khaya?', 300], [1, 'Haan mummy', 280], [0, 'Photo bhejo', 280], [1, 'Abhi bheja', 260], [0, 'Accha', 170], [1, 'Good night', 280]]; for (let i = 0; i < Math.min(n, 6); i++) { const [me, s, w] = M0[i], y = 214 + i * 132, x = me ? 492 - w : 28; B(g, x, y, w, 96, 26, me ? '#CDEBC2' : '#fff'); TX2(g, s, x + 24, y + 62, 40); if (me) { g.strokeStyle = col; g.lineWidth = 5; g.beginPath(); g.moveTo(x + w - 46, y + 76); g.lineTo(x + w - 38, y + 84); g.lineTo(x + w - 22, y + 66); g.stroke(); } }
  B(g, 24, 1030, 390, 74, 37, '#fff'); g.fillStyle = col; g.beginPath(); g.arc(462, 1067, 38, 0, TAU); g.fill();
  if (grey > 0) { g.globalAlpha = 0.82 * grey; g.fillStyle = '#4A4844'; g.fillRect(0, 0, 520, 1130); g.globalAlpha = grey; if (q) TX2(g, '?', 260, 700, 440, PAL.cream, 'center'); g.globalAlpha = 1; } }
function tileTex(col, letter, label, dark) { const [c, g] = cv(400, 400); g.fillStyle = col; g.fillRect(0, 0, 400, 400); g.fillStyle = 'rgba(255,255,255,0.13)'; g.beginPath(); g.moveTo(0, 0); g.lineTo(260, 0); g.lineTo(0, 300); g.fill(); const k = dark ? PAL.ink : '#fff'; if (letter === 'chat') { B(g, 90, 70, 220, 160, 50, '#fff'); g.beginPath(); g.moveTo(130, 210); g.lineTo(120, 272); g.lineTo(190, 226); g.fill(); g.fillStyle = col; for (const x of [150, 200, 250]) { g.beginPath(); g.arc(x, 150, 14, 0, TAU); g.fill(); } } else TX2(g, letter, 200, 232, 210, k, 'center'); let z = 62; g.font = `800 ${z}px Baloo`; while (g.measureText(label).width > 360) g.font = `800 ${--z}px Baloo`; TX2(g, label, 200, 344, z, k, 'center'); return c; }
function mkTile(parent, col, letter, label, s = 0.8, dark = false) { const G = new THREE.Group(); G.add(new THREE.Mesh(new RoundedBoxGeometry(1, 1, 0.22, 5, 0.1), std(col, { roughness: 0.4 }))); const f = new THREE.Mesh(new THREE.PlaneGeometry(0.86, 0.86), new THREE.MeshBasicMaterial({ map: tex(tileTex(col, letter, label, dark)), toneMapped: false, color: 0xdadada })); f.position.z = 0.113; G.add(f); G.scale.setScalar(s); G.userData.s = s; parent.add(G); return G; }
function mkCard(parent, w, h, px, py, drawIn, { basic = true, back = '#8a6a4a' } = {}) { const G = new THREE.Group(), [c, g] = cv(px, py); drawIn(g, px, py); G.add(new THREE.Mesh(new RoundedBoxGeometry(w, h, 0.07, 3, 0.03), std(back))); const m = new THREE.Mesh(new THREE.PlaneGeometry(w * 0.985, h * 0.985), basic ? new THREE.MeshBasicMaterial({ map: tex(c), toneMapped: false, color: 0xd4d4d4 }) : new THREE.MeshStandardMaterial({ map: tex(c), roughness: 0.8 })); m.position.z = 0.037; G.add(m); parent.add(G); return G; }
const vis = (o, k) => { o.visible = k > 0.005; return o; };
const pop = (o, k, s0 = o.userData.s || 1) => { o.visible = k > 0.005; o.scale.setScalar(Math.max(0.001, s0 * bk(k))); };
const coinG = () => new THREE.CylinderGeometry(0.17, 0.17, 0.045, 28);
function coinTex() { const [c, g] = cv(128, 128); g.fillStyle = COL.gold; g.fillRect(0, 0, 128, 128); g.strokeStyle = '#8A5E12'; g.lineWidth = 8; g.beginPath(); g.arc(64, 64, 50, 0, TAU); g.stroke(); g.fillStyle = '#6E4A0C'; g.font = '800 82px Baloo'; g.textAlign = 'center'; g.fillText('₹', 64, 92); return c; }

function mkThug(parent) { const G = new THREE.Group(); parent.add(G); const hood = std('#3A2C52', { roughness: 0.85 }), dark = std('#17121F', { roughness: 0.9 }), skin = std('#B9814F', { roughness: 0.7 });
  const pts = [[0, 0], [0.78, 0], [0.82, 0.35], [0.74, 0.95], [0.5, 1.35], [0.3, 1.5], [0, 1.52]].map(([x, y]) => new THREE.Vector2(x, y)); const body = new THREE.Mesh(new THREE.LatheGeometry(pts, 40), hood); body.scale.z = 0.75; G.add(body);
  const H = new THREE.Group(); H.position.y = 1.86; G.add(H); const hd = new THREE.Mesh(new THREE.SphereGeometry(0.56, 40, 28), hood); hd.scale.set(1, 1.08, 1); H.add(hd); const tip = new THREE.Mesh(new THREE.ConeGeometry(0.3, 0.5, 28), hood); tip.position.set(0, 0.6, -0.12); tip.rotation.x = -0.45; H.add(tip);
  const fc = new THREE.Mesh(new THREE.SphereGeometry(0.47, 36, 24), skin); fc.scale.set(0.96, 1, 0.62); fc.position.z = 0.32; H.add(fc); const mk = new THREE.Mesh(new RoundedBoxGeometry(0.86, 0.27, 0.2, 4, 0.09), dark); mk.position.set(0, 0.1, 0.55); H.add(mk);
  G.eyes = [-1, 1].map((d) => { const e = new THREE.Mesh(new THREE.SphereGeometry(0.095, 20, 14), new THREE.MeshBasicMaterial({ color: 0xf6f0e0 })); e.scale.z = 0.5; e.position.set(d * 0.19, 0.11, 0.64); H.add(e); const p = new THREE.Mesh(new THREE.SphereGeometry(0.045, 14, 10), new THREE.MeshBasicMaterial({ color: 0x120c0a })); p.position.set(0, 0, 0.09); e.add(p); e.userData.p = p; return e; });
  const gr = new THREE.Mesh(new THREE.TorusGeometry(0.15, 0.022, 8, 24, Math.PI * 0.9), dark); gr.rotation.z = Math.PI + 0.3; gr.position.set(0.04, -0.14, 0.6); H.add(gr); G.head = H;
  G.arms = [-1, 1].map((d) => { const a = new THREE.Group(); a.position.set(d * 0.6, 1.12, 0.1); const u = new THREE.Mesh(new THREE.CapsuleGeometry(0.17, 0.6, 6, 16), hood); u.position.y = -0.36; a.add(u); const h = new THREE.Mesh(new THREE.SphereGeometry(0.17, 20, 14), skin); h.position.y = -0.82; a.add(h); G.add(a); return a; }); return G; }

// ---------- OUTRO (x=280) ----------
function cardFront(k, hi, art) {                                     // OUR song card: Tapri orange, cream type, the official single cover
  const [c, g] = cv(700, 1000); g.fillStyle = PAL.accent; g.beginPath(); g.roundRect(0, 0, 700, 1000, 34); g.fill();
  for (let i = 0; i < 2600; i++) { g.fillStyle = `rgba(${hash(i) > 0.5 ? '255,235,210' : '60,25,10'},${0.04 * hash(i * 1.3)})`; g.fillRect(hash(i * 2.1) * 700, hash(i * 4.3) * 1000, 3, 3); }
  g.fillStyle = PAL.cream; g.textBaseline = 'alphabetic'; g.textAlign = 'left'; g.font = '700 50px Kalam'; g.fillText('Aaj ka soundtrack', 48, 74);
  const art0 = M.img('cover'); g.fillStyle = 'rgba(0,0,0,0.28)'; g.fillRect(56, 110, 604, 604); if (art0) g.drawImage(art0, 48, 100, 604, 604);   // the official single cover, unaltered
  g.font = '800 112px Baloo'; const W2 = ['I MUST', 'KNOW'], gap = 26, wa = W2.map((w) => g.measureText(w).width), sc = Math.min(1, 604 / (wa[0] + gap + wa[1]));
  W2.forEach((w, i) => { if (k > i) { g.save(); g.translate(48 + (i ? (wa[0] + gap) * sc : 0), 816); g.scale(sc, sc); g.fillStyle = hi === i ? PAL.ink : PAL.cream; g.fillText(w, 0, 0); g.restore(); } });
  g.font = '800 46px Baloo'; g.fillStyle = PAL.ink; if (art >= 1) g.fillText('VASU KAINTH', 50, 886); if (art >= 2) { g.fillText('× ANSH4SURE', 50, 944); }
  return c;
}
function cardBack() { const [c, g] = cv(700, 1000); g.fillStyle = PAL.board; g.beginPath(); g.roundRect(0, 0, 700, 1000, 34); g.fill(); g.strokeStyle = PAL.accent; g.lineWidth = 14; g.beginPath(); g.roundRect(20, 20, 660, 960, 24); g.stroke();
  g.fillStyle = PAL.chalk; g.textAlign = 'center'; g.font = '700 84px Kalam'; g.fillText('Aaj ka', 350, 360); g.fillText('gaana', 350, 460); g.font = '700 260px Kalam'; g.fillStyle = PAL.accentHi; g.fillText('?', 350, 740); LK.erode(g, 700, 1000, 13); return c; }
function drawOutroBoard(g, s, eq) {
  const X = 560; ct(g, 'Aaj ka', X, 330, 80, { k: clamp(s.oChalk * 3) }); ct(g, 'coding', X, 430, 92, { k: clamp(s.oChalk * 3 - 1) }); ct(g, 'soundtrack', X, 530, 88, { k: clamp(s.oChalk * 3 - 2), col: PAL.accentHi });
  if (s.oCredit > 0) { ct(g, 'Imustknow', X, 620, 56, { a: clamp(s.oCredit * 2) }); ct(g, 'Vasu Kainth × Ansh4sure', X, 672, 36, { weight: 400, col: PAL.chalkDim, a: clamp(s.oCredit * 2 - 0.5) }); }
  if (s.oEq > 0) for (let i = 0; i < 8; i++) {                         // a chalk equaliser: the real song's 8 bands (tools/song_env.py)
    const v = eq ? eq[i] : 0.2, h = 20 + 230 * v * clamp(s.oEq), x = X + 10 + i * 46; g.save(); g.fillStyle = i < 2 ? PAL.accent : PAL.chalk; g.globalAlpha = 0.85; g.fillRect(x, 960 - h, 30, h); g.restore(); }
}

export function init(times = {}) {
  TM = times; scene = WD.three().scene; Object.assign(WD.state, S12); ERODE = erodeMask();
  R.L = Object.fromEntries(WD.SETS.map((x) => [x, layer(x)])); const Bd = WD.BOARDS, steel = std('#B8BCC0', { metalness: 0.8, roughness: 0.3 });
  // HOOK
  { const h = (R.h = {}), P = Bd[0]; h.ph = mkPhone(P, { s: 1.0 }); h.sim = mkSim(P, { num: '98•••210', s: 0.95 }); const page = (d, m, c) => (g, w, H) => { g.fillStyle = '#F6E7CF'; g.fillRect(0, 0, w, H); g.fillStyle = c; g.fillRect(0, 0, w, 130); TX2(g, m, w / 2, 98, 92, '#fff', 'center'); TX2(g, d, w / 2, 420, 330, c === COL.red ? COL.red : PAL.ink, 'center'); };
    h.cal = new THREE.Group(); P.add(h.cal); h.cal1 = mkCard(h.cal, 1.35, 1.35, 512, 512, page('1', 'JAN 2027', COL.red)); h.cal0 = mkCard(h.cal, 1.35, 1.35, 512, 512, page('31', 'DEC 2026', '#6A5A48')); h.cal0.position.z = 0.09;
    h.tiles = [[COL.tele, 'T', 'Telegram'], [COL.sig, 'S', 'Signal'], [COL.snap, 'S', 'Snapchat', true]].map(([c, l, n, dk]) => mkTile(P, c, l, n, 0.82, dk)); }
  // RULE
  { const r = (R.r = {}), P = Bd[40]; r.ph = mkPhone(P, { s: 0.92 }); r.sim = mkSim(P, { num: '98•••210', s: 0.85 }); r.tiles = [[COL.tele, 'T', 'Telegram'], [COL.sig, 'S', 'Signal'], [COL.snap, 'S', 'Snapchat', true]].map(([c, l, n, dk]) => mkTile(P, c, l, n, 0.92, dk));
    r.ring = new THREE.Mesh(new THREE.TorusGeometry(1, 0.035, 10, 64), new THREE.MeshBasicMaterial({ color: 0x9be29f, transparent: true })); P.add(r.ring); }
  // WHY
  { const w = (R.w = {}), P = Bd[80]; w.th = mkThug(P); w.ph = mkPhone(P, { s: 0.42 }); w.sim = mkSim(P, { s: 0.5, col: '#7A4FB0' }); w.al = mkPhone(P, { s: 0.95 }); w.vic = [0, 1, 2].map((i) => mkPhone(P, { s: 0.36, col: ['#8E2F2A', '#2F5E8E', '#3E6E3A'][i] })); const ct0 = tex(coinTex()); w.coins = Array.from({ length: 14 }, () => { const c = new THREE.Mesh(coinG(), [std(COL.gold, { metalness: 0.5, roughness: 0.35 }), new THREE.MeshStandardMaterial({ map: ct0, roughness: 0.4, metalness: 0.2 }), new THREE.MeshStandardMaterial({ map: ct0, roughness: 0.4 })]); P.add(c); return c; });
    w.sack = new THREE.Mesh(new THREE.SphereGeometry(0.5, 28, 20), std('#A9824A', { roughness: 0.95 })); w.sack.scale.set(1, 0.95, 0.8); P.add(w.sack); const nk = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.3, 20, 1, true), std('#A9824A', { side: THREE.DoubleSide })); nk.rotation.x = Math.PI; nk.position.y = 0.55; w.sack.add(nk);
    w.mag = new THREE.Group(); P.add(w.mag); const rim = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.075, 14, 56), steel); w.mag.add(rim); const gl = new THREE.Mesh(new THREE.CircleGeometry(0.6, 48), new THREE.MeshBasicMaterial({ color: 0xcfe8f2, transparent: true, opacity: 0.22 })); w.mag.add(gl); const hn = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 0.95, 16), std(PAL.wood)); hn.position.set(0.78, -0.78, 0); hn.rotation.z = Math.PI / 4; w.mag.add(hn); }
  // OLD: the shop sign, then three steps
  { const o = (R.o = {}), P = Bd[120]; o.ph = mkPhone(P, { s: 0.85 }); const sg = (s0, c) => (g, w, H) => { g.fillStyle = c; g.fillRect(0, 0, w, H); g.strokeStyle = PAL.cream; g.lineWidth = 14; g.strokeRect(24, 24, w - 48, H - 48); TX2(g, s0, w / 2, H * 0.7, 230, PAL.cream, 'center'); }; o.sg = new THREE.Group(); P.add(o.sg); o.flip = new THREE.Group(); o.flip.position.y = -1.15; o.sg.add(o.flip); const a = mkCard(o.flip, 2.5, 1.15, 900, 414, sg('BAND', COL.red)); a.position.z = 0.04; const b = mkCard(o.flip, 2.5, 1.15, 900, 414, sg('CHALU', '#2F7A4A')); b.rotation.x = Math.PI; b.position.z = -0.04; for (const d of [-1, 1]) { const r = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.62, 8), steel); r.position.set(d * 0.95, -0.3, 0); o.sg.add(r); }
    const step = (i, c, lab) => { const G = new THREE.Group(); P.add(G); const hh = 0.55 + i * 0.42, bx = new THREE.Mesh(new RoundedBoxGeometry(1.12, hh, 0.95, 3, 0.05), std(c, { roughness: 0.6 })); bx.position.y = hh / 2; G.add(bx); const [cc, g] = cv(560, 200); TX2(g, String(i + 1), 60, 140, 130, PAL.cream, 'center'); let z = 74; g.font = `800 ${z}px Baloo`; while (g.measureText(lab).width > 420) g.font = `800 ${--z}px Baloo`; TX2(g, lab, 120, 126, z, PAL.cream); const pl = new THREE.Mesh(new THREE.PlaneGeometry(1.08, 0.386), new THREE.MeshBasicMaterial({ map: tex(cc), transparent: true, toneMapped: false })); pl.position.set(0, hh - 0.26, 0.482); G.add(pl); G.userData.h = hh; return G; };
    o.st = [step(0, '#B7862E', 'Notification'), step(1, '#B85C2E', 'Kuch rok'), step(2, '#A33A2C', 'Logout')];
    const gold = std(COL.gold, { metalness: 0.45, roughness: 0.35 }); const bell = new THREE.Group(); const bp = [[0, 0.62], [0.12, 0.6], [0.2, 0.45], [0.24, 0.2], [0.38, 0], [0.36, -0.03], [0, -0.03]].map(([x, y]) => new THREE.Vector2(x, y)); const bl = new THREE.Mesh(new THREE.LatheGeometry(bp, 32), gold); bl.position.y = -0.5; bell.add(bl); const cl0 = new THREE.Mesh(new THREE.SphereGeometry(0.09, 16, 12), gold); cl0.position.y = -0.56; bell.add(cl0); bell.position.set(0, 0.55 + 0.68, 0); o.st[0].add(bell); o.bell = bell;
    const lk = new THREE.Group(); const lb = new THREE.Mesh(new RoundedBoxGeometry(0.62, 0.5, 0.3, 3, 0.06), gold); lb.position.y = 0.27; lk.add(lb); const kh = new THREE.Mesh(new THREE.CircleGeometry(0.07, 20), new THREE.MeshBasicMaterial({ color: 0x2a1a0a })); kh.position.set(0, 0.28, 0.153); lk.add(kh); const sh = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.05, 12, 32, Math.PI), steel); sh.position.y = 0.52; lk.add(sh); o.shackle = sh; lk.position.y = 0.97; o.st[1].add(lk); o.lock = lk;
    const dr = new THREE.Group(); const fr = new THREE.Mesh(new THREE.BoxGeometry(0.72, 1.12, 0.08), std('#F6E7CF')); fr.position.set(0, 0.56, -0.06); dr.add(fr); const ho = new THREE.Mesh(new THREE.PlaneGeometry(0.58, 1.02), new THREE.MeshBasicMaterial({ color: 0x17110d })); ho.position.set(0, 0.52, -0.015); dr.add(ho); const pv = new THREE.Group(); pv.position.set(-0.29, 0.52, 0); const df = new THREE.Mesh(new THREE.BoxGeometry(0.58, 1.02, 0.05), std('#7A4A2A')); df.position.x = 0.29; pv.add(df); const kn = new THREE.Mesh(new THREE.SphereGeometry(0.04, 12, 10), gold); kn.position.set(0.5, 0, 0.05); pv.add(kn); dr.add(pv); dr.position.y = 1.39; o.st[2].add(dr); o.door = pv; }
  // NEW: signup phone + boom barrier; then the laptop
  { const n = (R.n = {}), P = Bd[160]; n.ph = mkPhone(P, { s: 0.98 }); n.bar = new THREE.Group(); P.add(n.bar); const post = new THREE.Mesh(new RoundedBoxGeometry(0.36, 2.1, 0.36, 3, 0.05), std('#D9A72C')); post.position.set(0, -1.05, 0); n.bar.add(post); n.arm = new THREE.Group(); n.arm.position.set(0, -0.12, 0.28); n.bar.add(n.arm); for (let i = 0; i < 8; i++) { const b = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.2, 0.1), std(i % 2 ? '#F6E7CF' : COL.red)); b.position.x = -0.2 - i * 0.4; n.arm.add(b); } const st = mkCard(n.arm, 0.72, 0.72, 256, 256, (g) => { g.fillStyle = COL.red; g.fillRect(0, 0, 256, 256); g.strokeStyle = PAL.cream; g.lineWidth = 34; g.lineCap = 'round'; g.beginPath(); g.moveTo(70, 70); g.lineTo(186, 186); g.moveTo(186, 70); g.lineTo(70, 186); g.stroke(); }); st.position.set(-1.75, 0, 0.1);
    n.lap = new THREE.Group(); P.add(n.lap); const base = new THREE.Mesh(new RoundedBoxGeometry(2.7, 0.12, 1.5, 3, 0.05), std('#A9ADB2', { metalness: 0.7, roughness: 0.35 })); n.lap.add(base); const kb = new THREE.Mesh(new THREE.PlaneGeometry(2.3, 0.75), std('#24262B')); kb.rotation.x = -Math.PI / 2; kb.position.set(0, 0.063, -0.15); n.lap.add(kb); n.lid = new THREE.Group(); n.lid.position.set(0, 0.06, -0.72); n.lap.add(n.lid); const ld = new THREE.Mesh(new RoundedBoxGeometry(2.7, 1.75, 0.09, 3, 0.04), std('#A9ADB2', { metalness: 0.7, roughness: 0.35 })); ld.position.y = 0.88; n.lid.add(ld);
    const [lc, lg] = cv(1040, 660); lg.fillStyle = '#EFE7D8'; lg.fillRect(0, 0, 1040, 660); B(lg, 0, 0, 1040, 84, 0, COL.chat); TX2(lg, 'Chat Web', 34, 60, 50, '#fff'); B(lg, 0, 84, 330, 576, 0, '#fff'); ['Mummy', 'Papa', 'Office'].forEach((s0, i) => { lg.fillStyle = ['#C8673A', '#3C8FD0', '#5B6BD6'][i]; lg.beginPath(); lg.arc(62, 156 + i * 118, 36, 0, TAU); lg.fill(); TX2(lg, s0, 118, 172 + i * 118, 44); }); [[0, 'File bhej do', 330], [1, 'Bhej di', 220], [0, 'Thanks', 210]].forEach(([me, s0, w], i) => { const x = me ? 1000 - w : 370, y = 130 + i * 140; B(lg, x, y, w, 100, 26, me ? '#CDEBC2' : '#fff'); TX2(lg, s0, x + 28, y + 66, 46); }); B(lg, 370, 570, 630, 66, 33, '#fff'); const ls = new THREE.Mesh(new THREE.PlaneGeometry(2.5, 1.58), new THREE.MeshBasicMaterial({ map: tex(lc), toneMapped: false, color: 0xd6d6d6 })); ls.position.set(0, 0.89, 0.05); n.lid.add(ls);
    n.ok = new THREE.Group(); P.add(n.ok); n.ok.add(new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.1, 40).rotateX(Math.PI / 2), std(COL.green, { roughness: 0.4 }))); for (const [x, y, l, a] of [[-0.12, -0.07, 0.24, -0.78], [0.08, 0.02, 0.42, 0.86]]) { const b = new THREE.Mesh(new RoundedBoxGeometry(l, 0.09, 0.05, 2, 0.02), new THREE.MeshBasicMaterial({ color: 0xffffff })); b.position.set(x, y, 0.08); b.rotation.z = a; n.ok.add(b); } }
  // SEND
  { const d = (R.d = {}), P = Bd[200]; d.ph = [mkPhone(P, { s: 0.72, col: '#7A2F4A' }), mkPhone(P, { s: 0.72, col: '#2F4A6A' })]; const tag = (s0, c) => (g, w, H) => { g.fillStyle = c; g.fillRect(0, 0, w, H); TX2(g, s0, w / 2, H * 0.72, 120, PAL.cream, 'center'); }; d.tag = [mkCard(P, 1.15, 0.42, 520, 190, tag('Mummy', '#A6405E')), mkCard(P, 1.15, 0.42, 520, 190, tag('Papa', '#2F6A9A'))]; d.old = mkSim(P, { col: '#77706A', num: 'purana', s: 0.8 }); d.q = [0, 1].map(() => mkCard(P, 0.5, 0.5, 200, 200, (g) => { g.fillStyle = PAL.accent; g.fillRect(0, 0, 200, 200); TX2(g, '?', 100, 156, 180, PAL.cream, 'center'); }));
    d.vid = [0, 1].map(() => mkCard(P, 0.62, 0.86, 320, 440, (g) => { g.fillStyle = PAL.accent; g.fillRect(0, 0, 320, 440); g.fillStyle = PAL.cream; g.beginPath(); g.moveTo(110, 130); g.lineTo(110, 300); g.lineTo(240, 215); g.closePath(); g.fill(); TX2(g, 'Tapri', 160, 398, 60, PAL.cream, 'center'); })); }
  // CTA
  { const c = (R.c = {}), P = Bd[240]; c.ph = mkPhone(P, { s: 0.98 }); c.sims = [mkSim(P, { num: 'SIM 1', s: 0.85 }), mkSim(P, { num: 'SIM 2', col: '#2F6A9A', s: 0.85 })]; const items = ['Account kis SIM par?', 'SIM isi phone mein?', 'Mummy-Papa ka bhi?']; const [lc, lg] = cv(640, 560); c.lg = lg; c.lt = tex(lc); c.items = items; c.key = null; c.list = new THREE.Group(); P.add(c.list); c.list.add(new THREE.Mesh(new RoundedBoxGeometry(1.95, 1.7, 0.06, 3, 0.03), std('#8a6a4a'))); const pl = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 1.66), new THREE.MeshBasicMaterial({ map: c.lt, toneMapped: false, color: 0xd8d8d8 })); pl.position.z = 0.034; c.list.add(pl); }
  // OUTRO: the card hangs on the board (a nail), front = our design, back = chalk "Aaj ka gaana ?"
  R.card = new THREE.Group(); R.card.position.set(-0.35, 1.75, WD.BZ + 0.14); WD.BOARDS[280].add(R.card);
  R.cardFrontC = cv(700, 1000); R.cardFrontT = tex(R.cardFrontC[0]); R.cardKey = null;
  const cf = new THREE.Mesh(new THREE.PlaneGeometry(1.82, 2.6), new THREE.MeshStandardMaterial({ map: R.cardFrontT, roughness: 0.7, transparent: true })); cf.position.z = 0.006; R.card.add(cf);
  const cb = new THREE.Mesh(new THREE.PlaneGeometry(1.82, 2.6), new THREE.MeshStandardMaterial({ map: tex(cardBack()), roughness: 0.8, transparent: true })); cb.rotation.y = Math.PI; cb.position.z = -0.006; R.card.add(cb);
  const nail = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.12, 12), steel); nail.rotation.x = Math.PI / 2; nail.position.set(-0.35, 3.12, WD.BZ + 0.1); WD.BOARDS[280].add(nail);
  // a turntable on the counter; the record's label = a square crop of the release artwork
  R.tt = new THREE.Group(); R.tt.position.set(0.6, -1.62, 0.45); R.tt.rotation.y = -0.12; WD.BOARDS[280].add(R.tt);
  R.tt.add(new THREE.Mesh(new RoundedBoxGeometry(2.0, 0.26, 1.6, 3, 0.05), new THREE.MeshStandardMaterial({ color: 0x4a3122, roughness: 0.6 })));
  const plat = new THREE.Mesh(new THREE.CylinderGeometry(0.72, 0.72, 0.05, 64), new THREE.MeshStandardMaterial({ color: 0x8a8f96, metalness: 0.8, roughness: 0.3 })); plat.position.set(-0.2, 0.15, 0); R.tt.add(plat);
  R.vinyl = new THREE.Group(); R.vinyl.position.set(-0.2, 0.19, 0); R.tt.add(R.vinyl);
  { const [lc, lg] = cv(512, 512); lg.fillStyle = '#111114'; lg.fillRect(0, 0, 512, 512); lg.strokeStyle = 'rgba(255,255,255,0.06)'; lg.lineWidth = 2; for (let r = 120; r < 256; r += 6) { lg.beginPath(); lg.arc(256, 256, r, 0, TAU); lg.stroke(); }
    lg.save(); lg.beginPath(); lg.arc(256, 256, 104, 0, TAU); lg.clip(); const im = M.img('cover'); if (im) lg.drawImage(im, 152, 152, 208, 208); else { lg.fillStyle = PAL.accent; lg.fill(); } lg.restore();
    lg.fillStyle = '#ddd'; lg.beginPath(); lg.arc(256, 256, 6, 0, TAU); lg.fill();
    const top = new THREE.MeshStandardMaterial({ map: tex(lc), roughness: 0.35 }), side = new THREE.MeshStandardMaterial({ color: 0x111114, roughness: 0.35 });
    R.vinyl.add(new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.68, 0.02, 72), [side, top, side])); }
  R.arm = new THREE.Group(); R.arm.position.set(0.7, 0.22, -0.55); R.tt.add(R.arm); const armM = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.04, 1.0), steel); armM.position.set(0, 0, 0.5); R.arm.add(armM); R.arm.rotation.y = 0.5;

  FXQ.chalkDust(TM.dust1 ?? 1e9, [0, 0.4, 0.6], { w: 1.6, seed: 3 }); FXQ.chalkDust(TM.dust2 ?? 1e9, [159.6, -0.3, 0.7], { w: 2.0, seed: 9, count: 60 });
  WD.hooks.push(update);
}
export const setEnv = (e) => (ENV = e);
const eqAt = (t) => { if (!ENV || TM.outroEnd == null) return null; const st = ENV.drop + (t - TM.outroEnd), f = Math.round(st * ENV.fps); return f >= 0 && f < ENV.bands.length ? ENV.bands[f] : null; };
export const kickAt = (t) => { if (!ENV || TM.outroEnd == null) return 0; const st = ENV.drop + (t - TM.outroEnd), f = Math.round(st * ENV.fps); return f >= 0 && f < ENV.kick.length ? ENV.kick[f] : 0; };


const near = (camX, x) => Math.abs(camX - x) < 12;
const q = (v, n = 100) => Math.round(v * n);
const V = (o, x, y, z, rx = 0, ry = 0, rz = 0) => { o.position.set(x, y, z); o.rotation.set(rx, ry, rz); return o; };

function upHook(t) { const h = R.h, A = TM.A, tTo = A(0, 'to') - 0.05, tBand = A(0, 'band'), tJ = Math.max(A(0, '1-january') - 0.08, tBand + 0.5), tN = A(0, 'aur') - 0.05, out = A(0, 'nikaali');
  const j = io(kk(t, tJ - 0.35, 0.5)), g0 = kk(t, tBand - 0.12, 0.25), sh = Math.sin(t * 60) * 0.03 * (1 - kk(t, tBand, 0.4)) * (t > tBand ? 1 : 0);
  V(h.ph, lerp(0.32, 0.72, j) + sh, 0.18 + 0.02 * Math.sin(t * 1.7), 0.2, -0.03, lerp(-0.42, 0.24, io(kk(t, 0.1, tTo))) + 0.05 * Math.sin(t * 0.9), 0.02); h.ph.setTray(lerp(0.75, 1, eo(kk(t, 0, 0.35))) * (1 - io(kk(t, tTo + 0.1, 0.35)))); h.ph.traySim.visible = false;
  paint(h.ph, [q(g0, 10), t > tBand].join(), (g) => chatUI(g, { name: 'Chat', n: 5, grey: g0, q: 1 }));
  // the SIM leaves the tray, arcs up past the lens and hangs beside the phone; on the calendar beat it drops out of frame
  const u = eo(kk(t, 0, out + 0.25)), v = io(kk(t, tJ - 0.35, 0.45)); vis(h.sim, 1 - v); V(h.sim, lerp(1.6, -0.78, u) - 1.8 * v, lerp(1.1, 0.95, u) + 0.75 * Math.sin(Math.PI * u) + 0.05 * Math.sin(t * 2.3), lerp(0.45, 1.25, Math.sin(Math.PI * u * 0.9)) + 0.25, 0.1 * Math.sin(t * 1.9), lerp(2.6, 0.32, u) + 0.12 * Math.sin(t * 1.5), lerp(1.57, 0.12, u));
  const c = kk(t, tJ - 0.25, 0.5); vis(h.cal, c); V(h.cal, -0.72, 1.45 + 3.2 * drop(c), 0.6, 0, 0.16 + 0.04 * Math.sin(t * 2), -0.05 + 0.05 * Math.sin(t * 5) * (1 - kk(t, tJ, 1))); const f = kk(t, tJ + 0.22, 0.42); h.cal0.rotation.x = -2.9 * ei(f) * 1; h.cal0.position.set(0, 0.67 - 0.67 * Math.cos(2.9 * ei(f)) + 0.0, 0.09 + 0.67 * Math.sin(2.9 * ei(f))); h.cal0.visible = f < 0.98;
  h.tiles.forEach((o, i) => { const k = kk(t, tN + 0.1 + i * 0.2, 0.42); vis(o, k); o.scale.setScalar(o.userData.s * (0.6 + 0.4 * bk(k))); V(o, -0.92 + i * 0.92, -0.78 + 2.6 * drop(k), 0.95 + 0.05 * i, 0, -0.2 + 0.2 * i, 0.05 * Math.sin(t * 3 + i) * (1 - k)); }); }
function upRule(t) { const r = R.r, A = TM.A, a = A(1, 'jis') - 0.1, tN = A(1, 'number'), tS = A(1, 'sim') - 0.05, tP = A(1, 'phone') + 0.05, tT = [A(1, 'telegram'), A(1, 'signal'), A(1, 'snapchat')], tA = A(1, 'aur') - 0.1;
  const inn = kk(t, tS, tP - tS), u = io(inn), lk = kk(t, tP, 0.18), away = io(kk(t, tA - 0.1, 0.5)); const nud = 0.07 * Math.sin(Math.PI * kk(t, tP + 0.12, 0.25)); V(r.ph, lerp(0.42, 0.05, away) - nud, lerp(0.1, 0.72, away), lerp(0.2, -0.45, away), 0, lerp(-0.3, 0, away) + 0.05 * Math.sin(t), 0.02); r.ph.setTray(1 - eo(lk)); r.ph.traySim.visible = inn >= 1;
  paint(r.ph, [t > tN - 0.05, t > tP + 0.1].join(), (g) => { chatUI(g, { name: 'Chat', n: 3, num: '98••• ••210' }); if (t > tN - 0.05) { B(g, 36, 640, 448, 130, 30, t > tP + 0.1 ? COL.green : '#fff'); TX2(g, '98••• ••210', 260, 726, 62, t > tP + 0.1 ? '#fff' : PAL.ink, 'center'); } if (t > tP + 0.1) TX2(g, 'SIM mil gayi', 260, 870, 60, '#2F7A4A', 'center'); });
  const T0 = r.ph.position, sx = T0.x + 0.92 * (0.87 + 0.3), sy = T0.y + 0.92 * 0.95; vis(r.sim, inn < 1 ? 1 : 0); const e = eo(kk(t, a, 0.5)), ant = 0.18 * Math.sin(Math.PI * clamp(inn * 4)) * (inn < 0.25 ? 1 : 0); V(r.sim, lerp(lerp(-3, -0.85, e), sx, u) - ant, lerp(1.35, sy, u) + 0.55 * Math.sin(Math.PI * u) + 0.05 * Math.sin(t * 2), lerp(0.7, 0.35, u) + 0.8 * Math.sin(Math.PI * u), 0, lerp(0.35, 0, u), lerp(0.1, 1.57, u)); r.sim.scale.setScalar(lerp(0.85, 0.36, u));
  const rg = kk(t, tP + 0.12, 0.6); vis(r.ring, rg > 0 && rg < 1 ? 1 : 0); r.ring.position.set(sx - 0.1, sy, 0.5); r.ring.scale.setScalar(0.15 + 0.6 * eo(rg)); r.ring.material.opacity = 1 - rg;
  r.tiles.forEach((o, i) => { const k = kk(t, tT[i] - 0.18, 0.45); vis(o, k); V(o, -0.96 + i * 0.96, -0.82 + 3.0 * drop(k), 1.0, 0, -0.18 + 0.18 * i, 0.06 * Math.sin(t * 9) * (1 - kk(t, tT[i], 0.6)) * (k > 0.5 ? 1 : 0)); }); }
function upWhy(t) { const w = R.w, A = TM.A, a = A(2, 'wajah') - 0.1, tTh = A(2, 'thag') - 0.25, tAc = A(2, 'account'), tX = A(2, 'hataakar') - 0.15, tL = A(2, 'logon') - 0.1, tP = A(2, 'aur') - 0.05, tE = A(2, 'aate', 0, 'e');
  const al = kk(t, a, 0.4), ao = ei(kk(t, tTh - 0.05, 0.3)), aw = t > A(2, 'fraud') - 0.1; vis(w.al, al * (1 - ao)); V(w.al, 0.05 + (aw ? 0.03 * Math.sin(t * 55) : 0), 0.1 - 3 * (1 - bk(al)) - 4 * ao, 0.2, 0, -0.16 + 0.3 * al, 0.03); paint(w.al, String(aw), (g) => { chatUI(g, { name: 'Anjaan number', n: 0, col: aw ? COL.red : '#6A6459' }); B(g, 28, 230, 420, 110, 28, '#fff'); TX2(g, 'Bank se bol raha hoon', 50, 300, 37); B(g, 28, 370, 300, 110, 28, '#fff'); TX2(g, 'OTP batao', 56, 442, 52); if (aw) { B(g, 40, 560, 440, 300, 36, COL.red); TX2(g, '₹22,000', 260, 690, 110, '#fff', 'center'); TX2(g, 'kat gaye', 260, 800, 80, '#fff', 'center'); } });
  const rise = bk(kk(t, tTh, 0.45)), duck = io(kk(t, tP + 0.25, 0.35)); const peek = 0.5 * io(kk(t, tE - 0.15, 0.3)); const X = 0.42; V(w.th, X, lerp(-4.6, -1.95, rise) - 2.9 * duck + 1.15 * peek, -0.35, 0, 0.1 * Math.sin(t * 1.3), 0.03 * Math.sin(t * 6)); const look = t < tX ? 0 : t < tL ? 1 : t < tP ? -1 : Math.sin(t * 7); w.th.eyes.forEach((e) => { e.userData.p.position.x = 0.035 * look; e.scale.y = Math.abs((t * 0.37) % 1) < 0.03 ? 0.15 : 1; }); w.th.head.rotation.set(0.06, 0.22 * look, 0.05 * Math.sin(t * 2.2));
  const fl = kk(t, tX, 0.18) * (1 - kk(t, tX + 0.3, 0.3)); w.th.arms[1].rotation.set(-1.25, 0, 0.35 + 1.5 * fl); w.th.arms[0].rotation.set(-1.35 - 0.15 * Math.sin(t * 14) * (t > tL && t < tP ? 1 : 0), 0, -0.25);
  const show = kk(t, tTh + 0.15, 0.3); vis(w.ph, show * (1 - duck)); V(w.ph, X - 0.48, w.th.position.y + 1.62 + 0.03 * Math.sin(t * 5), 0.95, -0.12, 0.1, 0.06); paint(w.ph, [t > tAc - 0.1, t > tL].join(), (g) => { chatUI(g, { name: t > tAc - 0.1 ? 'Naya account' : 'Chat', n: t > tL ? 2 : 0, col: '#7A4FB0' }); if (t > tAc - 0.1 && t < tL) { g.fillStyle = COL.green; g.beginPath(); g.arc(260, 560, 150, 0, TAU); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 40; g.lineCap = 'round'; g.beginPath(); g.moveTo(190, 565); g.lineTo(245, 625); g.lineTo(340, 500); g.stroke(); } if (t > tL) TX2(g, '₹ ₹ ₹', 260, 760, 150, COL.red, 'center'); });
  const s1 = kk(t, tTh + 0.35, Math.max(0.3, tAc - tTh - 0.45)), s2 = kk(t, tX + 0.08, 0.75); const si = io(s1); vis(w.sim, t < tTh + 0.2 ? 0 : s1 < 1 ? 1 : t > tX && s2 < 1 ? 1 : 0); if (s1 < 1) V(w.sim, lerp(-1.5, X - 0.1, si), lerp(1.6, 0.15, si) + 0.4 * Math.sin(Math.PI * si), 1.15, 0, 0.3, lerp(0.2, 1.5, si)); else V(w.sim, X - 0.1 + 2.2 * s2, 0.2 + 3.4 * s2 - 4.6 * s2 * s2, 1.15 + 0.6 * s2, s2 * 5, s2 * 3, 1.5 + s2 * 9);
  w.vic.forEach((p, i) => { const k = kk(t, tL - 0.1 + i * 0.12, 0.35); vis(p, k); const buzz = t > tL + 0.2 && t < tP + 0.3 ? Math.sin(t * 50 + i) * 0.015 : 0; V(p, -1.18 + buzz, 1.95 - i * 1.18 + (1 - bk(k)) * 0.6, 0.35, 0, 0.35, 0.06 - 0.06 * i); paint(p, String(t > tL + 0.5 + i * 0.15), (g) => { const z = t > tL + 0.5 + i * 0.15; g.fillStyle = z ? '#3A1512' : '#EFE7D8'; g.fillRect(0, 0, 520, 1130); TX2(g, z ? '₹0' : ['₹9,000', '₹4,500', '₹22k'][i], 260, 620, z ? 240 : 150, z ? '#FF7A5A' : PAL.ink, 'center'); }); });
  vis(w.sack, kk(t, tL - 0.15, 0.2) * (1 - duck)); const swl = 1 + 0.25 * kk(t, tL + 0.3, 1) + 0.05 * Math.sin(t * 20) * (t > tL + 0.4 && t < tP ? 1 : 0); w.sack.scale.set(swl, 0.95 * swl, 0.8 * swl); w.sack.position.set(1.15, -1.25 - 1.6 * duck, 0.75);
  w.coins.forEach((c, i) => { const u = kk(t, tL + 0.12 + i * 0.075, 0.62); vis(c, u > 0 && u < 1 ? 1 : 0); const y0 = 1.95 - (i % 3) * 1.18; V(c, lerp(-1.1, 1.2, u), lerp(y0, -0.75, u) + 0.9 * Math.sin(Math.PI * u) * (0.6 + 0.5 * hash(i)), 0.6 + 0.6 * Math.sin(Math.PI * u), 1.57 + u * 6 + i, u * 4, 0); });
  const m = kk(t, tP - 0.05, 0.4), mk = t - tP; vis(w.mag, m); V(w.mag, lerp(-2.6, 0, eo(m)) + 0.95 * Math.sin(mk * 3.1) * eo(m) + 0.1, 0.75 + 0.35 * Math.cos(mk * 2.3), 1.35, 0, 0, 0.12 * Math.sin(mk * 3)); }
function upOld(t) { const o = R.o, A = TM.A, a = A(3, 'par') - 0.1, tB = A(3, 'band') - 0.1, tNa = A(3, 'nahi') - 0.05, tS = A(3, 'sim') - 0.1, T3 = [A(3, 'notification') - 0.2, A(3, 'kuch') - 0.15, A(3, 'logout') - 0.25];
  const inn = kk(t, a, 0.5), up = ei(kk(t, tS, 0.35)); vis(o.sg, inn * (1 - up)); const swg = Math.sin((t - a) * 6) * 0.16 * Math.exp(-(t - a) * 1.4) + 0.12 * Math.sin((t - tNa) * 8) * (t > tNa ? Math.exp(-(t - tNa) * 2.2) : 0); V(o.sg, 0, 2.5 + 2.4 * drop(inn) + 3 * up, 0.5, swg * 0.6, 0, swg); o.flip.rotation.x = Math.PI * bk(kk(t, tNa - 0.05, 0.5)) + 0.1 * Math.sin(t * 40) * (t > tB && t < tNa ? 1 : 0);
  const pi = kk(t, tS + 0.05, 0.4), po = ei(kk(t, T3[0] - 0.1, 0.3)); vis(o.ph, pi * (1 - po)); V(o.ph, lerp(3, -0.1, eo(pi)) - 4 * po, 0.25, 0.2, 0, -0.25 + 0.04 * Math.sin(t * 2), 0.03 * Math.sin(t * 38) * (t > A(3, 'nahi', 1) && t < A(3, 'nahi', 1) + 0.35 ? 1 : 0)); o.ph.setTray(eo(kk(t, tS + 0.3, 0.3))); o.ph.traySim.visible = false; paint(o.ph, String(t > A(3, 'nahi', 1)), (g) => { chatUI(g, { name: 'Chat', n: 2 }); g.save(); g.translate(165, 540); g.strokeStyle = COL.red; g.lineWidth = 12; g.setLineDash([26, 18]); simPath(g, 0, 0, 190, 250); g.stroke(); g.restore(); TX2(g, '?', 260, 735, 190, COL.red, 'center'); if (t > A(3, 'nahi', 1)) TX2(g, 'SIM kahan hai?', 260, 900, 62, COL.red, 'center'); });
  o.st.forEach((s, i) => { const k = kk(t, T3[i], 0.42), y = CTOP + 0.02 - 3 * (1 - bk(k)); vis(s, k); V(s, -1.14 + i * 1.14, y, 0.42, 0, 0, 0); const on = t > T3[i] && (i === 2 || t < T3[i + 1]); s.position.z = lerp(0.42, 0.62, on ? eo(k) : 1 - kk(t, T3[Math.min(2, i + 1)], 0.3)); });
  const rb = t - T3[0] - 0.3; o.bell.rotation.z = rb > 0 ? 0.42 * Math.sin(rb * 22) * Math.exp(-rb * 1.5) : 0; const lk = kk(t, T3[1] + 0.35, 0.18); o.shackle.position.y = 0.52 + 0.17 * (1 - ei(lk)); o.lock.rotation.z = 0.1 * Math.sin(t * 40) * (lk > 0 && lk < 1 ? 1 : 0); o.door.rotation.y = -1.9 * bk(kk(t, T3[2] + 0.35, 0.55)); }
function upNew(t) { const n = R.n, A = TM.A, a = A(4, 'haan') - 0.1, tNo = A(4, 'nahi') - 0.12, tL = A(4, 'aur') - 0.1, tW = A(4, 'whatsapp') - 0.05, tC = A(4, 'chalta') - 0.05; const go = io(kk(t, tL, 0.5)), e = eo(kk(t, a, 0.5));
  V(n.ph, -0.05 - 3.6 * go, lerp(-0.5, 0.12, e), 0.05, 0, 0.12 * Math.sin(t * 1.1), 0.02 + 0.05 * Math.sin(t * 45) * (t > tNo + 0.2 && t < tNo + 0.45 ? 1 : 0)); n.ph.setTray(1); n.ph.traySim.visible = false; const pr = kk(t, a + 0.2, tNo - a);
  paint(n.ph, [q(pr, 24), t > tNo + 0.2].join(), (g) => { const no = t > tNo + 0.2; g.fillStyle = no ? '#F3D9CF' : '#EFE7D8'; g.fillRect(0, 0, 520, 1130); B(g, 0, 0, 520, 170, 0, no ? COL.red : COL.chat); TX2(g, 'Naya account', 40, 118, 62, '#fff'); B(g, 40, 260, 440, 110, 26, '#fff'); TX2(g, '98••• ••210', 70, 334, 58); g.save(); g.translate(170, 460); g.strokeStyle = no ? COL.red : '#8A8174'; g.lineWidth = 12; g.setLineDash([26, 18]); simPath(g, 0, 0, 180, 240); g.stroke(); g.restore(); TX2(g, no ? '×' : '?', 260, 640, 190, no ? COL.red : '#8A8174', 'center'); B(g, 40, 800, 440, 56, 28, 'rgba(23,17,13,0.15)'); B(g, 40, 800, Math.max(56, 440 * 0.72 * pr), 56, 28, no ? COL.red : COL.chat); TX2(g, no ? 'SIM nahi mili' : 'SIM dhoond rahe...', 260, 950, 56, no ? COL.red : PAL.ink, 'center'); });
  const f = kk(t, tNo - 0.08, 0.3), bn = f >= 1 ? 0.1 * Math.abs(Math.sin((t - tNo - 0.22) * 15)) * Math.exp(-(t - tNo - 0.22) * 7) : 0; V(n.bar, 1.42 + 3.4 * go + (1 - e) * 2, 0.28, 0.75); n.arm.rotation.z = -(1.35 * (1 - ei(f)) + bn);
  const l = kk(t, tL + 0.05, 0.55); vis(n.lap, l); V(n.lap, lerp(4.4, 0.15, eo(l)), CTOP + 0.09, 0.4, 0, -0.12 + 0.05 * Math.sin(t), 0); n.lid.rotation.x = lerp(1.5, -0.2, bk(kk(t, tL + 0.4, 0.5))); const ok = kk(t, tC, 0.4); pop(n.ok, ok, 1.05); V(n.ok, 1.05, 0.72, 0.75, 0, -0.1, 0.12 * Math.sin(t * 8) * (1 - kk(t, tC, 1))); }
function upSend(t) { const d = R.d, A = TM.A, a = A(5, 'aaj') - 0.1, tM = A(5, 'mummy-papa') - 0.1, tO = A(5, 'puraane') - 0.15, tV = A(5, 'ye') - 0.1, tB = A(5, 'bhej') - 0.1; d.ph.forEach((p, i) => { const k = kk(t, a + i * 0.14, 0.45), got = kk(t, tB + 0.38 + i * 0.12, 0.25), hop = 0.14 * Math.sin(Math.PI * got); V(p, i ? 0.92 : -0.72, 0.38 + hop - 3.4 * (1 - bk(k)), 0.1, 0, (i ? -0.22 : 0.22) + 0.04 * Math.sin(t * 1.4 + i), i ? -0.03 : 0.03); paint(p, String(got > 0.4), (g) => { chatUI(g, { name: i ? 'Papa' : 'Mummy', n: got > 0.4 ? 1 : 4, num: '99••• ••' + (i ? '481' : '305') }); if (got > 0.4) { B(g, 90, 380, 340, 420, 34, PAL.accent); g.fillStyle = PAL.cream; g.beginPath(); g.moveTo(210, 500); g.lineTo(210, 680); g.lineTo(350, 590); g.closePath(); g.fill(); } });
    const tk = kk(t, tM + i * 0.16, 0.35); vis(d.tag[i], tk); V(d.tag[i], p.position.x, 2.02 + 0.9 * (1 - bk(tk)), 0.3, 0, 0, (i ? -0.05 : 0.05) + 0.03 * Math.sin(t * 3 + i)); const qk = kk(t, tO + 0.25 + i * 0.12, 0.35) * (1 - kk(t, tV, 0.2)); pop(d.q[i], qk); V(d.q[i], p.position.x + (i ? 0.18 : -0.18), 1.3, 0.5, 0, 0, 0.18 * Math.sin(t * 7 + i)); });
  const u = kk(t, tO, 0.5), o = ei(kk(t, tV - 0.1, 0.35)); vis(d.old, u * (1 - o)); V(d.old, 0.1, 0.15 + 3 * drop(u) + 0.05 * Math.sin(t * 3) - 3 * o, 1.2, 0, 0.6 * Math.sin(t * 2.2), -0.12); d.vid.forEach((v, i) => { const k = kk(t, tV, 0.35), f = io(kk(t, tB, 0.5 + i * 0.1)); vis(v, k * (f < 1 ? 1 : 0)); const P = d.ph[i].position; v.scale.setScalar(lerp(1.25, 0.8, f) * bk(k)); V(v, lerp(0.1 + (i ? 0.03 : -0.03), P.x, f), lerp(-0.15, P.y, f) + 0.7 * Math.sin(Math.PI * f), lerp(1.3 - i * 0.02, 0.35, f) + 0.4 * Math.sin(Math.PI * f), 0, (i ? 1 : -1) * 6.28 * f, 0.05 * Math.sin(t * 6)); }); }
function upCta(t) { const c = R.c, A = TM.A, a = A(6, 'aur') - 0.1, t1 = A(6, 'pehli') - 0.1, t2 = A(6, 'doosri') - 0.1, tC = A(6, 'comment') - 0.1, tK = A(6, 'checklist') - 0.15; const mv = io(kk(t, tC, 0.45)), e = bk(kk(t, a, 0.45)); V(c.ph, lerp(0.2, 0.75, mv), lerp(-3, 0.35, e), lerp(0, -0.3, mv), 0, 0.1 * Math.sin(t * 1.2) - 0.18 * mv, 0.02); const sel = t < t1 ? 0 : t < t2 ? 1 : t < tC ? 2 : 0; paint(c.ph, String(sel), (g) => { g.fillStyle = '#EFE7D8'; g.fillRect(0, 0, 520, 1130); B(g, 0, 0, 520, 170, 0, COL.chat); TX2(g, 'Account ki SIM', 40, 116, 60, '#fff'); [1, 2].forEach((n) => { const y = 260 + (n - 1) * 250, on = sel === n; B(g, 40, y, 440, 200, 36, on ? COL.green : '#fff'); TX2(g, 'SIM ' + n, 80, y + 128, 90, on ? '#fff' : PAL.ink); g.lineWidth = 12; g.strokeStyle = on ? '#fff' : '#A79C8A'; g.beginPath(); g.arc(410, y + 100, 34, 0, TAU); g.stroke(); if (on) { g.fillStyle = '#fff'; g.beginPath(); g.arc(410, y + 100, 18, 0, TAU); g.fill(); } }); TX2(g, sel ? '' : '?', 260, 1000, 260, PAL.accent, 'center'); });
  c.sims.forEach((s, i) => { const k = kk(t, [t1, t2][i] - 0.05, 0.4), out = ei(kk(t, tC, 0.35)); vis(s, k * (1 - out)); const hot = t > [t1, t2][i] && (i === 1 || t < t2) ? 1 : 0; V(s, (i ? 1.0 : -0.82) * (1 + out), 0.75 - i * 0.5 + 2.4 * (1 - eo(k)) + 0.06 * Math.sin(t * 2.4 + i * 2), 1.0 + 0.3 * hot, 0, (i ? -0.35 : 0.35) + 6.28 * (1 - eo(k)), i ? -0.12 : 0.12); });
  const k = kk(t, tK, 0.45); vis(c.list, k); V(c.list, -0.42, 1.75 + 2.6 * (1 - bk(k)), 0.75, 0, 0.12, 0.04 + 0.02 * Math.sin(t * 2)); const n = Math.floor(kk(t, tK + 0.3, 0.9) * 3.01), key = String(n); if (c.key !== key) { c.key = key; const g = c.lg; g.fillStyle = PAL.cream; g.fillRect(0, 0, 640, 560); TX2(g, 'SIM CHECKLIST', 40, 98, 74, PAL.accent); c.items.forEach((s, i) => { const y = 200 + i * 124; g.strokeStyle = PAL.ink; g.lineWidth = 7; g.strokeRect(40, y - 52, 58, 58); TX2(g, s, 124, y, 50); if (n > i) { g.strokeStyle = '#2F7A4A'; g.lineWidth = 14; g.lineCap = 'round'; g.beginPath(); g.moveTo(50, y - 26); g.lineTo(66, y - 8); g.lineTo(108, y - 62); g.stroke(); } }); c.lt.needsUpdate = true; } }

function chalk(t) { const A = TM.A, L = R.L, w = (at, d = 0.45) => kk(t, at, d); const on = (x) => near(WD.three().camera.position.x, x);
  if (on(40)) { const k = w(A(1, 'phone') + 0.2), s = w(A(1, 'jis') + 0.1, 0.6), f = 1 - w(A(1, 'aur') - 0.15, 0.2), p = w(A(1, 'yahi')); redraw(L[40], [q(k), q(s), q(f), q(p)].join(), (g) => { ct(g, 'SIM + phone', 550, 250, 96, { k: s, a: f, align: 'center' }); ct(g, 'saath-saath', 550, 340, 78, { k, col: PAL.accentHi, a: f, align: 'center' }); ct(g, 'Source: PIB, 12 Dec 2026', 550, 215, 44, { align: 'center', weight: 400, a: p }); }); }
  if (on(80)) { const k = w(A(2, 'fraud') - 0.1), f = 1 - w(A(2, 'logon') - 0.3, 0.2), z = w(A(2, 'pakad'), 0.4); redraw(L[80], [q(k), q(f), q(z)].join(), (g) => { ct(g, 'Online fraud', 550, 235, 100, { k, col: PAL.accentHi, a: f, align: 'center' }); ct(g, 'kahan gaya?', 590, 400, 84, { k: z, align: 'center' }); }); }
  if (on(120)) { const k = w(A(3, 'sim') + 0.05, 0.6), f = 1 - w(A(3, 'kuch') - 0.3, 0.2), e = w(A(3, 'logout') + 0.15, 0.4); redraw(L[120], [q(k), q(f), q(e)].join(), (g) => { ct(g, 'SIM nahi mili?', 550, 235, 96, { k, a: f, align: 'center' }); ct(g, 'dheere-dheere', 550, 300, 100, { k: e, align: 'center', col: PAL.accentHi }); }); }
  if (on(160)) { const k = w(A(4, '1-january') - 0.05), f = 1 - w(A(4, 'aur') - 0.1, 0.2), l = w(A(4, 'laptop'), 0.5); redraw(L[160], [q(k), q(f), q(l)].join(), (g) => { ct(g, '1 Jan se', 550, 235, 104, { k, a: f, col: PAL.accentHi, align: 'center' }); ct(g, 'Laptop par', 550, 330, 108, { k: l, align: 'center' }); ct(g, 'chalta rahega', 550, 440, 92, { k: clamp(l * 2 - 1), col: PAL.accentHi, align: 'center' }); }); }
  if (on(200)) { const k = w(A(5, 'aaj') - 0.05), f = 1 - w(A(5, 'puraane') - 0.3, 0.2), b = w(A(5, 'bhej') - 0.1); redraw(L[200], [q(k), q(f), q(b)].join(), (g) => { ct(g, 'Aaj hi check', 550, 205, 104, { k, a: f, align: 'center' }); ct(g, 'BHEJO', 550, 215, 150, { k: b, col: PAL.accentHi, align: 'center' }); }); }
  if (on(240)) { const k = w(A(6, 'kis') - 0.15, 0.6), f = 1 - w(A(6, 'comment') - 0.1, 0.2); redraw(L[240], [q(k), q(f)].join(), (g) => { ct(g, 'Kis SIM par?', 550, 235, 104, { k, a: f, align: 'center' }); }); } }
function update(t, s, camera) {
  const cx = camera.position.x, L = R.L; for (const x of WD.SETS) L[x].m.visible = near(cx, x); chalk(t);
  if (near(cx, 0)) upHook(t); if (near(cx, 40)) upRule(t); if (near(cx, 80)) upWhy(t); if (near(cx, 120)) upOld(t); if (near(cx, 160)) upNew(t); if (near(cx, 200)) upSend(t); if (near(cx, 240)) upCta(t);
  if (near(cx, 280)) {
    const eq = s.oEq > 0 ? eqAt(t) : null;
    redraw(L[280], [q(s.oChalk), q(s.oCredit), q(s.oEq), eq ? eq.map((v) => q(v, 20)).join('') : ''].join(), (g) => drawOutroBoard(g, s, eq));
    const ck = [Math.round(s.mTitle), s.mHi, Math.round(s.mArt)].join();
    if (ck !== R.cardKey) { R.cardKey = ck; const c = cardFront(s.mTitle, s.mHi, Math.round(s.mArt)), dst = R.cardFrontC[1]; dst.clearRect(0, 0, 700, 1000); dst.drawImage(c, 0, 0); R.cardFrontT.needsUpdate = true; }
    const kc = clamp(s.mCard); R.card.visible = kc > 0.01; R.card.scale.setScalar((0.7 + 0.3 * eo(kc)) * (1 - 0.3 * eo(s.mSlide))); R.card.position.set(-0.35 - 0.85 * eo(s.mSlide), 1.75 + (1 - eo(kc)) * 0.4 + 0.2 * eo(s.mSlide), WD.BZ + 0.14);
    R.card.rotation.y = Math.PI * (1 - clamp(s.mFlip)) + Math.sin(t * 1.1) * 0.03; R.card.rotation.z = Math.sin(t * 0.9) * 0.012;
    const kt = clamp(s.oTT); R.tt.visible = kt > 0.01; R.tt.scale.setScalar(Math.max(0.001, 0.6 + 0.4 * eo(kt))); R.vinyl.rotation.y = -t * 3.49 * kt; R.arm.rotation.y = 0.5 - 0.28 * eo(kt);
  }
}
