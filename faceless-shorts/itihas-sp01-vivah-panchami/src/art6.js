// Day 6 art (portrait 1080x1920, FLOOR 1330): Valmiki Check #6, "Was Ahalya turned to stone?".
//   boulder / dust / shards ....... the ink boulder of the popular version (shadow screen), cracks of light, splitting open
//   tvFX / tvSet .................. old-TV feel over the shadow hook (scanlines, CRT vignette, rolling bar); a CRT set on our stage (v=clip)
//   fxChar ........................ draw any figure through a buffer: fade, erode (crumble to ash), heat-shimmer waves, rim light
//   shimmer ....................... heat haze over a region of what is already drawn (no figure)
//   ashBed / ash / wind ........... the curse: ash flakes drifting up on the wind, the ash bed she lies on
//   smokeVortex / flameForm ....... the reveal: "a flame wrapped in smoke" (Valmiki 1.49)
//   petals ........................ the shower of celestial flowers
//   scorecard (split-flap, from Day 5 art5.js), endCard
// No canvas filters (ctx.filter): every effect is gradients, compositing and strips, so a busy frame stays fast.
import * as K from './core/puppet.js';
import * as E from './core/epic.js';
import * as S from './core/sets.js';
import * as SH from './core/shadow.js';
import { POSES as P } from './core/cast.js';
import * as M from './core/media.js';
const { PW, PH, FLOOR, clamp, lerp, eio } = K;
const TAU = Math.PI * 2;
export const hash = (i) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const rad = (g, x, y, r0, r1, stops) => { const l = g.createRadialGradient(x, y, r0, x, y, r1); stops.forEach(([o, c]) => l.addColorStop(o, c)); return l; };
const lin = (g, y0, y1, stops) => { const l = g.createLinearGradient(0, y0, 0, y1); stops.forEach(([o, c]) => l.addColorStop(o, c)); return l; };
export function glow(g, x, y, r, col, a = 1) { if (a <= 0 || r <= 0) return; g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = rad(g, x, y, 0, r, [[0, `rgba(${col},${a})`], [1, `rgba(${col},0)`]]); g.fillRect(x - r, y - r, 2 * r, 2 * r); g.restore(); }
const CACHE = new Map();
function cached(key, w, h, draw) { let c = CACHE.get(key); if (c) return c; c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d')); CACHE.set(key, c); return c; }
const BUFS = {};
function buf(name) { let b = BUFS[name]; if (!b) { const c = document.createElement('canvas'); c.width = PW; c.height = PH; b = BUFS[name] = { c, g: c.getContext('2d') }; } return b; }
// world box -> screen box under the current transform (clipped to the frame)
function sbox(g, [x0, y0, x1, y1], pad = 0) {
  const m = g.getTransform(), xs = [], ys = [];
  for (const [x, y] of [[x0, y0], [x1, y0], [x0, y1], [x1, y1]]) { xs.push(m.a * x + m.c * y + m.e); ys.push(m.b * x + m.d * y + m.f); }
  const a = Math.max(0, Math.floor(Math.min(...xs) - pad)), b = Math.max(0, Math.floor(Math.min(...ys) - pad));
  const c = Math.min(PW, Math.ceil(Math.max(...xs) + pad)), d = Math.min(PH, Math.ceil(Math.max(...ys) + pad));
  return c > a && d > b ? [a, b, c - a, d - b] : null;
}

// ================= the boulder (shadow screen) =================
// A big ink rock that can hide a kneeling figure. (x, y) = centre of its base on the ledge. crack 0..1 grows lines of light from
// the contact point (cx, cy, world); split 0..1 breaks it in two halves that tip away, with shards; lit 0..1 = light inside.
const ROCK = [[-256, 0], [-270, -70], [-246, -150], [-252, -220], [-205, -300], [-176, -372], [-112, -416], [-60, -452], [6, -470], [58, -446], [118, -432], [168, -380], [204, -318], [246, -262], [252, -176], [272, -96], [258, 0]];   // a craggy cut-out (shadow puppets are flat, angular)
const SEAM = [[8, -478], [-14, -400], [22, -320], [-18, -236], [16, -150], [-12, -70], [6, 0]];
const rockPoly = (g) => { g.beginPath(); ROCK.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); };
function rockPath(g, side = 0) {                                        // side: 0 whole, -1 left half, +1 right half (cut along SEAM)
  if (!side) { rockPoly(g); return; }
  g.beginPath(); g.moveTo(-600 * side, 40); g.lineTo(-600 * side, -480); for (const [x, y] of SEAM) g.lineTo(x, y); g.closePath();
}
export function boulder(g, x, y, s, t, { crack = 0, split = 0, lit = 0, col = SH.SHADOW.ink, rim = SH.SHADOW.rim, contact = [-250, -60] } = {}) {
  g.save(); g.translate(x, y); g.scale(s, s);
  const half = (side) => {                                              // one half, tipped away by split
    const u = eio(clamp(split)); g.save();
    g.translate(side * (50 + 330 * u), 140 * u * u); g.rotate(side * 0.85 * u); g.globalAlpha *= 1 - clamp((split - 0.3) / 0.55);
    if (side) { g.save(); rockPath(g, side); g.clip(); }
    g.save(); g.translate(7, -6); rockPoly(g); g.fillStyle = rim; g.fill(); g.restore();          // warm rim (same offset as the figures)
    rockPoly(g); g.fillStyle = col; g.fill();
    // a few lighter facets and a fissure so it reads as rock, not a blob (still flat: shadow-play cut-out)
    g.fillStyle = 'rgba(255,214,150,0.08)'; g.beginPath(); g.moveTo(-176, -372); g.lineTo(-70, -300); g.lineTo(-205, -300); g.closePath(); g.fill();
    g.beginPath(); g.moveTo(118, -432); g.lineTo(90, -260); g.lineTo(246, -262); g.closePath(); g.fill();
    g.beginPath(); g.moveTo(-246, -150); g.lineTo(-120, -120); g.lineTo(-256, -40); g.closePath(); g.fill();
    g.strokeStyle = 'rgba(255,214,150,0.12)'; g.lineWidth = 4; g.beginPath(); g.moveTo(150, -120); g.lineTo(200, -60); g.lineTo(190, 0); g.stroke();
    if (side) g.restore();
    g.restore();
  };
  if (split > 0) { half(-1); half(1); } else half(0);
  // cracks of light: from the contact point across the rock, growing with crack (before the split)
  if (crack > 0 && split < 0.4) {
    const k = eio(clamp(crack)), fade = 1 - clamp(split / 0.4);
    g.save(); rockPoly(g); g.clip(); g.lineJoin = 'round'; g.lineCap = 'round';
    const paths = [[contact, [-160, -110], [-90, -170], [-14, -236], [22, -320], [-14, -400], [8, -478]], [[-160, -110], [-110, -40], [-40, -20], [-6, 0]],
      [[-90, -170], [-20, -150], [60, -200], [140, -180], [262, -150]], [[-14, -236], [-90, -310], [-170, -360]], [[60, -200], [110, -290], [160, -370]], [[-40, -20], [80, -60], [220, -40]]];
    paths.forEach((pp, j) => {
      const kk = clamp(k * 1.6 - j * 0.12); if (kk <= 0) return; let L = 0; const seg = []; for (let i = 1; i < pp.length; i++) { const d = Math.hypot(pp[i][0] - pp[i - 1][0], pp[i][1] - pp[i - 1][1]); seg.push(d); L += d; }
      const draw = (w, c) => { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(...pp[0]); let left = L * kk;
        for (let i = 1; i < pp.length && left > 0; i++) { const f = Math.min(1, left / seg[i - 1]); g.lineTo(lerp(pp[i - 1][0], pp[i][0], f), lerp(pp[i - 1][1], pp[i][1], f)); left -= seg[i - 1]; } g.stroke(); };
      const fl = 0.75 + 0.25 * Math.sin(t * 23 + j * 2.1);
      g.save(); g.globalCompositeOperation = 'lighter'; draw(26, `rgba(255,190,90,${0.22 * fade * fl})`); draw(12, `rgba(255,226,160,${0.55 * fade * fl})`); g.restore();
      draw(4, `rgba(255,248,228,${0.95 * fade})`);
    });
    g.restore();
  }
  if (lit > 0) glow(g, 0, -190, 330, '255,226,160', 0.6 * lit);
  g.restore();
}
// shards flying from the split (world space), u = time since the split (s)
export function shards(g, x, y, s, u, { n = 14, col = SH.SHADOW.ink } = {}) {
  if (u <= 0 || u > 1.6) return; g.save(); g.fillStyle = col;
  for (let i = 0; i < n; i++) { const a = -Math.PI / 2 + (hash(i + 3) - 0.5) * 2.6, v = (380 + 420 * hash(i + 9)) * s, px = x + Math.cos(a) * v * u, py = y - 220 * s + Math.sin(a) * v * u + 900 * u * u * s, r = (10 + 18 * hash(i)) * s;
    if (py > FLOOR + 10) continue; g.save(); g.translate(px, py); g.rotate(u * (4 + 6 * hash(i + 1))); g.globalAlpha = 1 - clamp((u - 1) / 0.6);
    g.beginPath(); g.moveTo(-r, -r * 0.4); g.lineTo(r * 0.3, -r); g.lineTo(r, r * 0.2); g.lineTo(-r * 0.2, r * 0.8); g.closePath(); g.fill(); g.restore(); }
  g.restore();
}
// dust puffs (dark on the amber cloth, light on a colour set): u = time since the burst
export function dust(g, x, y, s, u, { n = 12, col = '40,24,14', a = 0.32, spread = 1 } = {}) {
  if (u <= 0 || u > 2.6) return;
  for (let i = 0; i < n; i++) { const ang = Math.PI + (i / (n - 1)) * Math.PI, d = (60 + 340 * eio(clamp(u / 1.4)) * (0.5 + 0.5 * hash(i))) * s * spread, px = x + Math.cos(ang) * d, py = y + Math.sin(ang) * d * 0.45 - 40 * u * s, r = (70 + 120 * u) * s * (0.6 + 0.5 * hash(i + 4));
    const al = a * (1 - clamp(u / 2.6)) * (0.6 + 0.4 * hash(i + 7)); g.fillStyle = rad(g, px, py, 0, r, [[0, `rgba(${col},${al})`], [1, `rgba(${col},0)`]]); g.fillRect(px - r, py - r, 2 * r, 2 * r); }
}

