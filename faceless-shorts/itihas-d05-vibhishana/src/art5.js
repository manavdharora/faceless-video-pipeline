// Day 5 art (portrait 1080x1920, FLOOR 1330). Ported from long-form #3 (itihas-long03-vibhishana/src/art.js, film.js, hud.js),
// re-laid out for the portrait frame at ~1.3-1.5x: amber shadow screen, fall, flight with four companions, sea-water
// coronation + crown, Lanka city, manuscript/Griffith book, split-flap scorecard, CRT promo frame, crack overlay.
import * as K from './core/puppet.js';
import * as E from './core/epic.js';
import * as S from './core/sets.js';
import { POSES as P } from './core/cast.js';
import * as M from './core/media.js';
const { PW, PH, FLOOR, clamp, lerp, eio } = K;
const TAU = Math.PI * 2;
export const hash = (i) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const rad = (g, x, y, r0, r1, stops) => { const l = g.createRadialGradient(x, y, r0, x, y, r1); stops.forEach(([o, c]) => l.addColorStop(o, c)); return l; };
const lin = (g, y0, y1, stops) => { const l = g.createLinearGradient(0, y0, 0, y1); stops.forEach(([o, c]) => l.addColorStop(o, c)); return l; };
export function glow(g, x, y, r, col, a = 1) { g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = rad(g, x, y, 0, r, [[0, `rgba(${col},${a})`], [1, `rgba(${col},0)`]]); g.fillRect(x - r, y - r, 2 * r, 2 * r); g.restore(); }
const CACHE = new Map();
function cached(key, w, h, draw) { let c = CACHE.get(key); if (c) return c; c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d')); CACHE.set(key, c); return c; }

// ---------------- the shadow screen (later tellings): amber lamp-lit cloth (long-form art.js screen, portrait) ----------------
export function screen(g, t, { hot = [PW / 2, 700], dim = 0 } = {}) {
  const lk = 1 + 0.035 * Math.sin(t * 7.1) + 0.025 * Math.sin(t * 13.7 + 1.3);
  g.fillStyle = '#3A1E0E'; g.fillRect(-200, -200, PW + 400, PH + 400);
  g.fillStyle = rad(g, hot[0], hot[1], 30, 1250 * lk, [[0, '#EFD29A'], [0.3, '#DDB06A'], [0.65, '#A8703A'], [1, '#4A2812']]); g.fillRect(-200, -200, PW + 400, PH + 400);
  const fib = cached('fibre', 512, 512, (c) => { for (let i = 0; i < 2600; i++) { c.fillStyle = `rgba(90,50,20,${0.05 + hash(i) * 0.08})`; c.fillRect(hash(i + 1) * 512, hash(i + 2) * 512, 1 + hash(i + 3) * 30, 1.2); } });
  for (let x = 0; x < PW; x += 512) for (let y = 0; y < PH; y += 512) g.drawImage(fib, x, y);
  g.fillStyle = 'rgba(40,20,8,0.55)'; g.fillRect(-200, FLOOR + 40, PW + 400, PH);           // ledge shadow
  g.strokeStyle = '#2A160A'; g.lineWidth = 22; g.strokeRect(11, 11, PW - 22, PH - 22);
  // the lamp's flame shadow-flicker crawling on the cloth (moving things on a static screen)
  for (let i = 0; i < 5; i++) { const x = 140 + i * 200 + Math.sin(t * (0.7 + i * 0.13) + i) * 60, y = 420 + Math.sin(t * 0.5 + i * 2) * 80;
    g.fillStyle = rad(g, x, y, 0, 240, [[0, `rgba(255,236,190,${0.07 + 0.04 * Math.sin(t * 6 + i)})`], [1, 'rgba(255,236,190,0)']]); g.fillRect(x - 240, y - 240, 480, 480); }
  if (dim > 0) { g.fillStyle = `rgba(30,12,4,${dim})`; g.fillRect(-200, -200, PW + 400, PH + 400); }
}
// shadow-screen silhouette: dark for mortals/rakshasas, cream light for deities (long-form art.js sil)
export function sil(g, who, x, y, s, t, o = {}) { const light = o.light; E.char(g, x, y, s, { who, t, sil: true, silCol: light ? '#FFF1CC' : '#1A1210', silRim: light ? '#E8A040' : '#FFD58A', ...o }); }
// a figure falling backwards, rotated about the feet: u 0 (standing) .. 1 (lying)
export function fall(g, who, x, y, s, t, u, { face = 1, pose = P.shock, silh = false } = {}) {
  g.save(); g.translate(x, y); g.rotate(-face * eio(clamp(u)) * Math.PI / 2 * 0.96);
  const o = { who, t, face, pose: { ...pose, expr: 'shock' } };
  if (silh) E.char(g, 0, 0, s, { ...o, sil: true, silCol: '#1A1210', silRim: '#FFD58A' }); else E.char(g, 0, 0, s, o);
  g.restore();
}
// the court audience in the foreground of the shadow play ("bhari sabha"): heads + shoulders, parallax with px
export function crowd(g, t, px = 0, { y = FLOOR + 210, n = 9, col = '#1A1210' } = {}) {
  g.save(); g.fillStyle = col;
  for (let i = 0; i < n; i++) { const x = -120 + i * 165 + px + Math.sin(i * 2.3) * 30, yy = y + (i % 2) * 40 + Math.sin(t * 1.3 + i) * 4, s = 1 + (i % 3) * 0.12;
    g.beginPath(); g.ellipse(x, yy + 150 * s, 120 * s, 120 * s, 0, Math.PI, 0); g.fill();          // shoulders
    g.beginPath(); g.arc(x, yy + 10 * s, 52 * s, 0, TAU); g.fill();                              // head
    g.beginPath(); g.moveTo(x - 44 * s, yy - 22 * s); g.lineTo(x - 30 * s, yy - 70 * s); g.lineTo(x - 8 * s, yy - 40 * s); g.lineTo(x, yy - 86 * s); g.lineTo(x + 8 * s, yy - 40 * s); g.lineTo(x + 30 * s, yy - 70 * s); g.lineTo(x + 44 * s, yy - 22 * s); g.closePath(); g.fill();   // crown / turban
  }
  g.restore();
}
// glass crack (screen space): jagged rays from (x,y), k 0..1 grows them
export function cracks(g, x, y, k, { n = 11, len = 760, seed = 3 } = {}) {
  if (k <= 0) return; g.save(); g.lineJoin = 'round';
  for (const [col, w, dx] of [['rgba(255,244,220,0.85)', 3, 2], ['rgba(20,10,4,0.9)', 4.5, 0]]) {
    g.strokeStyle = col; g.lineWidth = w;
    for (let i = 0; i < n; i++) { const a0 = (i / n) * TAU + hash(i + seed) * 0.5, L = len * (0.45 + 0.55 * hash(i + seed + 20)) * eio(clamp(k)); let px = x + dx, py = y + dx, a = a0;
      g.beginPath(); g.moveTo(px, py);
      for (let d = 0; d < L; d += 60) { a += (hash(i * 13 + d + seed) - 0.5) * 0.7; px += Math.cos(a) * 60; py += Math.sin(a) * 60; g.lineTo(px, py);
        if (hash(i * 7 + d) > 0.8) { g.moveTo(px, py); g.lineTo(px + Math.cos(a + 0.9) * 50, py + Math.sin(a + 0.9) * 50); g.moveTo(px, py); } }
      g.stroke(); }
    for (const r of [90, 190]) { g.beginPath(); for (let j = 0; j <= 14; j++) { const a = (j / 14) * TAU, rr = r * eio(clamp(k * 1.4)) * (0.85 + 0.3 * hash(j + r)); j ? g.lineTo(x + dx + Math.cos(a) * rr, y + dx + Math.sin(a) * rr) : g.moveTo(x + dx + Math.cos(a) * rr, y + dx + Math.sin(a) * rr); } g.stroke(); }
  }
  g.restore();
}

// ---------------- Lanka from above (flight scene): towers, domes, lit windows, flags ----------------
export function lankaCity(g, t, y0) {
  const c = cached('lankaCity', PW + 200, 900, (x) => {
    for (let i = 0; i < 26; i++) { const bx = hash(i + 40) * (PW + 200), w = 70 + 90 * hash(i), h = 160 + 420 * Math.pow(hash(i + 7), 1.4);
      x.fillStyle = ['#3A1822', '#4A2028', '#2E1420'][i % 3]; x.fillRect(bx, 900 - h, w, h);
      x.fillStyle = '#C9973F'; x.beginPath(); x.ellipse(bx + w / 2, 900 - h, w * 0.6, w * 0.5, 0, Math.PI, 0); x.fill();
      x.fillRect(bx + w / 2 - 3, 900 - h - w * 0.5 - 40, 6, 40);
      x.fillStyle = 'rgba(255,190,100,0.85)'; for (let r = 0; r < h / 70 - 1; r++) for (let q = 0; q < Math.floor(w / 34); q++) if (hash(i * 50 + r * 7 + q) > 0.45) x.fillRect(bx + 12 + q * 34, 900 - h + 40 + r * 70, 12, 22); }
    x.fillStyle = '#1E0E16'; x.fillRect(0, 860, PW + 200, 40);
  });
  g.drawImage(c, -100, y0 - 900);
  for (let i = 0; i < 6; i++) S.flag(g, 40 + i * 190, y0 - 300 - 200 * hash(i + 7), t, { col: i % 2 ? '#B8322A' : '#E2A93B', h: 150, w: 90, ph: i });
  for (let i = 0; i < 8; i++) glow(g, 80 + i * 130, y0 - 120 - 300 * hash(i + 2), 60, '255,170,90', 0.25 + 0.15 * Math.sin(t * 3 + i));
}
// Vibhishan rising with his mace and the four rakshasa companions (long-form film.js vibhFly + companions, portrait)
export function vibhFly(g, x, y, s, t, { mace = 1 } = {}) {
  glow(g, x, y - 260 * s, 300 * s, '255,214,150', 0.22);
  E.char(g, x, y, s, { who: 'vibhishana', t, hold: mace ? { near: 'mace' } : null, pose: { ...P.guard, lean: -0.04, legN: [0.3, 0.55], legF: [-0.12, 0.7], expr: 'determined' } });
  puff(g, x, y + 10, s, t);
}
export function companions(g, x, y, s, t) {
  [[-330, 70], [-200, 150], [200, 150], [330, 70]].forEach(([dx, dy], i) => { const bob = Math.sin(t * 2.1 + i * 1.7) * 10;
    E.char(g, x + dx * s, y + dy * s + bob, s * 0.66, { who: 'guard', t: t + i, face: dx < 0 ? 1 : -1, pose: { ...P.stand, legN: [0.25, 0.5], legF: [-0.1, 0.6] } }); puff(g, x + dx * s, y + dy * s + bob + 6, s * 0.66, t + i); });
}
function puff(g, x, y, s, t) { for (let i = 0; i < 4; i++) { const u = (t * 0.8 + i / 4) % 1; g.fillStyle = `rgba(250,240,255,${0.35 * (1 - u)})`; g.beginPath(); g.arc(x + (i - 1.5) * 50 * s, y + u * 120 * s, (30 + u * 50) * s, 0, TAU); g.fill(); } }
// sea water poured in an arc of droplets (long-form film.js seaWater)
export function seaWater(g, x0, y0, x1, y1, u, t) {
  if (u <= 0) return; g.save(); g.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 30; i++) { const p = ((i / 30 + t * 0.9) % 1); if (p > u) continue; const x = lerp(x0, x1, p) + Math.sin(i * 3.1 + t * 6) * 8, y = lerp(y0, y1, p) + Math.sin(p * Math.PI) * -80;
    g.fillStyle = `rgba(150,215,255,${0.8 - p * 0.4})`; g.beginPath(); g.arc(x, y, 8 + 5 * hash(i), 0, TAU); g.fill(); }
  g.restore();
}
// the crown (long-form art.js crown), drawn at (x,y)
export function crown(g, x, y, s, t) {
  g.save(); g.translate(x, y); g.scale(s, s);
  g.fillStyle = '#E2A93B'; g.strokeStyle = '#6A4A10'; g.lineWidth = 4;
  g.beginPath(); g.moveTo(-90, 0); g.lineTo(-90, -60); g.lineTo(-60, -30); g.lineTo(-30, -90); g.lineTo(0, -36); g.lineTo(30, -90); g.lineTo(60, -30); g.lineTo(90, -60); g.lineTo(90, 0); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = '#B8322A'; g.beginPath(); g.arc(0, -22, 12, 0, TAU); g.fill(); g.fillStyle = '#2E7A55'; g.beginPath(); g.arc(-50, -16, 8, 0, TAU); g.arc(50, -16, 8, 0, TAU); g.fill();
  g.restore(); glow(g, x, y - 30 * s, 150 * s, '255,214,120', 0.3 + 0.12 * Math.sin(t * 4));
}

