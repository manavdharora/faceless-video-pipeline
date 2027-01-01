// Shadow screen kit: the amber backlit shadow play from the Itihas Day 5 hook (itihas-d05-vibhishana: src/art5.js screen/sil/fall/
// crowd/cracks and src/shots.js scene 1 hookDraw, stamp, kick poses, camera, shake), generalised for any scene.
// Use it for "later tellings" / popular versions (Tulsidas, folk, TV) so they read apart from Valmiki in colour.
//   S.screen(g, t, o)                 lamp-lit cloth: flicker, drifting hot spot, crawling flame light, ledge, frame
//   S.sil(g, who, x, y, s, t, o)      full-body silhouette with a warm rim; deities are ALWAYS a cream light form (no face is ever drawn)
//   S.crowd(g, t, px, o)              foreground court row (heads, shoulders, crowns), sway + bob; S.crowdPx(t) = Day 5 drift
//   S.play(g, t, o)                   screen + figures (frozen at o.freezeAt) + crowd in one call; the hook in ~10 lines
//   S.impact / S.freeze / S.cracks / S.stamp   hit flash on the cloth, white flash + glass crack (screen space), rubber stamp
//   S.STRIKE, S.strikeKeys, S.hitKeys, S.bowing   kick/strike pose keys for poseAt (anticipation -> hit -> recoil -> settle)
//   S.CAM0, S.pullOut, S.punch, S.creep, S.hookCam, S.thin, S.camAt, S.camLint, S.shakeAt   camera presets + a speed check
// Rules (from Day 5): figures fill the frame (scale 1.2-1.35 at FLOOR), max 2 figures + the crowd row, the screen and crowd keep
// moving when the figures freeze, camera keys >= 0.45 s apart, and a camK camera on every shot (main.js reads shot.camK/shake/over).
import * as K from './puppet.js';
import * as E from './epic.js';
const { PW, PH, FLOOR, clamp, eio } = K;
const P = E.POSES, TAU = Math.PI * 2;

