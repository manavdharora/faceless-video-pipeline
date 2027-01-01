// Itihas Untold epic 2D sets (portrait 1080x1920, characters stand on FLOOR = 1330; below it the ground darkens for captions).
// Each set = a cached static painting (drawn once at 1.5x into an offscreen canvas) + live layers (>= 5 moving things each,
// bang-motion "assets must feel alive"). Usage in a shot:   S.back(g, 'lanka', t);  ...characters...  S.front(g, 'lanka', t);
// Sets: kailash · lanka (night court) · forest (Panchavati) · shore · battle · night · palace (Ayodhya) · ashram.
// The pieces (kailash(), cloud(), bird(), flag(), flame()...) are exported for scenes that need them to move (a lifted mountain).
import { PW, PH, FLOOR, clamp, lerp } from './puppet.js';
import { smooth } from './epic.js';
const TAU = Math.PI * 2;
const CS = 1.5, CACHE = new Map();
function cached(key, draw) {
  let c = CACHE.get(key); if (c) return c;
  c = document.createElement('canvas'); c.width = PW * CS; c.height = PH * CS; const x = c.getContext('2d'); x.scale(CS, CS); draw(x); CACHE.set(key, c); return c;
}
const still = (g, key, draw) => g.drawImage(cached(key, draw), 0, 0, PW, PH);
function pts(g, p) { g.beginPath(); p.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); }
const lin = (g, y0, y1, stops) => { const gr = g.createLinearGradient(0, y0, 0, y1); stops.forEach(([o, c]) => gr.addColorStop(o, c)); return gr; };
const glow = (g, x, y, r, col) => { const gr = g.createRadialGradient(x, y, 2, x, y, r); gr.addColorStop(0, col); gr.addColorStop(1, col.replace(/[\d.]+\)$/, '0)')); g.fillStyle = gr; g.fillRect(x - r, y - r, 2 * r, 2 * r); };
const wrap = (v, a, b) => ((((v - a) % (b - a)) + (b - a)) % (b - a)) + a;

