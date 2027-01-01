// ep08 "Views ka asli hisaab" topic scenes, built into the v2 world at their own x positions (shader transitions cut between them).
//   B1 x=300  FIRST FRAME: a film strip whose frame #1 lights "+1 VIEW"; a 24 AUG card; a green 30-second stream bar
//   B2 x=340  FEED + HOVER: a Shorts feed swiping past (+1 per card), a thumbnail grid where the cursor's hover autoplays (+1),
//             the rest stay grey "IMPRESSION"
//   C  x=380  ENGAGED: a tap ripple + a timer ring past the first seconds; the card turns gold; ₹ coins + a retention line
//   D  x=420  TV: a living-room TV, four people on a sofa (backs to us), the count goes +1 -> ≈ +4
//   E  x=460  FAKE: a wall of the same video open in 30 tabs, red X sweep, the tabs drop out, the counter freezes "VERIFYING"
// CTA (x=160) and the soundtrack turntable (x=200) come from scenes2.js.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import * as WD from './world.js';
import * as T2 from './textures2.js';
import * as M from './media.js';
const TAU = Math.PI * 2;
const hash = (i) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const cv = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };
const tex = (c) => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
const basic = (c, o = {}) => new THREE.MeshBasicMaterial({ map: tex(c), transparent: true, toneMapped: false, ...o });
const std = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.5, ...o });
const plane = (w, h, m) => new THREE.Mesh(new THREE.PlaneGeometry(w, h), m);
let scene; const R = {};
function add(o, x, y, z, p) { o.position.set(x, y, z); (p || scene).add(o); return o; }
const lbl = (txt, col, o = {}) => basic(T2.label(txt, col, { w: 768, h: 256, font: '400 100px Bungee', ...o }));

export const S8 = { b1O: 0, stripK: 0, frame1: 0, augO: 0, barO: 0, barK: 0, stream: 0,
  feedO: 0, feedK: 0, gridO: 0, cursorK: 0, hoverK: 0, impO: 0,
  engO: 0, tapK: 0, ringK: 0, ringO: 1, gold: 0, coinK: 0, retK: 0,
  tvO: 0, coK: 0, fakeO: 0, xK: 0, dropK: 0, freeze: 0, gtaO: 0, rafO: 0 };

