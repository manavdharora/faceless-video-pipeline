// Cut-leather props for the lamp & leather stage. All flat, outlined, perforated; animated by k (0->1) and t.
import { PW, PH, FLOOR, PAL, clamp, lerp, eio } from './puppet.js';
const TAU = Math.PI * 2, OUT = 'rgba(42,22,11,0.95)';
function P(g, pts, fill, lw = 2.2, stroke = OUT) { g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); if (fill) { g.fillStyle = fill; g.fill(); } if (stroke) { g.strokeStyle = stroke; g.lineWidth = lw; g.stroke(); } }
function holes(g, pts, r = 2.4, a = 0.85) { g.fillStyle = `rgba(255,243,214,${a})`; for (const [x, y] of pts) { g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); } }
function row(x0, y0, x1, y1, n) { const o = []; for (let i = 0; i <= n; i++) o.push([lerp(x0, x1, i / n), lerp(y0, y1, i / n)]); return o; }
function font(g, size, hi, w = 700) { g.font = hi ? `400 ${size * 1.1}px "Tiro Devanagari Hindi"` : `${w} ${size}px Caladea`; g.letterSpacing = hi ? '0px' : '1px'; }

// golden deer, running in place when run>0
export function deer(g, x, y, s, t, { run = 0, face = 1, glow = 1 } = {}) {
  g.save(); g.translate(x, y); g.scale(s * face, s);
  const ph = t * 9 * run, leg = (o) => Math.sin(ph + o) * 0.45 * run, bob = Math.abs(Math.sin(ph)) * 8 * run;
  g.translate(0, -bob);
  if (glow) { const rg = g.createRadialGradient(0, -140, 10, 0, -140, 220); rg.addColorStop(0, `rgba(255,210,120,${0.35 * glow})`); rg.addColorStop(1, 'rgba(255,210,120,0)'); g.fillStyle = rg; g.fillRect(-240, -380, 480, 400); }
  const legSeg = (lx, o) => { g.save(); g.translate(lx, -110); g.rotate(leg(o)); P(g, [[-6, 0], [6, 0], [4, 104], [-4, 104]], '#C8892E'); g.restore(); };
  legSeg(-60, 0); legSeg(52, Math.PI);
  P(g, [[-90, -170], [40, -175], [80, -160], [96, -120], [70, -100], [-70, -100], [-100, -130]], '#E0A93C');     // body
  P(g, [[60, -165], [86, -230], [100, -238], [104, -220], [90, -160]], '#E0A93C');                                  // neck
  P(g, [[86, -236], [130, -226], [140, -214], [104, -208], [90, -214]], '#E0A93C');                                 // head
  g.strokeStyle = '#8E5A1E'; g.lineWidth = 4; g.beginPath(); g.moveTo(96, -238); g.lineTo(84, -290); g.lineTo(70, -300); g.moveTo(84, -290); g.lineTo(100, -310); g.moveTo(102, -236); g.lineTo(110, -284); g.lineTo(124, -296); g.stroke();
  g.fillStyle = OUT; g.beginPath(); g.arc(112, -224, 3.5, 0, TAU); g.fill();
  P(g, [[-100, -150], [-122, -168], [-110, -140]], '#E0A93C');
  legSeg(-40, Math.PI * 0.5); legSeg(70, Math.PI * 1.5);
  holes(g, [[-60, -150], [-30, -140], [0, -150], [30, -140], [-45, -125], [15, -125], [50, -150], [-75, -135]], 4.5, 0.75);   // the gem spots
  g.restore();
}

