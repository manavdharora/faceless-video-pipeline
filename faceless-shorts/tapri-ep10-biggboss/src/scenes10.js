// ep10 "Bigg Boss ka dimaag + tech" topic scenes, built into the v2 world at their own x positions (shader transitions cut between them).
//   A x=0    HOOK: a big 3D TV playing the official trailer's eye logo, flanked by two stat slabs (100 CRORE GHANTE · 3.5 ARAB VOTE)
//   B x=300  HISTORY: a neon timeline rail 1999 NL -> 2006 SONY -> 2010 SALMAN, TV with the premiere stage, a small 9 PM card
//   C x=340  STATUS: TV with Weekend Ka Vaar; two 3D bars "MAIN" (rising) vs "WOH" (sinking)
//   D x=380  CRINGE: TV with an argument; a brain card whose "social pain" spots (ACC, insula) light up
//   E x=420  FAN WAR: TV with a confrontation; two swarms of comment bubbles collide; "2× SHARES" label; small crowd screen
//   F x=460  FEED: TV with a house cam + a timeline: LIVE head vs DEFERRED playhead, a delay buffer, scissors cut a segment
//   G x=500  VOTES: phone taps -> batch crates -> queue tube -> count display (analogy: the 2019 emoji pipeline)
//   H x=540  SCALE: server racks multiplying in rows, "THE VIDEO MUST PLAY" sign
//   I x=580  LOOP: a ring EPISODE -> CLIP -> FAN WAR -> VOTE -> WKV with a comet going round
//   outro (x=200, beside the turntable): a 24H film strip cut down to 1H by scissors, "REALITY = EDIT"
// Footage: official JioHotstar YouTube uploads, 2-3 s, muted, on our screens (media.js clip ids c_*).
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
const glow = (g, txt, x, y, col, blur = 24) => { g.shadowColor = col; g.shadowBlur = blur; g.fillStyle = col; g.fillText(txt, x, y); g.shadowBlur = 0; };

export const S10 = { aO: 0, statK: 0, histO: 0, railK: 0, n1: 0, n2: 0, n3: 0, slotO: 0, statusO: 0, barK: 0, cringeO: 0, brainK: 0,
  warO: 0, swarmK: 0, crash: 0, x2: 0, crowdO: 0, feedO: 0, delayK: 0, cutK: 0, wallO: 0,
  voteO: 0, pipeK: 0, countK: 0, scaleO: 0, rackK: 0, mustO: 0, n59K: 0, loopO: 0, loopK: 0, loopSpin: 0, editO: 0, editK: 0,
  reelO: 0, reelK: 0, wallO2: 0, wallK: 0, quoteO: 0, camO: 0, vcountK: 0 };

// ---------- a 16:9 TV that shows a clip (or a sequence of clips switching at given times) ----------
function tv(x, y, z, ry, w, clips, p) {
  const [c, g] = cv(640, 360), t = tex(c), grp = add(new THREE.Group(), x, y, z, p); grp.rotation.y = ry;
  const h = w * 9 / 16;
  grp.add(new THREE.Mesh(new RoundedBoxGeometry(w + 0.14, h + 0.14, 0.08, 4, 0.05), std(0x0c0c12, { metalness: 0.6, roughness: 0.3 })));
  const scr = plane(w, h, new THREE.MeshBasicMaterial({ map: t, toneMapped: false, color: 0xc4c4c4 })); scr.position.z = 0.045; grp.add(scr);
  const rim = plane(w + 0.3, h + 0.3, new THREE.MeshBasicMaterial({ color: 0x5fe3ff, transparent: true, opacity: 0.22, toneMapped: false })); rim.position.z = -0.05; grp.add(rim);
  const tag = plane(w * 0.42, w * 0.07, basic(credit())); tag.position.set(-w * 0.27, -h / 2 - 0.12, 0.05); grp.add(tag);
  return { grp, rim, draw(tt, k) { grp.visible = k > 0.01; if (!grp.visible) return; grp.scale.setScalar(Math.max(0.001, k)); let id = clips[0][0]; for (const [cid, ts] of clips) if (tt >= ts) id = cid;
    g.fillStyle = '#000'; g.fillRect(0, 0, 640, 360); M.draw(g, id, 0, 0, 640, 360, { fit: 'cover' }); t.needsUpdate = true; } };
}
function credit() { const [c, g] = cv(512, 86); g.fillStyle = 'rgba(8,10,18,0.85)'; g.beginPath(); g.roundRect(4, 4, 504, 78, 20); g.fill(); g.font = '700 34px JBM'; g.fillStyle = '#F6E7CF'; g.textBaseline = 'middle'; g.fillText('▶ JioHotstar / YouTube', 22, 45); return c; }

// ---------- textures ----------
function slab(big, small, col) { const [c, g] = cv(720, 360); g.fillStyle = 'rgba(10,12,22,0.9)'; g.beginPath(); g.roundRect(8, 8, 704, 344, 40); g.fill(); g.strokeStyle = col; g.lineWidth = 8; g.shadowColor = col; g.shadowBlur = 26; g.stroke(); g.shadowBlur = 0;
  g.textAlign = 'center'; g.textBaseline = 'middle'; T2.fitFont(g, '400 150px Bungee', big, 640); glow(g, big, 360, 150, col, 20); g.font = '800 64px Baloo'; g.fillStyle = '#F6E7CF'; g.fillText(small, 360, 275); return c; }