// ---------- textures ----------
const PALS = [['#FF4F9A', '#3a0c2a'], ['#5FE3FF', '#08243a'], ['#F7C531', '#3a2a06'], ['#8DFF6A', '#0e3010'], ['#FF7A3A', '#3a1606'], ['#B48CFF', '#1e0f3a']];
function feedCard(i) {                                              // a generic vertical short: gradient, a big glyph, a title bar, side buttons
  const [c, g] = cv(270, 480), [a, b] = PALS[i % PALS.length], gr = g.createLinearGradient(0, 0, 270, 480); gr.addColorStop(0, b); gr.addColorStop(1, '#05060c');
  g.fillStyle = gr; g.beginPath(); g.roundRect(0, 0, 270, 480, 28); g.fill(); g.strokeStyle = a; g.lineWidth = 5; g.stroke();
  g.font = '400 120px Bungee'; g.textAlign = 'center'; g.fillStyle = a; g.shadowColor = a; g.shadowBlur = 30; g.fillText(['♪', '⚡', '★', '◆', '▲', '●'][i % 6], 135, 250); g.shadowBlur = 0;
  g.fillStyle = 'rgba(246,231,207,0.85)'; g.fillRect(24, 400, 150, 14); g.fillRect(24, 424, 100, 10);
  for (let k = 0; k < 3; k++) { g.beginPath(); g.arc(238, 250 + k * 56, 16, 0, TAU); g.fill(); }
  return c;
}
function thumb(i, on) {                                             // a 16:9 thumbnail: grey when only seen, lit when hovered
  const [c, g] = cv(480, 270), [a, b] = PALS[(i + 2) % PALS.length]; g.fillStyle = on ? b : '#14161e'; g.beginPath(); g.roundRect(0, 0, 480, 270, 22); g.fill();
  g.strokeStyle = on ? a : '#3a3e4a'; g.lineWidth = 6; g.stroke(); g.fillStyle = on ? a : '#2a2e3a'; g.font = '400 110px Bungee'; g.textAlign = 'center'; g.fillText(['♪', '⚡', '★', '◆', '▲', '●', '✦', '■', '♥'][i % 9], 240, 175);
  g.fillStyle = on ? '#F6E7CF' : '#3a3e4a'; g.beginPath(); g.moveTo(205, 95); g.lineTo(205, 175); g.lineTo(275, 135); g.closePath(); g.globalAlpha = on ? 0.9 : 0; g.fill(); g.globalAlpha = 1;
  return c;
}
function frameTile(n, lit) {                                        // a film frame with sprocket holes and a frame number
  const [c, g] = cv(256, 400); g.fillStyle = '#0c0c10'; g.fillRect(0, 0, 256, 400); g.fillStyle = '#2a2a33'; for (let y = 14; y < 400; y += 44) { g.fillRect(10, y, 22, 26); g.fillRect(224, y, 22, 26); }
  const gr = g.createLinearGradient(0, 40, 0, 360); gr.addColorStop(0, lit ? '#3a2a06' : '#141824'); gr.addColorStop(1, lit ? '#7a5208' : '#0a0c14'); g.fillStyle = gr; g.fillRect(44, 30, 168, 340);
  g.strokeStyle = lit ? '#F7C531' : '#2a2e3a'; g.lineWidth = lit ? 8 : 4; g.strokeRect(44, 30, 168, 340); g.font = '400 64px Bungee'; g.textAlign = 'center'; g.fillStyle = lit ? '#F7C531' : '#3a3e4a'; g.fillText('#' + n, 128, 220);
  return c;
}
function tabWin(i) {                                                // a browser tab window playing the same video
  const [c, g] = cv(320, 220); g.fillStyle = '#1a1c26'; g.beginPath(); g.roundRect(0, 0, 320, 220, 16); g.fill(); g.fillStyle = '#2a2e3c'; g.fillRect(0, 0, 320, 34);
  g.fillStyle = '#FF5A4A'; g.beginPath(); g.arc(18, 17, 6, 0, TAU); g.fill(); g.fillStyle = '#F7C531'; g.beginPath(); g.arc(36, 17, 6, 0, TAU); g.fill();
  g.fillStyle = '#3a3e4c'; g.beginPath(); g.roundRect(60, 9, 150, 16, 8); g.fill(); g.fillStyle = '#0c0d14'; g.fillRect(12, 44, 296, 164);
  g.fillStyle = '#5FE3FF'; g.beginPath(); g.moveTo(140, 90); g.lineTo(140, 160); g.lineTo(196, 125); g.closePath(); g.fill(); g.fillStyle = '#FF4F9A'; g.fillRect(12, 200, 140 + (i % 5) * 20, 6);
  return c;
}
function xMark() { const [c, g] = cv(256, 256); g.strokeStyle = '#FF3A3A'; g.lineWidth = 34; g.lineCap = 'round'; g.shadowColor = '#FF3A3A'; g.shadowBlur = 30; g.beginPath(); g.moveTo(50, 50); g.lineTo(206, 206); g.moveTo(206, 50); g.lineTo(50, 206); g.stroke(); return c; }
function cursor() { const [c, g] = cv(128, 160); g.fillStyle = '#F6E7CF'; g.strokeStyle = '#17110D'; g.lineWidth = 8; g.beginPath(); g.moveTo(10, 8); g.lineTo(10, 130); g.lineTo(42, 100); g.lineTo(66, 150); g.lineTo(88, 140); g.lineTo(64, 92); g.lineTo(108, 92); g.closePath(); g.stroke(); g.fill(); return c; }
function coin() { const [c, g] = cv(256, 256); const gr = g.createRadialGradient(100, 90, 10, 128, 128, 124); gr.addColorStop(0, '#FFE58A'); gr.addColorStop(1, '#B8860B'); g.fillStyle = gr; g.beginPath(); g.arc(128, 128, 120, 0, TAU); g.fill();
  g.strokeStyle = '#8A6408'; g.lineWidth = 10; g.beginPath(); g.arc(128, 128, 98, 0, TAU); g.stroke(); g.fillStyle = '#7A5404'; g.font = '800 140px Baloo'; g.textAlign = 'center'; g.fillText('₹', 128, 178); return c; }