// soft vertical folds in the hanging cloth (world space, after SH.screen): depth for the flat screen, and large shapes the camera moves
// visibly sweep across (a flat cloth hides camera motion). The folds breathe a little in the lamp's heat.
export function folds(g, t, { n = 12, a = 1, x0 = -260, w = 150 } = {}) {
  for (let i = 0; i < n; i++) { const x = x0 + i * w + Math.sin(t * 0.7 + i * 1.3) * 14, ww = w * (0.85 + 0.3 * hash(i + 5));
    const lg = g.createLinearGradient(x, 0, x + ww, 0);
    lg.addColorStop(0, `rgba(70,34,10,${0.27 * a})`); lg.addColorStop(0.3, 'rgba(70,34,10,0)'); lg.addColorStop(0.55, `rgba(255,236,196,${0.15 * a})`); lg.addColorStop(0.8, 'rgba(255,236,196,0)'); lg.addColorStop(1, `rgba(70,34,10,${0.27 * a})`);
    g.fillStyle = lg; g.fillRect(x, -200, ww, PH + 400); }
}

// ================= old-TV feel (screen space, for shot.over) =================
const SCAN = () => cached('scan6', 8, 6, (c) => { c.fillStyle = 'rgba(0,0,0,0.20)'; c.fillRect(0, 0, 8, 2); c.fillStyle = 'rgba(255,240,210,0.035)'; c.fillRect(0, 3, 8, 1); });
export function tvFX(g, t, { k = 1, roll = true, hum = false } = {}) {
  if (k <= 0) return; g.save(); g.globalAlpha = k;
  g.fillStyle = g.createPattern(SCAN(), 'repeat'); g.fillRect(0, 0, PW, PH);
  if (roll) { const y = ((t * 260) % (PH + 600)) - 300; g.fillStyle = lin(g, y - 160, y + 160, [[0, 'rgba(255,236,200,0)'], [0.5, 'rgba(255,236,200,0.06)'], [1, 'rgba(255,236,200,0)']]); g.fillRect(0, y - 160, PW, 320); }
  if (hum) { const y = ((t * 420 + 700) % (PH + 900)) - 450; g.fillStyle = lin(g, y - 220, y + 220, [[0, 'rgba(20,10,4,0)'], [0.5, 'rgba(20,10,4,0.14)'], [1, 'rgba(20,10,4,0)']]); g.fillRect(0, y - 220, PW, 440); }   // the slow dark hum bar of an old set
  // tube vignette: dark rounded corners + soft edge falloff
  g.fillStyle = rad(g, PW / 2, PH / 2, PH * 0.34, PH * 0.66, [[0, 'rgba(10,5,2,0)'], [0.75, 'rgba(10,5,2,0.28)'], [1, 'rgba(10,5,2,0.62)']]); g.fillRect(0, 0, PW, PH);
  g.strokeStyle = 'rgba(8,4,2,0.55)'; g.lineWidth = 60; g.beginPath(); g.roundRect(-10, -10, PW + 20, PH + 20, 120); g.stroke();
  // a faint flicker of the whole picture
  const fl = 0.025 * (Math.sin(t * 61.3) * 0.5 + 0.5) * (Math.sin(t * 7.7) > 0.6 ? 1 : 0.3); g.fillStyle = `rgba(255,244,220,${fl})`; g.fillRect(0, 0, PW, PH);
  g.restore();
}
// a CRT television on our stage (v=clip hook): wooden cabinet, rounded tube, the clip inside, scanlines, glint, knobs, rabbit ears
export const TVS = { x: 540, y: 760, w: 640 };                          // screen centre + width in world px (4:3: the 1987 serial is 4:3)
export function tvSet(g, t, id, { x = TVS.x, y = TVS.y, w = TVS.w, on = 1, osd = 'CH 01', paint = null } = {}) {   // paint(g, sx, sy, w, h): our own picture instead of a clip
  const h = w * 3 / 4, bw = w + 150, bh = h + 130, bx = x - w / 2 - 50, by = y - h / 2 - 50;
  g.save();
  // antenna
  g.strokeStyle = '#2A1A10'; g.lineWidth = 7; g.lineCap = 'round'; const sw = Math.sin(t * 1.3) * 0.02;
  for (const [a, L] of [[-0.55 + sw, 260], [0.42 - sw, 240]]) { g.beginPath(); g.moveTo(x + 40, by + 4); g.lineTo(x + 40 + Math.sin(a) * L, by + 4 - Math.cos(a) * L); g.stroke(); g.fillStyle = '#C9973F'; g.beginPath(); g.arc(x + 40 + Math.sin(a) * L, by + 4 - Math.cos(a) * L, 8, 0, TAU); g.fill(); }
  g.fillStyle = '#3A2414'; g.beginPath(); g.ellipse(x + 40, by + 6, 46, 18, 0, Math.PI, 0); g.fill();
  // cabinet
  g.fillStyle = 'rgba(0,0,0,0.45)'; g.beginPath(); g.roundRect(bx + 16, by + 26, bw, bh, 34); g.fill();
  g.fillStyle = lin(g, by, by + bh, [[0, '#7A4E2C'], [0.5, '#5A3820'], [1, '#3A2414']]); g.beginPath(); g.roundRect(bx, by, bw, bh, 34); g.fill();
  g.strokeStyle = '#C9973F'; g.lineWidth = 4; g.stroke();
  g.strokeStyle = 'rgba(30,16,8,0.35)'; g.lineWidth = 2; for (let i = 0; i < 9; i++) { g.beginPath(); g.moveTo(bx + 20, by + 30 + i * (bh - 60) / 8 + Math.sin(i * 1.7) * 6); g.bezierCurveTo(bx + bw * 0.3, by + 24 + i * (bh - 60) / 8, bx + bw * 0.7, by + 40 + i * (bh - 60) / 8, bx + bw - 20, by + 30 + i * (bh - 60) / 8); g.stroke(); }   // wood grain
  // control panel (right)
  const px = x + w / 2 + 12; g.fillStyle = '#2A1A10'; g.beginPath(); g.roundRect(px, by + 40, 74, bh - 80, 12); g.fill();
  for (let i = 0; i < 2; i++) { const ky = by + 100 + i * 120; g.fillStyle = '#C9C2B0'; g.beginPath(); g.arc(px + 37, ky, 24, 0, TAU); g.fill(); g.strokeStyle = '#2A1A10'; g.lineWidth = 4; g.beginPath(); g.moveTo(px + 37, ky); g.lineTo(px + 37 + Math.cos(i * 2 + 0.7) * 20, ky + Math.sin(i * 2 + 0.7) * 20); g.stroke(); }
  for (let i = 0; i < 5; i++) { g.fillStyle = '#140C06'; g.fillRect(px + 14, by + 300 + i * 16, 46, 7); }   // speaker grille
  g.fillStyle = on > 0.5 ? (Math.sin(t * 3) > -0.6 ? '#FF4A3A' : '#B8322A') : '#4A1A12'; g.beginPath(); g.arc(px + 37, by + bh - 70, 7, 0, TAU); g.fill();
  // legs + table top
  g.fillStyle = '#2A1A10'; g.fillRect(bx + 60, by + bh, 22, 70); g.fillRect(bx + bw - 82, by + bh, 22, 70);
  // tube
  const sx = x - w / 2, sy = y - h / 2; g.fillStyle = '#0A0806'; g.beginPath(); g.roundRect(sx - 14, sy - 14, w + 28, h + 28, 40); g.fill();
  g.save(); g.beginPath(); g.roundRect(sx, sy, w, h, 34); g.clip();
  g.fillStyle = '#101418'; g.fillRect(sx, sy, w, h);
  if (on > 0) { if (paint) paint(g, sx, sy, w, h); else M.draw(g, id, sx, sy, w, h, { fit: 'cover', alpha: on }); }
  g.fillStyle = g.createPattern(SCAN(), 'repeat'); g.fillRect(sx, sy, w, h);
  const ry = sy + ((t * 120) % (h + 200)) - 100; g.fillStyle = lin(g, ry - 60, ry + 60, [[0, 'rgba(255,255,255,0)'], [0.5, 'rgba(255,255,255,0.05)'], [1, 'rgba(255,255,255,0)']]); g.fillRect(sx, ry - 60, w, 120);
  g.fillStyle = rad(g, x, y, h * 0.3, w * 0.62, [[0, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,0.6)']]); g.fillRect(sx, sy, w, h);
  g.fillStyle = 'rgba(255,255,255,0.07)'; g.beginPath(); g.ellipse(x - w * 0.2, sy + h * 0.2, w * 0.34, h * 0.14, -0.18, 0, TAU); g.fill();
  if (osd && on > 0.5) { g.font = '700 30px Cinzel'; g.fillStyle = 'rgba(140,255,150,0.85)'; g.textAlign = 'left'; g.textBaseline = 'top'; g.fillText(osd, sx + 30, sy + 22); }
  g.restore();
  // glow of the picture on the room
  glow(g, x, y, w * 0.9, '170,200,255', 0.06 * on);
  g.restore();
}

// ================= fxChar: a figure through a buffer =================
// draw(o) draws the figure into the buffer in world coordinates (same transform as g). box = its world bounds [x0, y0, x1, y1].
//   alpha 0..1 · erode 0..1 (soft holes eat it away, like crumbling to ash) · wave px (heat shimmer) · rim {col: 'r,g,b', a, w} (additive outline)
export function fxChar(g, draw, box, { alpha = 1, erode = 0, wave = 0, t = 0, seed = 1, rim = null, tint = null } = {}) {
  if (alpha <= 0.002) return;
  const sb = sbox(g, box, 30 + wave); if (!sb) return; const [sx, sy, sw, shh] = sb;
  const o = buf('fx'), m = g.getTransform();
  o.g.setTransform(1, 0, 0, 1, 0, 0); o.g.clearRect(sx, sy, sw, shh); o.g.setTransform(m); o.g.globalAlpha = 1; o.g.globalCompositeOperation = 'source-over';
  draw(o.g);
  if (erode > 0) {                                                       // holes that grow from many seeds, each starting at its own threshold
    o.g.globalCompositeOperation = 'destination-out'; const [x0, y0, x1, y1] = box;
    for (let i = 0; i < 46; i++) { const th = hash(i * 3 + seed) * 0.75, r = clamp((erode - th) / 0.25) * (60 + 80 * hash(i + seed + 9)); if (r <= 0) continue;
      const px = lerp(x0, x1, hash(i * 7 + seed + 1)), py = lerp(y0, y1, 1 - Math.pow(hash(i * 5 + seed + 2), 0.8));
      o.g.fillStyle = rad(o.g, px, py, 0, r, [[0, 'rgba(0,0,0,1)'], [0.6, 'rgba(0,0,0,0.85)'], [1, 'rgba(0,0,0,0)']]); o.g.fillRect(px - r, py - r, 2 * r, 2 * r); }
    if (erode > 0.75) { o.g.fillStyle = `rgba(0,0,0,${clamp((erode - 0.75) / 0.25)})`; o.g.fillRect(box[0] - 50, box[1] - 50, box[2] - box[0] + 100, box[3] - box[1] + 100); }
    o.g.globalCompositeOperation = 'source-over';
  }
  o.g.setTransform(1, 0, 0, 1, 0, 0);
  if (tint) { o.g.globalCompositeOperation = 'source-atop'; o.g.fillStyle = tint; o.g.fillRect(sx, sy, sw, shh); o.g.globalCompositeOperation = 'source-over'; }
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0);
  if (rim) {                                                             // rim light: a tinted copy, offset round the figure, added under it
    const r2 = buf('rim'); r2.g.setTransform(1, 0, 0, 1, 0, 0); r2.g.clearRect(sx, sy, sw, shh); r2.g.globalCompositeOperation = 'source-over'; r2.g.drawImage(o.c, sx, sy, sw, shh, sx, sy, sw, shh);
    r2.g.globalCompositeOperation = 'source-in'; r2.g.fillStyle = `rgb(${rim.col})`; r2.g.fillRect(sx, sy, sw, shh); r2.g.globalCompositeOperation = 'source-over';
    g.globalCompositeOperation = 'lighter'; const w = rim.w ?? 6;
    for (const [dx, dy, a] of [[-w, 0, 1], [w, 0, 1], [0, -w, 1], [-w * 0.7, -w * 0.7, 0.8], [w * 0.7, -w * 0.7, 0.8], [0, w * 0.6, 0.5]]) { g.globalAlpha = alpha * (rim.a ?? 0.6) * a; g.drawImage(r2.c, sx, sy, sw, shh, sx + dx, sy + dy, sw, shh); }
    g.globalCompositeOperation = 'source-over';
  }
  g.globalAlpha = alpha;
  if (wave > 0.3) { const st = 6; for (let y = sy; y < sy + shh; y += st) { const h = Math.min(st, sy + shh - y), off = wave * Math.sin(y * 0.045 + t * 9) * (0.6 + 0.4 * Math.sin(y * 0.013 - t * 3.1)); g.drawImage(o.c, sx, y, sw, h, sx + off, y, sw, h); } }
  else g.drawImage(o.c, sx, sy, sw, shh, sx, sy, sw, shh);
  g.restore();
}
// heat haze over whatever is already drawn in a world box (copies the canvas onto itself in wavy strips)
export function shimmer(g, box, amp, t, { a = 1 } = {}) {
  if (amp < 0.3) return; const sb = sbox(g, box); if (!sb) return; const [sx, sy, sw, shh] = sb;
  const o = buf('sh'); o.g.setTransform(1, 0, 0, 1, 0, 0); o.g.clearRect(sx, sy, sw, shh); o.g.drawImage(g.canvas, sx, sy, sw, shh, sx, sy, sw, shh);
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = a; const st = 5;
  for (let y = sy; y < sy + shh; y += st) { const h = Math.min(st, sy + shh - y), env = Math.sin(Math.PI * (y - sy) / shh), off = amp * env * Math.sin(y * 0.06 + t * 10) * (0.7 + 0.3 * Math.sin(y * 0.021 - t * 4)); g.drawImage(o.c, sx, y, sw, h, sx + off, y, sw, h); }
  g.restore();
}

// ================= the curse: ash, wind, the ash bed =================
// ash flakes rising from a region and blown right by the wind; k = how many (0..1); t0 phase so each use differs
export function ash(g, t, box, k, { n = 70, wind = 1, col = '210,200,190', hot = 0.4 } = {}) {
  if (k <= 0) return; const [x0, y0, x1, y1] = box;
  for (let i = 0; i < n; i++) { if (hash(i + 0.5) > k) continue; const life = 1.6 + 1.4 * hash(i + 2), u = ((t + hash(i + 7) * life) / life) % 1;
    const bx = lerp(x0, x1, hash(i * 3 + 1)), by = lerp(y0, y1, hash(i * 5 + 2)), x = bx + u * (180 + 160 * hash(i + 4)) * wind + Math.sin(t * 2.3 + i) * 14, y = by - u * (260 + 200 * hash(i + 6));
    const a = Math.sin(Math.PI * u) * (0.55 + 0.45 * hash(i + 8)), r = 2.5 + 4 * hash(i + 9), ember = hash(i + 11) < hot * 0.4;
    g.save(); g.translate(x, y); g.rotate(t * (2 + 3 * hash(i)) + i); g.fillStyle = ember ? `rgba(255,170,80,${a})` : `rgba(${col},${a})`;
    g.beginPath(); g.ellipse(0, 0, r * 1.6, r * (0.5 + 0.5 * Math.abs(Math.sin(t * 4 + i))), 0, 0, TAU); g.fill(); g.restore();
    if (ember && a > 0.3) glow(g, x, y, 14, '255,160,70', 0.35 * a); }
}
// wind streaks across the frame (the curse's air), k 0..1
export function wind(g, t, k, { y0 = 500, y1 = FLOOR, n = 16, col = '255,248,236' } = {}) {
  if (k <= 0) return; g.save(); g.lineCap = 'round';
  for (let i = 0; i < n; i++) { const L = 160 + 260 * hash(i + 3), sp = 700 + 500 * hash(i + 5), x = ((t * sp + hash(i) * 2400) % (PW + L + 400)) - L - 200, y = lerp(y0, y1, hash(i + 9)) + Math.sin(t * 1.7 + i) * 20;
    g.strokeStyle = `rgba(${col},${0.18 * k * (0.5 + 0.5 * hash(i + 1))})`; g.lineWidth = 2 + 2 * hash(i + 2); g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + L / 2, y - 14 * Math.sin(t * 3 + i), x + L, y); g.stroke(); }
  g.restore();
}
// blown leaves (left to right, tumbling), k 0..1
export function gust(g, t, k, { n = 12 } = {}) {
  if (k <= 0) return;
  for (let i = 0; i < n; i++) { if (hash(i + 2) > k) continue; const sp = 260 + 260 * hash(i), x = ((t * sp + hash(i + 3) * 1600) % (PW + 300)) - 150, y = 820 + 480 * hash(i + 5) + Math.sin(t * 2.4 + i) * 50;
    g.save(); g.translate(x, y); g.rotate(t * (3 + 4 * hash(i + 1)) + i); g.scale(1, Math.abs(Math.sin(t * 5 + i)) * 0.8 + 0.2); g.fillStyle = i % 3 ? '#8A9A4A' : '#C8902A'; g.beginPath(); g.ellipse(0, 0, 11, 5.5, 0, 0, TAU); g.fill(); g.restore(); }
}
export function ashBed(g, x, y, s, k, t) {                                // a low grey bed of ash with embers breathing in it
  if (k <= 0) return; g.save(); g.globalAlpha = clamp(k); g.translate(x, y); g.scale(s, s);
  g.fillStyle = rad(g, 0, -8, 10, 190, [[0, '#8C8680'], [0.6, '#6E6862'], [1, 'rgba(70,64,58,0)']]); g.beginPath(); g.ellipse(0, -6, 190, 34, 0, 0, TAU); g.fill();
  g.fillStyle = '#A29C94'; E.smooth(g, [[-150, -4], [-90, -26], [-20, -34], [60, -28], [140, -10], [150, 4], [-150, 6]]); g.fill();
  g.fillStyle = 'rgba(60,54,50,0.5)'; for (let i = 0; i < 9; i++) { g.beginPath(); g.ellipse(-120 + i * 30, -12 - 8 * hash(i), 10, 3, 0, 0, TAU); g.fill(); }
  g.restore();
  for (let i = 0; i < 7; i++) { const ex = x + (-110 + i * 36) * s, ey = y - (14 + 10 * hash(i)) * s, a = k * (0.35 + 0.35 * Math.sin(t * (1.5 + hash(i)) + i * 2)); glow(g, ex, ey, 20 * s, '255,140,60', a); }
}

