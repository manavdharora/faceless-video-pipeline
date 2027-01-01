// Folk-painting test scene for Itihas Untold: "Ahalya rises; the two brothers take hold of her feet" (Valmiki Bala 1.49.14-17).
// 1080x1920, Canvas2D, pure function of t (frame-exact for tools/capture.mjs: window.OP contract of the Itihas engine).
// ?style=patta (Odisha Pattachitra: red ground, flat colour, black line, ornate border) | madhubani (double line, hatched fills, paper).
// Rama and Lakshmana appear only as light (no drawn faces); Ahalya is drawn (not a deity).
// Uses huashu-art-motion libs unchanged: PAINT.brush (ink line with dry-brush, reveal 0..1), PAINT.texture/grain, MEDIUM.hatchFill, KIT.
(() => {
const W = 1080, H = 1920, P = window.PAINT, M = window.MEDIUM, { clamp, lerp, ss, rng } = U, TAU = Math.PI * 2;
const STYLE = new URLSearchParams(location.search).get('style') || 'patta';
const DUR = 4.6;
const cv = document.getElementById('cv'), ctx = cv.getContext('2d');
const eio = (x) => { x = clamp(x); return x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
const hexA = (h, a) => { const c = P.hex(h); return `rgba(${c[0]},${c[1]},${c[2]},${a})`; };

const PAL = STYLE === 'patta'
  ? { ground: '#A8322A', groundDk: '#7E1F1A', line: '#17110C', paper: '#F2E6CC', skin: '#E7AE4C', sari: '#E9B830', sariB: '#B8322A', blouse: '#2E6F68',
      pallu: '#F2E6CC', hair: '#17110C', leaf: '#2E6F68', leafDk: '#1E4A45', trunk: '#5A3220', earth: '#3A2A1E', gold: '#F2C14E', smoke: '#EFE4CF', flame: '#F29A2E' }
  : { ground: '#EEE0BE', groundDk: '#D9C496', line: '#1A1410', paper: '#F6EBD0', skin: '#E9A23B', sari: '#C8352B', sariB: '#E9B732', blouse: '#2C5AA0',
      pallu: '#D9638A', hair: '#1A1410', leaf: '#3C7D3E', leafDk: '#245426', trunk: '#7A4A26', earth: '#C8A46A', gold: '#E9B732', smoke: '#FFF6E0', flame: '#E2582B' };
const LINE = P.hex(PAL.line);

// ---------- geometry (Ahalya, local space: feet at 0,0, facing left, ~880 tall) ----------
const FIG = {
  face: [[-4,-868],[-26,-858],[-38,-840],[-42,-826],[-58,-806],[-62,-799],[-52,-794],[-50,-787],[-58,-782],[-50,-776],[-52,-769],[-47,-757],[-35,-748],[-18,-742],[-12,-720],[24,-716],[30,-740],[44,-770],[46,-810],[34,-850],[16,-866]],
  hair: [[-6,-874],[-32,-861],[-40,-843],[-20,-848],[2,-838],[20,-822],[26,-798],[22,-770],[30,-742],[48,-758],[58,-800],[50,-846],[26,-870]],
  blouse: [[-14,-722],[24,-718],[40,-690],[44,-630],[36,-590],[-30,-588],[-50,-620],[-46,-672],[-30,-706]],
  skirt: [[-34,-592],[38,-592],[52,-520],[64,-420],[86,-260],[110,-120],[124,-24],[60,-14],[-30,-14],[-120,-22],[-108,-130],[-86,-280],[-62,-420],[-46,-520]],
  pallu: [[18,-722],[46,-712],[58,-650],[42,-560],[2,-470],[-58,-418],[-74,-440],[-32,-520],[-2,-600],[12,-680]],
  tail: [[44,-702],[92,-640],[122,-520],[142,-380],[112,-376],[92,-500],[62,-620]],
  upper: [[-8,-704],[-24,-660],[-32,-612]],
  fore: [[-32,-612],[-56,-628],[-78,-648]],
  hands: [[-70,-640],[-84,-700],[-97,-738],[-104,-730],[-98,-690],[-84,-638]],
  foot1: [[-78,-22],[-106,-8],[-120,2],[-70,4],[-56,-14]],
  foot2: [[2,-18],[-22,-6],[-30,4],[22,4],[26,-14]],
  pleats: [[[-14,-560],[-30,-380],[-56,-200],[-70,-30]], [[8,-560],[2,-380],[-6,-200],[-14,-24]], [[26,-560],[36,-380],[48,-200],[60,-22]]],
};
// kneeling light figure (local: knee at 0,0, facing right). Only a silhouette: no features.
const KNEEL = [[-70,0],[-96,-20],[-100,-70],[-82,-150],[-60,-230],[-40,-280],[-10,-300],[24,-290],[40,-260],[34,-220],[18,-200],[40,-160],[90,-120],[120,-90],[118,-70],[80,-90],[30,-120],[0,-90],[20,-40],[60,0]];
const HEAD = [8, -342, 44];

const path = (pts, closed = true) => { const p = new Path2D(); p.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) p.lineTo(pts[i][0], pts[i][1]); if (closed) p.closePath(); return p; };
const smooth = (pts, closed = true) => {                // Catmull-Rom through the points -> Path2D (painted shapes are curves, not polygons)
  const D = KIT.densify(closed ? [...pts, pts[0], pts[1]] : pts, 6); return path(closed ? D.slice(0, D.length - 6) : D, closed);
};
const loop = (pts) => [...pts, pts[0]];

// ink line: Pattachitra = one confident black line; Madhubani = a double line (two thin parallel strokes, paper between)
function ink(c, pts, reveal, w, seed, closed = true) {
  if (reveal <= 0) return;
  const q = closed ? loop(pts) : pts;
  if (STYLE === 'patta') P.brush(c, q, { w, tone: 0.95, dry: 0.18, seed, reveal, bristles: 6, col: LINE, head: 0.04, tail: 0.15 });
  else {
    P.brush(c, q, { w: w * 1.9, tone: 0.95, dry: 0.08, seed, reveal, bristles: 5, col: LINE, head: 0.03, tail: 0.1 });
    P.brush(c, q, { w: w * 0.75, tone: 1, dry: 0, seed: seed + 1, reveal, bristles: 3, col: P.hex(PAL.paper), head: 0.03, tail: 0.1 });
  }
}
function fill(c, pts, col, a, seed, hatch) {
  if (a <= 0) return;
  const p = smooth(pts);
  c.save(); c.globalAlpha = a; c.fillStyle = col; c.fill(p);
  if (STYLE === 'madhubani' && hatch) M.hatchFill(c, p, { ang: hatch, gap: 9, col: 'rgba(26,20,16,.55)', lw: 2, bounds: [-200, -900, 400, 920], seed });
  c.restore();
}

// ---------- background, border, set ----------
const PANEL = [74, 196, 1006, 1724];
function background(c, t) {
  const tex = P.texture('gr_' + STYLE, PAL.ground, { scale: 0.003, amt: STYLE === 'patta' ? 16 : 20, grain: 10, dark: PAL.groundDk, seed: 5 });
  c.drawImage(tex, 0, 0);
  if (STYLE === 'patta') {                                  // cloth weave of the patta (chalk-and-gum primed cotton)
    c.drawImage(P.cached('weave', W, H, (g) => { const r = rng(9); for (let x = 0; x < W; x += 4) { g.fillStyle = `rgba(40,10,5,${0.03 + r() * 0.05})`; g.fillRect(x, 0, 1.5, H); } for (let y = 0; y < H; y += 4) { g.fillStyle = `rgba(255,230,200,${0.02 + r() * 0.03})`; g.fillRect(0, y, W, 1); } }), 0, 0);
  }
}
// motifs travel round the frame (the border is alive from frame 1: motion in the first second without moving the story)
function border(c, t) {
  const [x0, y0, x1, y1] = PANEL, o = 18;
  c.save();
  c.fillStyle = STYLE === 'patta' ? PAL.line : '#C8352B';
  c.beginPath(); c.rect(0, 0, W, H); c.rect(x0 - 4, y0 - 4, x1 - x0 + 8, y1 - y0 + 8); c.fill('evenodd');
  const per = 2 * (x1 - x0 + 2 * o) + 2 * (y1 - y0 + 2 * o);
  const at = (u) => { u = ((u % per) + per) % per; const w = x1 - x0 + 2 * o, h = y1 - y0 + 2 * o;
    if (u < w) return [x0 - o + u, y0 - o - 26, 0]; u -= w; if (u < h) return [x1 + o + 26, y0 - o + u, Math.PI / 2]; u -= h;
    if (u < w) return [x1 + o - u, y1 + o + 26, Math.PI]; u -= w; return [x0 - o - 26, y1 + o - u, -Math.PI / 2]; };
  const step = 64, off = t * 38;
  for (let u = 0; u < per; u += step) {
    const [x, y, a] = at(u + off), k = Math.round(u / step);
    c.save(); c.translate(x, y); c.rotate(a);
    if (STYLE === 'patta') {                                // lotus petal + dot (Pattachitra border band)
      c.fillStyle = PAL.paper; c.beginPath(); c.moveTo(-22, 16); c.quadraticCurveTo(-18, -14, 0, -22); c.quadraticCurveTo(18, -14, 22, 16); c.quadraticCurveTo(0, 6, -22, 16); c.fill();
      c.fillStyle = k % 2 ? PAL.sari : PAL.blouse; c.beginPath(); c.moveTo(-11, 10); c.quadraticCurveTo(-8, -6, 0, -12); c.quadraticCurveTo(8, -6, 11, 10); c.quadraticCurveTo(0, 4, -11, 10); c.fill();
      c.fillStyle = PAL.sari; c.beginPath(); c.arc(32, 8, 5, 0, TAU); c.fill();
    } else {                                                 // fish / leaf alternating, double outlined (Madhubani kohbar border)
      c.fillStyle = k % 2 ? '#E9B732' : '#3C7D3E'; c.strokeStyle = PAL.line; c.lineWidth = 3;
      c.beginPath(); c.ellipse(0, 0, 24, 11, 0, 0, TAU); c.fill(); c.stroke();
      c.beginPath(); c.moveTo(22, 0); c.lineTo(34, -10); c.lineTo(34, 10); c.closePath(); c.fill(); c.stroke();
      c.fillStyle = PAL.line; c.beginPath(); c.arc(-12, -2, 3, 0, TAU); c.fill();
      for (let j = -6; j <= 12; j += 6) { c.beginPath(); c.moveTo(j, -9); c.lineTo(j, 9); c.stroke(); }
    }
    c.restore();
  }
  c.strokeStyle = STYLE === 'patta' ? PAL.sari : PAL.line; c.lineWidth = 6; c.strokeRect(x0 - 4, y0 - 4, x1 - x0 + 8, y1 - y0 + 8);
  c.strokeStyle = STYLE === 'patta' ? PAL.paper : PAL.line; c.lineWidth = 3; c.strokeRect(x0 + 8, y0 + 8, x1 - x0 - 16, y1 - y0 - 16);
  c.restore();
}
function arch(c, t) {                                        // temple arch over the scene + title label (paintings carry their caption)
  const [x0, y0, x1] = PANEL;
  c.save();
  c.fillStyle = STYLE === 'patta' ? PAL.line : PAL.paper;
  c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y0); c.lineTo(x1, y0 + 150);
  for (let i = 6; i >= 0; i--) { const xa = x0 + (x1 - x0) * i / 7, xb = x0 + (x1 - x0) * (i + 1) / 7; c.lineTo(xb, y0 + 150); c.quadraticCurveTo((xa + xb) / 2, y0 + 70, xa, y0 + 150); }
  c.closePath(); c.fill();
  c.strokeStyle = PAL.gold; c.lineWidth = 5; c.stroke();
  c.fillStyle = STYLE === 'patta' ? PAL.gold : PAL.line; c.font = '400 74px "Rozha One"'; c.textAlign = 'center'; c.textBaseline = 'middle';
  c.globalAlpha = ss(0.2, 0.9, t); c.fillText('अहल्या', W / 2, y0 + 62);
  c.restore();
}
function tree(c, t) {                                        // Pattachitra / Madhubani tree: trunk + leaf-petal canopy, leaves sway on twos
  const tx = 880, ty = 1540, st = U.stepTime(t, 12);
  c.save();
  c.fillStyle = PAL.trunk; c.fill(smooth([[tx - 18, ty], [tx - 14, ty - 300], [tx - 40, ty - 420], [tx - 6, ty - 380], [tx + 4, ty - 470], [tx + 14, ty - 380], [tx + 46, ty - 430], [tx + 16, ty - 300], [tx + 20, ty]]));
  const r = rng(31);
  for (let i = 0; i < 60; i++) {
    const a = r() * TAU, d = Math.sqrt(r()) * 150, x = tx + Math.cos(a) * d * 1.05, y = ty - 560 + Math.sin(a) * d * 0.85, ang = a + 0.25 * Math.sin(st * 2.2 + i);
    c.save(); c.translate(x, y); c.rotate(ang);
    c.fillStyle = i % 3 ? PAL.leaf : PAL.leafDk; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(18, -16, 44, 0); c.quadraticCurveTo(18, 16, 0, 0); c.fill();
    c.strokeStyle = PAL.line; c.lineWidth = 2; c.stroke(); c.beginPath(); c.moveTo(4, 0); c.lineTo(38, 0); c.stroke();
    c.restore();
  }
  // a parrot on the branch, head bob on twos
  const bob = Math.round(Math.sin(st * 3) * 2) * 3;
  c.translate(tx - 40, ty - 420 + bob);
  c.fillStyle = PAL.leaf; c.beginPath(); c.ellipse(0, -22, 18, 28, 0.3, 0, TAU); c.fill(); c.strokeStyle = PAL.line; c.lineWidth = 3; c.stroke();
  c.beginPath(); c.moveTo(6, 0); c.lineTo(28, 40); c.lineTo(12, 38); c.closePath(); c.fill(); c.stroke();
  c.fillStyle = '#C8352B'; c.beginPath(); c.moveTo(-14, -44); c.quadraticCurveTo(-30, -44, -26, -30); c.closePath(); c.fill(); c.stroke();
  c.fillStyle = PAL.line; c.beginPath(); c.arc(-6, -42, 3, 0, TAU); c.fill();
  c.restore();
}
function earth(c, t) {                                       // ash mound + kusha grass strip
  const [x0, , x1, y1] = PANEL;
  c.save();
  c.fillStyle = PAL.earth; c.fillRect(x0, 1560, x1 - x0, y1 - 1560);
  const r = rng(12), st = U.stepTime(t, 12);
  for (let i = 0; i < 70; i++) { const x = x0 + 10 + r() * (x1 - x0 - 20), y = 1580 + r() * 120, L = 30 + r() * 40, a = -Math.PI / 2 + (r() - .5) * 0.8 + 0.06 * Math.sin(st * 2 + i);
    P.leaf(c, x, y, a, L, 5, 0.9, P.hex(i % 2 ? PAL.leaf : PAL.gold)); }
  c.restore();
}

// ---------- smoke (Valmiki 1.49.14: "a blazing flame veiled by smoke") ----------
// folk clouds: cream blobs with a dark scalloped edge and a curl, drifting up and out as she is revealed. No blur.
function smoke(c, t, clear) {
  if (clear >= 1) return;
  const r = rng(77);
  c.save();
  for (let i = 0; i < 26; i++) {
    const side = i % 2 ? 1 : -1, bx = 600 + side * (190 + r() * 240), by = 640 + r() * 900, s = 70 + r() * 70;   // clouds frame a gap: the line drawing is seen writing itself from frame 1
    const e = clear * clear, x = bx + side * e * (700 + r() * 300) + 12 * Math.sin(t * 1.3 + i), y = by - e * (500 + r() * 400) - t * 14;
    const a = 1 - ss(0.9, 1, clear);
    if (a <= 0) continue;
    c.globalAlpha = a;
    const lobes = [[0, 0, s], [s * .7, s * .15, s * .7], [-s * .7, s * .2, s * .65], [s * .2, -s * .45, s * .6]];
    c.fillStyle = PAL.smoke; c.beginPath(); for (const [dx, dy, rr] of lobes) { c.moveTo(x + dx + rr, y + dy); c.arc(x + dx, y + dy, rr, 0, TAU); } c.fill();
    c.strokeStyle = PAL.line; c.lineWidth = 3;
    for (const [dx, dy, rr] of lobes) { c.beginPath(); c.arc(x + dx, y + dy, rr, Math.PI * 1.05, Math.PI * 1.95); c.stroke(); }
    c.beginPath(); for (let k = 0; k <= 30; k++) { const q = k / 30, ang = q * TAU * 1.3 + t * 0.8 + i, rr = s * 0.45 * (1 - q); const px = x + Math.cos(ang) * rr, py = y + Math.sin(ang) * rr; k ? c.lineTo(px, py) : c.moveTo(px, py); } c.stroke();
  }
  c.restore();
}
function flame(c, t, a) {                                    // mandorla of S-curved flame tongues with curled tips (folk flame), flickering on twos
  if (a <= 0) return;
  const cx = 600, cy = 1060, st = U.stepTime(t, 12);
  c.save(); c.globalAlpha = a; c.lineJoin = 'round';
  for (let ring = 0; ring < 2; ring++) {
    const N = ring ? 18 : 22, rx = 230 - ring * 40, ry = 500 - ring * 60;
    for (let i = 0; i < N; i++) {
      const ang = (i + ring * 0.5) / N * TAU, x = cx + Math.cos(ang) * rx, y = cy + Math.sin(ang) * ry;
      if (y > 1500) continue;                                // no flame under the ground line
      const nx = Math.cos(ang) / rx, ny = Math.sin(ang) / ry, nd = Math.hypot(nx, ny), ox = nx / nd, oy = ny / nd;
      const up = ss(0.3, -0.9, oy);                           // tongues lean upward like fire, more at the top
      const dx = lerp(ox, 0, up * 0.6), dy = lerp(oy, -1, up * 0.6), dd = Math.hypot(dx, dy), ux = dx / dd, uy = dy / dd, vx = -uy, vy = ux;
      const fl = 1 + 0.22 * Math.sin(st * 9 + i * 1.7 + ring * 2), L = (ring ? 70 : 95) * fl, wB = ring ? 22 : 30, sw = 0.35 * Math.sin(st * 6 + i);
      const P0 = (u, v) => [x + ux * u * L + vx * v, y + uy * u * L + vy * v];
      const tip = P0(1, L * sw), c1 = P0(0.35, wB * 1.2), c2 = P0(0.7, -wB * 0.6 + L * sw), c3 = P0(0.7, wB * 0.4 + L * sw * 0.5), c4 = P0(0.35, -wB * 1.1);
      const b0 = P0(0, -wB), b1 = P0(0, wB);
      for (const [col, k] of [[ring ? PAL.gold : PAL.flame, 1], ['#C8352B', 0.5]]) {
        const q = (pt) => [x + (pt[0] - x) * k, y + (pt[1] - y) * k];
        const [B0, B1, C1, C2, T, C3, C4] = [b0, b1, c1, c2, tip, c3, c4].map(q);
        c.fillStyle = col; c.beginPath(); c.moveTo(...B1); c.bezierCurveTo(...C1, ...C2, ...T); c.bezierCurveTo(...C3, ...C4, ...B0); c.closePath(); c.fill();
        if (k === 1) { c.strokeStyle = PAL.line; c.lineWidth = 2.5; c.stroke(); }
      }
    }
  }
  c.restore();
}

// ---------- Ahalya ----------
function ahalya(c, t, rise, lineRev, colour) {
  c.save(); c.beginPath(); c.rect(0, 0, W, 1604); c.clip();   /* she rises out of the earth: nothing below the ground line */ c.translate(600, 1560 + (1 - rise) * 240); const s = 0.98; c.scale(s, s);
  const breathe = 1 + 0.006 * Math.sin(t * 3.2); c.scale(1, breathe);
  // fills (colour floods in after the line)
  fill(c, FIG.tail, PAL.pallu, colour, 1, 0.6);
  fill(c, FIG.skirt, PAL.sari, colour, 2, -0.5);
  fill(c, FIG.blouse, PAL.blouse, colour, 3, 0.9);
  fill(c, FIG.pallu, PAL.pallu, colour, 4, 0.6);
  fill(c, FIG.face, PAL.skin, colour, 5);
  fill(c, FIG.hair, PAL.hair, colour, 6);
  c.save(); c.globalAlpha = colour; c.fillStyle = PAL.hair; c.beginPath(); c.ellipse(66, -786, 30, 28, 0, 0, TAU); c.fill();
  c.fillStyle = PAL.paper; for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; c.beginPath(); c.arc(66 + Math.cos(a) * 24, -786 + Math.sin(a) * 22, 4.5, 0, TAU); c.fill(); } c.restore();
  // sari border band along the hem (dots + triangles, the hand-painted kind)
  c.save(); c.globalAlpha = colour; c.clip(smooth(FIG.skirt));
  c.fillStyle = PAL.sariB; c.fillRect(-140, -70, 280, 60); c.fillStyle = PAL.paper;
  for (let x = -130; x < 130; x += 20) { c.beginPath(); c.moveTo(x, -12); c.lineTo(x + 10, -40); c.lineTo(x + 20, -12); c.fill(); }
  for (let x = -120; x < 120; x += 30) for (let y = -480; y < -100; y += 60) { c.fillStyle = PAL.sariB; c.beginPath(); c.arc(x + ((y / 60) % 2) * 15, y, 5, 0, TAU); c.fill(); }
  c.restore();
  // lines write themselves (the painter's order: face, hair, body, drape, hands, feet)
  const L = (k, n = 9) => clamp(lineRev * n - k);
  ink(c, FIG.face, L(0), 5, 11); ink(c, FIG.hair, L(0.5), 5, 12); ink(c, FIG.blouse, L(1), 5, 13); ink(c, FIG.skirt, L(1.6), 6, 14);
  ink(c, FIG.pallu, L(2.4), 5, 15); ink(c, FIG.tail, L(2.8), 5, 16);
  FIG.pleats.forEach((p, i) => ink(c, p, L(3.4 + i * 0.3), 3.5, 20 + i, false));
  // arms: skin ribbons, then line
  c.save(); c.globalAlpha = colour; c.fillStyle = PAL.skin;
  c.fill(KIT.ribbon(KIT.densify([...FIG.upper, ...FIG.fore.slice(1)], 6), (q) => 26 - q * 8)); fill(c, FIG.hands, PAL.skin, 1, 7); c.restore();
  const arm = KIT.densify([...FIG.upper, ...FIG.fore.slice(1)], 6), rib = arm.map((p, i) => { const a = arm[Math.max(0, i - 1)], b = arm[Math.min(arm.length - 1, i + 1)], d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, hw = (26 - i / (arm.length - 1) * 8) / 2; return [[p[0] - (b[1] - a[1]) / d * hw, p[1] + (b[0] - a[0]) / d * hw], [p[0] + (b[1] - a[1]) / d * hw, p[1] - (b[0] - a[0]) / d * hw]]; });
  ink(c, rib.map((x) => x[0]), L(5), 4, 30, false); ink(c, rib.map((x) => x[1]), L(5.2), 4, 31, false); ink(c, FIG.hands, L(5.6), 4, 32);
  // bangles
  if (colour > 0) { c.save(); c.globalAlpha = colour; c.strokeStyle = PAL.gold; c.lineWidth = 5; for (let k = 0; k < 3; k++) { const p = arm[arm.length - 4 - k * 2]; c.beginPath(); c.ellipse(p[0], p[1], 5, 12, -0.6, 0, TAU); c.stroke(); } c.restore(); }
  // feet (alta-red soles) -- the feet are the point of the story
  fill(c, FIG.foot1, PAL.skin, colour, 8); fill(c, FIG.foot2, PAL.skin, colour, 9);
  c.save(); c.globalAlpha = colour; c.strokeStyle = '#C8352B'; c.lineWidth = 6; c.beginPath(); c.moveTo(-118, 2); c.lineTo(-70, 4); c.moveTo(-30, 4); c.lineTo(22, 4); c.stroke(); c.restore();
  ink(c, FIG.foot1, L(6.2), 4, 33); ink(c, FIG.foot2, L(6.4), 4, 34);
  // face details: the long Pattachitra eye, brow, lip, earring
  const fd = L(7, 9);
  if (fd > 0) {
    c.save(); c.globalAlpha = fd;
    c.fillStyle = PAL.paper; c.beginPath(); c.moveTo(-42, -818); c.quadraticCurveTo(-22, -834, -2, -815); c.quadraticCurveTo(-22, -806, -42, -818); c.fill();
    c.strokeStyle = PAL.line; c.lineWidth = 3.5; c.stroke();
    c.fillStyle = PAL.line; c.beginPath(); c.arc(-28, -818, 6, 0, TAU); c.fill();
    c.lineWidth = 4; c.beginPath(); c.moveTo(-46, -836); c.quadraticCurveTo(-24, -850, -2, -840); c.stroke();
    c.fillStyle = '#C8352B'; c.beginPath(); c.ellipse(-53, -777, 6, 3, 0, 0, TAU); c.fill();
    c.fillStyle = '#C8352B'; c.beginPath(); c.arc(-24, -852, 4, 0, TAU); c.fill();          // bindi
    c.strokeStyle = PAL.gold; c.lineWidth = 4; c.beginPath(); c.arc(12, -788, 9, 0, TAU); c.stroke();
    c.restore();
  }
  c.restore();
}