// ---------- shared pieces ----------
export function sky(g, stops, sun = null) { g.fillStyle = lin(g, 0, FLOOR, stops); g.fillRect(0, 0, PW, PH); if (sun) glow(g, sun[0], sun[1], sun[2], sun[3]); }
export function ground(g, top = '#8A7148', mid = '#5A4528') {
  g.fillStyle = lin(g, FLOOR - 20, PH, [[0, top], [0.18, mid], [0.45, '#22180F'], [1, '#100A06']]);
  g.beginPath(); g.moveTo(0, FLOOR - 12); g.bezierCurveTo(300, FLOOR - 24, 700, FLOOR + 2, 1080, FLOOR - 14); g.lineTo(1080, PH); g.lineTo(0, PH); g.closePath(); g.fill();
  g.strokeStyle = 'rgba(255,220,160,0.3)'; g.lineWidth = 3; g.beginPath(); g.moveTo(0, FLOOR - 12); g.bezierCurveTo(300, FLOOR - 24, 700, FLOOR + 2, 1080, FLOOR - 14); g.stroke();
  g.fillStyle = 'rgba(36,22,15,0.4)'; for (const [x, y, r] of [[150, 1352, 9], [420, 1366, 6], [610, 1348, 8], [880, 1360, 10], [990, 1378, 6]]) { g.beginPath(); g.ellipse(x, y, r * 1.6, r, 0, 0, TAU); g.fill(); }
}
export function floorTiles(g, col = '#5A1E1A', line = 'rgba(255,200,120,0.18)') {      // polished interior floor with perspective lines
  g.fillStyle = lin(g, FLOOR - 30, PH, [[0, col], [0.3, '#2A0E0C'], [1, '#0E0505']]); g.fillRect(0, FLOOR - 30, PW, PH);
  g.strokeStyle = line; g.lineWidth = 2; for (let i = -8; i <= 8; i++) { g.beginPath(); g.moveTo(540 + i * 60, FLOOR - 30); g.lineTo(540 + i * 260, PH); g.stroke(); }
  for (let j = 0; j < 6; j++) { const y = FLOOR - 30 + Math.pow(j / 6, 1.8) * 560; g.beginPath(); g.moveTo(0, y); g.lineTo(PW, y); g.stroke(); }
}
export function cloud(g, x, y, s, lit = '#FBE3CC', dk = '#C99AA0') {
  g.save(); g.translate(x, y); g.scale(s, s); const lobes = [[-90, 10, 44], [-40, -12, 60], [30, -20, 68], [98, 2, 48], [10, 18, 56]];
  g.fillStyle = dk; for (const [cx, cy, r] of lobes) { g.beginPath(); g.arc(cx, cy, r, 0, TAU); g.fill(); }
  g.fillStyle = lit; for (const [cx, cy, r] of lobes) { g.beginPath(); g.arc(cx - 6, cy - 9, r * 0.86, 0, TAU); g.fill(); } g.restore();
}
export function clouds(g, t, rows, lit, dk) { for (const [i, [y, s, sp]] of rows.entries()) cloud(g, wrap(t * sp + i * 520, -280, 1360), y, s, lit, dk); }
export function bird(g, x, y, s, t, ph, col = 'rgba(36,22,15,0.85)') {
  const f = Math.sin(t * 11 + ph); g.save(); g.translate(x, y); g.scale(s, s); g.strokeStyle = col; g.lineWidth = 4.5; g.lineCap = 'round';
  g.beginPath(); g.moveTo(-28, -f * 15); g.quadraticCurveTo(-13, -6 - f * 6, 0, 0); g.quadraticCurveTo(13, -6 - f * 6, 28, -f * 15); g.stroke(); g.restore();
}
export function birds(g, t, list, col) { for (const [ph, y0, sp, s] of list) bird(g, wrap((t + ph) * sp, -200, 1400), y0 + Math.sin(t * 1.4 + ph) * 22, s ?? 0.9, t, ph * 3, col); }
export function mist(g, t, y, col = '255,236,220', a = 0.35) {
  for (let j = 0; j < 4; j++) { const x = wrap(j * 420 + t * 40, -300, 1380), gr = g.createRadialGradient(x, y, 10, x, y, 320);
    gr.addColorStop(0, `rgba(${col},${a})`); gr.addColorStop(1, `rgba(${col},0)`); g.fillStyle = gr; g.fillRect(x - 340, y - 150, 680, 300); }
}
export function grass(g, t, xs, y = FLOOR - 8, cols = ['#4F5E2C', '#6F7F38']) {
  for (const [i, x] of xs.entries()) { const sw = Math.sin(t * 1.8 + i * 1.3) * 0.13;
    for (let b = -2; b <= 2; b++) { g.save(); g.translate(x + b * 10, y); g.rotate(sw + b * 0.22); g.fillStyle = cols[Math.abs(b) % 2];
      g.beginPath(); g.moveTo(-6, 0); g.quadraticCurveTo(-2, -32, 0, -50 - (b % 2 ? 0 : 14)); g.quadraticCurveTo(3, -28, 6, 0); g.closePath(); g.fill(); g.restore(); } }
}
export function flame(g, x, y, s, t, ph = 0) {                         // a lamp/fire flame with glow
  const f = 1 + 0.12 * Math.sin(t * 17 + ph) + 0.08 * Math.sin(t * 29 + ph * 2), sw = Math.sin(t * 6 + ph) * 3;
  glow(g, x, y - 10 * s, 70 * s * f, 'rgba(255,190,90,0.45)');
  g.save(); g.translate(x, y); g.scale(s, s * f);
  g.fillStyle = '#F08A24'; g.beginPath(); g.moveTo(-11, 0); g.quadraticCurveTo(-12, -20, sw, -40); g.quadraticCurveTo(12, -20, 11, 0); g.quadraticCurveTo(0, 8, -11, 0); g.fill();
  g.fillStyle = '#FFE28A'; g.beginPath(); g.moveTo(-5, 0); g.quadraticCurveTo(-6, -12, sw * 0.6, -24); g.quadraticCurveTo(6, -12, 5, 0); g.quadraticCurveTo(0, 4, -5, 0); g.fill(); g.restore();
}
export function smoke(g, t, x, y, { n = 10, h = 600, col = '120,104,96', a = 0.32, w = 1 } = {}) {
  for (let i = 0; i < n; i++) { const u = (t * 0.12 + i / n) % 1, px = x + Math.sin(u * 5 + i) * 40 * u * w + u * 60 * w, py = y - u * h, r = (20 + u * 90) * w;
    const gr = g.createRadialGradient(px, py, 2, px, py, r); gr.addColorStop(0, `rgba(${col},${a * (1 - u)})`); gr.addColorStop(1, `rgba(${col},0)`); g.fillStyle = gr; g.fillRect(px - r, py - r, 2 * r, 2 * r); }
}
export function embers(g, t, n = 30, { x0 = 0, x1 = PW, y0 = FLOOR, h = 900, col = '255,170,80' } = {}) {
  for (let i = 0; i < n; i++) { const u = (t * (0.15 + (i % 5) * 0.03) + i * 0.137) % 1, x = lerp(x0, x1, (i * 0.618) % 1) + Math.sin(t * 2 + i) * 20, y = y0 - u * h;
    g.fillStyle = `rgba(${col},${0.9 * Math.sin(u * Math.PI)})`; g.beginPath(); g.arc(x, y, 2 + (i % 3), 0, TAU); g.fill(); }
}
export function flag(g, x, y, t, { col = '#D9822B', h = 140, w = 90, ph = 0 } = {}) {      // pole + fluttering pennant
  g.save(); g.strokeStyle = '#2A1A10'; g.lineWidth = 6; g.beginPath(); g.moveTo(x, y); g.lineTo(x, y - h); g.stroke();
  g.fillStyle = col; g.beginPath(); g.moveTo(x, y - h); for (let i = 0; i <= 8; i++) { const u = i / 8; g.lineTo(x + u * w, y - h + 4 + Math.sin(t * 6 + ph - u * 4) * 8 * u + u * 18); }
  for (let i = 8; i >= 0; i--) { const u = i / 8; g.lineTo(x + u * w * 0.9, y - h + 40 + Math.sin(t * 6 + ph - u * 4) * 8 * u + u * 4); } g.closePath(); g.fill();
  g.strokeStyle = 'rgba(36,22,15,0.6)'; g.lineWidth = 2; g.stroke(); g.restore();
}
export function rays(g, t, x, y, { n = 6, len = 1500, col = '255,236,190', a = 0.12, spread = 0.9, dir = 2.2 } = {}) {   // god rays
  g.save(); g.globalCompositeOperation = 'lighter';
  for (let i = 0; i < n; i++) { const ang = dir - spread / 2 + (i / (n - 1)) * spread, w = 0.03 + (i % 3) * 0.015, al = a * (0.6 + 0.4 * Math.sin(t * 0.8 + i * 1.7));
    g.fillStyle = `rgba(${col},${al})`; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(ang - w) * len, y + Math.sin(ang - w) * len); g.lineTo(x + Math.cos(ang + w) * len, y + Math.sin(ang + w) * len); g.closePath(); g.fill(); }
  g.restore();
}
export function stars(g, t, n = 90, yMax = 1000) {
  for (let i = 0; i < n; i++) { const x = (i * 211.7) % PW, y = (i * 97.3) % yMax, tw = 0.45 + 0.55 * Math.abs(Math.sin(t * (0.8 + (i % 7) * 0.3) + i));
    g.fillStyle = `rgba(255,248,230,${tw})`; g.beginPath(); g.arc(x, y, 1.2 + (i % 4) * 0.6, 0, TAU); g.fill(); }
}
export function fireflies(g, t, n = 16, y0 = 1000, y1 = 1320) {
  for (let i = 0; i < n; i++) { const x = wrap((i * 173) + Math.sin(t * 0.6 + i) * 60 + t * 8, 0, PW), y = lerp(y0, y1, (i * 0.37) % 1) + Math.sin(t * 1.1 + i * 2) * 30, a = 0.5 + 0.5 * Math.sin(t * 3 + i);
    glow(g, x, y, 14, `rgba(255,236,140,${0.6 * a})`); g.fillStyle = `rgba(255,250,200,${a})`; g.beginPath(); g.arc(x, y, 2.4, 0, TAU); g.fill(); }
}
export function leaves(g, t, n = 14, col = '#7A8A3A') {
  for (let i = 0; i < n; i++) { const u = (t * 0.09 + i * 0.071) % 1, x = (i * 151) % PW + Math.sin(t * 1.3 + i) * 50 + u * 80, y = -40 + u * (FLOOR + 40);
    g.save(); g.translate(x, y); g.rotate(t * 2 + i); g.fillStyle = i % 3 ? col : '#C8902A'; g.beginPath(); g.ellipse(0, 0, 9, 4.5, 0, 0, TAU); g.fill(); g.restore(); }
}
export function vignette(g, a = 0.6) { const v = g.createRadialGradient(PW / 2, PH * 0.42, PH * 0.32, PW / 2, PH * 0.5, PH * 0.95); v.addColorStop(0, 'rgba(16,8,4,0)'); v.addColorStop(1, `rgba(16,8,4,${a})`); g.fillStyle = v; g.fillRect(0, 0, PW, PH); }
export function rocks(g, col = '#2C2118', hi = '#3E3022') {
  g.fillStyle = col; smooth(g, [[-40, 1290], [60, 1240], [170, 1262], [230, 1330], [210, 1420], [-40, 1440]]); g.fill();
  g.fillStyle = hi; smooth(g, [[20, 1262], [80, 1246], [150, 1270], [110, 1290], [40, 1292]]); g.fill();
  g.fillStyle = col; smooth(g, [[880, 1330], [960, 1268], [1060, 1250], [1120, 1300], [1120, 1430], [900, 1420]]); g.fill();
}
export function tree(g, x, y, s, t, { col = '#4E6B3A', dk = '#3A5230', trunk = '#5A3A22', ph = 0 } = {}) {
  g.save(); g.translate(x, y); g.scale(s, s); g.rotate(Math.sin(t * 0.9 + ph) * 0.012);
  g.fillStyle = trunk; pts(g, [[-16, 0], [16, 0], [10, -220], [-10, -220]]); g.fill();
  g.strokeStyle = trunk; g.lineWidth = 10; g.beginPath(); g.moveTo(0, -150); g.lineTo(-50, -230); g.moveTo(0, -170); g.lineTo(46, -250); g.stroke();
  const lobes = [[-90, -250, 70], [-20, -300, 90], [70, -270, 74], [0, -220, 70], [-60, -330, 60], [50, -340, 62]];
  g.fillStyle = dk; for (const [cx, cy, r] of lobes) { g.beginPath(); g.arc(cx + Math.sin(t * 1.1 + ph + cx) * 3, cy, r, 0, TAU); g.fill(); }
  g.fillStyle = col; for (const [cx, cy, r] of lobes) { g.beginPath(); g.arc(cx - 8 + Math.sin(t * 1.1 + ph + cx) * 4, cy - 10, r * 0.8, 0, TAU); g.fill(); }
  g.restore();
}
export function hut(g, x, y, s) {
  g.save(); g.translate(x, y); g.scale(s, s);
  g.fillStyle = '#A87038'; pts(g, [[-150, 0], [150, 0], [150, -170], [-150, -170]]); g.fill();
  g.fillStyle = '#3A2414'; g.beginPath(); g.moveTo(-40, 0); g.lineTo(-40, -110); g.quadraticCurveTo(0, -140, 40, -110); g.lineTo(40, 0); g.closePath(); g.fill();
  g.fillStyle = '#7A5228'; smooth(g, [[-200, -160], [200, -160], [120, -260], [0, -300], [-120, -260]]); g.fill();
  g.strokeStyle = 'rgba(42,22,11,0.5)'; g.lineWidth = 2; for (let i = -180; i <= 180; i += 22) { g.beginPath(); g.moveTo(i, -162); g.lineTo(i * 0.55, -280); g.stroke(); }
  g.strokeStyle = '#24160F'; g.lineWidth = 3; g.strokeRect(-150, -170, 300, 170); g.restore();
}

