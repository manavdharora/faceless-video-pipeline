// Epic 2D props (same ink + cel style as epic.js). The old leather props (props.js) stay available for maps/timelines/scorecards.
//   vimana (the Pushpaka), deer (the golden deer), scroll ("Valmiki says" palm-leaf card), arrow, diya, book (source card).
import { PW, clamp, lerp, eio } from './puppet.js';
import { smooth } from './epic.js';
import { flame } from './sets.js';
const TAU = Math.PI * 2, INK = '#24160F', GOLD = '#E2A93B', GOLDDK = '#A8761F';
const ink = (g, lw = 3) => { g.strokeStyle = INK; g.lineWidth = lw; g.lineJoin = 'round'; g.stroke(); };
function pts(g, p) { g.beginPath(); p.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); }

export function vimana(g, x, y, s, t, { face = 1, rider = null } = {}) {     // the Pushpaka: a flying gold pavilion with a swan prow
  const bob = Math.sin(t * 2) * 8; g.save(); g.translate(x, y + bob); g.scale(s * face, s);
  for (let i = 0; i < 5; i++) { const u = (t * 1.2 + i / 5) % 1; g.fillStyle = `rgba(255,240,210,${0.5 * (1 - u)})`; g.beginPath(); g.arc(-260 - u * 260, 30 + Math.sin(u * 6 + i) * 10, 18 + u * 30, 0, TAU); g.fill(); }   // cloud trail
  smooth(g, [[-240, 0], [220, 0], [270, -40], [200, 40], [-200, 50], [-260, 20]]); g.fillStyle = GOLD; g.fill(); ink(g);
  g.fillStyle = '#B8322A'; pts(g, [[-220, 8], [210, 8], [190, 30], [-200, 34]]); g.fill();
  g.strokeStyle = INK; g.lineWidth = 9; g.lineCap = 'round'; g.beginPath(); g.moveTo(230, -20); g.quadraticCurveTo(300, -90, 270, -150); g.stroke(); g.strokeStyle = '#FFF4DE'; g.lineWidth = 5; g.stroke();   // swan neck
  g.fillStyle = '#FFF4DE'; g.beginPath(); g.ellipse(276, -160, 20, 14, -0.3, 0, TAU); g.fill(); ink(g, 2.5); g.fillStyle = '#E8822A'; pts(g, [[292, -166], [316, -158], [292, -152]]); g.fill();
  if (rider) rider(g);
  for (const px of [-170, -20, 130]) { g.fillStyle = GOLDDK; g.fillRect(px - 6, -170, 12, 172); }
  g.fillStyle = GOLD; smooth(g, [[-210, -160], [170, -160], [120, -230], [-20, -290], [-160, -230]]); g.fill(); ink(g);   // canopy
  g.fillStyle = '#B8322A'; pts(g, [[-30, -290], [-10, -290], [-20, -340]]); g.fill();
  for (let i = 0; i < 7; i++) { const bx = -180 + i * 55; g.fillStyle = GOLDDK; g.beginPath(); g.arc(bx, -152 + Math.sin(t * 3 + i) * 2, 6, 0, TAU); g.fill(); }   // bells
  g.restore();
}
export function deer(g, x, y, s, t, { run = 1, face = 1, glow = 1 } = {}) {   // the golden deer (Maricha's disguise): a running cycle
  const ph = t * 10 * run, st = Math.sin(ph); g.save();
  if (glow) { const gr = g.createRadialGradient(x, y - 120 * s, 10, x, y - 120 * s, 220 * s); gr.addColorStop(0, `rgba(255,220,120,${0.45 * glow})`); gr.addColorStop(1, 'rgba(255,220,120,0)'); g.fillStyle = gr; g.fillRect(x - 240 * s, y - 340 * s, 480 * s, 480 * s); }
  g.translate(x, y - Math.abs(st) * 18 * run); g.scale(s * face, s);
  const legs = [[50, 0.7], [62, -0.7], [-50, -0.6], [-62, 0.6]];
  for (const [lx, o] of legs) { const a = st * 0.6 * o * run; g.save(); g.translate(lx, -90); g.rotate(a); g.strokeStyle = INK; g.lineWidth = 13; g.lineCap = 'round'; g.beginPath(); g.moveTo(0, 0); g.lineTo(0, 86); g.stroke(); g.strokeStyle = '#D9A441'; g.lineWidth = 8; g.stroke(); g.restore(); }
  smooth(g, [[-80, -100], [-40, -130], [60, -128], [90, -110], [80, -80], [-70, -76]]); g.fillStyle = '#E8B84A'; g.fill(); ink(g);
  g.fillStyle = '#FFF0C0'; for (const [sx, sy] of [[-40, -108], [-10, -112], [20, -106], [44, -114], [-24, -94], [8, -92]]) { g.beginPath(); g.arc(sx, sy, 4, 0, TAU); g.fill(); }   // silver spots (Valmiki 3.42)
  smooth(g, [[70, -116], [100, -180], [128, -186], [140, -170], [118, -160], [96, -110]]); g.fillStyle = '#E8B84A'; g.fill(); ink(g);
  g.strokeStyle = '#C9973F'; g.lineWidth = 5; g.lineCap = 'round'; g.beginPath(); g.moveTo(118, -184); g.lineTo(104, -236); g.lineTo(90, -250); g.moveTo(104, -236); g.lineTo(122, -248); g.moveTo(126, -184); g.lineTo(140, -230); g.stroke();   // antlers
  g.fillStyle = INK; g.beginPath(); g.arc(122, -174, 3.5, 0, TAU); g.fill();
  g.restore();
}
export function scroll(g, x, y, s, k, text, { hi = false, title = 'VALMIKI SAYS' } = {}) {   // palm-leaf card that unrolls with k 0..1
  if (k <= 0) return; const w = 760 * eio(clamp(k)), h = 260; g.save(); g.translate(x, y); g.scale(s, s);
  g.fillStyle = '#E8CF98'; g.beginPath(); g.roundRect(-w / 2, -h / 2, w, h, 26); g.fill(); ink(g, 4);
  g.strokeStyle = 'rgba(120,80,40,0.35)'; g.lineWidth = 2; for (let i = 1; i < 6; i++) { g.beginPath(); g.moveTo(-w / 2 + 20, -h / 2 + i * h / 6); g.lineTo(w / 2 - 20, -h / 2 + i * h / 6); g.stroke(); }
  for (const sx of [-w / 2 + 40, w / 2 - 40]) { g.fillStyle = '#5A3A22'; g.beginPath(); g.arc(sx, 0, 10, 0, TAU); g.fill(); }
  if (k > 0.7) { g.globalAlpha = clamp((k - 0.7) / 0.3); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#7A2A22'; g.font = '700 34px Cinzel'; g.fillText(title, 0, -80);
    g.fillStyle = INK; g.font = hi ? '400 46px "Tiro Devanagari Hindi"' : '700 44px Caladea'; text.split('\n').forEach((l, i, a) => g.fillText(l, 0, 10 + (i - (a.length - 1) / 2) * 56)); }
  g.restore();
}
export function arrow(g, x0, y0, x1, y1, u, { glow = 1 } = {}) {             // an arrow flying from (x0,y0) to (x1,y1), u 0..1, with a light trail
  if (u <= 0 || u > 1) return; const x = lerp(x0, x1, u), y = lerp(y0, y1, u) - Math.sin(u * Math.PI) * 60, a = Math.atan2(y1 - y0, x1 - x0);
  g.save(); if (glow) { g.strokeStyle = 'rgba(255,230,160,0.5)'; g.lineWidth = 8; g.lineCap = 'round'; g.beginPath(); g.moveTo(lerp(x0, x, 0.6), lerp(y0, y, 0.6)); g.lineTo(x, y); g.stroke(); }
  g.translate(x, y); g.rotate(a); g.strokeStyle = INK; g.lineWidth = 5; g.beginPath(); g.moveTo(-90, 0); g.lineTo(10, 0); g.stroke();
  g.fillStyle = '#C8CCD4'; pts(g, [[10, -8], [34, 0], [10, 8]]); g.fill(); ink(g, 2); g.fillStyle = '#B8322A'; pts(g, [[-90, 0], [-104, -10], [-80, 0], [-104, 10]]); g.fill(); g.restore();
}
export function diya(g, x, y, s, t, ph = 0) {
  g.save(); g.translate(x, y); g.scale(s, s); smooth(g, [[-40, -10], [40, -10], [30, 12], [-30, 12]]); g.fillStyle = '#B8642A'; g.fill(); ink(g, 2.5); g.restore();
  flame(g, x + 4 * s, y - 10 * s, 0.9 * s, t, ph);
}
export function book(g, x, y, s, title, sub) {                                // the source card (book cover)
  g.save(); g.translate(x, y); g.scale(s, s); g.rotate(-0.05);
  g.fillStyle = '#8A2E22'; g.beginPath(); g.roundRect(-170, -210, 340, 420, 12); g.fill(); ink(g, 4); g.strokeStyle = GOLD; g.lineWidth = 4; g.beginPath(); g.roundRect(-150, -190, 300, 380, 8); g.stroke();
  g.fillStyle = '#FFE08A'; g.font = '700 46px Cinzel'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(title, 0, -40); g.font = '600 28px Cinzel'; g.fillText(sub, 0, 30); g.restore();
}

