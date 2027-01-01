// ep09 "Student ho? Google AI Plus 1 saal FREE" topic scenes, built into the v2 world at their own x positions (shader transitions cut between them).
//   B x=300  WHO: a student ID card builds, "18+" and "COLLEGE / UNI" chips pop, a scanner beam sweeps it, ELIGIBLE tick
//   C x=340  PERKS: a gift box pops open, three perk tiles fly out: 2x limit bars, a 400 GB ring filling, a Gemini Omni video strip
//   D x=380  HOW: three step cards on a neon path: STUDENT PAGE -> SheerID VERIFY (tick) -> PAYMENT METHOD
//   E x=420  TRAP: a month card flips 12 -> 13 (red), a wallet bleeds "-₹399" coins every month, red alarm light
//   F x=460  FIX: a calendar reminder card with a ringing bell, the AUTO-RENEW toggle flips to OFF (green)
//   vote card beside the soundtrack turntable (x=200): VOTE YUNG DSA · BIGG BOSS 20 · JioHotstar
// The hook (x=0: phone + price board + calendar) lives in world.js; CTA (x=160) and the turntable (x=200) in scenes2.js.
// Generic UI only: no Google, SheerID or JioHotstar logos are drawn (names as plain text).
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import * as WD from './world.js';
import * as T2 from './textures2.js';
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
const glow = (g, txt, x, y, col, blur = 24) => { g.shadowColor = col; g.shadowBlur = blur; g.fillStyle = col; g.fillText(txt, x, y); g.shadowBlur = 0; };
const panel = (g, w, h, col, r = 40, bg = ['#1c2236', '#0a0c16']) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, bg[0]); gr.addColorStop(1, bg[1]); g.fillStyle = gr; g.beginPath(); g.roundRect(8, 8, w - 16, h - 16, r); g.fill();
  g.strokeStyle = col; g.lineWidth = 9; g.shadowColor = col; g.shadowBlur = 26; g.stroke(); g.shadowBlur = 0; };

export const S9 = { idO: 0, scanK: 0, b18: 0, bUni: 0, okK: 0,
  perkO: 0, giftK: 0, p1: 0, p2: 0, p3: 0, limK: 0, gbK: 0,
  howO: 0, pathK: 0, st1: 0, st2: 0, st3: 0, tickK: 0,
  trapO: 0, monFlip: 0, drainK: 0, alarm: 0,
  fixO: 0, remO: 0, bellK: 0, togK: 0, coinFreeze: 0, voteO: 0, votePress: 0 };