function node(year, txt, col) { const [c, g] = cv(560, 300); g.fillStyle = 'rgba(10,12,22,0.92)'; g.beginPath(); g.roundRect(8, 8, 544, 284, 36); g.fill(); g.strokeStyle = col; g.lineWidth = 7; g.stroke();
  g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '400 120px Bungee'; glow(g, year, 280, 115, col, 18); g.font = '800 58px Baloo'; g.fillStyle = '#F6E7CF'; T2.fitFont(g, '800 58px Baloo', txt, 500); g.fillText(txt, 280, 230); return c; }
function brain(k) {                                                // a stylised brain outline; two "social pain" spots glow with k
  const [c, g] = cv(720, 600); g.fillStyle = 'rgba(10,12,22,0.9)'; g.beginPath(); g.roundRect(8, 8, 704, 584, 44); g.fill(); g.strokeStyle = '#FF4F9A'; g.lineWidth = 7; g.stroke();
  g.save(); g.translate(360, 270); g.strokeStyle = '#F6E7CF'; g.lineWidth = 9; g.lineCap = 'round';
  g.beginPath(); g.ellipse(0, 0, 230, 165, 0, 0, TAU); g.stroke();
  g.lineWidth = 5; g.globalAlpha = 0.55; for (let i = 0; i < 7; i++) { g.beginPath(); const a = -2.6 + i * 0.75; g.moveTo(Math.cos(a) * 60, Math.sin(a) * 40); g.quadraticCurveTo(Math.cos(a + 0.3) * 160, Math.sin(a + 0.3) * 120, Math.cos(a) * 215, Math.sin(a) * 150); g.stroke(); }
  g.beginPath(); g.moveTo(0, -165); g.lineTo(0, 60); g.stroke(); g.globalAlpha = 1;
  for (const [x, y, r] of [[-20, -40, 60], [95, 30, 48]]) { const gr = g.createRadialGradient(x, y, 2, x, y, r * (1 + k)); gr.addColorStop(0, `rgba(255,80,90,${0.95 * k})`); gr.addColorStop(1, 'rgba(255,80,90,0)'); g.fillStyle = gr; g.beginPath(); g.arc(x, y, r * (1 + k), 0, TAU); g.fill(); }
  g.restore(); g.textAlign = 'center'; g.font = '400 54px Bungee'; glow(g, k > 0.5 ? 'SOCIAL PAIN' : 'DIMAAG', 360, 500, '#FF4F9A', 16); g.font = '700 28px JBM'; g.fillStyle = 'rgba(246,231,207,0.75)'; g.fillText('ACC + INSULA · fMRI', 360, 555); return c; }
function bubble(i, col) { const [c, g] = cv(320, 150); g.fillStyle = col; g.beginPath(); g.roundRect(8, 8, 304, 110, 34); g.fill(); g.beginPath(); g.moveTo(60, 116); g.lineTo(40, 146); g.lineTo(96, 116); g.fill();
  g.fillStyle = '#17110D'; g.font = '800 46px Baloo'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(['🔥 TEAM!', 'FAKE!!', '😡😡', 'SHARAM!', '#JUSTICE', 'L 🤡', 'W 💯', 'VOTE!!'][i % 8], 160, 66); return c; }
function timeline(delay, cut) {                                     // LIVE head vs DEFERRED playhead, buffer between, a cut segment
  const [c, g] = cv(1024, 360); g.fillStyle = 'rgba(10,12,22,0.92)'; g.beginPath(); g.roundRect(8, 8, 1008, 344, 40); g.fill(); g.strokeStyle = '#5FE3FF'; g.lineWidth = 6; g.stroke();
  const x0 = 70, x1 = 954, y = 200, live = x1 - 40, play = live - 520 * delay; g.fillStyle = '#2a3044'; g.fillRect(x0, y - 16, x1 - x0, 32);
  g.fillStyle = '#5FE3FF'; g.fillRect(x0, y - 16, play - x0, 32); g.fillStyle = 'rgba(247,197,49,0.55)'; g.fillRect(play, y - 16, live - play, 32);
  if (cut > 0) { const cx = play + (live - play) * 0.5, cw = 110; g.clearRect(cx - cw / 2, y - 18, cw, 36); g.strokeStyle = '#FF4F4F'; g.setLineDash([10, 8]); g.lineWidth = 4; g.strokeRect(cx - cw / 2, y - 30, cw, 60); g.setLineDash([]);
    g.font = '400 30px Bungee'; g.textAlign = 'center'; g.fillStyle = '#FF4F4F'; g.globalAlpha = clamp(cut * 2); g.fillText('CUT ✂', cx, y + 62); g.globalAlpha = 1; }
  g.fillStyle = '#FF3A3A'; g.beginPath(); g.arc(live, y, 22, 0, TAU); g.fill(); g.fillStyle = '#F6E7CF'; g.beginPath(); g.arc(play, y, 22, 0, TAU); g.fill();
  g.textAlign = 'center'; g.font = '400 40px Bungee'; g.fillStyle = '#FF5A5A'; g.fillText('LIVE', live, y - 50); g.fillStyle = '#F6E7CF'; g.fillText('TUM', play, y - 50);
  g.font = '700 30px JBM'; g.fillStyle = '#F7C531'; if (delay > 0.2) g.fillText('DELAY BUFFER', (play + live) / 2, y + 70);
  g.textAlign = 'left'; g.font = '400 44px Bungee'; g.fillStyle = '#5FE3FF'; g.fillText('24 HRS · DEFERRED', 60, 80); return c; }