// ================= the reveal: a flame wrapped in smoke =================
// smoke swirling round a vertical axis at (x, y = ground). layer 'back' (behind the figure) or 'front'; fire 0..1 lights it from inside.
export function smokeVortex(g, x, y, t, k, { layer = 'back', fire = 0, h = 680, r = 230, n = 26, s = 1 } = {}) {
  if (k <= 0) return;
  for (let i = 0; i < n; i++) {
    const hu = (i / n + t * 0.05) % 1, th = t * (1.1 + 0.5 * hash(i)) + i * 2.39, front = Math.sin(th) > 0;
    if ((layer === 'front') !== front) continue;
    const rr = r * s * (0.55 + 0.6 * hu) * (0.85 + 0.3 * hash(i + 3)) * (0.6 + 0.4 * k), px = x + Math.cos(th) * rr, py = y - (40 + hu * h) * s + Math.sin(th) * rr * 0.18;
    const pr = (85 + 100 * hash(i + 5) + 70 * hu) * s, al = (front ? 0.5 : 0.62) * k * Math.sin(Math.PI * clamp(hu * 1.15)) * (1 - 0.25 * fire * (front ? 1 : 0));
    const warm = fire * (1 - hu * 0.75) * (front ? 0.55 : 0.8), c0 = [Math.round(lerp(70, 230, warm * 0.8)), Math.round(lerp(62, 130, warm * 0.8)), Math.round(lerp(70, 80, warm))];
    g.fillStyle = rad(g, px, py, 0, pr, [[0, `rgba(${c0},${al})`], [0.55, `rgba(${c0},${al * 0.55})`], [1, `rgba(${c0},0)`]]); g.fillRect(px - pr, py - pr, 2 * pr, 2 * pr);
  }
}
// a tall flame in the outline of a standing woman: tongues inside an envelope; k = intensity 0..1, (x, y) = ground
const ENV = [[0, 0.62], [0.12, 0.72], [0.3, 0.56], [0.45, 0.44], [0.6, 0.52], [0.72, 0.42], [0.8, 0.26], [0.86, 0.3], [0.95, 0.2], [1, 0]];   // [height 0..1, half-width] (skirt, waist, shoulders, neck, head)
const envW = (u) => { for (let i = 1; i < ENV.length; i++) if (u <= ENV[i][0]) { const a = ENV[i - 1], b = ENV[i]; return lerp(a[1], b[1], (u - a[0]) / (b[0] - a[0])); } return 0; };
export function flameForm(g, x, y, s, t, k, { H = 600 } = {}) {
  if (k <= 0) return; const h = H * s;
  glow(g, x, y - h * 0.5, h * 0.95, '255,140,50', 0.5 * k); glow(g, x, y - h * 0.55, h * 0.5, '255,214,140', 0.35 * k);
  // painted body (reads on any background), then additive hot layers on top
  const layers = [['232,84,30', 1.0, 1.0, 0.8, 'source-over'], ['245,150,42', 0.8, 0.9, 0.85, 'source-over'], ['255,214,106', 0.55, 0.78, 0.9, 'source-over'], ['255,248,220', 0.3, 0.6, 0.7, 'lighter']];
  for (const [col, wk, hk, al, op] of layers) {
    g.save(); g.globalCompositeOperation = op; const n = 9;
    for (let i = 0; i < n; i++) {
      const u0 = (i + 0.5) / n, side = (u0 - 0.5) * 2, cx = x + side * 175 * s * wk + Math.sin(t * 3 + i * 1.7 + wk * 5) * 10 * s;
      const top = hk * h * (0.55 + 0.45 * Math.cos(side * 1.25)) * (0.84 + 0.16 * Math.sin(t * (9 + i) + i * 2 + wk * 7)) * k;
      const bw = (52 + 26 * hash(i + wk * 9)) * s * wk, sw = Math.sin(t * 7 + i * 2.3 + wk * 3) * 30 * s * (0.5 + 0.5 * Math.abs(side));
      if (op === 'source-over') { const B = bw * 1.5, T = top * 1.06; g.fillStyle = `rgba(${col},${0.25 * al * k})`; g.beginPath(); g.moveTo(cx - B, y); g.bezierCurveTo(cx - B * 1.1, y - T * 0.45, cx + sw - B * 0.35, y - T * 0.78, cx + sw, y - T); g.bezierCurveTo(cx + sw + B * 0.35, y - T * 0.78, cx + B * 1.1, y - T * 0.45, cx + B, y); g.closePath(); g.fill(); }
      g.fillStyle = `rgba(${col},${al * k})`; g.beginPath(); g.moveTo(cx - bw, y); g.bezierCurveTo(cx - bw * 1.15, y - top * 0.45, cx + sw - bw * 0.35, y - top * 0.78, cx + sw, y - top);
      g.bezierCurveTo(cx + sw + bw * 0.35, y - top * 0.78, cx + bw * 1.15, y - top * 0.45, cx + bw, y); g.closePath(); g.fill();
    }
    // the figure's outline inside the fire (skirt, waist, shoulders, head), so the flame already "is" her
    g.fillStyle = `rgba(${col},${al * k * 0.9})`; g.beginPath(); g.moveTo(x - envW(0) * 330 * s * wk, y);
    for (let j = 1; j <= 24; j++) { const u = j / 24; g.lineTo(x - envW(u) * 330 * s * wk + Math.sin(t * 6 + j) * 5, y - u * h * hk * 0.98); }
    for (let j = 24; j >= 0; j--) { const u = j / 24; g.lineTo(x + envW(u) * 330 * s * wk + Math.sin(t * 6.5 + j) * 5, y - u * h * hk * 0.98); } g.closePath(); g.fill();
    g.restore();
  }
  S.embers(g, t, Math.round(30 * k), { x0: x - 220 * s, x1: x + 220 * s, y0: y - 40, h: h * 1.4, col: '255,200,110' });
}