// ---------- textures ----------
function idCard() {                                                 // a generic student ID: silhouette photo, name bars, a chip, "STUDENT"
  const [c, g] = cv(1024, 640); panel(g, 1024, 640, '#5FE3FF', 48, ['#20304e', '#0c1222']);
  g.fillStyle = '#F7C531'; g.beginPath(); g.roundRect(8, 8, 1008, 120, [48, 48, 0, 0]); g.fill();
  g.fillStyle = '#17110D'; g.font = '400 70px Bungee'; g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillText('STUDENT ID', 60, 72);
  g.fillStyle = '#0e1626'; g.beginPath(); g.roundRect(60, 175, 270, 340, 26); g.fill(); g.strokeStyle = '#5FE3FF'; g.lineWidth = 5; g.stroke();
  g.fillStyle = '#3a4a66'; g.beginPath(); g.arc(195, 300, 70, 0, TAU); g.fill(); g.beginPath(); g.ellipse(195, 470, 110, 80, 0, Math.PI, 0); g.fill();
  g.fillStyle = 'rgba(246,231,207,0.9)'; g.fillRect(380, 200, 420, 34); g.fillStyle = 'rgba(246,231,207,0.45)'; g.fillRect(380, 260, 300, 24); g.fillRect(380, 305, 360, 24);
  g.font = '700 40px JBM'; g.fillStyle = '#5FE3FF'; g.fillText('COLLEGE / UNIVERSITY', 380, 395);
  g.fillStyle = '#C9A24A'; g.beginPath(); g.roundRect(820, 420, 130, 100, 16); g.fill(); g.strokeStyle = '#7A5A1A'; g.lineWidth = 3; for (const y of [450, 470, 490]) { g.beginPath(); g.moveTo(820, y); g.lineTo(950, y); g.stroke(); }
  for (let k = 0; k < 26; k++) { g.fillStyle = k % 3 ? '#F6E7CF' : 'rgba(246,231,207,0.4)'; g.fillRect(380 + k * 15, 470, k % 4 ? 6 : 10, 50); }
  return c;
}
function chip(txt, col) { const [c, g] = cv(512, 200); g.fillStyle = col; g.beginPath(); g.roundRect(8, 8, 496, 184, 92); g.fill(); g.fillStyle = '#17110D'; g.textAlign = 'center'; g.textBaseline = 'middle'; T2.fitFont(g, '400 96px Bungee', txt, 440); g.fillText(txt, 256, 106); return c; }
function beam() { const [c, g] = cv(64, 512); const gr = g.createLinearGradient(0, 0, 64, 0); gr.addColorStop(0, 'rgba(95,227,255,0)'); gr.addColorStop(0.5, 'rgba(160,240,255,1)'); gr.addColorStop(1, 'rgba(95,227,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 512); return c; }
function tickBadge(txt, col = '#8DFF6A') { const [c, g] = cv(900, 300); g.fillStyle = 'rgba(8,24,12,0.92)'; g.beginPath(); g.roundRect(8, 8, 884, 284, 60); g.fill(); g.strokeStyle = col; g.lineWidth = 10; g.shadowColor = col; g.shadowBlur = 30; g.stroke();
  g.lineWidth = 26; g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath(); g.moveTo(90, 150); g.lineTo(150, 215); g.lineTo(260, 85); g.stroke(); g.shadowBlur = 0;
  g.textAlign = 'center'; g.textBaseline = 'middle'; T2.fitFont(g, '400 120px Bungee', txt, 560); glow(g, txt, 590, 160, col, 20); return c; }
function perkTile(title, sub, col, kind, k = 1) {                  // kind: 'lim' (two bars), 'gb' (ring), 'vid' (film strip)
  const [c, g] = cv(560, 720); panel(g, 560, 720, col, 44); g.textAlign = 'center'; g.textBaseline = 'middle';
  if (kind === 'lim') { const bars = [[140, 0.42, '#3a4458', '1×'], [330, 0.42 + 0.42 * k, col, '2×']]; for (const [x, h, bc, t] of bars) { const H0 = 380 * h; g.fillStyle = bc; g.shadowColor = bc; g.shadowBlur = bc === col ? 30 : 0; g.beginPath(); g.roundRect(x, 470 - H0, 110, H0, 16); g.fill(); g.shadowBlur = 0; g.font = '400 54px Bungee'; g.fillStyle = '#F6E7CF'; g.fillText(t, x + 55, 510); } }
  if (kind === 'gb') { g.lineWidth = 34; g.strokeStyle = '#2a3044'; g.beginPath(); g.arc(280, 300, 150, 0, TAU); g.stroke(); g.strokeStyle = col; g.shadowColor = col; g.shadowBlur = 26; g.lineCap = 'round'; g.beginPath(); g.arc(280, 300, 150, -Math.PI / 2, -Math.PI / 2 + TAU * Math.max(0.001, k)); g.stroke(); g.shadowBlur = 0;
    g.font = '400 64px Bungee'; g.fillStyle = '#F6E7CF'; g.fillText(Math.round(400 * k) + ' GB', 280, 305); }
  if (kind === 'vid') { g.fillStyle = '#0c0c10'; g.fillRect(40, 130, 480, 320); for (let x = 50; x < 520; x += 44) { g.fillStyle = '#2a2a33'; g.fillRect(x, 140, 26, 20); g.fillRect(x, 420, 26, 20); }
    for (let f = 0; f < 3; f++) { const gr = g.createLinearGradient(0, 175, 0, 405); gr.addColorStop(0, ['#3a0c2a', '#08243a', '#3a2a06'][f]); gr.addColorStop(1, '#05060c'); g.fillStyle = gr; g.fillRect(58 + f * 154, 175, 140, 230); }
    g.fillStyle = col; g.beginPath(); g.moveTo(250, 245); g.lineTo(250, 335); g.lineTo(320, 290); g.closePath(); g.fill(); }
  T2.fitFont(g, '400 84px Bungee', title, 480); glow(g, title, 280, 580, col, 18); g.font = '800 46px Baloo'; g.fillStyle = '#F6E7CF'; g.fillText(sub, 280, 650); return c;
}
function stepCard(n, title, sub, col, kind) {
  const [c, g] = cv(640, 820); panel(g, 640, 820, col, 46); g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillStyle = col; g.beginPath(); g.arc(320, 120, 70, 0, TAU); g.fill(); g.fillStyle = '#17110D'; g.font = '400 90px Bungee'; g.fillText(String(n), 320, 126);
  if (kind === 'page') { g.fillStyle = '#121624'; g.beginPath(); g.roundRect(60, 230, 520, 300, 22); g.fill(); g.fillStyle = '#2a3042'; g.fillRect(60, 230, 520, 54); g.fillStyle = '#FF5A4A'; g.beginPath(); g.arc(90, 257, 9, 0, TAU); g.fill(); g.fillStyle = '#F7C531'; g.beginPath(); g.arc(116, 257, 9, 0, TAU); g.fill();
    g.fillStyle = '#3a4054'; g.beginPath(); g.roundRect(150, 242, 400, 30, 15); g.fill(); g.font = '700 22px JBM'; g.fillStyle = '#F6E7CF'; g.fillText('gemini.google/in/students', 350, 258);
    g.fillStyle = col; g.beginPath(); g.roundRect(170, 420, 300, 66, 33); g.fill(); g.fillStyle = '#17110D'; g.font = '400 34px Bungee'; g.fillText('CLAIM', 320, 456);
    g.fillStyle = 'rgba(246,231,207,0.6)'; g.fillRect(120, 320, 400, 22); g.fillRect(170, 360, 300, 18); }
  if (kind === 'id') { g.fillStyle = '#1a2a46'; g.beginPath(); g.roundRect(110, 250, 420, 270, 26); g.fill(); g.strokeStyle = col; g.lineWidth = 5; g.stroke(); g.fillStyle = '#3a4a66'; g.beginPath(); g.arc(210, 350, 50, 0, TAU); g.fill(); g.beginPath(); g.ellipse(210, 470, 75, 50, 0, Math.PI, 0); g.fill();
    g.fillStyle = 'rgba(246,231,207,0.8)'; g.fillRect(300, 330, 190, 24); g.fillStyle = 'rgba(246,231,207,0.4)'; g.fillRect(300, 380, 150, 18); g.fillRect(300, 420, 170, 18); }
  if (kind === 'pay') { const gr = g.createLinearGradient(100, 250, 540, 520); gr.addColorStop(0, '#2a4a7a'); gr.addColorStop(1, '#5a2a6a'); g.fillStyle = gr; g.beginPath(); g.roundRect(100, 250, 440, 270, 26); g.fill();
    g.fillStyle = '#C9A24A'; g.beginPath(); g.roundRect(140, 310, 80, 60, 10); g.fill(); g.font = '700 38px JBM'; g.fillStyle = '#F6E7CF'; g.textAlign = 'left'; g.fillText('•••• •••• •••• 2026', 140, 430); g.font = '700 24px JBM'; g.fillText('UPI / CARD', 140, 480); g.textAlign = 'center'; }
  T2.fitFont(g, '400 74px Bungee', title, 560); glow(g, title, 320, 620, col, 18); g.font = '800 48px Baloo'; g.fillStyle = '#F6E7CF'; g.fillText(sub, 320, 700); return c;
}
function monthCard(n, red) { const [c, g] = cv(560, 640); g.fillStyle = '#F6E7CF'; g.beginPath(); g.roundRect(8, 8, 544, 624, 40); g.fill(); g.fillStyle = red ? '#B8322A' : '#2E8A5E'; g.beginPath(); g.roundRect(8, 8, 544, 170, [40, 40, 0, 0]); g.fill();
  g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#F7C531'; g.font = '400 78px Bungee'; g.fillText('MAHINA', 280, 96); g.fillStyle = red ? '#B8322A' : '#17110D'; g.font = '400 250px Bungee'; g.fillText(String(n), 280, 390);
  g.font = '700 40px JBM'; g.fillStyle = red ? '#7A1A12' : '#2E8A5E'; g.fillText(red ? '₹399 / MAHINA' : '₹0 · FREE', 280, 565); for (const x of [140, 420]) { g.fillStyle = '#17110D'; g.beginPath(); g.arc(x, 22, 15, 0, TAU); g.fill(); } return c; }
function coinTex(txt) { const [c, g] = cv(256, 256); const gr = g.createRadialGradient(100, 90, 10, 128, 128, 124); gr.addColorStop(0, '#FF8A7A'); gr.addColorStop(1, '#8A1A12'); g.fillStyle = gr; g.beginPath(); g.arc(128, 128, 120, 0, TAU); g.fill();
  g.strokeStyle = '#5A0A06'; g.lineWidth = 10; g.beginPath(); g.arc(128, 128, 98, 0, TAU); g.stroke(); g.fillStyle = '#FFE0D8'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '400 64px Bungee'; g.fillText(txt, 128, 134); return c; }
function walletTex() { const [c, g] = cv(640, 440); g.fillStyle = '#4a2a18'; g.beginPath(); g.roundRect(8, 8, 624, 424, 50); g.fill(); g.strokeStyle = '#F7C531'; g.lineWidth = 6; g.setLineDash([18, 12]); g.beginPath(); g.roundRect(30, 30, 580, 380, 36); g.stroke(); g.setLineDash([]);
  g.fillStyle = '#6a3a22'; g.beginPath(); g.roundRect(380, 150, 260, 150, 30); g.fill(); g.fillStyle = '#F7C531'; g.beginPath(); g.arc(470, 225, 26, 0, TAU); g.fill(); g.font = '400 64px Bungee'; g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillStyle = '#F6E7CF'; g.fillText('WALLET', 60, 225); return c; }
function reminderCard(ring) { const [c, g] = cv(720, 900); panel(g, 720, 900, '#F7C531', 50); g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillStyle = '#F6E7CF'; g.beginPath(); g.roundRect(70, 90, 580, 380, 30); g.fill(); g.fillStyle = '#B8322A'; g.beginPath(); g.roundRect(70, 90, 580, 100, [30, 30, 0, 0]); g.fill(); g.fillStyle = '#F7C531'; g.font = '400 54px Bungee'; g.fillText('CALENDAR', 360, 142);
  for (let r = 0; r < 4; r++) for (let k = 0; k < 7; k++) { const x = 110 + k * 78, y = 230 + r * 60, hot = r === 3 && k === 4; g.fillStyle = hot ? '#F7C531' : 'rgba(23,17,13,0.18)'; g.beginPath(); g.roundRect(x, y, 56, 44, 8); g.fill(); if (hot) { g.strokeStyle = '#B8322A'; g.lineWidth = 5; g.stroke(); } }
  g.save(); g.translate(360, 590); g.rotate(ring); g.fillStyle = '#F7C531'; g.shadowColor = '#F7C531'; g.shadowBlur = 24; g.beginPath(); g.moveTo(-60, 40); g.quadraticCurveTo(-60, -70, 0, -72); g.quadraticCurveTo(60, -70, 60, 40); g.lineTo(78, 60); g.lineTo(-78, 60); g.closePath(); g.fill(); g.beginPath(); g.arc(0, 78, 18, 0, TAU); g.fill(); g.restore(); g.shadowBlur = 0;
  g.font = '400 64px Bungee'; glow(g, 'REMINDER', 360, 735, '#F7C531', 18); g.font = '800 48px Baloo'; g.fillStyle = '#F6E7CF'; g.fillText('renewal se pehle: cancel?', 360, 815); return c; }
function toggleTex(k) { const [c, g] = cv(900, 340); panel(g, 900, 340, k > 0.5 ? '#8DFF6A' : '#FF5A4A', 60); g.textAlign = 'left'; g.textBaseline = 'middle'; g.font = '400 66px Bungee'; g.fillStyle = '#F6E7CF'; g.fillText('AUTO-RENEW', 60, 130);
  g.font = '700 40px JBM'; g.fillStyle = k > 0.5 ? '#8DFF6A' : '#FF5A4A'; g.fillText(k > 0.5 ? 'OFF · ₹0' : 'ON · ₹399/mo', 60, 230);
  const x0 = 600, y0 = 170; g.fillStyle = k > 0.5 ? '#2E8A5E' : '#7A1A12'; g.beginPath(); g.roundRect(x0, y0 - 60, 230, 120, 60); g.fill(); g.fillStyle = '#F6E7CF'; g.beginPath(); g.arc(x0 + 60 + 110 * k, y0, 48, 0, TAU); g.fill(); return c; }
function ballot(k) { const [c, g] = cv(900, 1100); panel(g, 900, 1100, '#F7C531', 60, ['#2a0e14', '#0c0608']); g.textAlign = 'center'; g.textBaseline = 'middle';
  g.font = '400 84px Bungee'; glow(g, 'VOTE KARO', 450, 130, '#F7C531', 24); g.font = '700 40px JBM'; g.fillStyle = 'rgba(246,231,207,0.8)'; g.fillText('BIGG BOSS 20', 450, 215);
  g.fillStyle = '#17110D'; g.beginPath(); g.roundRect(90, 280, 720, 420, 36); g.fill(); g.strokeStyle = '#FF3A3A'; g.lineWidth = 6; g.stroke();
  g.font = '400 150px Bungee'; glow(g, 'YUNG', 450, 420, '#FF3A3A', 30); g.font = '400 150px Bungee'; glow(g, 'DSA', 450, 580, '#F6E7CF', 10);
  const pr = 1 - 0.08 * k; g.save(); g.translate(450, 830); g.scale(pr, pr); g.fillStyle = k > 0.5 ? '#8DFF6A' : '#F7C531'; g.shadowColor = g.fillStyle; g.shadowBlur = 40; g.beginPath(); g.roundRect(-280, -80, 560, 160, 80); g.fill(); g.shadowBlur = 0;
  g.fillStyle = '#17110D'; g.font = '400 78px Bungee'; g.fillText(k > 0.5 ? 'VOTED ✓' : 'VOTE', 0, 8); g.restore();
  g.font = '800 54px Baloo'; g.fillStyle = '#F6E7CF'; g.fillText('JioHotstar app par', 450, 1010); return c; }

export function init() {
  scene = WD.three().scene; Object.assign(WD.state, S9);
  // ---------- B: WHO ----------
  R.b = add(new THREE.Group(), 300, 0, 0);
  R.idT = tex(idCard()); const dk = std(0x111622, { metalness: 0.4 });
  R.id = add(new THREE.Mesh(new RoundedBoxGeometry(3.2, 2.0, 0.06, 4, 0.1), [dk, dk, dk, dk, new THREE.MeshBasicMaterial({ map: R.idT, toneMapped: false, color: 0xd8d8d8 }), dk]), 0, 0.9, 0, R.b);
  R.beam = add(plane(0.3, 2.6, new THREE.MeshBasicMaterial({ map: tex(beam()), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false })), 0, 0.9, 0.12, R.b);
  R.c18 = add(plane(1.05, 0.41, basic(chip('18+', '#F7C531'), { depthWrite: false })), -0.85, 1.95, 0.3, R.b);
  R.cUni = add(plane(1.75, 0.68, basic(chip('COLLEGE / UNI', '#5FE3FF'), { depthWrite: false })), -0.55, -0.4, 0.35, R.b);
  R.ok = add(plane(2.3, 0.77, basic(tickBadge('ELIGIBLE'), { depthWrite: false })), -0.35, -1.25, 0.5, R.b);
  // ---------- C: PERKS ----------
  R.c = add(new THREE.Group(), 340, 0, 0);
  const giftM = std(0x8a2a22, { roughness: 0.6, emissive: 0x1a0402 }), ribM = std(0xc89a2a, { emissive: 0x2a1a02, metalness: 0.3 });
  R.gift = add(new THREE.Group(), 0, -1.7, 0, R.c);
  R.gift.add(add(new THREE.Mesh(new RoundedBoxGeometry(1.5, 1.1, 1.5, 3, 0.05), giftM), 0, 0, 0)); R.gift.add(add(new THREE.Mesh(new THREE.BoxGeometry(0.24, 1.12, 1.52), ribM), 0, 0, 0)); R.gift.add(add(new THREE.Mesh(new THREE.BoxGeometry(1.52, 1.12, 0.24), ribM), 0, 0, 0));
  R.lid = add(new THREE.Group(), 0, 0.6, 0, R.gift); R.lid.add(add(new THREE.Mesh(new RoundedBoxGeometry(1.66, 0.28, 1.66, 3, 0.05), giftM), 0, 0, 0)); R.lid.add(add(new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.3, 1.68), ribM), 0, 0, 0));
  R.giftLight = new THREE.PointLight(0xf7c531, 0, 6, 1.4); R.giftLight.position.set(0, -0.8, 0.8); R.c.add(R.giftLight);
  R.tiles = [['2× LIMIT', 'double usage', '#5FE3FF', 'lim'], ['400 GB', 'cloud storage', '#8DFF6A', 'gb'], ['VIDEO', 'Gemini Omni', '#FF4F9A', 'vid']].map(([a, b, col, kind], k) => {
    const C = perkTile(a, b, col, kind, kind === 'vid' ? 1 : 0), t = tex(C), m = add(plane(1.3, 1.67, new THREE.MeshBasicMaterial({ map: t, transparent: true, toneMapped: false })), (k - 1) * 1.18, 0.75, 0.2, R.c);
    m.userData = { a, b, col, kind, C, t, key: -1, x: (k - 1) * 1.18 }; return m; });
  // ---------- D: HOW ----------
  R.d = add(new THREE.Group(), 380, 0, 0);
  const SX = [-1.15, 0, 1.15], SY = [1.3, 0.55, 1.3];
  R.steps = [['STUDENT PAGE', 'claim pe tap', '#5FE3FF', 'page'], ['SheerID', 'student verify', '#F7C531', 'id'], ['PAYMENT', 'method add karo', '#B48CFF', 'pay']].map(([a, b, col, kind], k) => {
    const m = add(plane(1.22, 1.56, basic(stepCard(k + 1, a, b, col, kind), { color: 0xcfcfcf })), SX[k], SY[k], 0, R.d); m.rotation.y = [0.22, 0, -0.22][k]; return m; });
  const pp = [new THREE.Vector3(-1.35, 0.3, 0.1), new THREE.Vector3(-0.7, -0.35, 0.25), new THREE.Vector3(0, -0.3, 0.2), new THREE.Vector3(0.7, -0.35, 0.25), new THREE.Vector3(1.35, 0.3, 0.1)];
  R.pathGeo = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pp), 80, 0.035, 8); R.path = add(new THREE.Mesh(R.pathGeo, new THREE.MeshBasicMaterial({ color: 0x5fe3ff, toneMapped: false })), 0, 0, 0, R.d);
  R.tick = add(plane(1.5, 0.5, basic(tickBadge('VERIFIED'), { depthWrite: false })), -0.35, -0.55, 0.45, R.d);
  // ---------- E: TRAP ----------
  R.e = add(new THREE.Group(), 420, 0, 0);
  R.mon = add(new THREE.Group(), -0.6, 1.0, 0, R.e);
  R.monF = add(plane(1.6, 1.83, basic(monthCard(12, false), { color: 0xc8c8c8 })), 0, 0, 0.01, R.mon);
  R.monB = add(plane(1.6, 1.83, basic(monthCard(13, true), { color: 0xc8c8c8 })), 0, 0, -0.01, R.mon); R.monB.rotation.x = Math.PI;
  R.wallet = add(plane(1.7, 1.17, basic(walletTex(), { color: 0xcfcfcf })), 0.85, -0.65, 0.1, R.e); R.wallet.rotation.y = -0.2;
  const cm = basic(coinTex('-₹399')); R.coins = []; for (let k = 0; k < 10; k++) R.coins.push(add(plane(0.55, 0.55, cm), 0, 0, 0.3, R.e));
  R.alarm = new THREE.PointLight(0xff2a1a, 0, 10, 1.3); R.alarm.position.set(0, 2.2, 1.2); R.e.add(R.alarm);
  // ---------- F: FIX ----------
  R.f = add(new THREE.Group(), 460, 0, 0);
  R.remC = reminderCard(0); R.remT = tex(R.remC); R.rem = add(plane(1.6, 2.0, new THREE.MeshBasicMaterial({ map: R.remT, transparent: true, toneMapped: false, color: 0xd6d6d6 })), -0.65, 1.0, 0, R.f); R.rem.rotation.y = 0.18; R.remKey = '';
  R.togC = toggleTex(0); R.togT = tex(R.togC); R.tog = add(plane(2.1, 0.79, new THREE.MeshBasicMaterial({ map: R.togT, transparent: true, toneMapped: false })), 0.35, -0.55, 0.35, R.f); R.togKey = -1;
  // ---------- vote card (beside the turntable at x=200) ----------
  R.vC = ballot(0); R.vT = tex(R.vC); R.vote = add(plane(1.75, 2.14, new THREE.MeshBasicMaterial({ map: R.vT, transparent: true, toneMapped: false })), 201.15, 1.35, 1.0); R.vote.rotation.y = -0.22; R.vKey = -1;
  WD.hooks.push(update);
}