export const SHADOW = {
  ink: '#1A1210', rim: '#FFD58A',                    // mortal / rakshasa silhouette + its warm rim (13.3:1 against each other)
  light: '#FFF1CC', lightRim: '#E8A040',             // deity light form
  base: '#3A1E0E', frame: '#2A160A',
  cloth: [[0, '#EFD29A'], [0.3, '#DDB06A'], [0.65, '#A8703A'], [1, '#4A2812']],   // hot spot -> edge (12.6:1 vs ink at the centre)
};
export const hash = (i) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
export const kin = (t, a, d = 0.4) => clamp((t - a) / d);
const rad = (g, x, y, r0, r1, stops) => { const l = g.createRadialGradient(x, y, r0, x, y, r1); stops.forEach(([o, c]) => l.addColorStop(o, c)); return l; };
export function glow(g, x, y, r, col, a = 1) { g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = rad(g, x, y, 0, r, [[0, `rgba(${col},${a})`], [1, `rgba(${col},0)`]]); g.fillRect(x - r, y - r, 2 * r, 2 * r); g.restore(); }
const CACHE = new Map();
function cached(key, w, h, draw) { let c = CACHE.get(key); if (c) return c; c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d')); CACHE.set(key, c); return c; }

// ---------------- the screen ----------------
// hot: lamp position; drift: px the hot spot wanders (Day 5 hook: 70); dim 0..1 darkens (use kin() to dim under a freeze);
// blobs: crawling flame-light patches (moving things on a static cloth). Pad of 200 px so camera shake never shows an edge.
export function screen(g, t, { hot = [PW / 2, 700], drift = 0, dim = 0, blobs = 5, cloth = SHADOW.cloth, frame = true, ledge = FLOOR + 40 } = {}) {
  const lk = 1 + 0.035 * Math.sin(t * 7.1) + 0.025 * Math.sin(t * 13.7 + 1.3), hx = hot[0] + drift * Math.sin(t * 0.6);
  g.fillStyle = SHADOW.base; g.fillRect(-200, -200, PW + 400, PH + 400);
  g.fillStyle = rad(g, hx, hot[1], 30, 1250 * lk, cloth); g.fillRect(-200, -200, PW + 400, PH + 400);
  const fib = cached('shadow-fibre', 512, 512, (c) => { for (let i = 0; i < 2600; i++) { c.fillStyle = `rgba(90,50,20,${0.05 + hash(i) * 0.08})`; c.fillRect(hash(i + 1) * 512, hash(i + 2) * 512, 1 + hash(i + 3) * 30, 1.2); } });
  for (let x = 0; x < PW; x += 512) for (let y = 0; y < PH; y += 512) g.drawImage(fib, x, y);
  if (ledge != null) { g.fillStyle = 'rgba(40,20,8,0.55)'; g.fillRect(-200, ledge, PW + 400, PH); }
  if (frame) { g.strokeStyle = SHADOW.frame; g.lineWidth = 22; g.strokeRect(11, 11, PW - 22, PH - 22); }
  for (let i = 0; i < blobs; i++) { const x = 140 + i * 200 + Math.sin(t * (0.7 + i * 0.13) + i) * 60, y = 420 + Math.sin(t * 0.5 + i * 2) * 80;
    g.fillStyle = rad(g, x, y, 0, 240, [[0, `rgba(255,236,190,${0.07 + 0.04 * Math.sin(t * 6 + i)})`], [1, 'rgba(255,236,190,0)']]); g.fillRect(x - 240, y - 240, 480, 480); }
  if (dim > 0) { g.fillStyle = `rgba(30,12,4,${dim})`; g.fillRect(-200, -200, PW + 400, PH + 400); }
}

// ---------------- figures ----------------
// Any E.char option passes through (pose, face, talk, hold, gesture...). Deities (cast `divine: true`) are forced to the light
// form with a soft glow; silhouettes never draw facial features, so the "no drawn deity face" rule holds by construction.
export function sil(g, who, x, y, s, t, o = {}) {
  const light = !!E.CAST[who]?.divine || !!o.light;
  E.char(g, x, y, s, { who, t, sil: true, silCol: light ? SHADOW.light : SHADOW.ink, silRim: light ? SHADOW.lightRim : SHADOW.rim, glow: light ? 0.55 : 0, ...o, light: undefined });
}
// a figure falling backwards about the feet: u 0 (standing) .. 1 (lying)
export function fall(g, who, x, y, s, t, u, { face = 1, pose = P.shock, ...o } = {}) {
  g.save(); g.translate(x, y); g.rotate(-face * eio(clamp(u)) * Math.PI / 2 * 0.96);
  sil(g, who, 0, 0, s, t, { face, pose: { ...pose, expr: 'shock' }, ...o }); g.restore();
}
// foreground audience: heads + shoulders + crowns, each bobbing on its own phase; px = horizontal parallax offset
export function crowd(g, t, px = 0, { y = FLOOR + 210, n = 9, col = SHADOW.ink, bob = 4 } = {}) {
  g.save(); g.fillStyle = col;
  for (let i = 0; i < n; i++) { const x = -120 + i * 165 + px + Math.sin(i * 2.3) * 30, yy = y + (i % 2) * 40 + Math.sin(t * 1.3 + i) * bob, s = 1 + (i % 3) * 0.12;
    g.beginPath(); g.ellipse(x, yy + 150 * s, 120 * s, 120 * s, 0, Math.PI, 0); g.fill();
    g.beginPath(); g.arc(x, yy + 10 * s, 52 * s, 0, TAU); g.fill();
    g.beginPath(); g.moveTo(x - 44 * s, yy - 22 * s); g.lineTo(x - 30 * s, yy - 70 * s); g.lineTo(x - 8 * s, yy - 40 * s); g.lineTo(x, yy - 86 * s); g.lineTo(x + 8 * s, yy - 40 * s); g.lineTo(x + 30 * s, yy - 70 * s); g.lineTo(x + 44 * s, yy - 22 * s); g.closePath(); g.fill(); }
  g.restore();
}
// Day 5 crowd move: slow drift (34 px/s) plus a 70 px sway at 1.9 rad/s, so the row is never still
export const crowdPx = (t, { x0 = -60, speed = 34, sway = 70, rate = 1.9 } = {}) => x0 - t * speed + sway * Math.sin(t * rate);

// figures: [{ who, x (number | tf => number), y = FLOOR, s = 1.28, face, pose (object | tf => pose), ...E.char options }]
// The figures run on tf = min(t, freezeAt) while the screen and the crowd keep the live t: a freeze that still breathes.
export function play(g, t, { freezeAt = Infinity, hot, drift = 70, dim = 0, figures = [], crowd: cr = {}, impactAt = null, impactXY = [640, FLOOR - 420] } = {}) {
  const tf = Math.min(t, freezeAt), fn = (v) => (typeof v === 'function' ? v(tf) : v);
  screen(g, t, { hot, drift, dim });
  if (impactAt != null) impact(g, tf, impactAt, impactXY[0], impactXY[1]);
  for (const f of figures) { const { who, x, y = FLOOR, s = 1.28, pose, ...o } = f; sil(g, who, fn(x), y, s, tf, { ...o, pose: fn(pose) }); }
  if (cr !== false) crowd(g, t, cr.px ?? crowdPx(t), cr);
}

// ---------------- hits, freeze, stamp ----------------
export function impact(g, t, at, x, y, { r = 340, a = 0.32, d = 0.5 } = {}) {           // flash on the cloth where the blow lands
  if (t > at - 0.05 && t < at + d) glow(g, x, y, r, '255,236,190', a * (1 - kin(t, at, d)));
}
// glass crack (screen space): jagged rays from (x, y), k 0..1 grows them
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
// the freeze beat, for shot.over (screen space): a white flash that fades in `flashD` s, then the crack grows over `grow` s
export function freeze(g, t, at, { x = 600, y = 900, flash = 0.35, flashD = 0.25, grow = 0.3, ...o } = {}) {
  if (t < at) return;
  g.fillStyle = `rgba(255,250,235,${flash * (1 - kin(t, at, flashD))})`; g.fillRect(0, 0, PW, PH);
  cracks(g, x, y, kin(t, at, grow), o);
}
// rubber stamp: slams in from 1.6x over 0.25 s, fades out over the last 0.3 s before b
export function stamp(g, t, a, b, text, x, y, { size = 76, col = '#B8322A', paper = 'rgba(255,244,220,0.82)', rot = -0.12, font = '"Rozha One", "Tiro Devanagari Hindi", Cinzel, serif' } = {}) {
  if (t < a || t > b) return; const k = clamp((t - a) / 0.25), out = clamp((t - (b - 0.3)) / 0.3), s = 1.6 - 0.6 * eio(k);
  g.save(); g.translate(x, y); g.rotate(rot); g.scale(s, s); g.globalAlpha = Math.min(1, k * 2) * (1 - out);
  g.font = `400 ${size}px ${font}`; const w = g.measureText(text).width + 70, h = size * 1.45;
  g.fillStyle = paper; g.fillRect(-w / 2, -h / 2, w, h);
  g.strokeStyle = col; g.lineWidth = 8; g.strokeRect(-w / 2, -h / 2, w, h); g.lineWidth = 3; g.strokeRect(-w / 2 + 12, -h / 2 + 12, w - 24, h - 24);
  g.fillStyle = col; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, 0, size * 0.08); g.restore();
}

