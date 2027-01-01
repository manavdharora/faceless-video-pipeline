// Jatayu, the old king of vultures, as a cut-leather puppet (lamp & leather kit), plus the film's vimana as a leather cut-out.
//   jatayu(g, x, y, s, t, o)   (x, y) = point between the feet on the floor; facing right
//     o: { pose: 'perch'|'fly'|'fallen', wing: [near, far] raise (rad; 0 = folded along the back, ~1.5 = up), flap (rad),
//          cut: 0..1 near wing gone (stump), head: tilt, glow, face: 1|-1 }
//   jatayuWing(g, x, y, rot, s)  a cut-off wing (falling)
//   vimana(g, x, y, s, t)        our own flying-vimana cut-out (the film beat)
import { PAL, clamp } from './puppet.js';
const TAU = Math.PI * 2, OUT = 'rgba(42,22,11,0.95)';
const JF = { dk: '#3E2616', mid: '#5C3A22', lt: '#7A5434', grey: '#9A8C7E', ruff: '#EDE3D0', skin: '#B97E62', beak: '#E2C48A', tip: '#4A3020', talon: '#C9B08A' };
function P(g, pts, fill, lw = 2.2) { g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); if (fill) { g.fillStyle = fill; g.fill(); } g.strokeStyle = OUT; g.lineWidth = lw; g.stroke(); }
function smooth(g, pts, fill, lw = 2.2) {
  const n = pts.length; g.beginPath();
  for (let i = 0; i < n; i++) {
    const p0 = pts[(i - 1 + n) % n], p1 = pts[i], p2 = pts[(i + 1) % n], p3 = pts[(i + 2) % n];
    if (!i) g.moveTo(p1[0], p1[1]);
    g.bezierCurveTo(p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6, p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6, p2[0], p2[1]);
  }
  g.closePath(); g.fillStyle = fill; g.fill(); g.strokeStyle = OUT; g.lineWidth = lw; g.stroke();
}
function holes(g, pts, r = 2.6, a = 0.8) { g.fillStyle = `rgba(255,243,214,${a})`; for (const [x, y] of pts) { g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); } }
function row(x0, y0, x1, y1, n) { const o = []; for (let i = 0; i <= n; i++) o.push([x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n]); return o; }

function feather(g, x, y, ang, len, w, fill, notch = 0) {          // one long feather from (x, y) along ang (0 = +x)
  g.save(); g.translate(x, y); g.rotate(ang);
  g.beginPath(); g.moveTo(0, -w * 0.4); g.quadraticCurveTo(len * 0.55, -w * 0.62, len, 0);
  if (notch) { g.lineTo(len * 0.86, w * 0.1); g.lineTo(len * 0.8, w * 0.42); }
  g.quadraticCurveTo(len * 0.5, w * 0.62, 0, w * 0.4); g.closePath();
  g.fillStyle = fill; g.fill(); g.strokeStyle = OUT; g.lineWidth = 2; g.stroke();
  g.strokeStyle = 'rgba(255,236,200,0.28)'; g.lineWidth = 1.4; g.beginPath(); g.moveTo(4, 0); g.lineTo(len * 0.92, 0); g.stroke();
  holes(g, [[len * 0.35, 0], [len * 0.55, 0], [len * 0.72, 0]], 2.4, 0.7);
  g.restore();
}
function wingShape(g, ang, far) {                                   // pivot (0,0); folded = pointing back (-x), raise rotates it up
  g.save(); g.rotate(ang);
  const c = far ? JF.dk : JF.mid;
  for (let i = 6; i >= 0; i--) feather(g, -150 - i * 6, 10 + i * 10, Math.PI + 0.12 + i * 0.075, 250 + i * 14, 34, i % 2 ? JF.dk : c, i === 2 || i === 5 ? 1 : 0);
  smooth(g, [[30, -14], [-40, -34], [-170, -22], [-230, 26], [-150, 60], [-30, 40]], far ? JF.dk : JF.lt);
  g.strokeStyle = 'rgba(42,22,11,0.55)'; g.lineWidth = 1.5;
  for (let r = 0; r < 3; r++) { g.beginPath(); for (let k = 0; k < 6; k++) { const xx = -20 - k * 34, yy = -8 + r * 18; g.moveTo(xx + 14, yy); g.arc(xx, yy, 14, 0, Math.PI, false); } g.stroke(); }
  holes(g, [[-60, 0], [-110, 8], [-160, 18], [-90, 30], [-140, 40]], 3, 0.6);
  g.restore();
}
export function jatayuWing(g, x, y, rot, s) { g.save(); g.translate(x, y); g.rotate(rot); g.scale(s, s); wingShape(g, 0, false); g.restore(); }