function update(t, s) {
  // B
  R.b.visible = s.idO > 0.01;
  if (R.b.visible) {
    const u = clamp(s.idO); R.id.scale.setScalar(Math.max(0.001, u)); R.id.rotation.set(0.12 * Math.sin(t * 0.8) * 0.4 + (1 - u) * 1.3, -0.15 + Math.sin(t * 0.6) * 0.06, 0);
    R.beam.visible = s.scanK > 0.01 && s.scanK < 0.99; R.beam.position.x = -1.6 + 3.2 * clamp(s.scanK);
    for (const [m, k, y0] of [[R.c18, s.b18, 1.95], [R.cUni, s.bUni, -0.4]]) { m.visible = k > 0.01; m.scale.setScalar(Math.max(0.001, 0.5 + 0.5 * clamp(k))); m.material.opacity = clamp(k); m.position.y = y0 + Math.sin(t * 1.6 + y0) * 0.04; }
    R.ok.visible = s.okK > 0.01; R.ok.material.opacity = clamp(s.okK); R.ok.scale.setScalar(0.6 + 0.4 * clamp(s.okK * 1.4));
  }
  // C
  R.c.visible = s.perkO > 0.01;
  if (R.c.visible) {
    R.c.scale.setScalar(Math.max(0.001, clamp(s.perkO))); const gk = s.giftK;
    R.gift.rotation.set(0.35, -0.5 + Math.sin(t * 0.7) * 0.08, gk < 0.3 ? Math.sin(t * 40) * 0.05 * (gk / 0.3) : 0);
    const op = clamp((gk - 0.3) / 0.7); R.lid.position.set(-op * 3.2, 0.6 + op * 1.2 + op * op * 2.4, -op * 1.5); R.lid.rotation.set(-op * 1.6, op * 1.2, op * 1.1); R.lid.visible = op < 0.98; R.giftLight.intensity = 3.5 * op;
    R.tiles.forEach((m, k) => { const u = clamp([s.p1, s.p2, s.p3][k]); m.visible = u > 0.01; const ud = m.userData;
      m.position.set(ud.x * (0.2 + 0.8 * u), -1.6 + 2.35 * u + Math.sin(t * 1.3 + k) * 0.05 * u, 0.2 + 0.3 * u); m.scale.setScalar(Math.max(0.001, 0.3 + 0.6 * u)); m.rotation.set(0, [0.2, 0, -0.2][k] * u, (1 - u) * (k - 1) * 0.8);
      const kk = ud.kind === 'lim' ? clamp(s.limK) : ud.kind === 'gb' ? clamp(s.gbK) : 1, key = Math.round(kk * 40); if (key !== ud.key) { const N = perkTile(ud.a, ud.b, ud.col, ud.kind, kk); ud.C.getContext('2d').clearRect(0, 0, 560, 720); ud.C.getContext('2d').drawImage(N, 0, 0); ud.t.needsUpdate = true; ud.key = key; } });
  }
  // D
  R.d.visible = s.howO > 0.01;
  if (R.d.visible) {
    R.d.scale.setScalar(Math.max(0.001, clamp(s.howO)));
    R.steps.forEach((m, k) => { const u = clamp([s.st1, s.st2, s.st3][k]); m.material.opacity = 0.25 + 0.75 * u; m.material.color.setScalar(0.45 + 0.4 * u); m.scale.setScalar(0.74 + 0.16 * u); m.position.z = 0.25 * u; });
    R.path.geometry.setDrawRange(0, Math.floor(R.pathGeo.index.count * clamp(s.pathK) / 3) * 3); R.path.visible = s.pathK > 0.01;
    R.tick.visible = s.tickK > 0.01; R.tick.material.opacity = clamp(s.tickK); R.tick.scale.setScalar(0.6 + 0.4 * clamp(s.tickK * 1.4)); R.tick.position.y = -0.55 + Math.sin(t * 2) * 0.03; R.tick.position.x = -0.35;
  }
  // E
  R.e.visible = s.trapO > 0.01;
  if (R.e.visible) {
    R.e.scale.setScalar(Math.max(0.001, clamp(s.trapO))); R.mon.rotation.set(Math.PI * s.monFlip, 0.2, -0.05);
    const per = 0.9, live = s.drainK > 0.01, tf = s.coinFreeze > 0.5 ? (R.tFreeze ??= t) : (R.tFreeze = undefined, t);
    R.coins.forEach((m, k) => { const u = ((tf / per) + k / R.coins.length) % 1; m.visible = live && u < 0.95; if (!m.visible) return;
      m.position.set(0.55 + (hash(k) - 0.5) * 1.1 + u * 0.4, -0.45 - u * 2.6 + 0.6 * Math.sin(u * Math.PI) , 0.4 + hash(k + 2) * 0.3); m.rotation.y = u * 7 + k; m.material.opacity = clamp(s.drainK) * (1 - u * 0.6); });
    R.alarm.intensity = 26 * s.alarm * (0.5 + 0.5 * Math.sin(t * 14));
  }
  // F
  R.f.visible = s.fixO > 0.01;
  if (R.f.visible) {
    R.f.scale.setScalar(Math.max(0.001, clamp(s.fixO))); R.rem.visible = s.remO > 0.01; R.rem.scale.setScalar(Math.max(0.001, clamp(s.remO))); R.rem.position.y = 1.0 + Math.sin(t * 1.2) * 0.05;
    const ring = s.bellK > 0.01 && s.bellK < 0.99 ? Math.sin(t * 38) * 0.35 * (1 - s.bellK) : 0, rk = ring.toFixed(2); if (R.rem.visible && rk !== R.remKey) { const N = reminderCard(ring); const g = R.remC.getContext('2d'); g.clearRect(0, 0, 720, 900); g.drawImage(N, 0, 0); R.remT.needsUpdate = true; R.remKey = rk; }
    const tk = Math.round(clamp(s.togK) * 20); if (tk !== R.togKey) { const N = toggleTex(clamp(s.togK)); const g = R.togC.getContext('2d'); g.clearRect(0, 0, 900, 340); g.drawImage(N, 0, 0); R.togT.needsUpdate = true; R.togKey = tk; }
  }
  // vote
  R.vote.visible = s.voteO > 0.01;
  if (R.vote.visible) { R.vote.scale.setScalar(Math.max(0.001, clamp(s.voteO))); R.vote.position.y = 1.35 + Math.sin(t * 1.5) * 0.05; R.vote.rotation.set(0, -0.22, (1 - clamp(s.voteO)) * 0.5);
    const vk = Math.round(clamp(s.votePress) * 10); if (vk !== R.vKey) { const N = ballot(clamp(s.votePress)); const g = R.vC.getContext('2d'); g.clearRect(0, 0, 900, 1100); g.drawImage(N, 0, 0); R.vT.needsUpdate = true; R.vKey = vk; } }
}