// Ravana's chariot: gold-fitted, drawn by two mules (Valmiki 3.49.19), can rise into the sky
export function chariot(g, x, y, s, t, { rise = 0, rider = null } = {}) {
  g.save(); g.translate(x, y - rise * 420); g.scale(s, s); g.rotate(-rise * 0.08);
  for (const mx0 of [-250, -175]) {                                                        // mules, facing away from the car (pulling it left)
    const mx = mx0; g.save(); g.translate(mx * 2 - 10, 0); g.scale(-1, 1);
    const ph = t * 8 + mx, l = Math.sin(ph) * 0.35;
    for (const [lx, o] of [[-30, 0], [30, Math.PI]]) { g.save(); g.translate(mx + lx, -70); g.rotate(Math.sin(ph + o) * 0.35); P(g, [[-5, 0], [5, 0], [4, 70], [-4, 70]], '#5A4A3A'); g.restore(); }
    P(g, [[mx - 50, -120], [mx + 40, -125], [mx + 55, -95], [mx + 40, -70], [mx - 45, -70], [mx - 58, -95]], '#7A6650');
    P(g, [[mx + 38, -118], [mx + 70, -150], [mx + 92, -142], [mx + 70, -110]], '#7A6650');
    P(g, [[mx + 66, -150], [mx + 62, -190], [mx + 74, -152]], '#7A6650'); P(g, [[mx + 76, -150], [mx + 80, -188], [mx + 84, -148]], '#7A6650');   // long ears
    holes(g, [[mx - 20, -100], [mx + 10, -100]], 3, 0.6);
    g.restore();
  }
  g.strokeStyle = PAL.goldDk; g.lineWidth = 5; g.beginPath(); g.moveTo(-110, -90); g.lineTo(-130, -100); g.lineTo(-250, -110); g.stroke();   // yoke pole
  if (rider) rider(g);
  P(g, [[-120, -200], [120, -200], [140, -60], [-110, -60]], PAL.gold);                   // car
  P(g, [[-110, -210], [130, -210], [120, -196], [-104, -196]], PAL.goldDk);
  holes(g, row(-100, -180, 120, -180, 12), 3, 0.9); holes(g, row(-96, -80, 128, -80, 12), 3, 0.9);
  g.fillStyle = PAL.red; P(g, [[0, -210], [4, -330], [60, -310], [4, -290]], PAL.red);    // pennant
  g.save(); g.translate(30, -55); g.rotate(t * 3 * (1 - rise)); g.strokeStyle = OUT; g.lineWidth = 4; g.fillStyle = PAL.goldDk;
  g.beginPath(); g.arc(0, 0, 55, 0, TAU); g.fill(); g.stroke(); for (let i = 0; i < 8; i++) { g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(i * TAU / 8) * 52, Math.sin(i * TAU / 8) * 52); g.stroke(); } g.restore();
  g.restore();
}

// palm-leaf manuscripts: n bundles fanned along the stage, each with a label
export function manuscripts(g, cx, y, k, labels, t, { hi = false, gap = 300, lit = -1, s = 1.35 } = {}) {
  const n = labels.length;
  labels.forEach((lab, i) => {
    const kk = clamp(k * (n + 1) - i), x = cx + (i - (n - 1) / 2) * gap * eio(kk), yy = y - eio(kk) * 10 + Math.sin(t * 1.4 + i) * 3;
    if (kk <= 0) return;
    g.save(); g.globalAlpha *= clamp(kk * 2); g.translate(x, yy); g.scale(s, s);
    if (lit === i || lit === 'all') { const rg = g.createRadialGradient(0, -40, 10, 0, -40, 170); rg.addColorStop(0, 'rgba(255,214,140,0.6)'); rg.addColorStop(1, 'rgba(255,214,140,0)'); g.fillStyle = rg; g.fillRect(-180, -210, 360, 340); }
    P(g, [[-120, -70], [120, -70], [120, -54], [-120, -54]], '#6B4424');                  // wooden covers
    for (let j = 0; j < 5; j++) P(g, [[-114, -54 + j * 7], [114, -54 + j * 7], [114, -48 + j * 7], [-114, -48 + j * 7]], j % 2 ? '#E2C27E' : '#D4B06A', 1);
    P(g, [[-120, -18], [120, -18], [120, -2], [-120, -2]], '#6B4424');
    g.strokeStyle = PAL.red; g.lineWidth = 3; g.beginPath(); g.moveTo(-60, -76); g.lineTo(-60, 4); g.moveTo(60, -76); g.lineTo(60, 4); g.stroke();
    font(g, 26, hi); g.fillStyle = PAL.cream; g.textAlign = 'center'; g.textBaseline = 'top';
    g.fillStyle = 'rgba(30,15,6,0.62)'; const w = g.measureText(lab).width + 34; g.beginPath(); g.roundRect(-w / 2, 16, w, 44, 22); g.fill();
    g.fillStyle = PAL.cream; g.fillText(lab, 0, hi ? 22 : 26);
    g.restore();
  });
}

