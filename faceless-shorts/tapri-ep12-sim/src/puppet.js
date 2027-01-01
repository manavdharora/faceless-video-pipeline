// Itihas Untold "lamp & leather" kit: a backlit shadow-puppet stage (tholu bommalata / Ravanachhaya inspired, our own design).
// Leather puppets: flat side-profile, rigid riveted segments, perforated so the lamp shines through.
// Deities are drawn only as shadows on the screen (no faces): shadow:true.
// Coordinates: 1920x1080. puppet(g, x, y, s, opts): (x, y) = point between the feet on the stage floor.

export const PW = 1080, PH = 1920;                    // portrait (Shorts / Reels)
export const FLOOR = 1330;                       // where puppet feet touch (top of the stage ledge)
export const PAL = {
  wood: '#3B2314', woodDk: '#24140B', woodHi: '#5C3820', brass: '#C9973F', brassHi: '#F0CF7A',
  screen: '#E8C48A', screenHot: '#FFF3D6', screenEdge: '#B8834A', ink: '#2A160B',
  red: '#9C2420', redDk: '#6E1712', indigo: '#24325A', indigoDk: '#18213D', turmeric: '#D99A2B', leaf: '#4E6B3A',
  cream: '#FFF1D2', gold: '#D9A441', goldDk: '#9C7124', shadow: '#1B0F08',
};
export const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
export const lerp = (a, b, t) => a + (b - a) * t;
export const eio = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const TAU = Math.PI * 2;

// ---------- seeded noise ----------
function rng(seed) { let s = seed >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }

// ---------- the stage ----------
let FIBRE = null;
function fibre() {                              // paper fibres, cached
  if (FIBRE) return FIBRE;
  const c = document.createElement('canvas'); c.width = PW; c.height = PH; const g = c.getContext('2d'); const r = rng(11);
  for (let i = 0; i < 5200; i++) {
    const x = r() * PW, y = r() * PH, l = 6 + r() * 26, a = r() * TAU;
    g.strokeStyle = r() < 0.5 ? 'rgba(120,80,40,0.10)' : 'rgba(255,240,210,0.10)'; g.lineWidth = 0.6 + r() * 0.8;
    g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l * 0.35); g.stroke();
  }
  for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(110,70,30,${0.04 + r() * 0.06})`; g.beginPath(); g.arc(r() * PW, r() * PH, 0.8 + r() * 2.2, 0, TAU); g.fill(); }
  return (FIBRE = c);
}
export function lamp(t) { return 1 + 0.035 * Math.sin(t * 7.1) + 0.025 * Math.sin(t * 13.7 + 1.3) + 0.015 * Math.sin(t * 23.3); }

export function screen(g, t, { hot = [PW / 2, 760], warm = 1 } = {}) {
  const k = lamp(t);
  g.fillStyle = PAL.screenEdge; g.fillRect(0, 0, PW, PH);
  const rg = g.createRadialGradient(hot[0], hot[1], 30, hot[0], hot[1], 1050 * k);
  rg.addColorStop(0, PAL.screenHot); rg.addColorStop(0.28, '#F7DDA8'); rg.addColorStop(0.62, PAL.screen); rg.addColorStop(1, '#8E5D30');
  g.fillStyle = rg; g.fillRect(0, 0, PW, PH);
  g.save(); g.globalAlpha = 0.9; g.drawImage(fibre(), 0, 0); g.restore();
  if (warm !== 1) { g.fillStyle = warm > 1 ? `rgba(255,120,40,${(warm - 1) * 0.25})` : `rgba(40,60,120,${(1 - warm) * 0.3})`; g.fillRect(0, 0, PW, PH); }
}

export function frame(g, t) {                   // our proscenium: carved beam + cloth toran on top, stage ledge below, vignette
  // vignette
  const v = g.createRadialGradient(PW / 2, PH * 0.46, PH * 0.35, PW / 2, PH * 0.5, PH * 1.0);
  v.addColorStop(0, 'rgba(30,15,6,0)'); v.addColorStop(1, 'rgba(30,15,6,0.78)'); g.fillStyle = v; g.fillRect(0, 0, PW, PH);
  // toran: triangular cloth flags under a carved beam, swaying a little
  const cols = [PAL.red, PAL.turmeric, PAL.indigo, PAL.turmeric];
  for (let i = 0, x = -10; x < PW + 40; i++, x += 64) {
    const sw = Math.sin(t * 1.3 + i * 0.7) * 3;
    g.fillStyle = cols[i % 4]; g.beginPath(); g.moveTo(x, 50); g.lineTo(x + 58, 50); g.lineTo(x + 29 + sw, 104); g.closePath(); g.fill();
    g.fillStyle = 'rgba(255,241,210,0.55)'; g.beginPath(); g.arc(x + 29 + sw * 0.8, 84, 3, 0, TAU); g.fill();
    g.strokeStyle = 'rgba(0,0,0,0.25)'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(x + 58, 50); g.lineTo(x + 29 + sw, 104); g.stroke();
  }
  beam(g, 0, 0, PW, 54, true);
  // stage ledge
  beam(g, 0, FLOOR, PW, 96, false);
  const pit = g.createLinearGradient(0, FLOOR + 96, 0, PH); pit.addColorStop(0, '#1E1009'); pit.addColorStop(1, '#0E0704');   // the dark pit under the stage: caption area
  g.fillStyle = pit; g.fillRect(0, FLOOR + 96, PW, PH - FLOOR - 96);
  g.fillStyle = 'rgba(20,10,4,0.35)'; g.fillRect(0, FLOOR - 10, PW, 10);    // the screen's foot in shadow
}
function beam(g, x, y, w, h, top) {
  const lg = g.createLinearGradient(0, y, 0, y + h); lg.addColorStop(0, top ? PAL.woodDk : PAL.woodHi); lg.addColorStop(0.5, PAL.wood); lg.addColorStop(1, PAL.woodDk);
  g.fillStyle = lg; g.fillRect(x, y, w, h);
  g.fillStyle = 'rgba(255,220,160,0.10)'; g.fillRect(x, top ? y + h - 4 : y, w, 3);
  g.fillStyle = PAL.brass;                                                    // brass studs
  for (let sx = x + 40; sx < x + w; sx += 120) { g.beginPath(); g.arc(sx, y + h / 2, 4.5, 0, TAU); g.fill(); g.fillStyle = PAL.brassHi; g.beginPath(); g.arc(sx - 1.3, y + h / 2 - 1.3, 1.6, 0, TAU); g.fill(); g.fillStyle = PAL.brass; }
  g.strokeStyle = 'rgba(0,0,0,0.25)'; g.lineWidth = 1;                        // carved groove
  g.beginPath(); g.moveTo(x, y + h * (top ? 0.3 : 0.7)); g.lineTo(x + w, y + h * (top ? 0.3 : 0.7)); g.stroke();
}

// ---------- boards & captions ----------
export function board(g, cx, text, { k = 1, y = 104, size = 46, t = 0, hi = false } = {}) {       // a title board hanging on two cords, drops in with k 0->1
  if (k <= 0) return;
  g.save(); g.font = hi ? `400 ${size * 1.08}px "Tiro Devanagari Hindi"` : `600 ${size}px Cinzel`; g.letterSpacing = hi ? '0px' : '3px';
  const lines = text.split('\n'), tw = Math.max(...lines.map((l) => g.measureText(l).width)), bw = tw + 110, bh = 40 + lines.length * size * 1.2;
  const drop = (1 - eio(clamp(k))) * -(bh + 140), sway = Math.sin(t * 1.6) * 0.006 * (1 - clamp(k - 1));
  const by = y + 40 + drop;
  g.translate(cx, y); g.rotate(sway); g.translate(-cx, -y);
  g.strokeStyle = '#3A2A1A'; g.lineWidth = 2;
  for (const dx of [-bw / 2 + 40, bw / 2 - 40]) { g.beginPath(); g.moveTo(cx + dx, y - 50); g.lineTo(cx + dx, by); g.stroke(); }
  g.shadowColor = 'rgba(30,15,5,0.45)'; g.shadowBlur = 18; g.shadowOffsetY = 8;
  g.fillStyle = PAL.wood; rr(g, cx - bw / 2, by, bw, bh, 10); g.fill(); g.shadowColor = 'transparent';
  g.strokeStyle = PAL.goldDk; g.lineWidth = 2.5; rr(g, cx - bw / 2 + 9, by + 9, bw - 18, bh - 18, 6); g.stroke();
  g.fillStyle = PAL.brass; for (const [sx, sy] of [[cx - bw / 2 + 20, by + 20], [cx + bw / 2 - 20, by + 20], [cx - bw / 2 + 20, by + bh - 20], [cx + bw / 2 - 20, by + bh - 20]]) { g.beginPath(); g.arc(sx, sy, 4, 0, TAU); g.fill(); }
  g.fillStyle = PAL.cream; g.textAlign = 'center'; g.textBaseline = 'middle';
  lines.forEach((l, i) => g.fillText(l, cx, by + 20 + size * 0.62 + i * size * 1.2));
  g.restore();
}
export function cite(g, text, { k = 1, size = 24, hi = false, y: cy = null, x: cx = 70 } = {}) {         // source plaque on the ledge, bottom left
  if (k <= 0) return;
  g.save(); g.globalAlpha = clamp(k * 1.5); g.font = hi ? `400 ${size * 1.1}px "Tiro Devanagari Hindi"` : `700 ${size}px Caladea`; g.letterSpacing = hi ? '0px' : '2px';
  const tw = g.measureText(text).width, x = cx, y = cy ?? FLOOR + 30, h = 46;
  g.fillStyle = 'rgba(20,10,4,0.55)'; rr(g, x, y - h / 2, tw + 64, h, 23); g.fill();
  g.fillStyle = PAL.brassHi; g.beginPath(); g.arc(x + 24, y, 6, 0, TAU); g.fill();
  g.fillStyle = PAL.cream; g.textBaseline = 'middle'; g.fillText(text, x + 42, y + 1);
  g.restore();
}
function rr(g, x, y, w, h, r) { g.beginPath(); g.roundRect(x, y, w, h, r); }

// ---------- leather drawing helpers ----------
const OUT = 'rgba(42,22,11,0.95)';
function poly(g, pts, fill, { stroke = OUT, lw = 2.4, close = true } = {}) {
  g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); if (close) g.closePath();
  if (fill) { g.fillStyle = fill; g.fill(); } if (stroke) { g.strokeStyle = stroke; g.lineWidth = lw; g.stroke(); }
}
function smooth(g, pts, fill, opt = {}) {      // closed smooth shape through points
  const n = pts.length; g.beginPath();
  for (let i = 0; i < n; i++) {
    const p0 = pts[(i - 1 + n) % n], p1 = pts[i], p2 = pts[(i + 1) % n], p3 = pts[(i + 2) % n];
    if (!i) g.moveTo(p1[0], p1[1]);
    g.bezierCurveTo(p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6, p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6, p2[0], p2[1]);
  }
  g.closePath(); if (fill) { g.fillStyle = fill; g.fill(); } if (opt.stroke !== null) { g.strokeStyle = opt.stroke || OUT; g.lineWidth = opt.lw || 2.4; g.stroke(); }
}
function holes(g, pts, r = 2.6, a = 0.8) {      // punched perforations: lamp light through the leather
  g.fillStyle = `rgba(255,243,214,${a})`; for (const [x, y] of pts) { g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); }
}
function holeRow(x0, y0, x1, y1, n) { const o = []; for (let i = 0; i <= n; i++) o.push([lerp(x0, x1, i / n), lerp(y0, y1, i / n)]); return o; }
function rivet(g, x, y, r = 5) { g.fillStyle = PAL.brass; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); g.fillStyle = OUT; g.beginPath(); g.arc(x, y, r * 0.38, 0, TAU); g.fill(); }
function seg(g, x, y, ang, len, w0, w1, fill) { // a rigid limb piece hanging at angle ang (0 = straight down, + = forward)
  const dx = Math.sin(ang), dy = Math.cos(ang), nx = dy, ny = -dx, ex = x + dx * len, ey = y + dy * len;
  g.beginPath(); g.moveTo(x + nx * w0 / 2, y + ny * w0 / 2); g.lineTo(ex + nx * w1 / 2, ey + ny * w1 / 2);
  g.arc(ex, ey, w1 / 2, Math.atan2(ny, nx), Math.atan2(ny, nx) + Math.PI, false);
  g.lineTo(x - nx * w0 / 2, y - ny * w0 / 2); g.arc(x, y, w0 / 2, Math.atan2(-ny, -nx), Math.atan2(-ny, -nx) + Math.PI, false); g.closePath();
  g.fillStyle = fill; g.fill(); g.strokeStyle = OUT; g.lineWidth = 2.2; g.stroke();
  return [ex, ey];
}

// ---------- characters ----------
export const LOOKS = {
  ravan: { skin: '#7A4630', top: PAL.red, topDk: PAL.redDk, low: PAL.indigo, lowDk: PAL.indigoDk, trim: PAL.gold, crown: 'tall', heads: 10, moustache: true, brow: 'fierce', h: 1.08, build: 1.12 },
  spy: { skin: '#8A6A44', top: '#6B4A2A', topDk: '#4E341C', low: '#5A4630', lowDk: '#3E301F', trim: '#B08A4A', crown: 'cap', moustache: true, brow: 'sly', h: 0.86, build: 0.9 },
  shurpanakha: { female: true, skin: '#7A4630', top: '#5A2A4A', low: '#3A2A50', pallu: '#7A2A3A', trim: PAL.gold, brow: 'fierce', h: 0.96, build: 0.9 },
  mandodari: { female: true, skin: '#9A6440', top: PAL.red, low: '#2E3A66', pallu: PAL.turmeric, trim: PAL.gold, crown: 'tiara', h: 0.95, build: 0.88 },
  maricha: { skin: '#6A5040', top: '#4A3A30', topDk: '#34281F', low: '#7A5A3A', lowDk: '#5A4028', trim: '#A88A5A', crown: 'jata', beard: true, staff: true, brow: 'sly', h: 0.94, build: 0.92 },
  disguise: { skin: '#7A4630', top: '#C8692A', topDk: '#9A4E1E', low: '#C8692A', lowDk: '#9A4E1E', trim: PAL.gold, crown: 'jata', beard: true, staff: true, moustache: true, brow: 'fierce', h: 1.0, build: 1.0 },
  vidyadhara: { skin: '#B07A50', top: '#EDE3D0', topDk: '#C9BBA0', low: '#C9973F', lowDk: '#9C7124', trim: PAL.gold, crown: 'tall', heads: 10, moustache: true, h: 1.04, build: 1.05 },
  // Shabari (Valmiki 3.74: ascetic, locks tied in hermit fashion, bark cloth + black deer-skin): old, bent, white matted hair, staff
  shabari: { female: true, old: true, skin: '#8A5E3C', top: '#7A5A36', low: '#6E5232', pallu: '#2E2620', trim: '#A88A5A', crown: 'jata', hair: '#E9E2D4', staff: true, bindi: false, h: 0.84, build: 0.86 },
  shabariOffer: { female: true, old: true, skin: '#8A5E3C', top: '#7A5A36', low: '#6E5232', pallu: '#2E2620', trim: '#A88A5A', crown: 'jata', hair: '#E9E2D4', bindi: false, h: 0.84, build: 0.86 },
  sage: { skin: '#9A6A44', top: '#C8692A', topDk: '#9A4E1E', low: '#C8692A', lowDk: '#9A4E1E', trim: PAL.gold, crown: 'jata', beard: true, staff: true, h: 0.98, build: 0.95 },
  // deities: shadow only
  rama: { shadow: true, crown: 'tall', bow: true, h: 1.02, build: 1 },
  lakshmana: { shadow: true, crown: 'tall', bow: true, h: 0.98, build: 0.96 },
  nandi: { shadow: true, crown: 'jata', staff: true, h: 0.95, build: 1.05 },        // Shiva's gana (Valmiki 7.16: monkey-like form): shadow only
  sita: { shadow: true, female: true, h: 0.93, build: 0.85 },
};

// pose: { sh: [near, far] shoulder angle (0 = arm down, + = forward), el: [near, far] elbow bend (0..2.3, forward only), lean, walk,
//         arms: { n, grow: k | [k per arm], t }  extra arms fanned behind the far shoulder (Ravana's ten left arms); 0<k<1 = growing, wriggling like a snake
//         head: { dx, dy, rot, alpha }  the main head knocked off its neck (film beat) · regrow: k  a new head growing back out of the neck
//         sword: true  a sword in the near hand }
export function puppet(g, x, y, s, { look = 'ravan', pose = {}, face = 1, t = 0, rods = true, alpha = 1, glow = 0, anim = true, gesture = null, ground = null } = {}) {
  const L = LOOKS[look]; s *= L.h || 1;
  const P = { sh: [0.15, -0.1], el: [0.3, 0.2], lean: 0, walk: 0, ...pose };
  P.el = P.el.map((e) => clamp(e, 0, 2.3));                       // elbows only bend forward: no reversed joints
  const A = anim ? idle(t, x * 0.013 + (L.h || 1) * 3.1, gesture) : null;   // bang-motion "kartun panggung": always-alive idle loop
  const bob = A ? 0 : Math.sin(t * 2.2 + x * 0.01) * 1.6;          // (old rig: a 1.6 px bob)
  if (A && (ground ?? Math.abs(y - FLOOR) < 4)) {                  // contact shadow: the puppet stands ON the ledge
    g.save(); g.fillStyle = 'rgba(27,15,8,0.13)'; g.beginPath(); g.ellipse(x + 12 * s * face, y - 2, 92 * s * (L.build || 1), 14 * s, 0, 0, TAU); g.fill(); g.restore();
  }
  if (rods && !L.shadow) {                                         // control rod behind the puppet, down past the ledge
    g.save(); g.strokeStyle = 'rgba(42,22,11,0.5)'; g.lineWidth = 3;
    g.beginPath(); g.moveTo(x, y + bob - 300 * s); g.lineTo(x - 10 * face, PH + 10); g.stroke(); g.restore();
  }
  if (L.shadow) {                                                  // a shadow on the screen: solid silhouette, softened, with a lamp halo
    if (glow) { g.save(); const hy = y + bob - 440 * s, hg = g.createRadialGradient(x, hy, 10, x, hy, 210 * s); hg.addColorStop(0, `rgba(255,222,150,${0.7 * glow})`); hg.addColorStop(1, 'rgba(255,222,150,0)'); g.fillStyle = hg; g.fillRect(x - 260 * s, hy - 260 * s, 520 * s, 520 * s); g.restore(); }
    const o = buf(); o.g.setTransform(1, 0, 0, 1, 0, 0); o.g.clearRect(0, 0, PW, PH);
    o.g.setTransform(g.getTransform());                             // inherit the caller's transform (props, camera drift)
    o.g.translate(x, y + bob); o.g.scale(s * face, s); drawBody(o.g, L, P, t, true, A);
    o.g.setTransform(1, 0, 0, 1, 0, 0); o.g.globalCompositeOperation = 'source-in'; o.g.fillStyle = PAL.shadow; o.g.fillRect(0, 0, PW, PH); o.g.globalCompositeOperation = 'source-over';
    g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha *= alpha * 0.93; g.filter = 'blur(1.4px)'; g.drawImage(o.c, 0, 0); g.restore();
    return;
  }
  g.save(); g.globalAlpha *= alpha; g.translate(x, y + bob); g.scale(s * face, s);
  {
    g.shadowColor = 'rgba(40,20,8,0.35)'; g.shadowBlur = 10 * s; g.shadowOffsetX = 4; g.shadowOffsetY = 6;
    drawBody(g, L, P, t, false, A); g.shadowColor = 'transparent';
  }
  g.restore();
}
// Idle loop (per-character phase ph): torso +-1.1 deg / 1.7 s about the waist, head +-1.7 deg / 2.3 s about the neck,
// arms +-1.5 / +-1.0 deg / 1.9 s, breathing 1.2 % / 3.1 s, a blink every 3.5 s (0.13 s). gesture {type:'laugh', t0, dur}:
// head thrown back, shoulders bouncing for dur (1.2 s), eyes squeezed shut, mouth open, then it settles.
const DEG = Math.PI / 180;
export function idle(t, ph = 0, gesture = null) {
  const A = { torso: 1.1 * DEG * Math.sin(TAU * t / 1.7 + ph), head: 1.7 * DEG * Math.sin(TAU * t / 2.3 + ph * 1.3),
    armN: 1.5 * DEG * Math.sin(TAU * t / 1.9 + ph * 0.7), armF: 1.0 * DEG * Math.sin(TAU * t / 1.9 + ph * 0.7 + 1.2),
    breath: 0.012 * Math.sin(TAU * t / 3.1 + ph), staff: 0.035 * Math.sin(TAU * t / 2.6 + ph), lift: 0, blink: 0, mouth: 0 };
  const bp = (((t + ph * 0.77) % 3.5) + 3.5) % 3.5; if (bp < 0.13) A.blink = Math.sin(Math.PI * bp / 0.13);
  for (const gz of Array.isArray(gesture) ? gesture : []) {          // word-timed beats: a quick hand chop + head nod on key words
    const u = t - gz.t0, D = gz.dur ?? 0.42; if (u <= 0 || u >= D) continue; const env = Math.sin(Math.PI * u / D);
    if (gz.type === 'beat') { A.armN += 0.32 * env * (gz.k ?? 1); A.armF += 0.12 * env; A.head += 0.07 * env; A.torso += 0.03 * env; A.lift -= 4 * env; }
    else if (gz.type === 'nod') { A.head += 0.12 * env; }
  }
  if (Array.isArray(gesture)) gesture = gesture.find((g) => g.type === 'laugh') || null;
  if (gesture && gesture.type === 'laugh') {
    const u = t - gesture.t0, D = gesture.dur ?? 1.2;
    if (u > 0 && u < D + 0.5) {
      const env = clamp(u / 0.15) * clamp((D + 0.5 - u) / 0.5), bounce = Math.abs(Math.sin(u * TAU * 3.4));
      A.head += -0.3 * env + 0.05 * bounce * env; A.torso += -0.07 * env; A.lift = -11 * bounce * env;
      A.armN += 0.14 * bounce * env; A.armF += 0.11 * bounce * env; A.blink = Math.max(A.blink, 0.9 * env); A.mouth = env * (0.45 + 0.55 * bounce);
    }
  }
  return A;
}
// poseAt(t, [[t0, pose], [t1, pose], ...], {dur}): each key eases in from its time over dur s (small anticipation +
// overshoot), so poses never snap. Numbers and [near, far] arrays are interpolated.
const POSE0 = { sh: [0.15, -0.1], el: [0.3, 0.2], lean: 0 };
const ebk = (x, c = 0.9) => { const c2 = c * 1.525; return x < 0.5 ? (Math.pow(2 * x, 2) * ((c2 + 1) * 2 * x - c2)) / 2 : (Math.pow(2 * x - 2, 2) * ((c2 + 1) * (x * 2 - 2) + c2) + 2) / 2; };
export function poseAt(t, keys, { dur = 0.45 } = {}) {
  let i = 0; while (i < keys.length - 1 && t >= keys[i + 1][0]) i++;
  const cur = { ...POSE0, ...keys[i][1] }; if (i === 0) return cur;
  const prev = { ...POSE0, ...keys[i - 1][1] }, u = ebk(clamp((t - keys[i][0]) / dur));
  const out = { ...cur };
  for (const k of Object.keys(cur)) {
    const a = prev[k], b = cur[k];
    if (typeof b === 'number' && typeof a === 'number') out[k] = a + (b - a) * u;
    else if (Array.isArray(b) && Array.isArray(a)) out[k] = b.map((v, j) => (typeof v === 'number' ? a[j] + (v - a[j]) * u : v));
  }
  return out;
}
let BUF = null;
function buf() { if (!BUF) { const c = document.createElement('canvas'); c.width = PW; c.height = PH; BUF = { c, g: c.getContext('2d') }; } return BUF; }

function drawBody(g, L, P, t, sh, A = null) {
  const SH = PAL.shadow, f = (c) => (sh ? SH : c), b = L.build || 1;
  if (sh) { g.fillStyle = SH; g.strokeStyle = SH; }
  const lean = P.lean || 0;
  g.save(); g.rotate(lean * 0.25);
  const shoulder = [-2 * b, -362], far = [-14 * b, -364];
  const upper = () => { if (!A) return; g.translate(0, -250 + A.lift); g.rotate(A.torso); g.scale(1, 1 + A.breath); g.translate(0, 250); };   // waist pivot
  g.save(); upper();
  if (P.arms) extraArms(g, L, P.arms, far, sh, t);
  // far arm (behind the body), darker
  arm(g, L, far, P.sh[1] + (A ? A.armF : 0), P.el[1], sh, true);
  g.restore();
  // legs + feet
  const step = Math.sin(P.walk || 0) * 14;
  poly(g, [[-14 * b + step, -120], [4 * b + step, -120], [6 * b + step, -16], [-12 * b + step, -16]], f(L.skin || SH), { stroke: sh ? null : OUT });
  poly(g, [[-14 * b + step, -16], [26 * b + step, -14], [30 * b + step, -4], [-16 * b + step, -2]], f(L.skin || SH), { stroke: sh ? null : OUT });
  poly(g, [[8 * b - step, -120], [24 * b - step, -120], [26 * b - step, -16], [10 * b - step, -16]], f(L.skin || SH), { stroke: sh ? null : OUT });
  poly(g, [[10 * b - step, -16], [46 * b - step, -14], [50 * b - step, -4], [8 * b - step, -2]], f(L.skin || SH), { stroke: sh ? null : OUT });
  if (L.female) {                                                  // saree: long flared skirt to the ankle, pallu over the shoulder
    smooth(g, [[-30 * b, -250], [28 * b, -250], [58 * b, -120], [70 * b, -20], [-58 * b, -20], [-50 * b, -130]], f(L.low || '#000'), { stroke: sh ? null : OUT });
    if (!sh) { poly(g, [[-56 * b, -36], [68 * b, -36], [70 * b, -22], [-58 * b, -22]], L.trim, { lw: 1.4 }); holes(g, holeRow(-50 * b, -29, 62 * b, -29, 16), 2, 0.85); holes(g, [[-20, -200], [10, -170], [-30, -120], [20, -110], [40, -160], [-10, -80], [30, -60]].map(([px, py]) => [px * b, py]), 2.8, 0.6); }
  } else {
    // dhoti: flared, with a front pleat panel
    smooth(g, [[-34 * b, -252], [30 * b, -252], [62 * b, -160], [72 * b, -98], [-62 * b, -98], [-56 * b, -170]], f(L.low), { stroke: sh ? null : OUT });
    if (!sh) {
      poly(g, [[8 * b, -250], [24 * b, -250], [46 * b, -98], [14 * b, -98]], L.lowDk);
      poly(g, [[-62 * b, -110], [72 * b, -110], [72 * b, -98], [-62 * b, -98]], L.trim, { lw: 1.6 });
      holes(g, holeRow(-52 * b, -104, 64 * b, -104, 18), 2.2);
      holes(g, [[-30, -200], [-14, -180], [-38, -150], [0, -150], [-22, -125], [40, -140], [30, -190], [52, -125]].map(([px, py]) => [px * b, py]), 3, 0.7);
    }
  }
  g.save(); upper();
  // torso
  smooth(g, [[-32 * b, -250], [26 * b, -250], [34 * b, -300], [40 * b, -334], [30 * b, -368], [-4 * b, -378], [-34 * b, -366], [-38 * b, -310]], f(L.top || '#000'), { stroke: sh ? null : OUT });
  if (!sh && !L.female) {
    poly(g, [[-34 * b, -262], [28 * b, -262], [28 * b, -248], [-34 * b, -248]], L.trim, { lw: 1.6 });          // belt
    poly(g, [[-30 * b, -368], [-14 * b, -372], [30 * b, -262], [14 * b, -262]], L.trim, { lw: 1.6 });          // sash
    holes(g, holeRow(-24 * b, -364, 22 * b, -266, 8), 2, 0.85);
    holes(g, [[-20, -330], [-6, -300], [-24, -290], [10, -330], [16, -300], [-12, -350]].map(([px, py]) => [px * b, py]), 2.8, 0.6);
  }
  if (L.female) {                                                  // pallu drape from waist over the shoulder, falling behind
    smooth(g, [[-8 * b, -250], [30 * b, -330], [10 * b, -386], [-30 * b, -400], [-60 * b, -330], [-66 * b, -240], [-44 * b, -238]], f(L.pallu || L.top || '#000'), { stroke: sh ? null : OUT });
    if (!sh) holes(g, holeRow(-60 * b, -250, -28 * b, -396, 9), 2.2, 0.85);
  }
  // neck + head (head rig: pivot at the neck)
  poly(g, [[-8, -372], [12, -372], [12, -398], [-8, -398]], f(L.skin));
  g.save(); if (A) { g.translate(0, -398); g.rotate(A.head); g.translate(0, 398); }
  if (L.heads > 1) for (let i = 0; i < 9; i++) {                  // nine more heads fanned behind on an arc
    const a = Math.PI * (0.98 - i * 0.12), r = 78;
    head(g, L, Math.cos(a) * r - 6, -432 - Math.sin(a) * r * 0.9 + 8, 0.6, sh, true);
  }
  if (P.head) {                                                   // the head knocked off (film beat)
    const H = P.head; g.save(); g.globalAlpha *= H.alpha ?? 1; g.translate(H.dx || 0, -432 + (H.dy || 0)); g.rotate(H.rot || 0); head(g, L, 0, 0, 1, sh, false); g.restore();
    if (P.regrow > 0) { const k = clamp(P.regrow); head(g, L, 0, -400 - 32 * k, k, sh, false); }
    else if (!sh) { g.fillStyle = PAL.redDk; g.beginPath(); g.ellipse(2, -398, 12, 5, 0, 0, TAU); g.fill(); }   // the neck stump (flat, not gory)
  } else head(g, L, 0, -432, 1, sh, false, A);
  g.restore();
  // near arm (in front)
  arm(g, L, shoulder, P.sh[0] + (A ? A.armN : 0), P.el[0], sh, false, P.sword, A ? A.staff : 0);
  g.restore();
  g.restore();
}

function arm(g, L, [x, y], a, e, sh, far, sword = false, st = 0) {
  const skin = sh ? PAL.shadow : far ? shade(L.skin, -0.18) : L.skin, b = L.build || 1;
  const [ex, ey] = seg(g, x, y, a, 92 * b, 24 * b, 19 * b, skin);
  if (!sh && !far) { // armband
    const ax = x + Math.sin(a) * 30 * b, ay = y + Math.cos(a) * 30 * b; g.save(); g.translate(ax, ay); g.rotate(-a); poly(g, [[-13 * b, -5], [13 * b, -5], [13 * b, 5], [-13 * b, 5]], L.trim, { lw: 1.4 }); g.restore();
  }
  const fa = a + e, [hx, hy] = seg(g, ex, ey, fa, 84 * b, 19 * b, 15 * b, skin);
  g.beginPath(); g.ellipse(hx + Math.sin(fa) * 10, hy + Math.cos(fa) * 10, 11 * b, 14 * b, -fa, 0, TAU); g.fillStyle = skin; g.fill(); if (!sh) { g.strokeStyle = OUT; g.lineWidth = 2; g.stroke(); }
  if (L.bow && !far) {                                             // a bow held upright in the near hand
    g.save(); g.strokeStyle = PAL.shadow; g.lineWidth = 7; g.beginPath(); g.arc(hx + 8, hy + 5, 120, -1.1, 1.1); g.stroke();
    g.lineWidth = 1.5; g.beginPath(); g.moveTo(hx + 8 + Math.cos(-1.1) * 120, hy + 5 + Math.sin(-1.1) * 120); g.lineTo(hx + 8 + Math.cos(1.1) * 120, hy + 5 + Math.sin(1.1) * 120); g.stroke(); g.restore();
  }
  if (sword && !far) {                                             // straight sword along the forearm line, past the fist
    const dx = Math.sin(fa), dy = Math.cos(fa), nx = dy, ny = -dx, x0 = hx + dx * 10, y0 = hy + dy * 10;
    g.save(); poly(g, [[x0 + nx * 7, y0 + ny * 7], [x0 + dx * 200 + nx * 5, y0 + dy * 200 + ny * 5], [x0 + dx * 232, y0 + dy * 232], [x0 + dx * 200 - nx * 5, y0 + dy * 200 - ny * 5], [x0 - nx * 7, y0 - ny * 7]], sh ? PAL.shadow : '#E4DCC8', { stroke: sh ? null : OUT, lw: 2 });
    if (!sh) { g.strokeStyle = 'rgba(255,255,255,0.7)'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(x0 + dx * 20, y0 + dy * 20); g.lineTo(x0 + dx * 196, y0 + dy * 196); g.stroke(); }
    poly(g, [[hx - nx * 22, hy - ny * 22], [hx + nx * 22, hy + ny * 22], [hx + nx * 22 + dx * 8, hy + ny * 22 + dy * 8], [hx - nx * 22 + dx * 8, hy - ny * 22 + dy * 8]], sh ? PAL.shadow : PAL.gold, { stroke: sh ? null : OUT, lw: 1.6 });
    g.restore();
  }
  if (L.staff && !far) { g.save(); g.translate(hx + 6, hy); g.rotate(st); g.strokeStyle = sh ? PAL.shadow : PAL.ink; g.lineWidth = 6; g.beginPath(); g.moveTo(0, -160); g.lineTo(0, 320); g.stroke(); g.restore(); }
  if (!sh) { rivet(g, x, y, 5 * b); rivet(g, ex, ey, 4.4 * b); }
}

// Ravana's extra arms: n arms fanned from the far shoulder. grow k per arm: 1 = a normal rigid arm, 0 = gone,
// in between = growing out along a wriggling snake-like curve that stiffens as it completes (Valmiki 3.51.39).
function extraArms(g, L, A, [x, y], sh, t) {
  const n = A.n || 5, b = L.build || 1, skin = sh ? PAL.shadow : shade(L.skin, -0.28);
  for (let i = 0; i < n; i++) {
    const k = clamp(Array.isArray(A.grow) ? A.grow[i] ?? 1 : A.grow ?? 1); if (k <= 0) continue;
    const base = -0.95 + i * (1.9 / Math.max(1, n - 1)) * 0.9 + 0.35;      // fan from up-back to forward
    if (k >= 1) { arm(g, { ...L, skin: shade(L.skin, -0.22), bow: false, staff: false }, [x - 4, y + 6 + i * 3], base, 0.35 + 0.1 * Math.sin(i), sh, true); continue; }
    const len = 176 * b * k, N = 14, wig = (1 - k) * 22, pts = [];
    for (let j = 0; j <= N; j++) {
      const u = j / N, d = u * len, a = base + Math.sin(u * 7 - t * 16 + i * 1.7) * 0.06 * (1 - k);
      pts.push([x + Math.sin(a) * d + Math.cos(base) * Math.sin(u * 9 - t * 18 + i) * wig * u, y + Math.cos(a) * d - Math.sin(base) * Math.sin(u * 9 - t * 18 + i) * wig * u]);
    }
    g.save(); g.lineCap = 'round'; g.lineJoin = 'round';
    const path = () => { g.beginPath(); pts.forEach(([px, py], j) => (j ? g.lineTo(px, py) : g.moveTo(px, py))); };
    if (!sh) { g.strokeStyle = OUT; g.lineWidth = 24 * b + 4; path(); g.stroke(); }
    g.strokeStyle = skin; g.lineWidth = 24 * b; path(); g.stroke();
    const [hx, hy] = pts[N]; g.fillStyle = skin; g.beginPath(); g.arc(hx, hy, 13 * b, 0, TAU); g.fill();
    if (!sh) { g.strokeStyle = OUT; g.lineWidth = 2; g.stroke(); g.fillStyle = PAL.brassHi; g.beginPath(); g.arc(hx + 4, hy - 3, 2.2, 0, TAU); g.fill(); }   // a glint like a snake's eye
    g.restore();
  }
}
export function limb(g, x, y, rot, s, look = 'ravan') {        // a torn-off arm lying or flying (flat leather piece, no blood)
  const L = LOOKS[look]; g.save(); g.translate(x, y); g.rotate(rot); g.scale(s, s);
  const [ex, ey] = seg(g, 0, 0, 0, 92, 24, 19, shade(L.skin, -0.22)); seg(g, ex, ey, 0.35, 84, 19, 15, shade(L.skin, -0.22)); rivet(g, 0, 0, 5); rivet(g, ex, ey, 4.4);
  g.restore();
}

function head(g, L, x, y, k, sh, back, A = null) {
  g.save(); g.translate(x, y); g.scale(k, k);
  const skin = sh ? PAL.shadow : back ? shade(L.skin, -0.12) : L.skin;
  // crown behind/above
  if (L.crown === 'tall') {
    const c = sh ? PAL.shadow : PAL.gold, cd = sh ? PAL.shadow : PAL.goldDk;
    poly(g, [[-30, -26], [32, -26], [12, -118], [0, -138], [-10, -118]], c, { stroke: sh ? null : OUT });
    if (!sh) { for (let i = 0; i < 4; i++) poly(g, [[-26 + i * 5, -40 - i * 20], [28 - i * 5, -40 - i * 20], [26 - i * 5, -46 - i * 20], [-24 + i * 5, -46 - i * 20]], cd, { lw: 1.2 }); holes(g, [[0, -60], [0, -80], [0, -100], [-12, -50], [12, -50]], 2.4, 0.9);
      g.fillStyle = PAL.red; g.beginPath(); g.arc(1, -34, 6, 0, TAU); g.fill(); }
    poly(g, [[-36, -26], [-48, -64], [-24, -42]], c, { stroke: sh ? null : OUT }); poly(g, [[38, -26], [50, -64], [26, -42]], c, { stroke: sh ? null : OUT });
    poly(g, [[-30, -60], [-40, -84], [-18, -70]], c, { stroke: sh ? null : OUT }); poly(g, [[32, -60], [42, -84], [20, -70]], c, { stroke: sh ? null : OUT });
  } else if (L.crown === 'tiara') {
    poly(g, [[-28, -24], [26, -30], [18, -52], [4, -44], [-6, -60], [-14, -44], [-26, -50]], sh ? PAL.shadow : PAL.gold, { stroke: sh ? null : OUT });
  } else if (L.crown === 'cap') {
    smooth(g, [[-30, -18], [28, -22], [22, -50], [-4, -60], [-28, -46]], sh ? PAL.shadow : '#4A3420');
  } else if (L.crown === 'jata') {
    smooth(g, [[-26, -20], [20, -26], [14, -66], [-4, -84], [-22, -64]], sh ? PAL.shadow : (L.hair || '#2A1A10'));
  }
  if (L.female) {                                                  // hair bun behind
    g.fillStyle = sh ? PAL.shadow : (L.hair || '#1E120A'); g.beginPath(); g.arc(-34, -6, 18, 0, TAU); g.fill();
    if (L.old && !sh) { g.strokeStyle = 'rgba(233,226,212,0.9)'; g.lineWidth = 2.2; for (let i = 0; i < 5; i++) { g.beginPath(); g.moveTo(-28 + i * 4, -30); g.quadraticCurveTo(-46 - i * 3, 0, -40 + i * 2, 26 + i * 4); g.stroke(); } }   // loose white strands
  }
  // head in profile, facing +x
  smooth(g, [[-30, -10], [-26, -34], [-2, -40], [22, -32], [30, -14], [40, 0], [32, 6], [32, 16], [26, 30], [8, 36], [-18, 30], [-30, 12]], skin, { stroke: sh ? null : OUT });
  if (!sh) {
    // big almond eye (puppet convention: frontal eye on a profile face)
    if (A && A.blink > 0.45) {                                    // eye shut: a lid line (laughing = a squeezed upward arc)
      g.strokeStyle = OUT; g.lineWidth = 2.6; g.beginPath(); g.moveTo(4, -6);
      if (A.mouth > 0.05) g.quadraticCurveTo(15, -14, 26, -6); else g.quadraticCurveTo(15, -2, 26, -6); g.stroke();
    } else {
      g.fillStyle = PAL.cream; g.beginPath(); g.moveTo(4, -6); g.quadraticCurveTo(14, -16, 26, -6); g.quadraticCurveTo(14, 2, 4, -6); g.fill(); g.strokeStyle = OUT; g.lineWidth = 1.8; g.stroke();
      g.fillStyle = OUT; g.beginPath(); g.arc(16, -6, 3.6, 0, TAU); g.fill();
      if (A && A.blink > 0.1) { g.fillStyle = skin; g.beginPath(); g.moveTo(3, -7); g.quadraticCurveTo(14, -17, 27, -7); g.quadraticCurveTo(14, -17 + 18 * A.blink, 3, -7); g.fill(); }   // lid coming down
    }
    g.lineWidth = 3; g.beginPath();                                // brow
    if (L.brow === 'fierce') { g.moveTo(2, -20); g.lineTo(28, -14); } else if (L.brow === 'sly') { g.moveTo(4, -16); g.quadraticCurveTo(16, -22, 28, -14); } else { g.moveTo(4, -17); g.quadraticCurveTo(16, -22, 26, -16); }
    g.stroke();
    if (A && A.mouth > 0.05) { g.fillStyle = '#3A0E0A'; g.beginPath(); g.moveTo(22, 18); g.quadraticCurveTo(30, 18 + 16 * A.mouth, 38, 17); g.closePath(); g.fill(); g.strokeStyle = OUT; g.lineWidth = 2; g.stroke(); }   // open, laughing
    else { g.lineWidth = 2; g.beginPath(); g.moveTo(26, 22); g.lineTo(34, 21); g.stroke(); }   // mouth line
    if (L.female && L.bindi !== false) { g.fillStyle = PAL.red; g.beginPath(); g.arc(14, -24, 2.6, 0, TAU); g.fill(); }
    if (L.old) { g.strokeStyle = 'rgba(42,22,11,0.55)'; g.lineWidth = 1.4; g.beginPath(); g.moveTo(6, 4); g.quadraticCurveTo(14, 8, 22, 4); g.moveTo(24, 10); g.quadraticCurveTo(28, 16, 26, 22); g.moveTo(-2, -28); g.quadraticCurveTo(10, -32, 22, -28); g.stroke(); }   // wrinkles
    if (L.moustache) { g.fillStyle = OUT; g.beginPath(); g.moveTo(22, 14); g.quadraticCurveTo(34, 10, 40, 16); g.quadraticCurveTo(44, 6, 50, 2); g.quadraticCurveTo(46, 18, 34, 20); g.quadraticCurveTo(26, 19, 22, 14); g.fill(); }
    if (L.beard) smooth(g, [[-6, 24], [28, 26], [26, 52], [8, 70], [-8, 46]], '#EDE3D0');
    rivet(g, -10, 10, 3.2);                                        // ear stud
    g.fillStyle = L.trim; g.beginPath(); g.arc(-10, 24, 5, 0, TAU); g.fill();       // earring
  }
  g.restore();
}

function shade(hex, k) {
  const n = parseInt(hex.slice(1), 16); let r = n >> 16, g2 = (n >> 8) & 255, b = n & 255;
  const f = (c) => Math.round(clamp(k < 0 ? c * (1 + k) : c + (255 - c) * k, 0, 255));
  return `rgb(${f(r)},${f(g2)},${f(b)})`;
}

// ---------- scenery (cut leather, lighter, behind the puppets) ----------
export function palace(g, x, y, s, t) {                          // Lanka court: perforated arches + domes
  g.save(); g.translate(x, y); g.scale(s, s); g.globalAlpha *= 0.9;
  const c = '#B9773A', d = '#8E5527';
  poly(g, [[-300, 0], [300, 0], [300, -260], [-300, -260]], c);
  for (let i = -2; i <= 2; i++) {
    g.fillStyle = 'rgba(255,240,205,0.85)'; g.beginPath(); g.moveTo(i * 110 - 34, 0); g.lineTo(i * 110 - 34, -150); g.quadraticCurveTo(i * 110, -210, i * 110 + 34, -150); g.lineTo(i * 110 + 34, 0); g.closePath(); g.fill();
    g.strokeStyle = OUT; g.lineWidth = 2; g.stroke();
    smooth(g, [[i * 110 - 40, -260], [i * 110 + 40, -260], [i * 110 + 30, -320], [i * 110, -350], [i * 110 - 30, -320]], d);
    poly(g, [[i * 110 - 2, -350], [i * 110 + 2, -350], [i * 110 + 2, -390], [i * 110 - 2, -390]], OUT, { stroke: null });
    poly(g, [[i * 110 + 2, -390], [i * 110 + 26, -382], [i * 110 + 2, -374]], PAL.red, { lw: 1.4 });
  }
  holes(g, holeRow(-290, -232, 290, -232, 40), 2.4, 0.8);
  holes(g, holeRow(-290, -14, 290, -14, 40), 2.4, 0.8);
  g.restore();
}
export function hut(g, x, y, s) {                                // forest hut (parnashala): thatched roof, doorway
  g.save(); g.translate(x, y); g.scale(s, s);
  const c = '#A87038';
  poly(g, [[-150, 0], [150, 0], [150, -170], [-150, -170]], c);
  g.fillStyle = 'rgba(255,240,205,0.85)'; g.beginPath(); g.moveTo(-40, 0); g.lineTo(-40, -120); g.quadraticCurveTo(0, -150, 40, -120); g.lineTo(40, 0); g.closePath(); g.fill(); g.strokeStyle = OUT; g.lineWidth = 2; g.stroke();
  smooth(g, [[-200, -160], [200, -160], [120, -260], [0, -300], [-120, -260]], '#7A5228');
  g.strokeStyle = 'rgba(42,22,11,0.5)'; g.lineWidth = 1.5; for (let i = -180; i <= 180; i += 22) { g.beginPath(); g.moveTo(i, -162); g.lineTo(i * 0.55, -280); g.stroke(); }
  holes(g, holeRow(-140, -150, 140, -150, 20), 2.4, 0.8);
  g.restore();
}
export function tree(g, x, y, s, t) {
  g.save(); g.translate(x, y); g.scale(s, s); const sw = Math.sin(t * 0.9 + x) * 0.015; g.rotate(sw);
  poly(g, [[-14, 0], [14, 0], [10, -200], [-10, -200]], '#6B4424');
  smooth(g, [[-130, -190], [-80, -300], [0, -350], [90, -300], [140, -200], [60, -150], [-60, -150]], PAL.leaf);
  holes(g, [[-60, -220], [-20, -260], [30, -230], [70, -260], [0, -300], [-90, -200], [100, -200], [40, -190]], 4, 0.6);
  g.restore();
}
export function glowLineFlat(g, x0, x1, y, k, t, { n = 1, gap = 12 } = {}) {   // the Lakshman Rekha: glowing lines drawn left to right (k 0->1 each)
  for (let i = 0; i < n; i++) {
    const kk = clamp(k * n - i); if (kk <= 0) continue;
    const yy = y - i * gap, xe = lerp(x0, x1, eio(kk)), fl = 0.85 + 0.15 * Math.sin(t * 9 + i);
    g.save(); g.globalCompositeOperation = 'lighter';
    g.strokeStyle = `rgba(255,170,60,${0.35 * fl})`; g.lineWidth = 14; g.lineCap = 'round'; g.beginPath(); g.moveTo(x0, yy); g.lineTo(xe, yy); g.stroke();
    g.strokeStyle = `rgba(255,236,170,${0.95 * fl})`; g.lineWidth = 3.5; g.beginPath(); g.moveTo(x0, yy); g.lineTo(xe, yy); g.stroke();
    g.restore();
  }
}

export function rings(g, cx, y, k, t, { n = 1, r0 = 330, dr = 42, ry = 0.09 } = {}) {   // Lakshman Rekha(s): glowing ground rings around the hut, drawn one by one
  g.save(); g.beginPath(); g.rect(0, 0, PW, FLOOR + 30); g.clip();
  for (let i = 0; i < n; i++) {
    const kk = clamp(k * n - i); if (kk <= 0) continue;
    const rx = r0 + i * dr, ryy = rx * ry, a1 = Math.PI * 2 * eio(kk), fl = 0.85 + 0.15 * Math.sin(t * 8 + i * 1.7);
    g.globalCompositeOperation = 'lighter'; g.lineCap = 'round';
    for (const [w, c] of [[12, `rgba(255,160,50,${0.28 * fl})`], [3, `rgba(255,236,170,${0.9 * fl})`]]) {
      g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.ellipse(cx, y, rx, ryy, 0, Math.PI / 2, Math.PI / 2 + a1); g.stroke();
    }
  }
  g.restore();
}