// ---------- the brothers, as light ----------
function lightFigure(c, t, x, y, scale, bow, a, seed) {
  if (a <= 0) return;
  c.save(); c.translate(x, y); c.scale(scale, scale); c.rotate(bow);
  // halo + rays behind (additive), then a solid warm-white body with a gold rim. No features, no line.
  c.globalCompositeOperation = 'lighter';
  const gl = c.createRadialGradient(10, -200, 10, 10, -200, 330); gl.addColorStop(0, `rgba(255,236,170,${0.3 * a})`); gl.addColorStop(1, 'rgba(255,190,80,0)');
  c.fillStyle = gl; c.fillRect(-340, -540, 700, 640);
  c.save(); c.translate(HEAD[0], HEAD[1]);
  for (let i = 0; i < 18; i++) { const ang = i / 18 * TAU + t * 0.25 + seed, L = 120 + 40 * Math.sin(t * 2 + i); c.strokeStyle = `rgba(255,226,150,${0.35 * a})`; c.lineWidth = 6; c.beginPath(); c.moveTo(Math.cos(ang) * 56, Math.sin(ang) * 56); c.lineTo(Math.cos(ang) * (56 + L), Math.sin(ang) * (56 + L)); c.stroke(); }
  c.restore();
  c.globalCompositeOperation = 'source-over'; c.globalAlpha = a;
  const body = smooth(KNEEL), g = c.createLinearGradient(0, -360, 0, 0); g.addColorStop(0, '#FFFBEA'); g.addColorStop(1, '#FFE29A');
  c.fillStyle = g; c.fill(body); c.beginPath(); c.arc(HEAD[0], HEAD[1], HEAD[2], 0, TAU); c.fill();
  c.strokeStyle = PAL.gold; c.lineWidth = 6; c.stroke(body); c.beginPath(); c.arc(HEAD[0], HEAD[1], HEAD[2], 0, TAU); c.stroke();
  c.restore();
}