export function jatayu(g, x, y, s, t, { pose = 'perch', wing = [0.25, 0.35], flap = 0, cut = 0, head = 0, glow = 0, face = 1 } = {}) {
  g.save(); g.translate(x, y); g.scale(s * face, s);
  if (glow) { const rg = g.createRadialGradient(0, -300, 20, 0, -300, 440); rg.addColorStop(0, `rgba(255,214,140,${0.45 * glow})`); rg.addColorStop(1, 'rgba(255,214,140,0)'); g.fillStyle = rg; g.fillRect(-480, -740, 960, 780); }
  const fl = flap ? Math.sin(t * 7) * flap : 0, bob = pose === 'fly' ? Math.sin(t * 7 - 0.6) * 12 : Math.sin(t * 1.4) * 2;
  g.translate(0, bob);
  g.shadowColor = 'rgba(40,20,8,0.35)'; g.shadowBlur = 12; g.shadowOffsetX = 5; g.shadowOffsetY = 8;
  if (pose === 'perch') for (const lx of [10, 46]) {                                                 // short, thick legs + talons
    P(g, [[lx - 10, -92], [lx + 10, -92], [lx + 8, -14], [lx - 6, -14]], JF.talon, 2);
    g.strokeStyle = OUT; g.lineWidth = 1.2; for (let k = 0; k < 4; k++) { g.beginPath(); g.moveTo(lx - 6, -76 + k * 16); g.lineTo(lx + 6, -72 + k * 16); g.stroke(); }
    for (const [dx, a] of [[22, 0.2], [10, 0.6], [-14, -0.5]]) { g.save(); g.translate(lx, -10); g.rotate(a); const ex = dx > 0 ? dx + 16 : dx - 16; P(g, [[0, -4], [ex, 0], [0, 6]], JF.talon, 1.6); g.fillStyle = OUT; g.beginPath(); g.arc(ex, 0, 3, 0, TAU); g.fill(); g.restore(); }
  }
  // body transform: perched = lowered onto the short legs and hunched forward; fallen = lying on the ground; fly = slight forward tilt
  const drop = pose === 'perch' ? 62 : pose === 'fallen' ? 205 : 0, tilt = pose === 'perch' ? 0.3 : pose === 'fallen' ? 0.22 : 0.12;
  g.translate(0, drop); g.translate(0, -250); g.rotate(tilt); g.translate(0, 250);
  g.save(); g.translate(-10, -318); wingShape(g, wing[1] + fl * 0.9, true); g.restore();             // far wing
  for (let i = 0; i < 5; i++) feather(g, -120, -170, Math.PI * 0.84 + i * 0.07, 150, 30, i % 2 ? JF.dk : JF.mid, i === 3 ? 1 : 0);   // tail
  if (pose === 'fly') for (const lx of [-30, 0]) { g.save(); g.translate(lx, -170); g.rotate(1.1); P(g, [[-8, 0], [8, 0], [6, 110], [-6, 110]], JF.talon, 2); g.restore(); }
  smooth(g, [[-140, -150], [-40, -128], [70, -150], [128, -230], [118, -320], [60, -360], [-40, -350], [-130, -280], [-170, -200]], JF.mid);   // body
  g.save(); g.beginPath(); g.ellipse(-10, -250, 150, 110, -0.25, 0, TAU); g.clip(); g.strokeStyle = 'rgba(42,22,11,0.5)'; g.lineWidth = 1.6;
  for (let r = 0; r < 7; r++) { g.beginPath(); for (let k = -6; k < 6; k++) { const xx = k * 30 + (r % 2) * 15, yy = -340 + r * 30; g.moveTo(xx + 15, yy); g.arc(xx, yy, 15, 0, Math.PI, false); } g.stroke(); }
  g.restore();
  holes(g, [[-80, -220], [-30, -200], [20, -240], [-60, -280], [40, -290], [70, -210], [-110, -250], [0, -170]], 3.2, 0.65);
  for (let k = 0; k < 7; k++) { g.save(); g.translate(96 - k * 5, -300 + k * 22); g.rotate(0.3); P(g, [[-10, -8], [14, -2], [-6, 10]], k % 2 ? JF.grey : '#B9AC9C', 1.2); g.restore(); }   // old grey breast feathers
  P(g, [[86, -330], [112, -338], [168, -410], [146, -424]], JF.skin, 2);                              // bare neck
  for (let k = 0; k < 11; k++) { const a = -0.9 + k * 0.2, r = 46; smooth(g, [[78 + Math.cos(a) * r * 0.4, -342 + Math.sin(a) * 14], [84 + Math.cos(a) * r, -352 + Math.sin(a) * r * 0.55], [96 + Math.cos(a) * r * 0.9, -330 + Math.sin(a) * r * 0.4]], JF.ruff, 1.4); }   // white ruff
  g.save(); g.translate(172, -436); g.rotate(head + (pose === 'fallen' ? 0.95 : 0.12));                    // head
  smooth(g, [[-26, 6], [-20, -22], [6, -30], [30, -20], [36, 0], [20, 18], [-8, 20]], JF.skin);
  P(g, [[28, -16], [74, -10], [86, 6], [78, 22], [70, 8], [34, 10]], JF.beak, 2);
  P(g, [[74, -10], [86, 6], [78, 22], [76, 6]], JF.tip, 1.4);
  if (pose === 'fallen') { g.strokeStyle = OUT; g.lineWidth = 2.5; g.beginPath(); g.moveTo(2, -10); g.lineTo(20, -9); g.stroke(); }
  else { g.fillStyle = PAL.cream; g.beginPath(); g.ellipse(10, -10, 9, 6, 0, 0, TAU); g.fill(); g.fillStyle = OUT; g.beginPath(); g.arc(12, -10, 3.6, 0, TAU); g.fill(); }
  g.strokeStyle = OUT; g.lineWidth = 3; g.beginPath(); g.moveTo(-2, -22); g.lineTo(26, -16); g.stroke();
  P(g, [[-16, -26], [-12, -46], [-4, -34], [4, -52], [12, -34], [20, -46], [22, -24]], PAL.gold, 1.6);   // small crown
  g.fillStyle = PAL.red; g.beginPath(); g.arc(4, -32, 3.5, 0, TAU); g.fill();
  g.restore();
  if (cut < 1) { g.save(); g.translate(30, -318); g.globalAlpha *= 1 - clamp(cut); wingShape(g, wing[0] + fl, false); g.restore(); }   // near wing
  if (cut > 0) P(g, [[10, -330], [56, -326], [48, -300], [16, -304]], JF.lt, 2);                                          // stump
  g.restore();
}