// the oil lamp (diya) with a living flame; `big` for the Agni scenes
export function diya(g, x, y, s, t, { flame = 1 } = {}) {
  g.save(); g.translate(x, y); g.scale(s, s);
  const f = flame * (1 + 0.08 * Math.sin(t * 11) + 0.05 * Math.sin(t * 17.3));
  const rg = g.createRadialGradient(0, -120 * f, 10, 0, -120 * f, 320 * f); rg.addColorStop(0, `rgba(255,200,110,${0.55 * flame})`); rg.addColorStop(1, 'rgba(255,200,110,0)');
  g.fillStyle = rg; g.fillRect(-340, -460, 680, 520);
  if (flame > 0) {
    g.save(); g.globalCompositeOperation = 'lighter'; const sw = Math.sin(t * 5) * 6;
    for (const [w, h, c] of [[46, 170, 'rgba(255,120,30,0.75)'], [30, 130, 'rgba(255,190,70,0.9)'], [14, 80, 'rgba(255,245,200,0.95)']]) {
      g.fillStyle = c; g.beginPath(); g.moveTo(-w * f, -20); g.quadraticCurveTo(-w * f, -h * 0.6 * f, sw, -h * f); g.quadraticCurveTo(w * f, -h * 0.6 * f, w * f, -20); g.closePath(); g.fill();
    }
    g.restore();
  }
  P(g, [[-110, -30], [110, -30], [80, 30], [-80, 30]], '#A8622C'); P(g, [[-120, -38], [120, -38], [110, -26], [-110, -26]], '#7A4420');
  holes(g, row(-80, 2, 80, 2, 10), 3, 0.7);
  g.restore();
}

// a simplified map of the subcontinent cut from leather, with glowing points and labels
const INDIA = [[0, -300], [60, -290], [110, -250], [180, -230], [260, -200], [300, -150], [250, -110], [190, -120], [150, -60], [110, 30], [70, 120], [30, 210], [0, 250], [-30, 200], [-60, 110], [-100, 20], [-150, -40], [-200, -60], [-180, -120], [-120, -160], [-60, -200], [-40, -260]];
export function india(g, x, y, s, k, t, points, { hi = false } = {}) {
  g.save(); g.translate(x, y); g.scale(s, s); g.globalAlpha *= clamp(k * 2);
  P(g, INDIA, '#C2884A', 3); holes(g, INDIA.map(([px, py]) => [px * 0.9, py * 0.9]), 3, 0.7);
  points.forEach((p, i) => {
    const kk = clamp(k * (points.length + 1) - i - 0.5); if (kk <= 0) return;
    const fl = 0.85 + 0.15 * Math.sin(t * 6 + i);
    g.save(); g.globalCompositeOperation = 'lighter'; const rg = g.createRadialGradient(p.x, p.y, 2, p.x, p.y, 46 * kk); rg.addColorStop(0, `rgba(255,220,140,${0.95 * fl})`); rg.addColorStop(1, 'rgba(255,170,60,0)'); g.fillStyle = rg; g.fillRect(p.x - 50, p.y - 50, 100, 100); g.restore();
    g.globalAlpha = clamp(kk * 2); font(g, 30 / s, hi); g.fillStyle = PAL.ink; g.textAlign = p.lx < 0 ? 'right' : 'left'; g.textBaseline = 'middle';
    g.fillText(hi ? p.hi : p.en, p.x + (p.lx ?? 22) / s * 1.4, p.y); g.globalAlpha = 1;
  });
  g.restore();
}