// ---------------- manuscript stage: dark cloth, diya light, Griffith's open book (portrait) ----------------
export function desk(g, t) {
  g.fillStyle = lin(g, 0, PH, [[0, '#140C0A'], [1, '#05040A']]); g.fillRect(-200, -200, PW + 400, PH + 400);
  const lk = 1 + 0.04 * Math.sin(t * 7.1) + 0.03 * Math.sin(t * 13.3);
  g.fillStyle = rad(g, 860, 1180, 20, 1000 * lk, [[0, 'rgba(255,170,80,0.45)'], [1, 'rgba(255,170,80,0)']]); g.fillRect(-200, -200, PW + 400, PH + 400);
  g.fillStyle = 'rgba(60,34,20,0.5)'; for (let i = 0; i < 9; i++) g.fillRect(-200, 300 + i * 160 + Math.sin(i) * 20, PW + 400, 3);   // cloth weave
}
export function griffithBook(g, x, y, s, t, { hi = false, hl = 0 } = {}) {
  g.save(); g.translate(x, y); g.scale(s, s); g.rotate(-0.03);
  g.fillStyle = '#4A1E14'; g.beginPath(); g.roundRect(-430, -300, 860, 600, 18); g.fill();               // cover under the pages
  for (const side of [-1, 1]) { g.save(); g.scale(side, 1);
    g.fillStyle = lin(g, -280, 280, [[0, '#EADBB4'], [1, '#CDB888']]); g.beginPath(); g.moveTo(8, -282); g.quadraticCurveTo(200, -300, 410, -276); g.lineTo(410, 276); g.quadraticCurveTo(200, 296, 8, 282); g.closePath(); g.fill();
    g.strokeStyle = 'rgba(90,60,30,0.5)'; g.lineWidth = 2; g.stroke(); g.restore(); }
  g.fillStyle = 'rgba(60,40,20,0.35)'; g.fillRect(-6, -282, 12, 564);                                      // gutter
  g.fillStyle = 'rgba(60,34,16,0.55)'; for (const side of [-1, 1]) for (let r = 0; r < 12; r++) { if (side < 0 && r < 3) continue; for (let q = 0; q < 9; q++) if (hash(r * 20 + q + (side > 0 ? 300 : 0)) > 0.2) g.fillRect(side > 0 ? 40 + q * 40 : -390 + q * 40, -150 + r * 34, 22 + hash(q + r) * 12, 5); }
  g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#5A2E12';
  g.font = '700 46px Cinzel'; g.fillText('GRIFFITH', -205, -238); g.font = hi ? '600 32px Mukta' : '700 30px Caladea'; g.fillText(hi ? 'रामायण · 1870 का दशक' : 'The Ramayan · 1870s', -205, -186);
  // the footnote, highlighted
  const fy = 196; if (hl > 0) { g.fillStyle = `rgba(255,196,60,${0.55 * hl})`; g.beginPath(); g.roundRect(20, fy - 40, 380 * eio(clamp(hl)), 80, 10); g.fill(); }
  g.fillStyle = '#3A1A0A'; g.font = hi ? '600 38px Mukta' : '700 34px Caladea'; g.fillText(hi ? 'बांग्ला संस्करण: लात' : 'Bengal recension: kick', 212, fy + 2);
  g.restore();
}
// split-flap version scorecard (style of long-form hud.js scoreboard): rows flip in one by one at times at[i]
export function scorecard(g, t, x, y, w, rows, { hdr = '', a = 0, hi = false } = {}) {
  const k = clamp((t - a) / 0.4); if (k <= 0) return;
  const rh = 128, H = 96 + rows.length * rh, X = x - w / 2, Y = y + (1 - eio(k)) * 120;
  g.save(); g.globalAlpha = k;
  g.fillStyle = lin(g, Y, Y + H, [[0, '#2A1C14'], [1, '#170F0A']]); g.beginPath(); g.roundRect(X, Y, w, H, 18); g.fill(); g.strokeStyle = '#F0B83A'; g.lineWidth = 3; g.stroke();
  g.textBaseline = 'middle'; g.font = hi ? '700 38px Mukta' : '600 34px Cinzel'; g.fillStyle = '#F0B83A'; g.textAlign = 'center'; g.fillText(hdr, x, Y + 50);
  rows.forEach((r, i) => { const ry = Y + 96 + i * rh; g.strokeStyle = 'rgba(240,184,58,0.25)'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(X + 26, ry); g.lineTo(X + w - 26, ry); g.stroke();
    g.textAlign = 'left'; g.fillStyle = '#F6E7C8'; let z = hi ? 40 : 36; g.font = `600 ${z}px Mukta`; while (g.measureText(r.label).width > w * 0.55 - 40 && z > 30) { z -= 2; g.font = `600 ${z}px Mukta`; } g.fillText(r.label, X + 34, ry + rh / 2);
    flap(g, t, r.at, X + w * 0.6, ry + 18, w * 0.4 - 30, rh - 36, r.val, r.good, hi); });
  g.restore();
}
const POOL = 'ABCDEFGHKLMNOPRSTUVWXYZ', POOLH = 'कखगघचजटडतदनपबमयरलवशसह';
function flap(g, t, at, x, y, w, h, val, good, hi) {
  const u = (t - at) / 0.5; g.save();
  g.fillStyle = '#0E0906'; g.beginPath(); g.roundRect(x, y, w, h, 10); g.fill();
  g.fillStyle = 'rgba(255,255,255,0.05)'; g.fillRect(x, y, w, h / 2);
  let txt = '', col = good ? '#8FE08A' : '#FF8A5A', sy = 1;
  if (u >= 1) txt = val;
  else if (u > 0) { const n = Math.max(2, [...val].length), f = Math.floor((t - at) * 26); const pool = hi ? POOLH : POOL;
    txt = Array.from({ length: Math.min(n, hi ? 4 : 9) }, (_, j) => pool[Math.floor(hash(f * 31 + j) * pool.length)]).join(''); col = '#F6E7C8'; sy = Math.abs(Math.cos((t - at) * 26 * Math.PI / 2)) * 0.7 + 0.3; }
  if (txt) { g.save(); g.translate(x + w / 2, y + h / 2); g.scale(1, sy); g.textAlign = 'center'; g.textBaseline = 'middle'; let z = hi ? 50 : 46; g.font = `400 ${z}px "Rozha One", serif`; while (g.measureText(txt).width > w - 24 && z > 30) { z -= 2; g.font = `400 ${z}px "Rozha One", serif`; } g.fillStyle = col; g.fillText(txt, 0, 4); g.restore(); }
  g.fillStyle = 'rgba(0,0,0,0.6)'; g.fillRect(x, y + h / 2 - 1.5, w, 3);                                   // the flap hinge
  if (u >= 1 && u < 1.6 && good) { g.strokeStyle = `rgba(143,224,138,${1.6 - u})`; g.lineWidth = 5; g.beginPath(); g.roundRect(x - 6, y - 6, w + 12, h + 12, 14); g.stroke(); }
  g.restore();
}