export function vimana(g, x, y, s, t) {
  g.save(); g.translate(x, y + Math.sin(t * 1.6) * 8); g.scale(s, s);
  for (const [cx, cy, r] of [[-170, 40, 70], [-60, 60, 90], [70, 56, 85], [180, 40, 64]]) { g.beginPath(); g.arc(cx, cy, r, Math.PI, 0); g.closePath(); g.fillStyle = '#F3E2C0'; g.fill(); g.strokeStyle = OUT; g.lineWidth = 2; g.stroke(); }
  P(g, [[-250, 0], [250, 0], [210, 36], [-210, 36]], PAL.gold); holes(g, row(-220, 18, 220, 18, 22), 3, 0.9);
  P(g, [[-250, 0], [-330, -40], [-300, 4]], PAL.goldDk); P(g, [[250, 0], [330, -40], [300, 4]], PAL.goldDk);
  P(g, [[-150, 0], [150, 0], [130, -120], [-130, -120]], PAL.goldDk);
  for (let i = 0; i < 4; i++) P(g, [[-110 + i * 18, -120 - i * 60], [110 - i * 18, -120 - i * 60], [96 - i * 18, -180 - i * 60], [-96 + i * 18, -180 - i * 60]], i % 2 ? PAL.gold : PAL.goldDk);
  P(g, [[-30, -360], [30, -360], [0, -430]], PAL.gold); P(g, [[0, -430], [4, -500], [50, -480], [4, -462]], PAL.red);
  holes(g, [[-60, -60], [0, -60], [60, -60], [-40, -150], [40, -150], [0, -210], [0, -270]], 4, 0.85);
  g.restore();
}