// ---------------- strike poses (for K.poseAt; Day 5 used dur 0.24-0.3) ----------------
export const STRIKE = {
  windup:  { ...P.angry, lean: 0.06, legN: [-0.35, 0.75], expr: 'angry' },
  kick:    { ...P.angry, lean: -0.12, legN: [1.25, 0.1], legF: [-0.15, 0.05], expr: 'angry' },
  stagger: { lean: -0.3, head: -0.25, armN: [1.7, 0.3], armF: [1.4, 0.4], handN: 'open', handF: 'open', legN: [0.35, 0.1], legF: [-0.25, 0.1], expr: 'shock' },
  knocked: { lean: -0.4, head: -0.1, armN: [1.1, 0.4], armF: [-0.7, 0.2], handN: 'open', handF: 'open', legN: [1.45, 0.15], legF: [1.2, 0.55], drop: 190, expr: 'shock' },
};
// attacker: optional menace keys (dropped if closer than 0.55 s to the hit), windup 0.4 s before, the hit, then settle
export const strikeKeys = (tHit, { base = P.angry, pre = [], hit = STRIKE.kick, windup = STRIKE.windup } = {}) =>
  [[-1e3, base], ...pre.filter((k) => k[0] < tHit - 0.55), [tHit - 0.4, windup], [tHit - 0.06, hit], [tHit + 0.6, base]];