// ---------- Kailash (also exported for scenes where the mountain moves) ----------
export function kailash(g, cx, base, s) {
  g.save(); g.translate(cx, base); g.scale(s, s);
  const M = () => pts(g, [[-720, 0], [-440, -300], [-330, -250], [-170, -470], [0, -620], [150, -450], [260, -500], [420, -300], [720, 0]]);
  M(); g.fillStyle = '#5E5068'; g.fill(); g.save(); M(); g.clip();
  g.fillStyle = '#9C8494'; pts(g, [[0, -620], [70, -300], [40, 0], [800, 0], [800, -700]]); g.fill();
  g.fillStyle = '#7C6A7E'; pts(g, [[-170, -470], [-120, -200], [-160, 0], [-60, 0], [0, -620]]); g.fill();
  g.fillStyle = '#B49AA6'; pts(g, [[260, -500], [300, -220], [260, 0], [420, 0], [420, -300]]); g.fill();
  const snow = () => pts(g, [[-160, -495], [-90, -545], [0, -620], [110, -525], [170, -470], [120, -482], [84, -440], [42, -472], [10, -428], [-30, -470], [-72, -448], [-112, -482]]);
  snow(); g.fillStyle = '#BFC6DD'; g.fill(); g.save(); snow(); g.clip(); g.fillStyle = '#FBF6EE'; pts(g, [[0, -620], [40, -300], [400, -300], [400, -700]]); g.fill(); g.restore();
  for (const [x, y] of [[-440, -300], [260, -500]]) { pts(g, [[x - 60, y + 46], [x, y], [x + 60, y + 44], [x + 24, y + 34], [x - 4, y + 48], [x - 30, y + 36]]); g.fillStyle = '#F4EEE6'; g.fill(); }
  g.strokeStyle = 'rgba(36,22,15,0.35)'; g.lineWidth = 3; g.beginPath(); g.moveTo(0, -620); g.lineTo(70, -300); g.lineTo(40, 0); g.moveTo(-170, -470); g.lineTo(-120, -200); g.moveTo(260, -500); g.lineTo(300, -220); g.stroke();
  g.restore(); M(); g.strokeStyle = 'rgba(36,22,15,0.55)'; g.lineWidth = 3.5; g.stroke(); g.restore();
}
export function plume(g, t, px, py) {
  for (let i = 0; i < 40; i++) { const u = ((t * 0.3 + i * 0.113) % 1), x = px + u * 560 + Math.sin(t * 2 + i) * 10, y = py - 8 + u * 100 + Math.sin(u * 9 + i) * 18 * u;
    g.fillStyle = `rgba(255,250,244,${0.6 * (1 - u)})`; g.beginPath(); g.arc(x, y, 4 + 14 * u, 0, TAU); g.fill(); }
}
function farRange(g, col = '#9B8FB2', snowA = 0.55) {
  g.fillStyle = col; pts(g, [[0, 1130], [110, 1030], [230, 1090], [370, 980], [520, 1070], [690, 1000], [850, 1080], [980, 1010], [1080, 1050], [1080, FLOOR], [0, FLOOR]]); g.fill();
  g.fillStyle = `rgba(255,240,230,${snowA})`; for (const [x, y] of [[110, 1030], [370, 980], [690, 1000], [980, 1010]]) { pts(g, [[x - 34, y + 30], [x, y], [x + 34, y + 30], [x + 12, y + 22], [x - 10, y + 28]]); g.fill(); }
}
function hills(g, a = '#7C7552', b = '#635D40') {
  g.fillStyle = a; g.beginPath(); g.moveTo(0, 1210); g.bezierCurveTo(240, 1150, 420, 1230, 620, 1190); g.bezierCurveTo(820, 1150, 960, 1200, 1080, 1180); g.lineTo(1080, FLOOR); g.lineTo(0, FLOOR); g.closePath(); g.fill();
  g.fillStyle = b; g.beginPath(); g.moveTo(0, 1270); g.bezierCurveTo(300, 1240, 600, 1290, 1080, 1250); g.lineTo(1080, FLOOR); g.lineTo(0, FLOOR); g.closePath(); g.fill();
}