function plusOne(txt, col) { const [c, g] = cv(512, 200); g.font = '400 120px Bungee'; g.textAlign = 'center'; g.fillStyle = col; g.shadowColor = col; g.shadowBlur = 36; g.fillText(txt, 256, 150); return c; }
function tvScreen(img) { const [c, g] = cv(640, 360); const gr = g.createLinearGradient(0, 0, 640, 360); gr.addColorStop(0, '#221030'); gr.addColorStop(1, '#0a1428'); g.fillStyle = gr; g.fillRect(0, 0, 640, 360);
  if (img) { g.drawImage(img, 230, 40, 180, 180); } g.fillStyle = '#F6E7CF'; g.font = '400 40px Bungee'; g.textAlign = 'center'; g.fillText('FILLET MIGNION', 320, 270); g.fillStyle = '#FF4F9A'; g.fillRect(60, 320, 380, 8); g.fillStyle = '#3a3e4c'; g.fillRect(440, 320, 140, 8); return c; }

export function init(TIMES) {
  scene = WD.three().scene; Object.assign(WD.state, S8);
  // ---------- B1: first frame ----------
  R.b1 = add(new THREE.Group(), 300, 0, 0);
  R.frames = []; for (let k = 0; k < 9; k++) { const m = add(plane(1.0, 1.56, basic(frameTile(k + 1, false))), (k - 1) * 1.08, 0.9, 0, R.b1); m.userData.lit = basic(frameTile(k + 1, true)); m.userData.dim = m.material; R.frames.push(m); }
  R.f1Plus = add(plane(1.6, 0.62, basic(plusOne('+1 VIEW', '#F7C531'), { depthWrite: false })), -1.08, -0.5, 0.5, R.b1);
  R.aug = add(plane(1.5, 0.5, lbl('24 AUG 2026', '#5FE3FF')), 1.3, 1.95, 0.6, R.b1);
  R.barBg = add(new THREE.Mesh(new RoundedBoxGeometry(4.6, 0.36, 0.2, 4, 0.08), std(0x1a1c26, { metalness: 0.4 })), 0, -1.35, 0, R.b1);
  R.barFill = add(new THREE.Mesh(new THREE.BoxGeometry(1, 0.26, 0.22), new THREE.MeshStandardMaterial({ color: 0x1ed760, emissive: 0x1ed760, emissiveIntensity: 0.9 })), -2.25, -1.35, 0.02, R.b1);
  R.barMark = add(new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.7, 0.24), new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false })), 0.75, -1.35, 0.05, R.b1);
  R.barLbl = add(plane(1.3, 0.43, lbl('30 SEC', '#1ED760')), 0.75, -0.75, 0.2, R.b1);
  R.streamPlus = add(plane(1.9, 0.62, basic(plusOne('+1 STREAM', '#1ED760'), { depthWrite: false })), 1.6, -2.15, 0.3, R.b1);
  // ---------- B2: feed + hover ----------
  R.b2 = add(new THREE.Group(), 340, 0, 0);
  R.feed = []; for (let k = 0; k < 7; k++) R.feed.push(add(new THREE.Mesh(new RoundedBoxGeometry(1.35, 2.4, 0.05, 3, 0.06), [std(0x101016), std(0x101016), std(0x101016), std(0x101016), basic(feedCard(k)), std(0x101016)]), -1.15, 0, 0, R.b2));
  R.feedPlus = [0, 1, 2].map(() => add(plane(1.3, 0.5, basic(plusOne('+1', '#F7C531'), { depthWrite: false })), 0, 0, 0.4, R.b2));
  R.grid = add(new THREE.Group(), 1.15, 0.2, -0.3, R.b2); R.grid.rotation.y = -0.18;
  R.tiles = []; for (let k = 0; k < 9; k++) { const m = add(plane(1.02, 0.574, basic(thumb(k, false))), ((k % 3) - 1) * 1.12, (1 - Math.floor(k / 3)) * 0.68, 0, R.grid); m.userData.on = basic(thumb(k, true)); m.userData.off = m.material; R.tiles.push(m); }
  R.cursor = add(plane(0.32, 0.4, basic(cursor(), { depthWrite: false })), 0, 0, 0.2, R.grid);
  R.hovPlus = add(plane(1.1, 0.42, basic(plusOne('+1 VIEW', '#5FE3FF'), { depthWrite: false })), 0, 0.75, 0.3, R.grid);
  R.imp = add(plane(1.9, 0.63, lbl('IMPRESSION', '#9AA0AE', { sub: 'sirf dikha · view nahi' })), 0, -1.12, 0.4, R.grid);
  // ---------- C: engaged ----------
  R.c = add(new THREE.Group(), 380, 0, 0);
  R.engCard = add(new THREE.Mesh(new RoundedBoxGeometry(1.4, 2.5, 0.07, 4, 0.08), [std(0x101016), std(0x101016), std(0x101016), std(0x101016), basic(feedCard(1)), std(0x101016)]), -0.7, 0.3, 0, R.c);
  R.goldRim = add(plane(1.56, 2.66, new THREE.MeshBasicMaterial({ color: 0xf7c531, transparent: true, opacity: 0, toneMapped: false })), -0.7, 0.3, -0.05, R.c);
  R.tap = add(new THREE.Mesh(new THREE.RingGeometry(0.2, 0.26, 48), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, toneMapped: false, depthWrite: false })), -0.7, 0.0, 0.1, R.c);
  R.ringGeo = new THREE.TorusGeometry(0.62, 0.07, 10, 96); R.ring = add(new THREE.Mesh(R.ringGeo, new THREE.MeshBasicMaterial({ color: 0x5fe3ff, toneMapped: false })), 1.2, 0.85, 0.2, R.c); R.ring.rotation.z = Math.PI / 2;
  R.ringBg = add(new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.035, 8, 96), new THREE.MeshBasicMaterial({ color: 0x2a2e3a })), 1.2, 0.85, 0.15, R.c);
  R.ringLbl = add(plane(1.3, 0.43, lbl('KUCH SEC', '#5FE3FF')), 1.2, -0.05, 0.3, R.c);
  R.engLbl = add(plane(1.75, 0.58, lbl('ENGAGED VIEW', '#F7C531')), -0.45, -1.3, 0.5, R.c);
  R.coins = []; const cm = basic(coin()); for (let k = 0; k < 9; k++) R.coins.push(add(plane(0.5, 0.5, cm), 0, 0, 0.3, R.c));
  const pts = []; for (let k = 0; k <= 40; k++) { const u = k / 40; pts.push(new THREE.Vector3(0.2 + u * 2.2, -0.6 + 1.3 * Math.exp(-u * 1.4) + 0.08 * Math.sin(u * 14), 0.3)); }
  R.lineGeo = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 80, 0.03, 6); R.line = add(new THREE.Mesh(R.lineGeo, new THREE.MeshBasicMaterial({ color: 0x8dff6a, toneMapped: false })), 0, 0, 0, R.c);
  R.lineLbl = add(plane(1.5, 0.5, lbl('RETENTION', '#8DFF6A')), 1.6, 0.35, 0.35, R.c);
  // ---------- D: TV co-viewing ----------
  R.d = add(new THREE.Group(), 420, 0, 0);
  R.tv = add(new THREE.Mesh(new RoundedBoxGeometry(4.2, 2.5, 0.16, 4, 0.06), std(0x0c0c10, { metalness: 0.5, roughness: 0.3 })), 0, 1.4, -1.2, R.d);
  R.tvC = cv(640, 360); R.tvTex = null; R.tvScr = add(plane(3.96, 2.26, new THREE.MeshBasicMaterial({ color: 0xbfbfbf, toneMapped: false })), 0, 1.4, -1.11, R.d);
  R.tvGlow = new THREE.PointLight(0xa070ff, 0, 9, 1.4); R.tvGlow.position.set(0, 1.2, 0.5); R.d.add(R.tvGlow);
  R.sofa = add(new THREE.Mesh(new RoundedBoxGeometry(4.4, 0.8, 1.1, 4, 0.2), std(0x3a2418)), 0, -1.55, 1.6, R.d);
  R.ppl = [-1.5, -0.5, 0.5, 1.5].map((x, k) => { const p = new THREE.Group(); const sil = std(0x0a0a10, { roughness: 0.9 });
    p.add(add(new THREE.Mesh(new THREE.CapsuleGeometry(0.33, 0.55, 6, 16), sil), 0, -0.55, 0)); p.add(add(new THREE.Mesh(new THREE.SphereGeometry(0.27 - (k === 2 ? 0.05 : 0), 20, 16), sil), 0, 0.12, 0));
    return add(p, x, -0.55 + (k === 2 ? -0.12 : 0), 1.35, R.d); });
  R.coLbl = add(plane(2.0, 0.66, lbl('≈ +4 VIEWS', '#B48CFF', { sub: 'andaaza · TV co-viewing' })), 0.9, 0.55, 0.2, R.d);
  // ---------- E: fake plays ----------
  R.e = add(new THREE.Group(), 460, 0, 0);
  R.tabs = []; for (let k = 0; k < 30; k++) { const c = k % 6, r = Math.floor(k / 6); R.tabs.push(add(plane(0.9, 0.62, basic(tabWin(k))), (c - 2.5) * 0.98, (2 - r) * 0.72 + 0.6, -hash(k) * 0.4, R.e)); }
  R.xm = basic(xMark(), { depthWrite: false }); R.xs = R.tabs.map((tb) => add(plane(0.5, 0.5, R.xm), tb.position.x, tb.position.y, tb.position.z + 0.05, R.e));
  R.frz = add(plane(2.6, 0.87, lbl('VERIFYING…', '#9EE7FF', { bg: 'rgba(10,30,44,0.9)', sub: 'count freeze' })), 0, -0.55, 0.5, R.e);
  // ---------- outro date cards (beside the turntable at x=200) ----------
  R.gta = add(plane(2.2, 0.73, lbl('GTA VI · 19 NOV', '#FF4F9A', { sub: 'pehle aaya' })), 199.55, 2.2, 1.2);
  R.raf = add(plane(2.2, 0.73, lbl('RAFTAAR · 20 NOV', '#F7C531', { sub: 'naya gaana baad mein' })), 200.6, 1.2, 1.2);
  WD.hooks.push(update);
}