// ================= the shower of celestial flowers =================
const PET = ['#F28C28', '#F7C23A', '#E8577A', '#FFF4E8', '#F06A3A'];
export function petals(g, t, t0, { n = 70, k = 1, x0 = -40, x1 = PW + 40 } = {}) {
  const u0 = t - t0; if (u0 <= 0 || k <= 0) return;
  for (let i = 0; i < n; i++) {
    const dl = hash(i + 1) * 1.8, u = u0 - dl; if (u <= 0) continue; const sp = 240 + 200 * hash(i + 2), y = -60 + u * sp; if (y > FLOOR + 40) { if (u0 < 6) continue; }
    const yy = y % (FLOOR + 140) - 60, x = lerp(x0, x1, hash(i + 3)) + Math.sin(u * (1.4 + hash(i + 4)) + i) * 50, rot = u * (2 + 3 * hash(i + 5)) + i, fl = Math.cos(u * (5 + 3 * hash(i + 6)) + i);
    const a = k * clamp(u / 0.25) * (1 - clamp((yy - FLOOR + 40) / 80));
    g.save(); g.translate(x, yy); g.rotate(rot); g.scale(1, Math.max(0.15, Math.abs(fl))); g.globalAlpha = a; g.fillStyle = PET[i % PET.length];
    g.beginPath(); g.ellipse(0, 0, 13 + 5 * hash(i + 7), 8, 0, 0, TAU); g.fill(); g.fillStyle = 'rgba(255,255,255,0.35)'; g.beginPath(); g.ellipse(-3, -2, 5, 3, 0, 0, TAU); g.fill(); g.restore();
    if (i % 9 === 0 && fl > 0.9) glow(g, x, yy, 18, '255,244,210', 0.5 * a);
  }
}