// victim: whatever it was doing (pose or tf => pose), staggers on the hit, lands 0.28 s later
export const hitKeys = (tHit, before = P.namaste) => [[-1e3, before], [tHit, STRIKE.stagger], [tHit + 0.28, STRIKE.knocked]];
// a continuous pleading bow (Day 5 Vibhishan): lean and head pulse at `rate` rad/s, never a still frame
export const bowing = (t, { base = P.namaste, rate = 3.1, lean = 0.12, depth = 0.3 } = {}) => { const b = Math.abs(Math.sin(t * rate)); return { ...base, lean: lean + depth * b, head: 0.1 + 0.18 * b }; };

// ---------------- camera (rows [t, zoom, x, y] for shot.camK; main.js eases with eio and frames (x, y) at screen (540, 760)) ----------------
export const CAM0 = [0, 1.75, 480, 740];                                     // Day 5 frame 0: tight on the two figures
export const pullOut = (t0 = 0, { from = CAM0.slice(1), to = [1.2, 430, 870], dur = 1.9 } = {}) => [[t0, ...from], [t0 + dur, ...to]];
export const punch = (tHit, { z = [1.28, 1.5], from = [560, 900], to = [660, 960], d = 0.35 } = {}) => [[tHit + 0.05, z[0], ...from], [tHit + 0.05 + d, z[1], ...to]];
export const creep = (t0, t1, { z = [1.52, 1.58], at = [580, 940] } = {}) => [[t0, z[0], ...at], [t1, z[1], at[0], at[1] + 10]];
// drop keys closer than minGap to the last kept one (Day 5 EN squeezed 5 keys into 0.8 s: a 122 px/frame lurch; HI, spaced, peaked at 41)
export function thin(rows, minGap = 0.45) {
  const r = [...rows].sort((a, b) => a[0] - b[0]), out = [r[0]];
  for (let i = 1; i < r.length; i++) { if (r[i][0] - out[out.length - 1][0] >= minGap) out.push(r[i]); else if (i === r.length - 1 && out.length > 1) out[out.length - 1] = r[i]; }
  return out;
}
// the Day 5 hook camera, re-timed to any voice: pull-out from frame 0, small searches, punch on the hit, settle, creep under the freeze
export function hookCam({ hit, freeze: fz, end, start = CAM0 }) {
  const rows = [start];
  if (hit > 1.6) rows.push([hit * 0.38, 1.36, 660, 900], [hit * 0.65, 1.2, 430, 870]);
  rows.push([hit - 0.35, 1.3, 600, 900], ...punch(hit));
  if (fz != null) rows.push([fz - 0.1, 1.4, 600, 930], [fz + 0.35, 1.52, 580, 940]);
  if (end != null) rows.push([end, 1.58, 580, 950]);
  return thin(rows);
}
export function camAt(rows, t) {
  let j = 0; while (j < rows.length - 1 && t > rows[j + 1][0]) j++;
  const a = rows[j], b = rows[Math.min(j + 1, rows.length - 1)], u = b === a ? 0 : eio(clamp((t - a[0]) / Math.max(0.01, b[0] - a[0])));
  return [a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u, a[3] + (b[3] - a[3]) * u];
}
// speed check: worst zoom change (% per frame) and pan (screen px per frame). Keep <= 5 % and <= 60 px outside deliberate whips.
export function camLint(rows, { fps = 30 } = {}) {
  let zoom = 0, pan = 0, at = 0; const t1 = rows[rows.length - 1][0];
  for (let t = rows[0][0]; t < t1; t += 1 / fps) { const a = camAt(rows, t), b = camAt(rows, t + 1 / fps), z = Math.abs(b[0] - a[0]) / a[0] * 100, p = Math.hypot(b[1] - a[1], b[2] - a[2]) * a[0];
    if (p > pan) { pan = p; at = t; } zoom = Math.max(zoom, z); }
  return { zoomPct: +zoom.toFixed(2), panPx: +pan.toFixed(1), worstAt: +at.toFixed(2), ok: zoom <= 5 && pan <= 60 };
}
// shake for shot.shake: [[t, amp, halfWindow]] (Day 5: kick [kT, 10, 0.18], freeze [vT, 7, 0.14])
export const shakeAt = (hits) => (t) => { for (const [h, amp, w = 0.16] of hits) if (Math.abs(t - h - 0.05) < w) return amp; return 0; };