function crate(n) { const [c, g] = cv(256, 256); g.fillStyle = '#1a2a46'; g.fillRect(0, 0, 256, 256); g.strokeStyle = '#5FE3FF'; g.lineWidth = 10; g.strokeRect(8, 8, 240, 240);
  g.fillStyle = '#F6E7CF'; g.font = '400 64px Bungee'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('BATCH', 128, 100); g.font = '700 40px JBM'; g.fillStyle = '#F7C531'; g.fillText(n, 128, 175); return c; }
function counterTex(v, cap) { const [c, g] = cv(900, 300); g.fillStyle = 'rgba(10,12,22,0.92)'; g.beginPath(); g.roundRect(8, 8, 884, 284, 40); g.fill(); g.strokeStyle = '#8DFF6A'; g.lineWidth = 8; g.shadowColor = '#8DFF6A'; g.shadowBlur = 24; g.stroke(); g.shadowBlur = 0;
  g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '400 120px Bungee'; glow(g, v, 450, 130, '#8DFF6A', 16); g.font = '700 36px JBM'; g.fillStyle = '#F6E7CF'; g.fillText(cap, 450, 240); return c; }
function rackFace(k) { const [c, g] = cv(128, 384); g.fillStyle = '#0c0e14'; g.fillRect(0, 0, 128, 384); for (let r = 0; r < 12; r++) { g.fillStyle = '#1a1e2a'; g.fillRect(8, 8 + r * 31, 112, 25);
  g.fillStyle = (r + k) % 3 ? '#5FE3FF' : '#8DFF6A'; g.fillRect(14, 16 + r * 31, 8, 8); g.fillStyle = 'rgba(246,231,207,0.35)'; g.fillRect(30, 18 + r * 31, 60 + ((r * 7 + k) % 4) * 6, 4); } return c; }
function loopNode(txt, col) { const [c, g] = cv(480, 200); g.fillStyle = 'rgba(10,12,22,0.92)'; g.beginPath(); g.roundRect(8, 8, 464, 184, 90); g.fill(); g.strokeStyle = col; g.lineWidth = 8; g.shadowColor = col; g.shadowBlur = 24; g.stroke(); g.shadowBlur = 0;
  g.textAlign = 'center'; g.textBaseline = 'middle'; T2.fitFont(g, '400 74px Bungee', txt, 400); g.fillStyle = '#F6E7CF'; g.fillText(txt, 240, 104); return c; }
function strip(k, cut) {                                            // the edit: a long 24H film strip, scissors take most of it, 1H remains
  const [c, g] = cv(1024, 300); g.fillStyle = 'rgba(10,12,22,0.9)'; g.beginPath(); g.roundRect(8, 8, 1008, 284, 36); g.fill(); g.strokeStyle = '#FF3A3A'; g.lineWidth = 6; g.stroke();
  const n = 24, x0 = 40, w = 940 / n; for (let i = 0; i < n; i++) { const kept = i === 11, gone = !kept && cut > (hash(i) * 0.8); g.globalAlpha = gone ? 0.12 : 1;
    g.fillStyle = kept ? '#F7C531' : '#2a3044'; g.fillRect(x0 + i * w + 2, 90, w - 4, 90); g.fillStyle = '#0c0c10'; g.fillRect(x0 + i * w + 6, 78, w - 12, 8); g.fillRect(x0 + i * w + 6, 184, w - 12, 8); }
  g.globalAlpha = 1; g.textAlign = 'left'; g.font = '400 44px Bungee'; g.fillStyle = cut > 0.9 ? '#F7C531' : '#F6E7CF'; g.fillText(cut > 0.9 ? 'PROMO KA CUT' : '24 GHANTE KI FOOTAGE', 40, 52);
  g.textAlign = 'center'; g.font = '400 40px Bungee'; g.fillStyle = '#FF5A5A'; g.globalAlpha = clamp((cut - 0.6) * 3); g.fillText('REALITY = EDIT', 512, 248); g.globalAlpha = 1; return c; }

function quoteCard() { const [c, g] = cv(1024, 384); g.fillStyle = 'rgba(14,16,28,0.94)'; g.beginPath(); g.roundRect(8, 8, 1008, 368, 34); g.fill(); g.strokeStyle = '#F7C531'; g.lineWidth = 6; g.stroke(); g.fillStyle = '#F7C531'; g.font = '400 120px Bungee'; g.fillText('“', 28, 120);
  g.fillStyle = '#F6E7CF'; g.font = '800 48px Baloo'; ['The promo should not have been', 'cut like the way it was cut'].forEach((l, i) => g.fillText(l, 110, 120 + i * 62));
  g.font = '700 30px JBM'; g.fillStyle = '#F7C531'; g.fillText('— Salman Khan, on the chest-pain promo', 110, 300); return c; }