// ================= split-flap scorecard (Day 5 art5.js) =================
export function scorecard(g, t, x, y, w, rows, { hdr = '', a = 0, hi = false, rh = 118 } = {}) {
  const k = clamp((t - a) / 0.4); if (k <= 0) return;
  const hh = rh < 100 ? 84 : 96, H = hh + rows.length * rh, X = x - w / 2, Y = y + (1 - eio(k)) * 120;
  g.save(); g.globalAlpha = k;
  g.fillStyle = lin(g, Y, Y + H, [[0, 'rgba(42,28,20,0.94)'], [1, 'rgba(23,15,10,0.94)']]); g.beginPath(); g.roundRect(X, Y, w, H, 18); g.fill(); g.strokeStyle = '#F0B83A'; g.lineWidth = 3; g.stroke();
  g.textBaseline = 'middle'; g.font = hi ? '700 40px Mukta' : '600 36px Cinzel'; g.fillStyle = '#F0B83A'; g.textAlign = 'center'; g.fillText(hdr, x, Y + hh / 2 + 4);
  rows.forEach((r, i) => { const ry = Y + hh + i * rh; g.strokeStyle = 'rgba(240,184,58,0.25)'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(X + 26, ry); g.lineTo(X + w - 26, ry); g.stroke();
    const rk = clamp((t - r.at + 0.25) / 0.3); g.globalAlpha = k * rk;
    g.textAlign = 'left'; g.fillStyle = '#F6E7C8'; let z = hi ? 38 : 34; g.font = `600 ${z}px Mukta`; while (g.measureText(r.label).width > w * 0.56 - 40 && z > 30) { z -= 2; g.font = `600 ${z}px Mukta`; } g.fillText(r.label, X + 32, ry + rh / 2 - (r.sub ? 14 : 0));
    if (r.sub) { g.font = `600 ${hi ? 30 : 30}px Mukta`; g.fillStyle = 'rgba(246,231,200,0.7)'; g.fillText(r.sub, X + 32, ry + rh / 2 + 24); }
    flap(g, t, r.at, X + w * 0.6, ry + 10, w * 0.4 - 28, rh - 20, r.val, r.good, hi); g.globalAlpha = k; });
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
  if (txt) { g.save(); g.translate(x + w / 2, y + h / 2); g.scale(1, sy); g.textAlign = 'center'; g.textBaseline = 'middle'; let z = hi ? 50 : 46; g.font = `400 ${z}px "Rozha One", "Tiro Devanagari Hindi", serif`; while (g.measureText(txt).width > w - 24 && z > 30) { z -= 2; g.font = `400 ${z}px "Rozha One", "Tiro Devanagari Hindi", serif`; } g.fillStyle = col; g.fillText(txt, 0, 4); g.restore(); }
  g.fillStyle = 'rgba(0,0,0,0.6)'; g.fillRect(x, y + h / 2 - 1.5, w, 3);
  if (u >= 1 && u < 1.6 && good) { g.strokeStyle = `rgba(143,224,138,${1.6 - u})`; g.lineWidth = 5; g.beginPath(); g.roundRect(x - 6, y - 6, w + 12, h + 12, 14); g.stroke(); }
  g.restore();
}