// Garuda, king of the birds (a deity: light form). A great golden eagle in flight: wing beat from t, body in radiant light,
// the head is a bright glow with only a beak silhouette (no drawn eyes/face). x,y = body centre, s scale, flap 0..1 speed.
export function garuda(g, x, y, s, t, { face = 1, flap = 1, glow = 1 } = {}) {
  g.save(); g.translate(x, y); g.scale(s * face, s);
  const b = Math.sin(t * 5.2 * flap), up = b * 0.55;
  const halo = g.createRadialGradient(0, -10, 10, 0, -10, 420); halo.addColorStop(0, `rgba(255,236,170,${0.55 * glow})`); halo.addColorStop(0.4, `rgba(255,190,90,${0.22 * glow})`); halo.addColorStop(1, 'rgba(255,170,60,0)');
  g.fillStyle = halo; g.fillRect(-460, -440, 920, 880);
  const wing = (side) => {
    g.save(); g.scale(side, 1); g.rotate(-up * 0.9);
    const F = (k) => [[0, 0], [90, -40 - 30 * k], [210, -70 - 60 * k], [330, -60 - 90 * k], [400, -20 - 100 * k], [360, 10 - 60 * k], [300, 20 - 30 * k], [220, 34], [120, 40], [30, 30]];
    smooth(g, F(b)); const wg = g.createLinearGradient(0, 0, 400, -80); wg.addColorStop(0, '#FFE7A0'); wg.addColorStop(0.5, '#F2B640'); wg.addColorStop(1, '#C8742A'); g.fillStyle = wg; g.fill(); ink(g, 3);
    g.strokeStyle = 'rgba(120,60,20,0.55)'; g.lineWidth = 2.5;
    for (let i = 0; i < 7; i++) { const u = 0.25 + i * 0.1, px = 60 + i * 48, py = -20 - (i * 9 + 30 * b * u); g.beginPath(); g.moveTo(px, py + 10); g.quadraticCurveTo(px + 30, py + 30, px + 20, py + 56); g.stroke(); }
    g.restore();
  };
  wing(-1); wing(1);
  smooth(g, [[-40, -30], [40, -30], [50, 40], [24, 120], [0, 150], [-24, 120], [-50, 40]]); const bg = g.createLinearGradient(0, -30, 0, 150); bg.addColorStop(0, '#FFF0C0'); bg.addColorStop(1, '#E8A23A'); g.fillStyle = bg; g.fill(); ink(g, 3);
  smooth(g, [[-30, 140], [0, 210], [30, 140], [12, 150], [0, 180], [-12, 150]]); g.fillStyle = '#E8A23A'; g.fill(); ink(g, 2.5);   // tail
  // head: radiant, with a beak silhouette only
  g.beginPath(); g.arc(0, -64, 40, 0, TAU); g.fillStyle = '#FFE9A8'; g.fill(); ink(g, 3);
  smooth(g, [[18, -70], [58, -62], [40, -48], [22, -50]]); g.fillStyle = GOLD; g.fill(); ink(g, 2.5);
  const r = g.createRadialGradient(4, -68, 4, 4, -68, 70); r.addColorStop(0, 'rgba(255,253,240,1)'); r.addColorStop(0.5, 'rgba(255,240,200,0.9)'); r.addColorStop(1, 'rgba(255,226,160,0)');
  g.fillStyle = r; g.beginPath(); g.arc(4, -68, 70, 0, TAU); g.fill();
  g.restore();
}