function update(t, s) {
  for (const [m, k, r] of [[R.gta, s.gtaO, -0.12], [R.raf, s.rafO, 0.12]]) { m.visible = k > 0.01; m.material.opacity = clamp(k); m.scale.setScalar(0.6 + 0.4 * clamp(k)); m.rotation.set(0, r, (1 - clamp(k)) * 0.4); }
  // B1
  R.b1.visible = s.b1O > 0.01;
  if (R.b1.visible) {
    R.frames.forEach((m, k) => { const u = clamp(s.stripK * 9 - k); m.position.x = (k - 1) * 1.08 - s.stripK * 0.0; m.scale.setScalar(Math.max(0.001, u) * (k === 0 ? 1 + 0.12 * s.frame1 : 1)); m.material = k === 0 && s.frame1 > 0.5 ? m.userData.lit : m.userData.dim; m.position.z = k === 0 ? 0.25 * s.frame1 : 0; });
    R.f1Plus.visible = s.frame1 > 0.01; R.f1Plus.material.opacity = clamp(s.frame1); R.f1Plus.position.y = -0.35 - 0.25 * clamp(s.frame1); R.f1Plus.scale.setScalar(0.6 + 0.4 * clamp(s.frame1 * 1.5));
    R.aug.visible = s.augO > 0.01; R.aug.material.opacity = clamp(s.augO); R.aug.rotation.x = (1 - clamp(s.augO)) * 1.2;
    const bo = clamp(s.barO); [R.barBg, R.barFill, R.barMark, R.barLbl].forEach((o) => (o.visible = bo > 0.01)); R.barBg.scale.setScalar(Math.max(0.001, bo));
    const fw = Math.max(0.001, 4.5 * clamp(s.barK)); R.barFill.scale.x = fw; R.barFill.position.x = -2.25 + fw / 2; R.barLbl.material.opacity = bo;
    R.barMark.material.color.setHex(s.barK > 0.664 ? 0x1ed760 : 0xffffff);
    R.streamPlus.visible = s.stream > 0.01; R.streamPlus.material.opacity = clamp(s.stream); R.streamPlus.scale.setScalar(0.6 + 0.4 * clamp(s.stream * 1.5));
  }
  // B2
  R.b2.visible = s.feedO > 0.01 || s.gridO > 0.01;
  if (R.b2.visible) {
    const sp = s.feedK;                                                // cards travel up, one swipe = 2.6 units
    R.feed.forEach((m, k) => { const y = ((k * 2.6 - sp * 2.6) % (7 * 2.6) + 7 * 2.6) % (7 * 2.6) - 3 * 2.6; m.position.set(-1.15, -y, -Math.abs(y) * 0.12); m.visible = s.feedO > 0.01 && Math.abs(y) < 5; m.scale.setScalar(Math.max(0.001, clamp(s.feedO)) * (1 - Math.min(0.15, Math.abs(y) * 0.05))); });
    R.feedPlus.forEach((p, j) => { const ph = sp - Math.floor(sp) , n = Math.floor(sp) - j; const age = (sp - Math.floor(sp)) + j; p.visible = s.feedO > 0.5 && sp > j + 0.4 && age < 1.2; p.position.set(-0.3 + j * 0.05, 0.6 + age * 0.9, 0.5); p.material.opacity = clamp(1.2 - age) * clamp(s.feedO); });
    R.grid.visible = s.gridO > 0.01; R.grid.scale.setScalar(Math.max(0.001, clamp(s.gridO)));
    const hv = 4; R.tiles.forEach((m, k) => { const on = k === hv && s.hoverK > 0.5; m.material = on ? m.userData.on : m.userData.off; m.scale.setScalar(k === hv ? 1 + 0.18 * clamp(s.hoverK) : 1 - 0.06 * clamp(s.impO)); m.position.z = k === hv ? 0.15 * clamp(s.hoverK) : 0; });
    const cx = 1.5 - 1.5 * clamp(s.cursorK), cy = -1.0 + 1.0 * clamp(s.cursorK); R.cursor.position.set(cx + 0.12, cy - 0.12, 0.3); R.cursor.visible = s.cursorK > 0.01;
    R.hovPlus.visible = s.hoverK > 0.5; R.hovPlus.material.opacity = clamp((s.hoverK - 0.5) * 2); R.hovPlus.position.y = 0.55 + 0.3 * clamp(s.hoverK);
    R.imp.visible = s.impO > 0.01; R.imp.material.opacity = clamp(s.impO); R.imp.scale.setScalar(0.7 + 0.3 * clamp(s.impO));
  }
  // C
  R.c.visible = s.engO > 0.01;
  if (R.c.visible) {
    R.c.scale.setScalar(Math.max(0.001, clamp(s.engO)));
    R.tap.visible = s.tapK > 0.01 && s.tapK < 1; R.tap.scale.setScalar(0.5 + s.tapK * 3); R.tap.material.opacity = 1 - s.tapK;
    R.ring.geometry.setDrawRange(0, Math.floor(R.ringGeo.index.count * clamp(s.ringK) / 6) * 6); R.ring.visible = R.ringBg.visible = R.ringLbl.visible = s.ringO > 0.01; R.ringLbl.material.opacity = clamp(s.ringO); R.ring.material.color.setHex(s.ringK > 0.99 ? 0xf7c531 : 0x5fe3ff);
    R.goldRim.material.opacity = 0.9 * clamp(s.gold); R.engLbl.material.opacity = clamp(s.gold) * (1 - clamp(s.retK * 4)); R.engLbl.visible = R.engLbl.material.opacity > 0.01; R.engLbl.scale.setScalar(0.7 + 0.3 * clamp(s.gold));
    R.coins.forEach((m, k) => { const u = clamp(s.coinK * 1.6 - k * 0.07); m.visible = u > 0 && u < 1; m.position.set(-1.9 + hash(k) * 2.6, 3.2 - u * 4.6, 0.6 + hash(k + 3) * 0.4); m.rotation.y = u * 9 + k; });
    R.line.geometry.setDrawRange(0, Math.floor(R.lineGeo.index.count * clamp(s.retK) / 3) * 3); R.line.visible = s.retK > 0.01; R.lineLbl.visible = s.retK > 0.3; R.lineLbl.material.opacity = clamp((s.retK - 0.3) * 2);
  }
  // D
  R.d.visible = s.tvO > 0.01;
  if (R.d.visible) {
    if (!R.tvTex && M.img('cover')) { R.tvTex = tex(tvScreen(M.img('cover'))); R.tvScr.material.map = R.tvTex; R.tvScr.material.needsUpdate = true; }
    R.d.scale.setScalar(Math.max(0.001, clamp(s.tvO))); R.tvGlow.intensity = 14 * clamp(s.tvO) * (0.85 + 0.15 * Math.sin(t * 9));
    R.ppl.forEach((p, k) => { const u = clamp(s.coK * 4 - k); p.visible = k === 0 ? true : u > 0.01; p.scale.setScalar(k === 0 ? 1 : Math.max(0.001, u)); p.position.y = -0.55 + (k === 2 ? -0.12 : 0) + Math.sin(t * 2 + k) * 0.01; });
    R.coLbl.visible = s.coK > 0.7; R.coLbl.material.opacity = clamp((s.coK - 0.7) * 3);
  }
  // E
  R.e.visible = s.fakeO > 0.01;
  if (R.e.visible) {
    R.tabs.forEach((m, k) => { const appear = clamp(s.fakeO * 30 - k * 0.9), drop = k === 14 ? 0 : clamp(s.dropK * 1.4 - hash(k + 9) * 0.4); m.scale.setScalar(Math.max(0.001, appear * (1 - drop)));
      m.position.y = (2 - Math.floor(k / 6)) * 0.72 + 0.6 - drop * 2.5; m.rotation.z = drop * (hash(k) - 0.5) * 2; });
    R.xs.forEach((m, k) => { const u = clamp(s.xK * 34 - k * 1.0); m.visible = u > 0.01 && k !== 14 && s.dropK < 0.6; m.scale.setScalar(u); m.position.y = R.tabs[k].position.y; });
    R.frz.visible = s.freeze > 0.01; R.frz.material.opacity = clamp(s.freeze) * (0.75 + 0.25 * Math.sin(t * 8));
  }
}