// ---------- verse plaque ----------
function plaque(c, t, a) {
  if (a <= 0) return;
  const y = 420; c.save(); c.globalAlpha = a;
  c.fillStyle = STYLE === 'patta' ? hexA(PAL.paper, 0.94) : hexA('#FFF8E6', 0.95); c.strokeStyle = PAL.line; c.lineWidth = 4;
  c.beginPath(); c.roundRect(110, y, 330, 150, 18); c.fill(); c.stroke();
  c.fillStyle = PAL.line; c.textAlign = 'center'; c.textBaseline = 'middle';
  c.font = '400 40px "Tiro Devanagari Hindi"'; c.fillText('पादौ जगृहतुः', 275, y + 52);
  c.font = '700 27px Caladea'; c.fillStyle = '#7E1F1A'; c.fillText('Valmiki · Bala 1.49.17', 275, y + 108);
  c.restore();
}

// ---------- the film ----------
function draw(t) {
  t = clamp(t, 0, DUR - 1e-4);
  const c = ctx; c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
  const lineRev = ss(0.0, 1.5, t), clear = ss(0.7, 2.3, t), colour = ss(1.1, 2.0, t), rise = eio((t - 1.5) / 1.4), bro = ss(2.5, 3.3, t), bow = 0.42 * eio((t - 3.0) / 0.8);
  // slow push-in toward her face, then down to the feet (camera is part of the painting, the frame stays put)
  const z = 1 + 0.06 * ss(0, DUR, t), fy = lerp(1000, 1180, ss(2.6, 4.2, t));
  c.save(); c.beginPath(); c.rect(PANEL[0], PANEL[1], PANEL[2] - PANEL[0], PANEL[3] - PANEL[1]); c.clip();
  c.translate(540, fy); c.scale(z, z); c.translate(-540, -fy);
  background(c, t); tree(c, t);
  flame(c, t, clear);
  earth(c, t);
  ahalya(c, t, rise, lineRev, colour);
  // ash mound in front of her (she rises out of it)
  c.fillStyle = STYLE === 'patta' ? '#8E8478' : '#BDB3A2'; c.strokeStyle = PAL.line; c.lineWidth = 4;
  const mh = 120 * (1 - rise); if (mh > 1) { c.beginPath(); c.moveTo(380, 1600); c.quadraticCurveTo(600, 1600 - mh * 2, 820, 1600); c.closePath(); c.fill(); c.stroke(); }
  lightFigure(c, t, 250 - (1 - bro) * 160, 1585, 0.78, bow * 0.9, bro * 0.95, 2);
  lightFigure(c, t, 380 - (1 - bro) * 160, 1600, 0.9, bow, bro, 0);
  if (t > 3.3) { const k = ss(3.3, 3.8, t) * (0.8 + 0.2 * Math.sin(t * 9)); c.save(); c.globalCompositeOperation = 'lighter'; const g = c.createRadialGradient(540, 1570, 5, 540, 1570, 170); g.addColorStop(0, `rgba(255,240,190,${(STYLE === 'patta' ? 0.8 : 0.45) * k})`); g.addColorStop(1, 'rgba(255,200,90,0)'); c.fillStyle = g; c.fillRect(360, 1400, 360, 340); c.restore(); }
  smoke(c, t, clear);
  plaque(c, t, ss(3.4, 3.9, t));
  if (STYLE === 'patta') { c.globalAlpha = 0.5; c.drawImage(P.grain('g1', 0.06, [30, 10, 5], 0.25), 0, 0); c.globalAlpha = 1; }
  c.restore();
  border(c, t); arch(c, t);
}

window.OP = {
  ready: false, duration: () => DUR, draw,
  frame: async (t, q = 0.92) => { draw(t); return cv.toDataURL('image/jpeg', q); },
  shots: () => [{ id: 'S1', at: 0, end: DUR, note: `Ahalya rises (${STYLE})` }], captions: () => [], cues: () => [],
};
(async () => {
  try {
    for (const f of ['400 40px "Rozha One"', '400 40px "Tiro Devanagari Hindi"', '700 30px Caladea']) { await document.fonts.load(f, 'अहल्याValmiki'); }
    draw(0); OP.ready = true;
    const q = new URLSearchParams(location.search); if (!q.has('capture')) draw(+(q.get('t') || 2.5));
  } catch (e) { OP.bootError = String(e && e.stack || e); console.error(e); }
})();
})();