// ================= end card: tomorrow's episode (a reason to follow) =================
export function endCard(g, t, a, text, { y = 1190, hi = false, sub = '' } = {}) {
  const k = clamp((t - a) / 0.35); if (k <= 0) return; const e = eio(k);
  g.save(); g.translate(PW / 2, y + (1 - e) * 60); g.scale(0.85 + 0.15 * e, 0.85 + 0.15 * e); g.globalAlpha = k;
  g.font = hi ? '700 58px Mukta' : '600 50px Cinzel'; g.letterSpacing = hi ? '0px' : '2px'; let tw = g.measureText(text).width; const maxW = 900;
  let z = hi ? 58 : 50; while (tw > maxW - 120 && z > 34) { z -= 2; g.font = hi ? `700 ${z}px Mukta` : `600 ${z}px Cinzel`; tw = g.measureText(text).width; }
  const w = tw + 120, h = sub ? 150 : 112;
  g.fillStyle = 'rgba(0,0,0,0.4)'; g.beginPath(); g.roundRect(-w / 2 + 8, -h / 2 + 12, w, h, 24); g.fill();
  g.fillStyle = lin(g, -h / 2, h / 2, [[0, '#7A1E18'], [1, '#4A0E0C']]); g.beginPath(); g.roundRect(-w / 2, -h / 2, w, h, 24); g.fill();
  const pulse = 0.55 + 0.45 * Math.sin((t - a) * 4); g.strokeStyle = `rgba(240,184,58,${0.7 + 0.3 * pulse})`; g.lineWidth = 4; g.stroke();
  g.strokeStyle = 'rgba(240,184,58,0.35)'; g.lineWidth = 2; g.beginPath(); g.roundRect(-w / 2 + 10, -h / 2 + 10, w - 20, h - 20, 16); g.stroke();
  g.fillStyle = '#FFF4D6'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, 0, sub ? -20 : 4);
  if (sub) { g.font = hi ? '600 34px Mukta' : '700 32px Caladea'; g.letterSpacing = '0px'; g.fillStyle = '#F0B83A'; g.fillText(sub, 0, 40); }
  g.restore();
  glow(g, PW / 2, y, 420, '255,190,90', 0.08 * k * (0.6 + 0.4 * Math.sin((t - a) * 4)));
}
export { E, S, SH, P, M, K };