function chCard(ch, v, i) { const [c, g] = cv(480, 200); g.fillStyle = i === 0 ? 'rgba(60,30,8,0.95)' : 'rgba(14,18,30,0.94)'; g.beginPath(); g.roundRect(6, 6, 468, 188, 26); g.fill(); g.strokeStyle = i === 0 ? '#F7C531' : '#FF4F9A'; g.lineWidth = 5; g.stroke();
  g.fillStyle = '#FF3A3A'; g.beginPath(); g.roundRect(24, 40, 70, 50, 12); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.moveTo(50, 52); g.lineTo(50, 78); g.lineTo(72, 65); g.closePath(); g.fill();
  g.fillStyle = '#F6E7CF'; T2.fitFont(g, '800 44px Baloo', ch, 340); g.fillText(ch, 110, 82); g.font = '400 46px Bungee'; g.fillStyle = i === 0 ? '#F7C531' : '#8DFF6A';
  const vs = v >= 1e5 ? (v / 1e5).toFixed(v >= 1e6 ? 1 : 1) + ' LAKH' : v >= 1e3 ? (v / 1e3).toFixed(0) + 'K' : String(v); g.fillText(vs, 24, 160); return c; }
const live = (C, draw, w, h) => ({ C, g: C.getContext('2d'), key: '', put(k, ...a) { if (k === this.key) return false; this.key = k; const N = draw(...a); this.g.clearRect(0, 0, w, h); this.g.drawImage(N, 0, 0); return true; } });