// a rope timeline across the stage with tags that drop in; lit = index of the highlighted tag
export function timeline(g, items, k, t, { hi = false, y = 380, lit = -1 } = {}) {
  const x0 = 170, x1 = PW - 170;
  g.save(); g.strokeStyle = '#5A3A20'; g.lineWidth = 4; g.beginPath(); g.moveTo(x0, y); g.quadraticCurveTo(PW / 2, y + 40, x1, y); g.stroke();
  items.forEach((it, i) => {
    const kk = clamp(k * (items.length + 1) - i); if (kk <= 0) return;
    const u = items.length === 1 ? 0.5 : i / (items.length - 1), x = lerp(x0 + 60, x1 - 60, u), yy = y + 4 * 40 * u * (1 - u) * 1, drop = (1 - eio(kk)) * -60;
    g.save(); g.translate(x, yy + drop); g.rotate(Math.sin(t * 1.5 + i) * 0.03);
    g.strokeStyle = '#5A3A20'; g.lineWidth = 2; g.beginPath(); g.moveTo(0, 0); g.lineTo(0, 30); g.stroke();
    font(g, 24, hi); const l1 = hi ? it.hi : it.en, w = Math.max(g.measureText(l1).width, 120) + 30;
    g.fillStyle = i === lit ? PAL.gold : PAL.wood; g.beginPath(); g.roundRect(-w / 2, 30, w, 92, 10); g.fill(); g.strokeStyle = PAL.goldDk; g.lineWidth = 2; g.stroke();
    g.fillStyle = i === lit ? PAL.ink : PAL.cream; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText(l1, 0, 62); font(g, 20, false); g.fillStyle = i === lit ? PAL.ink : PAL.brassHi; g.fillText(it.date, 0, 98);
    g.restore();
  });
  g.restore();
}

// a chunk of earth torn up under someone (Kamban): jagged bottom, lifted by `lift` px
export function slab(g, x, y, w, lift, t) {
  g.save(); g.translate(x, y - lift);
  const jag = []; for (let i = 0; i <= 12; i++) jag.push([w / 2 - (i / 12) * w, 40 + (i % 2 ? 50 : 20) + Math.sin(i * 2.3) * 14]);
  P(g, [[-w / 2, 0], [w / 2, 0], ...jag], '#7A5230', 2.5); P(g, [[-w / 2, -8], [w / 2, -8], [w / 2, 4], [-w / 2, 4]], PAL.leaf, 1.6);
  holes(g, [[-w * 0.3, 40], [0, 54], [w * 0.25, 36], [-w * 0.1, 80]], 3.5, 0.5);
  if (lift > 2) { g.fillStyle = 'rgba(122,82,48,0.8)'; for (let i = 0; i < 10; i++) { const px = Math.sin(i * 7.7) * w * 0.4, py = 90 + ((t * 120 + i * 37) % 160); g.beginPath(); g.arc(px, py, 3 + (i % 3), 0, TAU); g.fill(); } }
  g.restore();
}

// Brahma's lotus emblem (a symbol, never a figure)
export function lotus(g, x, y, s, t, { glow = 1 } = {}) {
  g.save(); g.translate(x, y); g.scale(s, s);
  const rg = g.createRadialGradient(0, -40, 10, 0, -40, 260); rg.addColorStop(0, `rgba(255,220,150,${0.6 * glow})`); rg.addColorStop(1, 'rgba(255,220,150,0)'); g.fillStyle = rg; g.fillRect(-280, -300, 560, 520);
  for (let i = -3; i <= 3; i++) { g.save(); g.rotate(i * 0.32); P(g, [[0, 0], [-28, -60], [0, -130], [28, -60]], i % 2 ? '#E7A0A8' : '#F3C0C4', 2); g.restore(); }
  P(g, [[-120, 0], [120, 0], [90, 26], [-90, 26]], PAL.leaf);
  g.restore();
}

// a crown bursting into pieces (the curse made visual; abstract, no figure)
export function shatter(g, x, y, s, k, t) {
  g.save(); g.translate(x, y); g.scale(s, s);
  const n = 26;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * TAU + Math.sin(i * 3.1) * 0.3, d = eio(k) * (120 + (i % 5) * 50), r = 0.4 + (i % 4) * 0.25;
    g.save(); g.translate(Math.cos(a) * d, Math.sin(a) * d * 0.8 - 60); g.rotate(a + k * 3 * (i % 2 ? 1 : -1)); g.globalAlpha *= 1 - k * 0.6;
    P(g, [[-14 * r, 10 * r], [14 * r, 8 * r], [4 * r, -22 * r]], i % 3 ? PAL.gold : PAL.goldDk, 1.4); g.restore();
  }
  if (k < 0.25) { g.globalAlpha = 1 - k * 4; P(g, [[-40, 0], [40, 0], [16, -110], [0, -130], [-12, -110]], PAL.gold, 2.4); }
  g.restore();
}