// ---------- the sets ----------
const SETS = {
  kailash: {
    still: (g) => { sky(g, [[0, '#26406E'], [0.42, '#6F6890'], [0.78, '#E8A77C'], [1, '#F6D2A0']], [820, 860, 560, 'rgba(255,232,170,0.75)']); farRange(g); kailash(g, 540, FLOOR + 40, 1.3); hills(g); ground(g); },
    live: (g, t) => { clouds(g, t, [[160, 0.85, 30], [250, 1.0, 22], [380, 0.7, 14]]); birds(g, t, [[0, 320, 170], [2.6, 420, 140]]); plume(g, t, 540, FLOOR + 40 - 620 * 1.3); mist(g, t, FLOOR - 110); },
    front: (g, t) => { grass(g, t, [70, 200, 480, 620, 940, 1030]); rocks(g); vignette(g); },
  },
  lanka: {                                                          // Ravan's court at night: red pillars, gold, hanging lamps, a throne
    still: (g) => {
      g.fillStyle = lin(g, 0, FLOOR, [[0, '#1A0E22'], [0.5, '#3A1420'], [1, '#5A1E1A']]); g.fillRect(0, 0, PW, PH);
      for (const x of [270, 540, 810]) { g.fillStyle = '#12081A'; g.beginPath(); g.moveTo(x - 90, 980); g.lineTo(x - 90, 520); g.quadraticCurveTo(x, 380, x + 90, 520); g.lineTo(x + 90, 980); g.closePath(); g.fill();     // arched windows to the night
        g.strokeStyle = '#C9973F'; g.lineWidth = 6; g.stroke(); }
      for (const x of [120, 405, 675, 960]) { g.fillStyle = lin(g, 300, FLOOR, [[0, '#8E2620'], [1, '#5A1410']]); g.fillRect(x - 38, 360, 76, FLOOR - 360);     // pillars
        g.fillStyle = 'rgba(0,0,0,0.25)'; g.fillRect(x + 10, 360, 28, FLOOR - 360); g.fillStyle = '#E2A93B'; g.fillRect(x - 54, 330, 108, 40); g.fillRect(x - 50, FLOOR - 70, 100, 40);
        g.fillStyle = '#A8761F'; for (let k = 0; k < 6; k++) g.fillRect(x - 38, 420 + k * 140, 76, 8); }
      g.fillStyle = '#3A1016'; g.fillRect(0, 250, PW, 90); g.fillStyle = '#E2A93B'; g.fillRect(0, 330, PW, 10); for (let x = 20; x < PW; x += 60) { g.beginPath(); g.arc(x, 300, 12, 0, TAU); g.fill(); }
      // throne at the back
      g.fillStyle = '#C9973F'; smooth(g, [[400, 1250], [680, 1250], [700, 1000], [640, 780], [540, 720], [440, 780], [380, 1000]]); g.fill(); g.strokeStyle = '#24160F'; g.lineWidth = 4; g.stroke();
      g.fillStyle = '#8E2620'; smooth(g, [[440, 1200], [640, 1200], [650, 1010], [600, 840], [540, 800], [480, 840], [430, 1010]]); g.fill();
      g.fillStyle = '#E2A93B'; g.fillRect(380, 1190, 320, 40); g.fillRect(420, 1230, 240, 70);
      floorTiles(g); g.fillStyle = 'rgba(200,40,30,0.55)'; pts(g, [[470, FLOOR - 30], [610, FLOOR - 30], [760, PH], [320, PH]]); g.fill();       // red carpet
    },
    live: (g, t) => {
      g.save(); g.beginPath(); for (const x of [270, 540, 810]) { g.moveTo(x - 86, 976); g.lineTo(x - 86, 520); g.quadraticCurveTo(x, 386, x + 86, 520); g.lineTo(x + 86, 976); g.closePath(); } g.clip(); stars(g, t, 120, 980); g.restore();   // stars through the windows
      for (const [i, x] of [180, 540, 900].entries()) { const sw = Math.sin(t * 0.9 + i) * 0.03; g.save(); g.translate(x, 340); g.rotate(sw);    // hanging lamps
        g.strokeStyle = '#A8761F'; g.lineWidth = 3; g.beginPath(); g.moveTo(0, 0); g.lineTo(0, 220); g.stroke(); g.fillStyle = '#E2A93B'; g.beginPath(); g.ellipse(0, 236, 30, 14, 0, 0, Math.PI); g.fill(); flame(g, 0, 232, 1.1, t, i * 2); g.restore(); }
      smoke(g, t, 300, FLOOR - 40, { n: 8, h: 700, col: '200,170,190', a: 0.18, w: 0.6 }); smoke(g, t + 3, 780, FLOOR - 40, { n: 8, h: 700, col: '200,170,190', a: 0.18, w: 0.6 });
      for (const x of [300, 780]) { g.fillStyle = '#A8761F'; pts(g, [[x - 20, FLOOR - 30], [x + 20, FLOOR - 30], [x + 12, FLOOR - 60], [x - 12, FLOOR - 60]]); g.fill(); flame(g, x, FLOOR - 60, 0.6, t, x); }   // incense stands
      for (let i = 0; i < 2; i++) { const x0 = i ? 675 : 120, x1 = i ? 960 : 405, sw = Math.sin(t * 1.2 + i * 2) * 10; g.fillStyle = 'rgba(150,30,40,0.9)';   // drapes swaying
        g.beginPath(); g.moveTo(x0, 360); g.quadraticCurveTo((x0 + x1) / 2 + sw, 470, x1, 360); g.lineTo(x1, 380); g.quadraticCurveTo((x0 + x1) / 2 + sw, 500, x0, 380); g.closePath(); g.fill(); }
      for (let i = 0; i < 10; i++) { const a = Math.max(0, Math.sin(t * 2.2 + i * 1.9)); if (a < 0.85) continue; const x = [120, 405, 675, 960][i % 4] - 50 + (i * 37) % 100, y = 340; g.fillStyle = `rgba(255,250,220,${(a - 0.85) * 6})`; pts(g, [[x, y - 10], [x + 3, y], [x, y + 10], [x - 3, y]]); g.fill(); }   // gold glints
    },
    front: (g, t) => { flame(g, 70, 1420, 1.6, t, 1); flame(g, 1010, 1420, 1.6, t, 4); vignette(g, 0.7); },
  },
  forest: {                                                         // Panchavati by the Godavari, daytime
    still: (g, o) => {
      sky(g, [[0, '#9CC7D8'], [0.6, '#E6E8C8'], [1, '#F2E6BE']], [820, 420, 520, 'rgba(255,248,210,0.7)']);
      g.fillStyle = '#7FA08A'; for (let i = 0; i < 9; i++) { g.beginPath(); g.arc(i * 135, 1040 + (i % 2) * 30, 150, 0, TAU); g.fill(); }
      g.fillStyle = '#5E8264'; for (let i = 0; i < 8; i++) { g.beginPath(); g.arc(60 + i * 140, 1150 + (i % 3) * 20, 130, 0, TAU); g.fill(); }
      g.fillStyle = lin(g, 1200, 1300, [[0, '#8FC0C8'], [1, '#5E98A8']]); g.fillRect(0, 1230, PW, 60);   // river
      if (o.hut !== false) hut(g, 780, FLOOR - 20, 0.9);
      ground(g, '#7E7A40', '#4E5A28');
    },
    live: (g, t) => {
      rays(g, t, 860, 0, { n: 7, col: '255,250,210', a: 0.1 });
      for (let i = 0; i < 12; i++) { const x = wrap(i * 97 + t * 30, 0, PW); g.fillStyle = `rgba(255,255,255,${0.4 + 0.4 * Math.sin(t * 3 + i)})`; g.fillRect(x, 1244 + (i % 3) * 14, 26, 3); }   // river glints
      birds(g, t, [[0, 260, 150, 0.8], [3.1, 340, 120, 0.7]]);
      tree(g, 90, FLOOR + 10, 1.25, t, { ph: 1 }); tree(g, 470, FLOOR - 10, 0.9, t, { ph: 3 });
      for (let i = 0; i < 2; i++) { const x = wrap(t * 60 + i * 500, -50, 1130), y = 1000 + Math.sin(t * 2 + i) * 60, f = Math.abs(Math.sin(t * 14 + i)); g.fillStyle = i ? '#F2A23A' : '#F4E05A';   // butterflies
        g.beginPath(); g.ellipse(x - 6, y, 8, 10 * f + 2, -0.4, 0, TAU); g.ellipse(x + 6, y, 8, 10 * f + 2, 0.4, 0, TAU); g.fill(); }
      leaves(g, t, 10);
    },
    front: (g, t) => { grass(g, t, [40, 160, 300, 620, 900, 1040], FLOOR - 6, ['#3E5A22', '#5E7E2E']); vignette(g, 0.45); },
  },
  shore: {                                                          // the southern sea, Lanka on the horizon
    still: (g, o) => {
      sky(g, [[0, '#4C78A8'], [0.55, '#E8B488'], [1, '#F8D8A8']], [700, 1000, 520, 'rgba(255,230,170,0.8)']);
      if (o.lanka !== false) { g.fillStyle = '#5A4A6A'; smooth(g, [[560, 1062], [640, 1010], [720, 990], [820, 1004], [900, 1030], [940, 1062]]); g.fill(); g.fillStyle = '#E2A93B'; for (const x of [690, 740, 790]) { g.fillRect(x, 980, 10, 30); g.beginPath(); g.arc(x + 5, 978, 7, 0, TAU); g.fill(); } }
      g.fillStyle = lin(g, 1060, FLOOR, [[0, '#4F84A0'], [1, '#2E5A78']]); g.fillRect(0, 1060, PW, FLOOR - 1060);
      g.fillStyle = lin(g, FLOOR - 40, PH, [[0, '#E2C08A'], [0.2, '#A8875A'], [0.5, '#2A1E12'], [1, '#100A06']]); g.beginPath(); g.moveTo(0, FLOOR - 30); g.bezierCurveTo(400, FLOOR - 50, 700, FLOOR - 10, 1080, FLOOR - 36); g.lineTo(1080, PH); g.lineTo(0, PH); g.closePath(); g.fill();
    },
    live: (g, t) => {
      clouds(g, t, [[220, 0.9, 18], [380, 0.7, 12]]);
      for (let i = 0; i < 14; i++) { const x = 600 + Math.sin(i * 1.7) * 140, y = 1070 + i * 16; g.fillStyle = `rgba(255,236,180,${0.5 + 0.4 * Math.sin(t * 3 + i)})`; g.fillRect(x - 30 + Math.sin(t * 2 + i) * 10, y, 60 - i * 2, 3); }   // sun shimmer
      for (let j = 0; j < 4; j++) { const y = 1110 + j * 55, ph = t * (0.9 + j * 0.2) + j; g.strokeStyle = `rgba(255,255,255,${0.35 + j * 0.1})`; g.lineWidth = 3 + j; g.beginPath();   // waves
        for (let x = -20; x <= PW + 20; x += 20) g.lineTo(x, y + Math.sin(x * 0.02 + ph * 2) * (4 + j * 2)); g.stroke(); }
      const sw = Math.sin(t * 0.9) * 26; g.fillStyle = 'rgba(255,255,255,0.75)'; g.beginPath(); g.moveTo(0, FLOOR - 34 + sw * 0.3); for (let x = 0; x <= PW; x += 30) g.lineTo(x, FLOOR - 30 + sw * 0.3 + Math.sin(x * 0.03 + t * 2) * 5); g.lineTo(PW, FLOOR - 22); g.lineTo(0, FLOOR - 22); g.closePath(); g.fill();   // surf line
      birds(g, t, [[0, 300, 120, 0.8], [1.7, 380, 100, 0.7], [4.2, 260, 140, 0.6]], 'rgba(250,250,250,0.9)');
    },
    front: (g, t) => { rocks(g, '#3A2E26', '#56463A'); vignette(g, 0.5); },
  },
  battle: {                                                         // outside Lanka's walls: red sky, smoke, banners
    still: (g) => {
      sky(g, [[0, '#3A1418'], [0.5, '#A8402A'], [1, '#F0A050']], [540, 1050, 600, 'rgba(255,170,90,0.6)']);
      g.fillStyle = '#5A2A1E'; g.fillRect(0, 1030, PW, 120); for (let x = 0; x < PW; x += 120) { g.fillRect(x + 20, 980, 70, 60); g.fillStyle = '#C9973F'; g.beginPath(); g.moveTo(x + 20, 980); g.lineTo(x + 55, 920); g.lineTo(x + 90, 980); g.fill(); g.fillStyle = '#5A2A1E'; }   // Lanka's walls + gold towers
      g.fillStyle = '#4A2418'; for (let x = 0; x < PW; x += 40) g.fillRect(x, 1022, 22, 14);
      hills(g, '#6A4430', '#553424'); ground(g, '#7A5A3A', '#4A3220');
    },
    live: (g, t) => {
      smoke(g, t, 150, 1050, { n: 10, h: 900, col: '60,40,40', a: 0.4, w: 1.4 }); smoke(g, t + 2, 620, 1040, { n: 10, h: 900, col: '60,40,40', a: 0.35, w: 1.2 }); smoke(g, t + 5, 960, 1050, { n: 10, h: 900, col: '60,40,40', a: 0.4, w: 1.3 });
      flag(g, 260, 1290, t, { col: '#D9822B', h: 260, w: 110 }); flag(g, 820, 1300, t, { col: '#7A2A6E', h: 240, w: 100, ph: 2 }); flag(g, 1000, 1180, t, { col: '#D9822B', h: 160, w: 70, ph: 4 });
      for (let i = 0; i < 4; i++) { const u = (t * 0.6 + i * 0.27) % 1, x = lerp(-100, PW + 100, u), y = 520 + i * 90 - Math.sin(u * Math.PI) * 120; g.save(); g.translate(x, y); g.rotate(-0.3 + u * 0.6); g.strokeStyle = 'rgba(36,22,15,0.8)'; g.lineWidth = 3; g.beginPath(); g.moveTo(-40, 0); g.lineTo(20, 0); g.stroke(); pts(g, [[20, -5], [32, 0], [20, 5]]); g.fillStyle = '#24160F'; g.fill(); g.restore(); }   // arrows
      embers(g, t, 40); mist(g, t, FLOOR - 60, '200,150,110', 0.3);
    },
    front: (g, t) => { rocks(g, '#2A1810', '#3E2618'); vignette(g, 0.7); },
  },
  night: {                                                          // open night sky with a moon (forest at night, journeys)
    still: (g) => {
      sky(g, [[0, '#0C1230'], [0.6, '#1E2A50'], [1, '#3A3A5A']], [760, 420, 300, 'rgba(220,230,255,0.35)']);
      g.fillStyle = '#F4F0E0'; g.beginPath(); g.arc(760, 420, 70, 0, TAU); g.fill(); g.fillStyle = 'rgba(200,200,190,0.5)'; for (const [x, y, r] of [[740, 400, 14], [785, 440, 10], [770, 395, 6]]) { g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); }
      g.fillStyle = '#1A2038'; pts(g, [[0, 1100], [200, 1020], [420, 1090], [640, 1000], [880, 1080], [1080, 1030], [1080, FLOOR], [0, FLOOR]]); g.fill();
      g.fillStyle = '#121828'; for (const x of [80, 260, 860, 1000]) { pts(g, [[x - 60, FLOOR], [x, FLOOR - 320], [x + 60, FLOOR]]); g.fill(); }
      ground(g, '#2A3024', '#181C14');
    },
    live: (g, t) => {
      stars(g, t, 110, 1000);
      const u = (t * 0.25) % 4; if (u < 1) { const x = lerp(200, 700, u), y = lerp(150, 380, u); g.strokeStyle = `rgba(255,255,255,${1 - u})`; g.lineWidth = 3; g.beginPath(); g.moveTo(x, y); g.lineTo(x - 90, y - 40); g.stroke(); }   // shooting star
      g.globalAlpha = 0.55; clouds(g, t, [[460, 0.8, 16]], '#3A4466', '#2A3050'); g.globalAlpha = 1;
      fireflies(g, t, 18); mist(g, t, FLOOR - 70, '150,160,200', 0.22);
    },
    front: (g, t) => { grass(g, t, [60, 220, 520, 860, 1010], FLOOR - 6, ['#1E2A18', '#2A3A20']); vignette(g, 0.7); },
  },
  palace: {                                                         // Ayodhya by day: white palace, domes, banners
    still: (g) => {
      sky(g, [[0, '#6AA8D8'], [0.7, '#D8E8EE'], [1, '#F4EAD0']], [300, 500, 500, 'rgba(255,250,220,0.6)']);
      g.fillStyle = '#F2E8D4'; g.fillRect(120, 760, 840, 470); g.fillStyle = '#E2D4B8'; g.fillRect(120, 760, 840, 40);
      for (const [x, r] of [[300, 110], [540, 160], [780, 110]]) { g.fillStyle = '#F6EEDC'; g.beginPath(); g.moveTo(x - r, 770); g.quadraticCurveTo(x - r, 770 - r * 1.3, x, 770 - r * 1.7); g.quadraticCurveTo(x + r, 770 - r * 1.3, x + r, 770); g.closePath(); g.fill();
        g.strokeStyle = '#B89A6A'; g.lineWidth = 3; g.stroke(); g.fillStyle = '#E2A93B'; g.fillRect(x - 4, 770 - r * 1.7 - 40, 8, 40); g.beginPath(); g.arc(x, 770 - r * 1.7 - 44, 8, 0, TAU); g.fill(); }
      for (let i = 0; i < 6; i++) { const x = 190 + i * 140; g.fillStyle = '#8A6A4A'; g.beginPath(); g.moveTo(x - 36, 1230); g.lineTo(x - 36, 920); g.quadraticCurveTo(x, 860, x + 36, 920); g.lineTo(x + 36, 1230); g.closePath(); g.fill(); g.strokeStyle = '#C9973F'; g.lineWidth = 4; g.stroke(); }
      g.fillStyle = '#E2D4B8'; for (let k = 0; k < 4; k++) g.fillRect(80 - k * 20, 1230 + k * 26, 920 + k * 40, 26);
      tree(g, 60, 1240, 1.1, 0, { col: '#5E8A4A', dk: '#4A6E3A' }); tree(g, 1030, 1240, 1.0, 0, { col: '#5E8A4A', dk: '#4A6E3A', ph: 2 });
      ground(g, '#C8B088', '#8A7050');
    },
    live: (g, t) => {
      clouds(g, t, [[180, 0.9, 14], [330, 0.7, 10]], '#FFFFFF', '#C8D8E4');
      flag(g, 300, 576, t, { col: '#D9822B', h: 70, w: 60 }); flag(g, 540, 498, t, { col: '#D9822B', h: 80, w: 70, ph: 1.5 }); flag(g, 780, 576, t, { col: '#D9822B', h: 70, w: 60, ph: 3 });
      birds(g, t, [[0, 420, 110, 0.6], [1.2, 470, 95, 0.55], [2.5, 390, 125, 0.5]], 'rgba(250,250,250,0.95)');
      rays(g, t, 300, 300, { n: 5, col: '255,250,220', a: 0.08, dir: 1.2 }); mist(g, t, FLOOR - 60, '255,248,230', 0.2);
    },
    front: (g, t) => { vignette(g, 0.4); },
  },
  ashram: {                                                         // a sage's hermitage at dawn, sacred fire
    still: (g) => {
      sky(g, [[0, '#E8B488'], [0.6, '#F4D8B0'], [1, '#F8E8C8']], [200, 900, 500, 'rgba(255,220,160,0.7)']);
      g.fillStyle = '#B8A88A'; for (let i = 0; i < 9; i++) { g.beginPath(); g.arc(i * 135, 1080 + (i % 2) * 30, 150, 0, TAU); g.fill(); }
      hut(g, 220, FLOOR - 20, 0.75); hut(g, 880, FLOOR - 30, 0.6);
      ground(g, '#9A8458', '#6A5636');
      g.fillStyle = '#7A5A3A'; pts(g, [[470, FLOOR + 10], [610, FLOOR + 10], [590, FLOOR - 26], [490, FLOOR - 26]]); g.fill();   // the fire altar (vedi)
    },
    live: (g, t) => {
      for (let i = 0; i < 3; i++) flame(g, 515 + i * 25, FLOOR - 24, 1.4 - Math.abs(i - 1) * 0.3, t, i * 2);
      smoke(g, t, 540, FLOOR - 80, { n: 10, h: 800, col: '220,210,200', a: 0.3 }); embers(g, t, 14, { x0: 500, x1: 580, y0: FLOOR - 40, h: 400 });
      birds(g, t, [[0, 300, 120, 0.7], [2.2, 360, 100, 0.6]]); tree(g, 680, FLOOR - 10, 0.9, t, { ph: 2, col: '#6E8A4A', dk: '#566E3A' });
      mist(g, t, FLOOR - 100, '255,240,220', 0.35); leaves(g, t, 6, '#8A9A4A');
    },
    front: (g, t) => { grass(g, t, [50, 330, 760, 1020]); vignette(g, 0.5); },
  },
};
export const SET_NAMES = Object.keys(SETS);
export function back(g, name, t, o = {}) { const S = SETS[name]; if (!S) throw new Error('no set ' + name); still(g, name + JSON.stringify(o), (x) => S.still(x, o)); S.live(g, t, o); }
export function front(g, name, t, o = {}) { SETS[name].front(g, t, o); }