let TM = {};
export function init(times = {}) {
  TM = times;
  scene = WD.three().scene; Object.assign(WD.state, S10);
  // ---------- A: hook ----------
  R.a = add(new THREE.Group(), 0, 0, 0);
  R.tvA = tv(0, 0.85, 0, 0, 3.2, [['m_teaser', 0], ['m_eye', TM.eye ?? 1e9]], R.a);
  R.slA = add(plane(1.6, 0.8, basic(slab('6.58 CR', 'views · 20 sec teaser', '#F7C531'))), -0.85, -0.65, 0.4, R.a);
  R.slB = add(plane(1.6, 0.8, basic(slab('20 SAAL', 'purana format', '#FF4F9A'))), 0.85, -0.65, 0.4, R.a);
  // ---------- B: history ----------
  R.b = add(new THREE.Group(), 300, 0, 0);
  R.tvB = tv(0, 1.5, -0.4, 0, 2.6, [['c_stage', 0]], R.b);
  const rp = [new THREE.Vector3(-1.45, 0.35, 0.3), new THREE.Vector3(0, 0.2, 0.45), new THREE.Vector3(1.45, 0.35, 0.3)];
  R.railGeo = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(rp), 60, 0.035, 8); R.rail = add(new THREE.Mesh(R.railGeo, new THREE.MeshBasicMaterial({ color: 0xf7c531, toneMapped: false })), 0, 0, 0, R.b);
  R.nodes = [['1999', 'Big Brother · NL', '#5FE3FF', -1.25], ['2006', 'Sony TV · S1', '#F7C531', 0], ['2010', 'Salman · S4', '#FF4F9A', 1.25]].map(([y, t, c, x], k) =>
    add(plane(1.12, 0.6, basic(node(y, t, c))), x * 0.92, -0.05 + (k === 1 ? -0.12 : 0), 0.5, R.b));
  R.slot = tv(-1.0, -1.45, 0.7, 0.2, 0.95, [['c_slot', 0]], R.b);
  // ---------- C: status ----------
  R.c = add(new THREE.Group(), 340, 0, 0);
  R.tvC = tv(0, 1.4, -0.3, 0, 2.8, [['m_jacket', 0], ['m_shirt', TM.shirt ?? 1e9], ['m_jacket3', TM.why ?? 1e9]], R.c);
  R.barM = add(new THREE.Mesh(new THREE.BoxGeometry(0.45, 1, 0.45), std(0x8dff6a, { emissive: 0x4aba3a, emissiveIntensity: 0.9 })), 1.0, -1.2, 0.4, R.c);
  R.barW = add(new THREE.Mesh(new THREE.BoxGeometry(0.45, 1, 0.45), std(0x8a8fa0, { emissive: 0x3a3e4a, emissiveIntensity: 0.8 })), 0.25, -1.2, 0.4, R.c);
  R.lM = add(plane(0.9, 0.3, lbl('21.0M', '#8DFF6A', { sub: 'us hafte' })), 1.0, 0, 0.8, R.c); R.lW = add(plane(0.9, 0.3, lbl('16.8M', '#9AA0AE', { sub: 'pichhla hafta' })), 0.25, 0, 0.8, R.c);
  R.ormax = add(plane(1.3, 0.3, lbl('ORMAX · WEEKLY VIEWERS', '#F7C531', { font: '400 70px Bungee' })), 0.62, -1.42, 0.8, R.c);
  // ---------- D: cringe ----------
  R.d = add(new THREE.Group(), 380, 0, 0);
  R.tvD = tv(0, 1.45, -0.3, 0, 2.8, [['m_prank', 0], ['m_prank2', TM.floor ?? 1e9], ['m_prank3', TM.gap ?? 1e9]], R.d);
  R.quote = add(plane(2.3, 0.86, basic(quoteCard())), 0.15, -0.55, 0.7, R.d);
  R.brC = live(cv(720, 600)[0], brain, 720, 600); R.brT = tex(R.brC.C); R.brain = add(plane(1.6, 1.33, new THREE.MeshBasicMaterial({ map: R.brT, transparent: true, toneMapped: false })), -0.5, -0.5, 0.5, R.d);
  // ---------- E: fan war ----------
  R.e = add(new THREE.Group(), 420, 0, 0);
  R.tvE = tv(0, 1.5, -0.4, 0, 2.6, [['c_confront', 0]], R.e);
  R.crowd = tv(1.0, -1.25, 0.2, -0.25, 1.1, [['c_crowd', 0]], R.e);
  R.bub = []; for (let i = 0; i < 16; i++) { const team = i % 2, m = add(plane(0.64, 0.3, basic(bubble(i, team ? '#5FE3FF' : '#FF4F9A'), { depthWrite: false })), 0, 0, 0.6, R.e); m.userData = { team, i }; R.bub.push(m); }
  R.x2 = add(plane(1.5, 0.5, lbl('2× SHARES', '#F7C531', { sub: 'hamari team vs unki' })), -0.55, -0.35, 0.9, R.e);
  R.vcC = live(cv(900, 300)[0], counterTex, 900, 300); R.vcT = tex(R.vcC.C); R.vcount = add(plane(1.8, 0.6, new THREE.MeshBasicMaterial({ map: R.vcT, transparent: true, toneMapped: false })), 0.1, -1.0, 1.0, R.e);
  // ---------- F: feed ----------
  R.f = add(new THREE.Group(), 460, 0, 0);
  R.tvF = tv(-0.1, 1.5, -0.3, 0.05, 2.8, [['m_proof', 0], ['m_proof2', TM.point ?? 1e9]], R.f);
  R.wall = tv(1.15, -1.3, 0.1, -0.3, 1.05, [['c_day19', 0]], R.f);
  R.cam100 = add(plane(1.9, 0.95, basic(slab('100+', 'camere · 24/7 · JioHotstar', '#5FE3FF'))), -0.6, -0.45, 0.7, R.f);
  R.tlC = live(cv(1024, 360)[0], timeline, 1024, 360); R.tlT = tex(R.tlC.C); R.tl = add(plane(2.3, 0.81, new THREE.MeshBasicMaterial({ map: R.tlT, transparent: true, toneMapped: false })), -0.2, -0.25, 0.6, R.f);
  R.cam13 = add(plane(1.2, 0.4, lbl('2013: 80 CAMERE', '#9EE7FF', { sub: '70+ mic · 500 crew' })), -0.75, -1.25, 0.7, R.f);
  // ---------- G: votes ----------
  R.g = add(new THREE.Group(), 500, 0, 0);
  R.phone = add(new THREE.Mesh(new RoundedBoxGeometry(0.7, 1.4, 0.07, 4, 0.08), std(0x14141a, { metalness: 0.6 })), -1.35, 0.9, 0, R.g);
  R.taps = []; const tapM = new THREE.MeshBasicMaterial({ color: 0xff4f9a, toneMapped: false, transparent: true }); for (let i = 0; i < 40; i++) R.taps.push(add(new THREE.Mesh(new THREE.SphereGeometry(0.035, 8, 8), tapM), 0, 0, 0, R.g));
  R.crates = []; for (let i = 0; i < 4; i++) R.crates.push(add(new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.42, 0.42), [0, 1, 2, 3, 4, 5].map(() => new THREE.MeshStandardMaterial({ map: tex(crate('×20k')), emissive: 0xffffff, emissiveMap: tex(crate('×20k')), emissiveIntensity: 0.4 }))), 0, 0, 0, R.g));
  const qp = [new THREE.Vector3(-0.55, 0.9, 0), new THREE.Vector3(0.1, 1.3, 0.2), new THREE.Vector3(0.6, 0.4, 0.2), new THREE.Vector3(0.2, -0.4, 0.1), new THREE.Vector3(0.9, -0.8, 0)];
  R.qCurve = new THREE.CatmullRomCurve3(qp); R.qGeo = new THREE.TubeGeometry(R.qCurve, 80, 0.11, 12); R.tube = add(new THREE.Mesh(R.qGeo, new THREE.MeshStandardMaterial({ color: 0x5fe3ff, transparent: true, opacity: 0.35, emissive: 0x1a5a7a })), 0, 0, 0, R.g);
  R.qL = add(plane(0.9, 0.3, lbl('QUEUE', '#5FE3FF')), 0.95, 1.1, 0.3, R.g); R.bL = add(plane(0.9, 0.3, lbl('BATCH', '#F7C531')), -0.6, 0.15, 0.4, R.g);
  R.cnC = live(cv(900, 300)[0], counterTex, 900, 300); R.cnT = tex(R.cnC.C); R.count = add(plane(1.8, 0.6, new THREE.MeshBasicMaterial({ map: R.cnT, transparent: true, toneMapped: false })), 0.2, -1.45, 0.4, R.g);
  // ---------- H: scale ----------
  R.h = add(new THREE.Group(), 540, 0, 0);
  const rackM = [0, 1, 2].map((k) => new THREE.MeshStandardMaterial({ color: 0x1a2030, emissive: 0xffffff, emissiveMap: tex(rackFace(k)), emissiveIntensity: 1.6 }));
  R.n59 = add(plane(1.9, 0.95, basic(slab('5.9 CR', 'log ek saath · cricket', '#8DFF6A'))), 0, 1.0, 0.8, R.h);
  R.racks = []; for (let r = 0; r < 4; r++) for (let k = 0; k < 9; k++) { const m = add(new THREE.Mesh(new THREE.BoxGeometry(0.42, 1.3, 0.5), rackM[(r + k) % 3]), (k - 4) * 0.5, -0.9, -r * 1.1, R.h); m.userData = { i: r * 9 + k }; R.racks.push(m); }
  R.must = add(plane(2.4, 0.8, basic(T2.label('THE VIDEO MUST PLAY!', '#F7C531', { w: 1024, h: 340, font: '400 96px Bungee', sub: 'JioHotstar engineering · 5.9 crore ek saath' }))), 0, 0.9, 0.8, R.h);
  // ---------- I: loop ----------
  R.i = add(new THREE.Group(), 580, 0.4, 0);
  R.ring = add(new THREE.Mesh(new THREE.TorusGeometry(1.25, 0.03, 8, 120), new THREE.MeshBasicMaterial({ color: 0x5fe3ff, toneMapped: false })), 0, 0, 0, R.i);
  R.lnodes = [['MOMENT', '#F7C531'], ['REEL', '#FF4F9A'], ['FAN WAR', '#FF7A3A'], ['VOTE', '#8DFF6A'], ['AGLA HAFTA', '#B48CFF']].map(([t, c], k) => { const a = Math.PI / 2 - k * TAU / 5; return add(plane(1.0, 0.42, basic(loopNode(t, c))), Math.cos(a) * 1.25, Math.sin(a) * 1.25, 0.1, R.i); });
  R.comet = add(new THREE.Mesh(new THREE.SphereGeometry(0.09, 16, 12), new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false })), 0, 0, 0.15, R.i);
  R.cometL = new THREE.PointLight(0x5fe3ff, 0, 4, 1.5); R.i.add(R.cometL);
  R.core = add(plane(1.5, 0.75, basic(T2.label('FORMULA', '#5FE3FF', { w: 768, h: 384, font: '400 104px Bungee', sub: 'clip-worthy moments' }))), 0, 0, 0.1, R.i);
  // ---------- outro edit strip (beside the turntable) ----------
  R.stC = live(cv(1024, 300)[0], strip, 1024, 300); R.stT = tex(R.stC.C); R.strip = add(plane(2.6, 0.76, new THREE.MeshBasicMaterial({ map: R.stT, transparent: true, toneMapped: false })), 200.0, 1.25, 1.1);
  // ---------- R: the reels feed (x=620): three phones scrolling the season's moments as vertical reels ----------
  R.r = add(new THREE.Group(), 620, 0, 0);
  R.phones = [['r_shirt', -1.25, 0.25], ['r_prank', 0, 0], ['r_proof', 1.25, -0.25]].map(([id, x, ry], k) => {
    const [c, g] = cv(270, 480), t = tex(c), grp = add(new THREE.Group(), x, 0.55, -Math.abs(x) * 0.25, R.r); grp.rotation.y = ry;
    grp.add(new THREE.Mesh(new RoundedBoxGeometry(1.1, 2.0, 0.07, 4, 0.1), std(0x101016, { metalness: 0.6, roughness: 0.3 })));
    const scr = plane(1.0, 1.85, new THREE.MeshBasicMaterial({ map: t, toneMapped: false, color: 0xd0d0d0 })); scr.position.z = 0.04; grp.add(scr);
    return { grp, id, c, g, t, k }; });
  R.reelTag = add(plane(1.7, 0.354, lbl('CLIP-WORTHY', '#FF4F9A', { sub: 'moments · har phone tak' })), -0.3, -1.05, 0.6, R.r);
  // ---------- W: the clip wall (x=660): 21 uploads of ONE moment, counted ----------
  R.w = add(new THREE.Group(), 660, 0, 0); R.wcards = [];
  fetch('data/clipwall.json').then((r) => r.json()).then((d) => { d.cards.forEach(([ch, v], i) => { const col = i % 4, row = Math.floor(i / 4), m = add(plane(0.86, 0.36, basic(chCard(ch, v, i))), (col - 1.5) * 0.92, 1.95 - row * 0.42, 0, R.w); m.userData.i = i; R.wcards.push(m); }); });
  R.wtot = add(plane(2.0, 1.0, basic(slab('~40 LAKH', '21 video · 16+ channels', '#F7C531'))), -0.45, -0.9, 0.6, R.w);
  WD.hooks.push(update);
}