// red-hot iron arrows (Sita's words) flying from a to b
export function arrows(g, ax, ay, bx, by, k, t, n = 4) {
  for (let i = 0; i < n; i++) {
    const kk = clamp(k * (n + 1) - i * 0.8); if (kk <= 0 || kk >= 1) continue;
    const u = eio(kk), x = lerp(ax, bx, u), y = lerp(ay, by, u) - Math.sin(u * Math.PI) * 60 - i * 26, a = Math.atan2(by - ay, bx - ax);
    g.save(); g.translate(x, y); g.rotate(a); g.globalCompositeOperation = 'lighter';
    g.strokeStyle = 'rgba(255,120,40,0.5)'; g.lineWidth = 12; g.beginPath(); g.moveTo(-120, 0); g.lineTo(0, 0); g.stroke();
    g.strokeStyle = 'rgba(255,230,160,0.95)'; g.lineWidth = 3.5; g.beginPath(); g.moveTo(-110, 0); g.lineTo(0, 0); g.stroke();
    g.fillStyle = 'rgba(255,200,120,0.95)'; g.beginPath(); g.moveTo(14, 0); g.lineTo(-10, -9); g.lineTo(-10, 9); g.closePath(); g.fill();
    g.restore();
  }
}

export function kalash(g, x, y, s) {
  g.save(); g.translate(x, y); g.scale(s, s);
  P(g, [[-30, 0], [30, 0], [44, -40], [24, -70], [16, -90], [-16, -90], [-24, -70], [-44, -40]], '#B8732E'); P(g, [[-22, -90], [22, -90], [26, -100], [-26, -100]], '#8E5422');
  holes(g, row(-30, -40, 30, -40, 5), 2.6, 0.8); g.restore();
}

// curtain: two dark drapes close from the sides (k=1 closed)
export function curtain(g, k) {
  if (k <= 0) return;
  const w = (PW / 2 + 40) * eio(clamp(k));
  for (const side of [0, 1]) {
    const x = side ? PW - w : 0, lg = g.createLinearGradient(x, 0, x + w, 0);
    lg.addColorStop(0, '#4A0E0E'); lg.addColorStop(0.5, '#6E1712'); lg.addColorStop(1, '#3A0A0A');
    g.fillStyle = lg; g.fillRect(x, 0, w, PH);
    g.strokeStyle = 'rgba(0,0,0,0.35)'; g.lineWidth = 3; for (let fx = x + 30; fx < x + w; fx += 70) { g.beginPath(); g.moveTo(fx, 0); g.lineTo(fx, PH); g.stroke(); }
  }
}