// ---------------- CRT promo frame: our long-form footage in a small TV, with a label tab ----------------
const SCAN = () => cached('scan', 8, 8, (c) => { c.fillStyle = 'rgba(0,0,0,0.28)'; c.fillRect(0, 0, 8, 3); });
export function crt(g, t, a, b, id, label, { cx = PW / 2, cy = 720, w = 880 } = {}) {
  const ki = clamp((t - a) / 0.35), ko = clamp((t - (b - 0.25)) / 0.25); if (ki <= 0 || ko >= 1) return;
  const h = w * 9 / 16, s = (0.55 + 0.45 * eio(ki)) * (1 - 0.1 * ko), rot = (1 - eio(ki)) * -0.12;
  g.save(); g.globalAlpha = (1 - ko); g.translate(cx, cy); g.rotate(rot); g.scale(s, s);
  g.fillStyle = 'rgba(0,0,0,0.5)'; g.beginPath(); g.roundRect(-w / 2 - 34 + 14, -h / 2 - 34 + 22, w + 68, h + 68, 40); g.fill();      // drop shadow
  g.fillStyle = lin(g, -h / 2 - 34, h / 2 + 34, [[0, '#5A3A26'], [1, '#2A1A10']]); g.beginPath(); g.roundRect(-w / 2 - 34, -h / 2 - 34, w + 68, h + 68, 40); g.fill();
  g.strokeStyle = '#E2A93B'; g.lineWidth = 4; g.stroke();
  g.fillStyle = '#000'; g.beginPath(); g.roundRect(-w / 2, -h / 2, w, h, 26); g.fill();
  M.draw(g, id, -w / 2, -h / 2, w, h, { fit: 'cover', radius: 26 });
  g.save(); g.beginPath(); g.roundRect(-w / 2, -h / 2, w, h, 26); g.clip();
  g.fillStyle = g.createPattern(SCAN(), 'repeat'); g.translate(0, (t * 40) % 8); g.fillRect(-w / 2, -h / 2 - 8, w, h + 16); g.restore();
  g.fillStyle = rad(g, 0, 0, h * 0.35, w * 0.62, [[0, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,0.55)']]); g.beginPath(); g.roundRect(-w / 2, -h / 2, w, h, 26); g.fill();   // tube vignette
  g.fillStyle = 'rgba(255,255,255,0.06)'; g.beginPath(); g.ellipse(-w * 0.18, -h * 0.3, w * 0.36, h * 0.16, -0.15, 0, TAU); g.fill();              // glass glint
  // label tab
  g.font = '400 46px "Rozha One", serif'; const lw = g.measureText(label).width + 60;
  g.fillStyle = '#B8322A'; g.beginPath(); g.roundRect(-lw / 2, -h / 2 - 34 - 64, lw, 72, 14); g.fill(); g.strokeStyle = '#F0B83A'; g.lineWidth = 3; g.stroke();
  g.fillStyle = '#FFF4D6'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(label, 0, -h / 2 - 34 - 26);
  g.fillStyle = (Math.floor(t * 2) % 2) ? '#FF4A3A' : '#7A1A12'; g.beginPath(); g.arc(w / 2 - 6, h / 2 + 17, 7, 0, TAU); g.fill();               // REC/power lamp
  g.restore();
}
export { E, S, P, M };
