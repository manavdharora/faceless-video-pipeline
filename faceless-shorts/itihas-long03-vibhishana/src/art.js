// Stage art for long-form #2 (1920x1080, floor FY = 836). Valmiki = full colour; later tellings = amber shadow screen.
// Bright things (fire, auras, astras) are drawn bright on purpose: the WebGL bloom pass makes them glow.
import * as EP from './core/epic.js';
import { POSES } from './core/cast.js';
import * as ST from './stage16.js';
import { look } from './engine.js';
export const W = 1920, H = 1080, FY = ST.FY, TAU = Math.PI * 2;
export const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
export const lerp = (a, b, k) => a + (b - a) * k;
export const eio = (k) => (k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2);
export const hash = (i) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const lin = (g, y0, y1, stops) => { const l = g.createLinearGradient(0, y0, 0, y1); stops.forEach(([o, c]) => l.addColorStop(o, c)); return l; };
const rad = (g, x, y, r0, r1, stops) => { const l = g.createRadialGradient(x, y, r0, x, y, r1); stops.forEach(([o, c]) => l.addColorStop(o, c)); return l; };
export function glow(g, x, y, r, col, a = 1) { g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = rad(g, x, y, 0, r, [[0, `rgba(${col},${a})`], [1, `rgba(${col},0)`]]); g.fillRect(x - r, y - r, 2 * r, 2 * r); g.restore(); }
const CACHE = new Map();
function cached(key, w, h, draw) { let c = CACHE.get(key); if (c) return c; c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d')); CACHE.set(key, c); return c; }

// ---------------- characters ----------------
export const P = POSES;
export const pose = (name, extra = {}) => ({ ...POSES[name], ...extra });
export function ch(g, who, x, y, s, t, o = {}) { EP.char(g, x, y, s, { who, t, ...o }); }
// lying on the ground (asleep / fallen): the whole rig rotated about the feet
export function lying(g, who, x, y, s, t, { face = 1, expr = 'calm', alpha = 1, glow: gl = 0, light = null } = {}) {
  const so = light == null ? {} : { sil: true, silCol: light ? '#FFF1CC' : '#1A1210', silRim: light ? '#E8A040' : '#FFD58A' };
  g.save(); g.translate(x, y); g.rotate(-Math.PI / 2 * face * 0.98); EP.char(g, 0, 0, s, { who, t: t * 0.3, face, alpha, glow: gl, ...so, pose: { ...POSES.stand, armN: [0.1, 0.2], armF: [-0.05, 0.1], expr, blink: expr === 'calm' ? 1 : 0 } }); g.restore();
}
// shadow-screen silhouette: dark for mortals/rakshasas, light (cream) for deities
export function sil(g, who, x, y, s, t, o = {}) { const light = o.light; EP.char(g, x, y, s, { who, t, sil: true, silCol: light ? '#FFF1CC' : '#1A1210', silRim: light ? '#E8A040' : '#FFD58A', ...o }); if (light) glow(g, x, y - 420 * s, 200 * s, '255,214,140', 0.12); }

// ---------------- skies, ground, particles ----------------
export function nightSky(g, t, { top = '#0B0816', mid = '#1C1230', hor = '#5A2A1E', glowCol = '242,118,46', glowA = 0.5, stars = 90 } = {}) {
  g.fillStyle = lin(g, 0, FY, [[0, top], [0.62, mid], [1, hor]]); g.fillRect(0, 0, W, H);
  g.fillStyle = rad(g, W / 2, FY + 40, 40, 1100, [[0, `rgba(${glowCol},${glowA})`], [0.5, `rgba(${glowCol},${glowA * 0.25})`], [1, `rgba(${glowCol},0)`]]); g.fillRect(0, 0, W, H);
  for (let i = 0; i < stars; i++) { const x = hash(i) * W, y = hash(i + 50) * FY * 0.7, tw = 0.4 + 0.6 * Math.abs(Math.sin(t * (0.6 + hash(i + 9)) + i)); g.fillStyle = `rgba(255,244,220,${0.25 + 0.55 * tw * hash(i + 3)})`; g.fillRect(x, y, 2.2, 2.2); }
}
export function ground(g, col = '#1A120C', edge = 'rgba(255,170,90,0.18)') { g.fillStyle = lin(g, FY - 10, H, [[0, col], [1, '#07050A']]); g.fillRect(0, FY - 10, W, H - FY + 10); g.strokeStyle = edge; g.lineWidth = 3; g.beginPath(); g.moveTo(0, FY - 8); g.bezierCurveTo(600, FY - 20, 1300, FY + 4, W, FY - 10); g.stroke(); }
export function embers(g, t, n = 60, { x0 = 0, x1 = W, y0 = FY + 60, hgt = 900, col = '255,150,60', size = 3 } = {}) {
  g.save(); g.globalCompositeOperation = 'lighter';
  for (let i = 0; i < n; i++) { const sp = 0.05 + hash(i + 11) * 0.09, u = (t * sp + hash(i)) % 1, x = x0 + hash(i + 3) * (x1 - x0) + Math.sin(t * (0.8 + hash(i + 5)) + i) * 40, y = y0 - u * hgt, a = Math.sin(u * Math.PI) * (0.5 + 0.5 * hash(i + 7));
    g.fillStyle = `rgba(${col},${a})`; g.beginPath(); g.arc(x, y, size * (0.6 + hash(i + 13)), 0, TAU); g.fill(); }
  g.restore();
}
export function smoke(g, t, x, y, { n = 10, col = '120,80,140', a = 0.18, spread = 120, rise = 500 } = {}) {
  for (let i = 0; i < n; i++) { const u = (t * 0.06 + i / n) % 1, px = x + Math.sin(u * 5 + i) * spread * u, py = y - u * rise, r = 40 + u * 180; g.fillStyle = rad(g, px, py, 0, r, [[0, `rgba(${col},${a * Math.sin(u * Math.PI)})`], [1, `rgba(${col},0)`]]); g.fillRect(px - r, py - r, 2 * r, 2 * r); }
}
export function fireflies(g, t, n = 26, { y0 = 300, y1 = FY } = {}) {
  g.save(); g.globalCompositeOperation = 'lighter';
  for (let i = 0; i < n; i++) { const x = (hash(i) * W + Math.sin(t * 0.4 + i) * 80 + t * 6) % W, y = lerp(y0, y1, hash(i + 4)) + Math.sin(t * 0.9 + i * 2) * 30, a = 0.5 + 0.5 * Math.sin(t * 3 + i * 1.7);
    g.fillStyle = `rgba(210,255,140,${0.7 * a})`; g.beginPath(); g.arc(x, y, 3, 0, TAU); g.fill(); glow(g, x, y, 16, '200,255,130', 0.35 * a); }
  g.restore();
}
export function mist(g, t, y, { a = 0.25, col = '200,190,210' } = {}) { for (let i = 0; i < 5; i++) { const x = ((t * 14 * (1 + i * 0.3) + i * 520) % (W + 900)) - 450; g.fillStyle = rad(g, x, y + i * 18, 0, 420, [[0, `rgba(${col},${a})`], [1, `rgba(${col},0)`]]); g.fillRect(x - 420, y - 200, 840, 520); } }

// ---------------- the sacrificial fire (vedi + flame), the motif ----------------
export function flame(g, x, y, s, t, { k = 1, col = 'warm' } = {}) {
  if (k <= 0) return; s *= k;
  const c = col === 'warm' ? [['#FFF6D8', '#FFD25A', '#F2762E', '#B8321A']] : [['#F4FFFF', '#9FD8FF', '#4A7AE8', '#2A2A8A']];
  const [c0, c1, c2, c3] = c[0];
  glow(g, x, y - 60 * s, 380 * s, col === 'warm' ? '242,118,46' : '90,140,255', 0.55);
  for (let L = 0; L < 3; L++) { const w = (120 - L * 34) * s, h = (300 - L * 70) * s, fl = Math.sin(t * (9 + L * 3) + L) * 0.12 + Math.sin(t * 17 + L * 2) * 0.06;
    g.beginPath(); g.moveTo(x - w, y); g.bezierCurveTo(x - w * 1.1, y - h * 0.4, x - w * 0.3 + fl * w, y - h * 0.7, x + fl * w * 1.4, y - h); g.bezierCurveTo(x + w * 0.4 + fl * w, y - h * 0.6, x + w * 1.1, y - h * 0.4, x + w, y); g.closePath();
    g.fillStyle = lin(g, y, y - h, [[0, [c3, c2, c1][L]], [0.5, [c2, c1, c0][L]], [1, [c1, c0, c0][L]]]); g.fill(); }
}
export function altar(g, x, y, s, t, { fire = 1 } = {}) {
  g.save(); g.translate(x, y); g.scale(s, s);
  for (let i = 0; i < 3; i++) { const w = 240 - i * 40, h = 34; g.fillStyle = ['#5A3A22', '#6E4A2C', '#7E5634'][i]; g.fillRect(-w / 2, -h * (i + 1), w, h); g.strokeStyle = '#24160F'; g.lineWidth = 3; g.strokeRect(-w / 2, -h * (i + 1), w, h); }
  g.fillStyle = '#2A1A10'; g.beginPath(); g.ellipse(0, -102, 70, 12, 0, 0, TAU); g.fill();
  g.restore(); flame(g, x, y - 104 * s, 0.9 * s, t, { k: fire });
  if (fire > 0.05) embers(g, t, 24, { x0: x - 140 * s, x1: x + 140 * s, y0: y - 120 * s, hgt: 600 * s, size: 2.6 });
}
// ---------------- Nikumbhila grove (night, banyan roots, the altar) ----------------
function banyan(g, x, y, s, dark) {
  g.save(); g.translate(x, y); g.scale(s, s); g.fillStyle = dark; g.strokeStyle = 'rgba(0,0,0,0.4)';
  g.beginPath(); g.moveTo(-60, 0); g.bezierCurveTo(-40, -200, -30, -420, -20, -560); g.lineTo(30, -560); g.bezierCurveTo(40, -400, 60, -200, 80, 0); g.fill();
  for (let i = 0; i < 9; i++) { const rx = -300 + i * 75 + hash(i) * 30; g.fillRect(rx, -520 + hash(i + 2) * 60, 6 + hash(i) * 6, 520); }
  for (let i = 0; i < 7; i++) { g.beginPath(); g.ellipse(-260 + i * 90, -600 - hash(i + 4) * 80, 200, 110, 0, 0, TAU); g.fill(); }
  g.restore();
}
export function grove(g, t, { fire = 1, shift = 0 } = {}) {
  nightSky(g, t, { top: '#07060F', mid: '#141026', hor: '#2A1630', glowA: 0.35 * fire + 0.08, stars: 50 });
  g.save(); g.translate(-shift * 0.3, 0); banyan(g, 160, FY + 20, 1.3, '#120C18'); banyan(g, 1780, FY + 30, 1.4, '#120C18'); banyan(g, 980, FY - 20, 0.8, '#1C1426'); g.restore();
  g.save(); g.translate(-shift * 0.6, 0); banyan(g, -40, FY + 60, 1.9, '#09060C'); banyan(g, 2000, FY + 60, 2.0, '#09060C'); g.restore();
  ground(g, '#140E12', `rgba(242,118,46,${0.12 + 0.2 * fire})`);
  fireflies(g, t, 22);
}
// ---------------- manuscript stage: palm leaf on dark cloth, lit by a diya ----------------
export function manuscript(g, t, { glowLeaf = 1, reveal = 0 } = {}) {
  look.thr = Math.max(look.thr, 0.86);
  g.fillStyle = lin(g, 0, H, [[0, '#120C0A'], [1, '#05040A']]); g.fillRect(0, 0, W, H);
  const lk = 1 + 0.04 * Math.sin(t * 7.1) + 0.03 * Math.sin(t * 13.3);
  g.fillStyle = rad(g, 1500, 820, 20, 900 * lk, [[0, 'rgba(255,170,80,0.42)'], [1, 'rgba(255,170,80,0)']]); g.fillRect(0, 0, W, H);
  for (let i = 0; i < 4; i++) { g.save(); g.translate(960, 520 + (i - 1.5) * 150); g.rotate(-0.04 + i * 0.015);
    g.fillStyle = lin(g, -55, 55, [[0, '#CDB585'], [1, '#A88E5C']]); g.beginPath(); g.roundRect(-760, -55, 1520, 110, 30); g.fill(); g.strokeStyle = 'rgba(90,60,30,0.5)'; g.lineWidth = 2; g.stroke();
    g.fillStyle = 'rgba(70,40,20,0.75)'; g.beginPath(); g.arc(-560, 0, 8, 0, TAU); g.arc(560, 0, 8, 0, TAU); g.fill();
    g.fillStyle = 'rgba(60,34,16,0.55)'; for (let j = 0; j < 3; j++) for (let q = 0; q < 46; q++) if (hash(i * 300 + j * 50 + q) > 0.18) g.fillRect(-520 + q * 23, -30 + j * 24, 14 + hash(q + i) * 8, 4);
    if (i === 1 && glowLeaf > 0) { g.globalCompositeOperation = 'lighter'; g.fillStyle = `rgba(255,170,60,${0.12 * glowLeaf})`; g.beginPath(); g.roundRect(-760, -55, 1520, 110, 30); g.fill(); }
    g.restore(); }
  diya(g, 1560, 900, 1.4, t);
  embers(g, t, 18, { x0: 1300, x1: 1800, y0: 900, hgt: 700, col: '255,200,120', size: 2 });
}
export function diya(g, x, y, s, t) { g.save(); g.translate(x, y); g.scale(s, s); g.fillStyle = '#8E4A22'; g.beginPath(); g.ellipse(0, 0, 46, 16, 0, 0, Math.PI); g.fill(); g.restore(); flame(g, x, y - 4 * s, 0.22 * s, t); }

// ---------------- the shadow screen (later tellings): amber lamp-lit cloth ----------------
export function screen(g, t, { hot = [960, 420], label = '' } = {}) {
  look.bloom = Math.min(look.bloom, 0.3); look.thr = Math.max(look.thr, 0.93);
  const lk = 1 + 0.035 * Math.sin(t * 7.1) + 0.025 * Math.sin(t * 13.7 + 1.3);
  g.fillStyle = '#3A1E0E'; g.fillRect(0, 0, W, H);
  g.fillStyle = rad(g, hot[0], hot[1], 30, 1250 * lk, [[0, '#EFD29A'], [0.3, '#DDB06A'], [0.65, '#A8703A'], [1, '#4A2812']]); g.fillRect(0, 0, W, H);
  const fib = cached('fibre', 512, 512, (c) => { for (let i = 0; i < 2600; i++) { c.fillStyle = `rgba(90,50,20,${0.05 + hash(i) * 0.08})`; c.fillRect(hash(i + 1) * 512, hash(i + 2) * 512, 1 + hash(i + 3) * 30, 1.2); } });
  for (let x = 0; x < W; x += 512) for (let y = 0; y < H; y += 512) g.drawImage(fib, x, y);
  g.fillStyle = 'rgba(40,20,8,0.55)'; g.fillRect(0, FY + 40, W, H);           // ledge shadow
  g.strokeStyle = '#2A160A'; g.lineWidth = 22; g.strokeRect(11, 11, W - 22, H - 22);
}
// ---------------- map (parchment ink map on dark cloth) ----------------
export function map(g, t, { route = 0, back = 0, marker = 'hanuman' } = {}) {
  g.fillStyle = '#0E0A08'; g.fillRect(0, 0, W, H);
  g.save(); g.translate(960, 540); g.fillStyle = lin(g, -480, 480, [[0, '#E2CC98'], [1, '#C6A86E']]); g.beginPath(); g.roundRect(-760, -500, 1520, 1000, 26); g.fill(); g.restore();
  g.strokeStyle = '#5A3A1A'; g.lineWidth = 4; g.fillStyle = 'rgba(120,90,50,0.25)';
  // stylised subcontinent coast (not to scale) + Lanka
  const coast = [[520, 140], [700, 120], [900, 160], [1150, 130], [1330, 190], [1420, 330], [1330, 470], [1220, 560], [1120, 700], [1040, 840], [990, 900], [930, 830], [880, 690], [800, 560], [680, 470], [560, 380], [480, 260]];
  g.beginPath(); coast.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.fill(); g.stroke();
  g.beginPath(); g.ellipse(1080, 975, 46, 62, 0.3, 0, TAU); g.fill(); g.stroke();
  for (let i = 0; i < 9; i++) { const x = 640 + i * 80, y = 200 + Math.sin(i) * 20; g.beginPath(); g.moveTo(x - 34, y + 30); g.lineTo(x, y - 30); g.lineTo(x + 34, y + 30); g.stroke(); }  // Himalaya glyphs
  const A = [1080, 960], B = [820, 200]; const pt = (u) => { const cx = 1250, cy = 560; return [(1 - u) * (1 - u) * A[0] + 2 * (1 - u) * u * cx + u * u * B[0], (1 - u) * (1 - u) * A[1] + 2 * (1 - u) * u * cy + u * u * B[1]]; };
  g.save(); g.strokeStyle = '#B8321A'; g.lineWidth = 6; g.setLineDash([16, 14]); g.beginPath(); for (let u = 0; u <= route; u += 0.01) { const [x, y] = pt(u); u ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); g.restore();
  const u = back > 0 ? 1 - back : route, [mx, my] = pt(clamp(u)); glow(g, mx, my, 70, '242,160,60', 0.9); g.fillStyle = '#FFF4D6'; g.beginPath(); g.arc(mx, my, 14, 0, TAU); g.fill();
  if (back > 0) { g.fillStyle = '#3E6A3A'; g.beginPath(); g.moveTo(mx - 30, my - 14); g.lineTo(mx, my - 56); g.lineTo(mx + 30, my - 14); g.closePath(); g.fill(); g.strokeStyle = '#24160F'; g.lineWidth = 3; g.stroke(); }
  return { pt };
}

// ---------------- FX ----------------
// serpent arrow: from (x0,y0) to (x1,y1) at u; sinuous purple-trail body with a hooded head
export function serpent(g, x0, y0, x1, y1, u, t, { i = 0 } = {}) {
  if (u <= 0) return; const L = Math.hypot(x1 - x0, y1 - y0), ang = Math.atan2(y1 - y0, x1 - x0), hu = clamp(u);
  g.save(); g.translate(x0, y0); g.rotate(ang);
  const head = hu * L, tail = Math.max(0, head - 360);
  g.globalCompositeOperation = 'lighter'; g.strokeStyle = 'rgba(160,80,200,0.55)'; g.lineWidth = 18; g.lineCap = 'round';
  g.beginPath(); for (let d = tail; d <= head; d += 8) { const w = Math.sin(d * 0.04 - t * 14 + i) * 22 * ((d - tail) / 360); d === tail ? g.moveTo(d, w) : g.lineTo(d, w); } g.stroke();
  g.globalCompositeOperation = 'source-over'; g.strokeStyle = '#3A6A3A'; g.lineWidth = 9;
  g.beginPath(); for (let d = Math.max(tail, head - 220); d <= head; d += 6) { const w = Math.sin(d * 0.04 - t * 14 + i) * 22; d === Math.max(tail, head - 220) ? g.moveTo(d, w) : g.lineTo(d, w); } g.stroke();
  const hw = Math.sin(head * 0.04 - t * 14 + i) * 22; g.fillStyle = '#4A8A4A'; g.beginPath(); g.ellipse(head + 8, hw, 18, 12, 0, 0, TAU); g.fill(); g.strokeStyle = '#1A2A1A'; g.lineWidth = 2.5; g.stroke();
  g.restore();
}
// coils binding a figure (lying or standing at x,y), k 0..1
export function coils(g, x, y, len, k, t, { vertical = false } = {}) {
  if (k <= 0) return; g.save(); g.translate(x, y); if (!vertical) g.rotate(-Math.PI / 2);
  for (let j = 0; j < 7 * k; j++) { const yy = -40 - j * len / 7, a = 0.6 + 0.4 * Math.sin(t * 3 + j);
    g.strokeStyle = '#3A6A3A'; g.lineWidth = 10; g.beginPath(); g.ellipse(0, yy, 70, 20, 0.2 * Math.sin(j), 0.1, Math.PI * 1.9); g.stroke();
    g.strokeStyle = `rgba(190,110,230,${0.4 * a})`; g.lineWidth = 3; g.stroke(); }
  g.restore();
}
// straight arrow with a light trail
export function arrow(g, x0, y0, x1, y1, u, { col = '255,220,150', len = 260 } = {}) {
  if (u <= 0 || u > 1.05) return; const x = lerp(x0, x1, clamp(u)), y = lerp(y0, y1, clamp(u)), a = Math.atan2(y1 - y0, x1 - x0);
  g.save(); g.globalCompositeOperation = 'lighter'; const tx = x - Math.cos(a) * len, ty = y - Math.sin(a) * len; const lg = g.createLinearGradient(tx, ty, x, y); lg.addColorStop(0, `rgba(${col},0)`); lg.addColorStop(1, `rgba(${col},0.95)`);
  g.strokeStyle = lg; g.lineWidth = 7; g.lineCap = 'round'; g.beginPath(); g.moveTo(tx, ty); g.lineTo(x, y); g.stroke(); g.restore(); glow(g, x, y, 40, col, 0.8);
}
// astra orb (white-gold or blue), charge 0..1
export function orb(g, x, y, r, t, { col = '255,236,180', k = 1 } = {}) { if (k <= 0) return; const p = 1 + 0.08 * Math.sin(t * 20); glow(g, x, y, r * 3 * p * k, col, 0.6); glow(g, x, y, r * 1.2 * p * k, '255,255,245', 1); for (let i = 0; i < 8; i++) { const a = i * TAU / 8 + t * 2; g.save(); g.globalCompositeOperation = 'lighter'; g.strokeStyle = `rgba(${col},0.5)`; g.lineWidth = 3; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * r * 2.4 * k, y + Math.sin(a) * r * 2.4 * k); g.stroke(); g.restore(); } }
export function shockwave(g, x, y, u, { col = '255,236,190', maxR = 1400 } = {}) { if (u <= 0 || u >= 1) return; const r = maxR * Math.pow(u, 0.6); g.save(); g.globalCompositeOperation = 'lighter'; g.strokeStyle = `rgba(${col},${0.8 * (1 - u)})`; g.lineWidth = 40 * (1 - u) + 4; g.beginPath(); g.ellipse(x, y, r, r * 0.32, 0, 0, TAU); g.stroke(); g.restore(); }
// massed vanara army (cached sprite of a small silhouette), falling outward in waves from cx at u
export function army(g, t, { n = 260, y = FY + 30, cx = 960, fall = 0, tint = '#1E140E' } = {}) {
  const sp = cached('vanara-' + tint, 120, 180, (c) => { c.translate(60, 170); EP.char(c, 0, 0, 0.33, { who: 'angad', t: 0, sil: true, silCol: tint, silRim: '#5A3A22' }); });
  for (let i = 0; i < n; i++) { const row = i % 5, x = (hash(i) * 2300 - 190), yy = y + row * 34 - 120 + hash(i + 2) * 20, s = 0.6 + row * 0.13;
    const dist = Math.abs(x - cx) / 1200, fu = clamp((fall - dist * 0.6) * 3), ang = fu * (Math.PI / 2) * (x < cx ? -1 : 1) * 0.95;
    const bob = Math.sin(t * 3 + i) * 3 * (1 - fu);
    g.save(); g.translate(x, yy + bob); g.rotate(ang); g.scale(s, s); g.drawImage(sp, -60, -170); g.restore(); }
}
// the crown, rolling to rest (no body ever shown)
export function crown(g, x, y, s, t, { roll = 1 } = {}) {
  const a = (1 - roll) * -TAU * 0.9, dx = (1 - roll) * -260;
  g.save(); g.translate(x + dx, y); g.rotate(a * 0.25); g.scale(s, s);
  g.fillStyle = '#E2A93B'; g.strokeStyle = '#6A4A10'; g.lineWidth = 4;
  g.beginPath(); g.moveTo(-90, 0); g.lineTo(-90, -60); g.lineTo(-60, -30); g.lineTo(-30, -90); g.lineTo(0, -36); g.lineTo(30, -90); g.lineTo(60, -30); g.lineTo(90, -60); g.lineTo(90, 0); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = '#B8322A'; g.beginPath(); g.arc(0, -22, 12, 0, TAU); g.fill(); g.fillStyle = '#2E7A55'; g.beginPath(); g.arc(-50, -16, 8, 0, TAU); g.arc(50, -16, 8, 0, TAU); g.fill();
  g.restore(); glow(g, x + dx, y - 30 * s, 160 * s, '255,214,120', 0.35 + 0.15 * Math.sin(t * 4));
}
// Indrajit's purple pennant with notches (round tally)
export function pennant(g, x, y, t, notches = 0, { s = 1 } = {}) {
  g.save(); g.translate(x, y); g.scale(s, s); g.strokeStyle = '#3A2A20'; g.lineWidth = 7; g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -320); g.stroke();
  const wv = (k) => Math.sin(t * 3 + k * 2) * 12 * k; g.fillStyle = '#6B2A6E'; g.beginPath(); g.moveTo(0, -320); g.bezierCurveTo(70, -330 + wv(0.4), 140, -300 + wv(0.8), 200, -300 + wv(1)); g.lineTo(150, -270 + wv(0.8)); g.lineTo(200, -240 + wv(1)); g.bezierCurveTo(140, -240 + wv(0.8), 70, -250 + wv(0.4), 0, -240); g.closePath(); g.fill(); g.strokeStyle = '#24160F'; g.lineWidth = 3; g.stroke();
  g.fillStyle = '#F0B83A'; for (let i = 0; i < notches; i++) { g.fillRect(28 + i * 34, -300 + wv(0.2 + i * 0.15), 10, 44); }
  g.restore();
}
export { ST, EP };