// the scorecard: a large board with rows (label | the film's choice | the closest telling), revealed one by one
export function scorecard(g, rows, k, t, { hi = false, title = '', y = 150, reveal = null, glowLast = 0 } = {}) {
  const w = 1380, rh = 78, h = 120 + rows.length * rh, x = (PW - w) / 2;
  const drop = (1 - eio(clamp(k * 3))) * -(h + 200);
  g.save(); g.translate(0, drop);
  g.strokeStyle = '#3A2A1A'; g.lineWidth = 2; for (const dx of [x + 80, x + w - 80]) { g.beginPath(); g.moveTo(dx, 0); g.lineTo(dx, y); g.stroke(); }
  g.shadowColor = 'rgba(30,15,5,0.45)'; g.shadowBlur = 20; g.shadowOffsetY = 8; g.fillStyle = PAL.wood; g.beginPath(); g.roundRect(x, y, w, h, 14); g.fill(); g.shadowColor = 'transparent';
  g.strokeStyle = PAL.goldDk; g.lineWidth = 2.5; g.beginPath(); g.roundRect(x + 10, y + 10, w - 20, h - 20, 8); g.stroke();
  g.font = hi ? '400 46px "Tiro Devanagari Hindi"' : '600 40px Cinzel'; g.letterSpacing = hi ? '0px' : '3px'; g.fillStyle = PAL.brassHi; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(title, PW / 2, y + 58);
  rows.forEach((r, i) => {
    const kk = reveal ? reveal[i] : clamp((k - 0.2) * (rows.length + 1) * 1.25 - i); if (kk <= 0) return;
    const yy = y + 120 + i * rh + rh / 2;
    if (i === rows.length - 1 && glowLast > 0) { g.globalAlpha = glowLast * (0.5 + 0.2 * Math.sin(t * 5)); g.fillStyle = 'rgba(217,154,43,0.35)'; g.beginPath(); g.roundRect(x + 24, yy - rh / 2 + 4, w - 48, rh - 8, 8); g.fill(); }
    g.globalAlpha = clamp(kk * 2); g.save(); g.translate((1 - eio(kk)) * 40, 0);   // each row slides in as it is named
    g.strokeStyle = 'rgba(217,164,65,0.25)'; g.lineWidth = 1; g.beginPath(); g.moveTo(x + 40, yy - rh / 2); g.lineTo(x + w - 40, yy - rh / 2); g.stroke();
    font(g, 30, hi); g.textAlign = 'left'; g.fillStyle = PAL.brassHi; g.fillText(r[0], x + 50, yy);
    g.fillStyle = PAL.cream; g.fillText(r[1], x + 470, yy);
    if (r[2]) { g.textAlign = 'right'; g.fillStyle = r[3] ? PAL.turmeric : 'rgba(255,241,210,0.6)'; g.fillText(r[2], x + w - 50, yy); }
    g.restore(); g.globalAlpha = 1;
  });
  g.restore();
}

// river with a basket drifting (Ramakien)
export function river(g, y, t, { basket = 0 } = {}) {
  g.save(); g.fillStyle = '#3E5E7A'; g.beginPath(); g.moveTo(0, y); for (let x = 0; x <= PW; x += 40) g.lineTo(x, y + Math.sin(x * 0.01 + t * 1.5) * 6); g.lineTo(PW, FLOOR); g.lineTo(0, FLOOR); g.closePath(); g.fill();
  g.strokeStyle = 'rgba(255,241,210,0.5)'; g.lineWidth = 2; for (let r2 = 0; r2 < 3; r2++) { g.beginPath(); for (let x = 0; x <= PW; x += 30) g.lineTo(x, y + 22 + r2 * 22 + Math.sin(x * 0.02 + t * 2 + r2) * 4); g.stroke(); }
  if (basket) { const bx = lerp(-100, PW + 100, basket), by = y + 10 + Math.sin(t * 2) * 5; g.save(); g.translate(bx, by); g.scale(1.8, 1.8); g.rotate(Math.sin(t * 1.7) * 0.06); P(g, [[-50, -20], [50, -20], [36, 14], [-36, 14]], '#A8743A'); holes(g, row(-36, -4, 36, -4, 6), 2.4, 0.7); g.fillStyle = 'rgba(255,214,140,0.5)'; g.beginPath(); g.arc(0, -26, 14, 0, TAU); g.fill(); g.restore(); }
  g.restore();
}

// Ashoka grove tree (bigger, flowering)
export function ashoka(g, x, y, s, t) {
  g.save(); g.translate(x, y); g.scale(s, s); g.rotate(Math.sin(t * 0.8) * 0.01);
  P(g, [[-18, 0], [18, 0], [12, -260], [-12, -260]], '#5A3A1E');
  for (const [cx, cy, r] of [[-90, -280, 110], [80, -300, 120], [0, -380, 130]]) { g.beginPath(); g.ellipse(cx, cy, r, r * 0.75, 0, 0, TAU); g.fillStyle = '#3E5A2E'; g.fill(); g.strokeStyle = OUT; g.lineWidth = 2; g.stroke(); }
  g.fillStyle = '#E2533B'; for (let i = 0; i < 26; i++) { const a = i * 2.39, r = 40 + (i * 37) % 120; g.beginPath(); g.arc(Math.cos(a) * r, -320 + Math.sin(a) * r * 0.6, 6, 0, TAU); g.fill(); }
  g.restore();
}