function update(t, s) {
  // A
  R.a.visible = s.aO > 0.01;
  if (R.a.visible) { R.tvA.draw(t, clamp(s.aO)); R.tvA.grp.rotation.y = Math.sin(t * 0.6) * 0.06; for (const [m, d] of [[R.slA, 0], [R.slB, 0.25]]) { const k = clamp(s.statK * 1.6 - d); m.visible = k > 0.01; m.scale.setScalar(Math.max(0.001, 0.5 + 0.5 * k)); m.material.opacity = k; m.position.y = -0.65 + Math.sin(t * 1.4 + d * 9) * 0.04; } }
  // B
  R.b.visible = s.histO > 0.01;
  if (R.b.visible) { R.tvB.draw(t, clamp(s.histO)); R.rail.geometry.setDrawRange(0, Math.floor(R.railGeo.index.count * clamp(s.railK) / 3) * 3);
    R.nodes.forEach((m, k) => { const u = clamp([s.n1, s.n2, s.n3][k]); m.visible = u > 0.01; m.scale.setScalar(Math.max(0.001, 0.4 + 0.6 * u)); m.material.opacity = u; m.rotation.x = (1 - u) * 1.1; });
    R.slot.draw(t, clamp(s.slotO)); }
  // C
  R.c.visible = s.statusO > 0.01;
  if (R.c.visible) { R.tvC.draw(t, clamp(s.statusO)); const hm = 0.05 + 1.0 * clamp(s.barK), hw = 0.05 + 0.8 * clamp(s.barK * 1.3); R.barM.scale.y = hm; R.barM.position.y = -1.2 + hm / 2; R.barW.scale.y = hw; R.barW.position.y = -1.2 + hw / 2;
    R.lM.position.y = -1.2 + hm + 0.22; R.lW.position.y = -1.2 + hw + 0.22; }
  // D
  R.d.visible = s.cringeO > 0.01;
  if (R.d.visible) { R.quote.visible = s.quoteO > 0.01; R.quote.material.opacity = clamp(s.quoteO); R.quote.scale.setScalar(0.7 + 0.3 * clamp(s.quoteO)); R.brain.visible = s.brainK > 0.01 && s.quoteO < 0.5; R.tvD.draw(t, clamp(s.cringeO)); const bk = clamp(s.brainK) * (0.8 + 0.2 * Math.sin(t * 10)); if (R.brC.put(bk.toFixed(2), bk)) R.brT.needsUpdate = true; R.brain.scale.setScalar(0.9 + 0.1 * clamp(s.brainK)); }
  // E
  R.e.visible = s.warO > 0.01;
  if (R.e.visible) { R.tvE.draw(t, clamp(s.warO)); R.crowd.draw(t, clamp(s.crowdO));
    R.bub.forEach((m) => { const { team, i } = m.userData, u = clamp(s.swarmK * 1.4 - hash(i) * 0.4), side = team ? 1 : -1, j = hash(i + 3);
      m.visible = u > 0.01; m.position.set(side * (2.2 - 1.7 * u) + Math.sin(t * 2 + i) * 0.08 + side * s.crash * (j - 0.2) * 0.6, -1.4 + j * 1.6 + Math.cos(t * 1.7 + i) * 0.05 + s.crash * (hash(i + 7) - 0.5) * 0.8, 0.6 + j * 0.3); m.rotation.z = side * -0.15 + s.crash * (j - 0.5); m.material.opacity = u; });
    R.x2.visible = s.x2 > 0.01; R.x2.material.opacity = clamp(s.x2); R.x2.scale.setScalar(0.6 + 0.4 * clamp(s.x2 * 1.4));
    const vn = 3.5 * clamp(s.vcountK) ** 1.5, vt = vn.toFixed(2) + ' ARAB'; if (R.vcC.put(vt, vt, 'VOTE · SEASON 20 · 60 DIN')) R.vcT.needsUpdate = true; R.vcount.visible = s.vcountK > 0.01; }
  // F
  R.f.visible = s.feedO > 0.01;
  if (R.f.visible) { R.tvF.draw(t, clamp(s.feedO)); R.wall.draw(t, clamp(s.wallO)); const k = `${s.delayK.toFixed(2)}|${s.cutK.toFixed(2)}`; if (R.tlC.put(k, clamp(s.delayK), clamp(s.cutK))) R.tlT.needsUpdate = true;
    R.cam13.visible = false; R.tl.visible = false; R.cam100.visible = s.camO > 0.01; R.cam100.material.opacity = clamp(s.camO); R.cam100.scale.setScalar(0.6 + 0.4 * clamp(s.camO * 1.3)); }
  // G
  R.g.visible = s.voteO > 0.01;
  if (R.g.visible) { const pk = s.pipeK; R.phone.rotation.y = 0.3 + Math.sin(t) * 0.05;
    R.taps.forEach((m, i) => { const u = ((t * 0.9 + i / R.taps.length) % 1); m.visible = pk > 0.05; m.position.set(-1.35 + u * 0.8, 0.9 + Math.sin(u * Math.PI) * 0.5 + (hash(i) - 0.5) * 0.5, 0.1 + hash(i + 1) * 0.2); m.scale.setScalar(1 - u * 0.5); });
    R.crates.forEach((m, i) => { const u = (t * 0.25 + i / 4) % 1; const p = R.qCurve.getPointAt(u); m.position.copy(p); m.rotation.set(t + i, t * 0.7 + i, 0); m.visible = pk > 0.3; m.scale.setScalar(clamp((pk - 0.3) * 3)); });
    R.tube.material.opacity = 0.35 * clamp(pk * 2); R.qL.visible = R.bL.visible = pk > 0.3;
    const n = Math.floor(5e9 * clamp(s.countK) ** 2), txt = n >= 1e9 ? (n / 1e9).toFixed(2) + ' ARAB' : n.toLocaleString('en-IN'); if (R.cnC.put(txt, txt, 'EMOJI · 2019 WORLD CUP')) R.cnT.needsUpdate = true; R.count.visible = s.countK > 0.01; }
  // H
  R.h.visible = s.scaleO > 0.01;
  if (R.h.visible) { R.racks.forEach((m) => { const u = clamp(s.rackK * 40 - m.userData.i); m.scale.set(1, Math.max(0.001, u), 1); m.position.y = -0.9 - (1 - u) * 0.65; m.visible = u > 0.01; });
    const k59 = clamp(s.n59K) * (1 - clamp(s.mustO)); R.n59.visible = k59 > 0.01; R.n59.material.opacity = k59; R.n59.scale.setScalar(0.6 + 0.4 * clamp(s.n59K * 1.4));
    R.must.visible = s.mustO > 0.01; R.must.material.opacity = clamp(s.mustO); R.must.scale.setScalar(0.7 + 0.3 * clamp(s.mustO * 1.3)); }
  // I
  R.i.visible = s.loopO > 0.01;
  if (R.i.visible) { R.i.scale.setScalar(Math.max(0.001, clamp(s.loopO))); R.i.rotation.z = s.loopSpin; R.lnodes.forEach((m, k) => { const u = clamp(s.loopK * 5 - k); m.material.opacity = 0.3 + 0.7 * u; m.scale.setScalar(0.8 + 0.2 * u); m.rotation.z = -s.loopSpin; });
    const a = Math.PI / 2 - (t * 1.4 % TAU); R.comet.position.set(Math.cos(a) * 1.25, Math.sin(a) * 1.25, 0.15); R.cometL.position.copy(R.comet.position); R.cometL.intensity = 8 * clamp(s.loopK); R.comet.visible = s.loopK > 0.1; R.core.rotation.z = -s.loopSpin; }
  // new: hook clip switch handled by tv(); reels feed
  R.r.visible = s.reelO > 0.01;
  if (R.r.visible) { R.phones.forEach((p) => { const u = clamp(s.reelK * 3 - p.k); p.grp.visible = u > 0.01; p.grp.scale.setScalar(Math.max(0.001, u)); p.grp.position.y = 0.55 + Math.sin(t * 1.2 + p.k) * 0.05;
      const g = p.g; g.fillStyle = '#000'; g.fillRect(0, 0, 270, 480); M.draw(g, p.id, 0, 0, 270, 480, { fit: 'cover' }); g.fillStyle = 'rgba(0,0,0,0.35)'; g.fillRect(0, 380, 270, 100);
      g.font = '400 30px Bungee'; g.fillStyle = '#FF4F9A'; g.fillText('♥', 228, 300); g.fillStyle = '#F6E7CF'; g.fillText('💬', 222, 350); g.font = '700 18px JBM'; g.fillText('#BiggBoss20', 14, 420); g.fillStyle = 'rgba(246,231,207,0.7)'; g.fillRect(14, 440, 150, 8); p.t.needsUpdate = true; });
    R.reelTag.visible = s.reelK > 0.6; R.reelTag.material.opacity = clamp((s.reelK - 0.6) * 3); }
  R.w.visible = s.wallO2 > 0.01;
  if (R.w.visible) { R.wcards.forEach((m) => { const u = clamp(s.wallK * 22 - m.userData.i); m.visible = u > 0.01; m.scale.setScalar(Math.max(0.001, 0.4 + 0.6 * u)); m.material.opacity = u; });
    R.wtot.visible = s.wallK > 0.85; R.wtot.material.opacity = clamp((s.wallK - 0.85) * 7); R.wtot.scale.setScalar(0.7 + 0.3 * clamp((s.wallK - 0.85) * 7)); }
  // outro strip
  R.strip.visible = s.editO > 0.01;
  if (R.strip.visible) { R.strip.material.opacity = clamp(s.editO); R.strip.scale.setScalar(0.7 + 0.3 * clamp(s.editO)); const k = s.editK.toFixed(2); if (R.stC.put(k, 1, clamp(s.editK))) R.stT.needsUpdate = true; R.strip.position.y = 1.25 + Math.sin(t * 1.3) * 0.04; }
}
