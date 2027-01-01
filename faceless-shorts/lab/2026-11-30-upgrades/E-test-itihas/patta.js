// Upgrade #6 (lab 30 Nov 2026): Pattachitra-inspired art layer for the Valmiki colour scenes, adapted from
// lab/2026-11-30-upgrades/A-styles/proto-ahalya/src/scene.js. Uses the huashu-art-motion libs unchanged (vendor/huashu, MIT, LICENSE kept),
// loaded by index.html as globals: U (util), PAINT (texture, grain, brush), KIT (densify, ribbon).
// Material logic: red primed cloth (the patta), one confident black ink line that writes itself in the painter's order, then flat
// colour floods; a lotus-petal border band travelling round the panel. No gradients, no glow, no particles.
// Deities (Rama, Lakshmana) are ONLY light: a flat light silhouette with an incised gold rim, a carved-dot inner border and a designed
// halo disc (flat ring + triangular rays + carved dots). Never a face, never a bloom. Ahalya and Gautama (not deities) are drawn.
// Everything is a pure function of film time t (frame-exact for tools/capture.mjs).
const P = window.PAINT, KIT = window.KIT, { clamp, lerp, ss, rng } = window.U, TAU = Math.PI * 2;
export const W = 1080, H = 1920, GY = 1500;                                   // ground line of the painted world (feet)
export const PANEL = [74, 196, 1006, 1724];                                    // inside of the border band, screen space
export const PAL = { ground: '#A8322A', groundDk: '#7E1F1A', line: '#17110C', paper: '#F2E6CC', skin: '#E7AE4C', skinDk: '#C9893F', sari: '#D9A72C',
  sariB: '#B8322A', blouse: '#2E6F68', pallu: '#F2E6CC', hair: '#17110C', leaf: '#2E6F68', leafDk: '#1E4A45', trunk: '#5A3220', earth: '#3A2A1E',
  gold: '#F2C14E', goldDk: '#B07A22', saffron: '#E58A2A', beard: '#EFE4CF', red: '#C8352B', ash: '#8E8478', light: '#FFF3D4' };
const LINE = P.hex(PAL.line), GOLDC = P.hex(PAL.goldDk);
export const eio = (x) => { x = clamp(x); return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
const step = (t, fps = 12) => U.stepTime(t, fps);                              // folk animation on twos

const path = (pts, closed = true) => { const p = new Path2D(); p.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) p.lineTo(pts[i][0], pts[i][1]); if (closed) p.closePath(); return p; };
const smooth = (pts, closed = true) => { const D = KIT.densify(closed ? [...pts, pts[0], pts[1]] : pts, 6); return path(closed ? D.slice(0, D.length - 6) : D, closed); };
const loop = (pts) => [...pts, pts[0]];
function ink(c, pts, reveal, w, seed, closed = true, col = LINE) {
  if (reveal <= 0) return;
  P.brush(c, closed ? loop(pts) : pts, { w, tone: 0.95, dry: 0.18, seed, reveal, bristles: 6, col, head: 0.04, tail: 0.15 });
}
function fill(c, pts, col, a) { if (a <= 0) return; c.save(); c.globalAlpha *= a; c.fillStyle = col; c.fill(smooth(pts)); c.restore(); }
const ribEdges = (pts, w0, w1) => { const arm = KIT.densify(pts, 6); return arm.map((p, i) => { const a = arm[Math.max(0, i - 1)], b = arm[Math.min(arm.length - 1, i + 1)], d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, hw = lerp(w0, w1, i / (arm.length - 1)) / 2;
  return [[p[0] - (b[1] - a[1]) / d * hw, p[1] + (b[0] - a[0]) / d * hw], [p[0] + (b[1] - a[1]) / d * hw, p[1] - (b[0] - a[0]) / d * hw]]; }); };

// ---------------- the cloth, the border, the ground ----------------
export function cloth(g) {
  g.drawImage(P.texture('gr_patta', PAL.ground, { scale: 0.003, amt: 16, grain: 10, dark: PAL.groundDk, seed: 5 }), 0, 0);
  g.drawImage(P.cached('weave', W, H, (x) => { const r = rng(9); for (let i = 0; i < W; i += 4) { x.fillStyle = `rgba(40,10,5,${0.03 + r() * 0.05})`; x.fillRect(i, 0, 1.5, H); } for (let y = 0; y < H; y += 4) { x.fillStyle = `rgba(255,230,200,${0.02 + r() * 0.03})`; x.fillRect(0, y, W, 1); } }), 0, 0);
}
export function earth(g, t, { x0 = -200, x1 = W + 200 } = {}) {               // packed earth + kusha grass on twos
  g.save(); g.fillStyle = PAL.earth; g.fillRect(x0, GY + 20, x1 - x0, H + 200 - GY);
  g.strokeStyle = PAL.line; g.lineWidth = 4; g.beginPath(); g.moveTo(x0, GY + 20); g.lineTo(x1, GY + 20); g.stroke();
  const r = rng(12), st = step(t);
  for (let i = 0; i < 64; i++) { const x = 40 + r() * (W - 80), y = GY + 40 + r() * 110, L = 26 + r() * 36, a = -Math.PI / 2 + (r() - 0.5) * 0.8 + 0.07 * Math.sin(st * 2 + i);
    P.leaf(g, x, y, a, L, 5, 0.9, P.hex(i % 2 ? PAL.leaf : PAL.gold)); }
  g.restore();
}
// screen space: grain + border band with lotus petals travelling round the panel (alive from the first frame)
export function over(g, t) {
  g.save(); g.globalAlpha = 0.7; g.drawImage(P.grain('g1', 0.06, [30, 10, 5], 0.25), 0, 0); g.restore();
  const [x0, y0, x1, y1] = PANEL, o = 18;
  g.save(); g.fillStyle = PAL.line; g.beginPath(); g.rect(0, 0, W, H); g.rect(x0 - 4, y0 - 4, x1 - x0 + 8, y1 - y0 + 8); g.fill('evenodd');
  const per = 2 * (x1 - x0 + 2 * o) + 2 * (y1 - y0 + 2 * o);
  const at = (u) => { u = ((u % per) + per) % per; const w = x1 - x0 + 2 * o, h = y1 - y0 + 2 * o;
    if (u < w) return [x0 - o + u, y0 - o - 26, 0]; u -= w; if (u < h) return [x1 + o + 26, y0 - o + u, Math.PI / 2]; u -= h;
    if (u < w) return [x1 + o - u, y1 + o + 26, Math.PI]; u -= w; return [x0 - o - 26, y1 + o - u, -Math.PI / 2]; };
  const stp = 64, off = step(t) * 38;
  for (let u = 0; u < per; u += stp) { const [x, y, a] = at(u + off), k = Math.round(u / stp);
    g.save(); g.translate(x, y); g.rotate(a);
    g.fillStyle = PAL.paper; g.beginPath(); g.moveTo(-22, 16); g.quadraticCurveTo(-18, -14, 0, -22); g.quadraticCurveTo(18, -14, 22, 16); g.quadraticCurveTo(0, 6, -22, 16); g.fill();
    g.fillStyle = k % 2 ? PAL.sari : PAL.blouse; g.beginPath(); g.moveTo(-11, 10); g.quadraticCurveTo(-8, -6, 0, -12); g.quadraticCurveTo(8, -6, 11, 10); g.quadraticCurveTo(0, 4, -11, 10); g.fill();
    g.fillStyle = PAL.sari; g.beginPath(); g.arc(32, 8, 5, 0, TAU); g.fill(); g.restore(); }
  g.strokeStyle = PAL.sari; g.lineWidth = 6; g.strokeRect(x0 - 4, y0 - 4, x1 - x0 + 8, y1 - y0 + 8);
  g.strokeStyle = PAL.paper; g.lineWidth = 3; g.strokeRect(x0 + 8, y0 + 8, x1 - x0 - 16, y1 - y0 - 16);
  g.restore();
}

// ---------------- set pieces ----------------
export function tree(g, t, tx, ty, { s = 1, parrot = true } = {}) {            // trunk + leaf-petal canopy, leaves sway on twos
  const st = step(t); g.save(); g.translate(tx, ty); g.scale(s, s);
  g.fillStyle = PAL.trunk; g.fill(smooth([[-18, 0], [-14, -300], [-40, -420], [-6, -380], [4, -470], [14, -380], [46, -430], [16, -300], [20, 0]]));
  ink(g, [[-18, 0], [-14, -300], [-40, -420]], 1, 3, 40, false); ink(g, [[20, 0], [16, -300], [46, -430]], 1, 3, 41, false);
  const r = rng(31);
  for (let i = 0; i < 60; i++) { const a = r() * TAU, d = Math.sqrt(r()) * 150, x = Math.cos(a) * d * 1.05, y = -560 + Math.sin(a) * d * 0.85, ang = a + 0.25 * Math.sin(st * 2.2 + i);
    g.save(); g.translate(x, y); g.rotate(ang); g.fillStyle = i % 3 ? PAL.leaf : PAL.leafDk; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(18, -16, 44, 0); g.quadraticCurveTo(18, 16, 0, 0); g.fill();
    g.strokeStyle = PAL.line; g.lineWidth = 2; g.stroke(); g.beginPath(); g.moveTo(4, 0); g.lineTo(38, 0); g.stroke(); g.restore(); }
  if (parrot) { const bob = Math.round(Math.sin(st * 3) * 2) * 3; g.translate(-40, -420 + bob);
    g.fillStyle = PAL.leaf; g.beginPath(); g.ellipse(0, -22, 18, 28, 0.3, 0, TAU); g.fill(); g.strokeStyle = PAL.line; g.lineWidth = 3; g.stroke();
    g.beginPath(); g.moveTo(6, 0); g.lineTo(28, 40); g.lineTo(12, 38); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = PAL.red; g.beginPath(); g.moveTo(-14, -44); g.quadraticCurveTo(-30, -44, -26, -30); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = PAL.line; g.beginPath(); g.arc(-6, -42, 3, 0, TAU); g.fill(); }
  g.restore();
}
export function fireAltar(g, t, x, y, s = 1, k = 1) {                          // the hermitage's sacrificial fire: stepped kund + flat flame tongues on twos
  if (k <= 0) return; const st = step(t); g.save(); g.translate(x, y); g.scale(s, s); g.globalAlpha *= k;
  g.fillStyle = PAL.ash; g.strokeStyle = PAL.line; g.lineWidth = 4;
  g.beginPath(); g.rect(-70, -26, 140, 26); g.fill(); g.stroke(); g.beginPath(); g.rect(-50, -48, 100, 22); g.fill(); g.stroke();
  for (let i = 0; i < 5; i++) { const fx = -34 + i * 17, h = (52 + 22 * Math.sin(st * 9 + i * 1.9)) * (i % 2 ? 0.8 : 1), sw = 8 * Math.sin(st * 6 + i);
    for (const [col, kk] of [[PAL.saffron, 1], [PAL.gold, 0.55]]) { g.fillStyle = col; g.beginPath(); g.moveTo(fx - 11 * kk, -48); g.quadraticCurveTo(fx - 12 * kk, -48 - h * 0.5 * kk, fx + sw, -48 - h * kk); g.quadraticCurveTo(fx + 12 * kk, -48 - h * 0.5 * kk, fx + 11 * kk, -48); g.closePath(); g.fill(); if (kk === 1) g.stroke(); } }
  g.restore();
}

// ---------------- Ahalya (drawn: not a deity). Local: feet at 0,0, facing left, ~880 tall ----------------
const FIG = {
  face: [[-4,-868],[-26,-858],[-38,-840],[-42,-826],[-58,-806],[-62,-799],[-52,-794],[-50,-787],[-58,-782],[-50,-776],[-52,-769],[-47,-757],[-35,-748],[-18,-742],[-12,-720],[24,-716],[30,-740],[44,-770],[46,-810],[34,-850],[16,-866]],
  hair: [[-6,-874],[-32,-861],[-40,-843],[-20,-848],[2,-838],[20,-822],[26,-798],[22,-770],[30,-742],[48,-758],[58,-800],[50,-846],[26,-870]],
  blouse: [[-14,-722],[24,-718],[40,-690],[44,-630],[36,-590],[-30,-588],[-50,-620],[-46,-672],[-30,-706]],
  skirt: [[-34,-592],[38,-592],[52,-520],[64,-420],[86,-260],[110,-120],[124,-24],[60,-14],[-30,-14],[-120,-22],[-108,-130],[-86,-280],[-62,-420],[-46,-520]],
  pallu: [[18,-722],[46,-712],[58,-650],[42,-560],[2,-470],[-58,-418],[-74,-440],[-32,-520],[-2,-600],[12,-680]],
  tail: [[44,-702],[92,-640],[122,-520],[142,-380],[112,-376],[92,-500],[62,-620]],
  arm: [[-8,-704],[-24,-660],[-32,-612],[-56,-628],[-78,-648]],
  hands: [[-70,-640],[-84,-700],[-97,-738],[-104,-730],[-98,-690],[-84,-638]],
  foot1: [[-78,-22],[-106,-8],[-120,2],[-70,4],[-56,-14]],
  foot2: [[2,-18],[-22,-6],[-30,4],[22,4],[26,-14]],
  pleats: [[[-14,-560],[-30,-380],[-56,-200],[-70,-30]], [[8,-560],[2,-380],[-6,-200],[-14,-24]], [[26,-560],[36,-380],[48,-200],[60,-22]]],
};
// line 0..1 writes the ink in the painter's order; colour 0..1 floods; drain 0..1 takes the colour away from the feet up (the curse);
// erase 0..1 fades the ink to a faint trace (unseen); lean rad about the feet (+ = back, she faces left)
export function ahalya(g, t, x, y, s, { line = 1, colour = 1, drain = 0, erase = 0, lean = 0 } = {}) {
  g.save(); g.translate(x, y); g.rotate(lean); g.scale(s, s * (1 + 0.006 * Math.sin(t * 3.2)));
  g.save();
  if (drain > 0) { g.beginPath(); g.rect(-400, -1200, 800, 1200 + lerp(40, -900, drain)); g.clip(); }
  if (colour > 0 && colour < 1) { const top = lerp(60, -960, eio(colour)); g.beginPath(); g.rect(-400, top, 800, 60 - top); g.clip(); }   // the flood rises from the feet
  colour = colour > 0 ? 1 : 0;
  fill(g, FIG.tail, PAL.pallu, colour); fill(g, FIG.skirt, PAL.sari, colour); fill(g, FIG.blouse, PAL.blouse, colour); fill(g, FIG.pallu, PAL.pallu, colour);
  fill(g, FIG.face, PAL.skin, colour); fill(g, FIG.hair, PAL.hair, colour);
  if (colour > 0) { g.save(); g.globalAlpha *= colour; g.fillStyle = PAL.hair; g.beginPath(); g.ellipse(66, -786, 30, 28, 0, 0, TAU); g.fill();
    g.fillStyle = PAL.paper; for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; g.beginPath(); g.arc(66 + Math.cos(a) * 24, -786 + Math.sin(a) * 22, 4.5, 0, TAU); g.fill(); }
    g.clip(smooth(FIG.skirt)); g.fillStyle = PAL.sariB; g.fillRect(-140, -70, 280, 60); g.fillStyle = PAL.paper;
    for (let xx = -130; xx < 130; xx += 20) { g.beginPath(); g.moveTo(xx, -12); g.lineTo(xx + 10, -40); g.lineTo(xx + 20, -12); g.fill(); }
    for (let xx = -120; xx < 120; xx += 30) for (let yy = -480; yy < -100; yy += 60) { g.fillStyle = PAL.sariB; g.beginPath(); g.arc(xx + ((yy / 60) % 2) * 15, yy, 5, 0, TAU); g.fill(); }
    g.restore();
    g.save(); g.globalAlpha *= colour; g.fillStyle = PAL.skin; g.fill(KIT.ribbon(KIT.densify(FIG.arm, 6), (q) => 26 - q * 8)); g.fill(smooth(FIG.hands));
    g.fill(smooth(FIG.foot1)); g.fill(smooth(FIG.foot2)); g.strokeStyle = PAL.red; g.lineWidth = 6; g.beginPath(); g.moveTo(-118, 2); g.lineTo(-70, 4); g.moveTo(-30, 4); g.lineTo(22, 4); g.stroke(); g.restore(); }
  g.restore();
  g.save(); g.globalAlpha *= 1 - 0.85 * erase;
  const L = (k, n = 9) => clamp(line * n - k);
  ink(g, FIG.face, L(0), 5, 11); ink(g, FIG.hair, L(0.5), 5, 12); ink(g, FIG.blouse, L(1), 5, 13); ink(g, FIG.skirt, L(1.6), 6, 14);
  ink(g, FIG.pallu, L(2.4), 5, 15); ink(g, FIG.tail, L(2.8), 5, 16); FIG.pleats.forEach((p, i) => ink(g, p, L(3.4 + i * 0.3), 3.5, 20 + i, false));
  const rib = ribEdges(FIG.arm, 26, 18); ink(g, rib.map((q) => q[0]), L(5), 4, 30, false); ink(g, rib.map((q) => q[1]), L(5.2), 4, 31, false); ink(g, FIG.hands, L(5.6), 4, 32);
  ink(g, FIG.foot1, L(6.2), 4, 33); ink(g, FIG.foot2, L(6.4), 4, 34);
  const fd = L(7) * (drain < 0.85 ? 1 : 1 - ss(0.85, 1, drain));
  if (fd > 0) { g.globalAlpha *= fd;                                            // the long Pattachitra eye, brow, earring, bindi
    g.fillStyle = PAL.paper; g.beginPath(); g.moveTo(-42, -818); g.quadraticCurveTo(-22, -834, -2, -815); g.quadraticCurveTo(-22, -806, -42, -818); g.fill(); g.strokeStyle = PAL.line; g.lineWidth = 3.5; g.stroke();
    g.fillStyle = PAL.line; g.beginPath(); g.arc(-28, -818, 6, 0, TAU); g.fill(); g.lineWidth = 4; g.beginPath(); g.moveTo(-46, -836); g.quadraticCurveTo(-24, -850, -2, -840); g.stroke();
    g.fillStyle = PAL.red; g.beginPath(); g.ellipse(-53, -777, 6, 3, 0, 0, TAU); g.fill(); g.beginPath(); g.arc(-24, -852, 4, 0, TAU); g.fill();
    g.strokeStyle = PAL.gold; g.lineWidth = 4; g.beginPath(); g.arc(12, -788, 9, 0, TAU); g.stroke(); }
  g.restore(); g.restore();
}
export const ahalyaPt = (x, y, s, lx, ly, lean = 0) => [x + (lx * Math.cos(lean) - ly * Math.sin(lean)) * s, y + (lx * Math.sin(lean) + ly * Math.cos(lean)) * s];

// ---------------- Gautama (a sage: drawn). Local: feet at 0,0, facing LEFT; drawn flipped to face right when face = 1 ----------------
const GF = {
  face: FIG.face,
  hair: [[-6,-874],[-32,-861],[-40,-843],[-20,-848],[2,-838],[20,-822],[26,-798],[22,-770],[30,-742],[48,-758],[58,-800],[50,-846],[26,-870]],
  beard: [[-52,-772],[-47,-757],[-44,-728],[-36,-690],[-22,-652],[-8,-632],[4,-656],[14,-694],[22,-722],[30,-742],[12,-754],[-20,-750]],
  torso: [[-22,-722],[30,-724],[58,-692],[64,-620],[54,-540],[48,-470],[-50,-470],[-58,-540],[-50,-620],[-42,-690]],
  dhoti: [[-60,-484],[54,-484],[66,-380],[72,-226],[-72,-226],[-68,-380]],
  shawl: [[30,-724],[60,-700],[44,-604],[-6,-530],[-52,-488],[-60,-506],[-22,-566],[8,-646]],
  legN: [[-52,-232],[-20,-232],[-24,-30],[-46,-30]], legF: [[8,-232],[40,-232],[34,-30],[12,-30]],
  foot1: [[-46,-34],[-84,-14],[-94,2],[-38,4],[-22,-20]], foot2: [[12,-34],[-20,-14],[-28,2],[30,4],[36,-20]],
  armF: [[40,-700],[62,-584],[56,-470]],
};
const dirA = (a) => [-Math.cos(a), Math.sin(a)];
// arm: [upper angle, fore angle] absolute (0 = forward, + = down); point 0..1 extends the index finger
export const GARM = { rest: [1.45, 1.1], angry: [1.2, 0.5], windup: [-1.0, -1.9], point: [0.12, 0.02] };
export function gautama(g, t, x, y, s, { face = 1, line = 1, colour = 1, arm = GARM.rest, point = 0, lean = 0 } = {}) {
  g.save(); g.translate(x, y); g.scale(face > 0 ? -s : s, s); g.rotate(lean); g.scale(1, 1 + 0.005 * Math.sin(t * 2.7));
  const S0 = [-26, -690], ua = dirA(arm[0]), fa = dirA(arm[1]), E0 = [S0[0] + ua[0] * 150, S0[1] + ua[1] * 150], H0 = [E0[0] + fa[0] * 135, E0[1] + fa[1] * 135];
  g.save(); if (colour > 0 && colour < 1) { const top = lerp(60, -1000, eio(colour)); g.beginPath(); g.rect(-400, top, 800, 60 - top); g.clip(); }
  const cw = colour > 0 ? 1 : 0;
  const trem = point > 0.9 ? Math.round(Math.sin(step(t) * 23) * 1.5) * 1.5 : 0, Hh = [H0[0], H0[1] + trem];
  // far arm + water pot (behind the body)
  g.save(); g.globalAlpha *= cw; g.fillStyle = PAL.skinDk; g.fill(KIT.ribbon(KIT.densify(GF.armF, 6), (q) => 28 - q * 8));
  g.fillStyle = '#7A4A26'; g.beginPath(); g.ellipse(58, -430, 34, 30, 0, 0, TAU); g.fill(); g.fillRect(48, -470, 20, 16); g.restore();
  if (line > 0.6) { g.save(); g.globalAlpha *= clamp((line - 0.6) * 2.5); g.strokeStyle = PAL.line; g.lineWidth = 4; g.beginPath(); g.ellipse(58, -430, 34, 30, 0, 0, TAU); g.stroke(); g.restore(); }
  fill(g, GF.legN, PAL.skinDk, cw); fill(g, GF.legF, PAL.skinDk, cw); fill(g, GF.foot1, PAL.skinDk, cw); fill(g, GF.foot2, PAL.skinDk, cw);
  fill(g, GF.torso, PAL.skinDk, cw); fill(g, GF.dhoti, PAL.saffron, cw);
  if (cw > 0) { g.save(); g.globalAlpha *= cw; g.clip(smooth(GF.dhoti)); g.fillStyle = PAL.red; g.fillRect(-90, -262, 180, 36); g.fillStyle = PAL.paper;
    for (let xx = -80; xx < 80; xx += 18) { g.beginPath(); g.arc(xx, -244, 4, 0, TAU); g.fill(); } g.restore(); }
  fill(g, GF.shawl, PAL.blouse, cw); fill(g, GF.face, PAL.skinDk, cw); fill(g, GF.hair, PAL.beard, cw); fill(g, GF.beard, PAL.beard, cw);
  if (cw > 0) { g.save(); g.globalAlpha *= cw; g.fillStyle = PAL.beard; g.beginPath(); g.ellipse(18, -902, 30, 40, 0.2, 0, TAU); g.fill();       // jata bun
    g.fillStyle = '#6B3A1E'; for (let i = 0; i < 9; i++) { const a = -0.3 + i * 0.4; g.beginPath(); g.arc(18 + Math.cos(a) * 30, -880 + Math.sin(a) * 6, 5, 0, TAU); g.fill(); }   // rudraksha round the bun
    for (let i = 0; i < 11; i++) { const q = i / 10; g.beginPath(); g.arc(lerp(-30, 40, q), -706 + 26 * Math.sin(Math.PI * q), 6, 0, TAU); g.fill(); }        // rudraksha mala
    g.strokeStyle = PAL.paper; g.lineWidth = 4; g.beginPath(); g.moveTo(26, -720); g.lineTo(-44, -490); g.stroke(); g.restore(); }  // sacred thread
  g.restore();
  const L = (k, n = 8) => clamp(line * n - k);
  ink(g, GF.face, L(0), 5, 51); ink(g, GF.hair, L(0.4), 4.5, 52); ink(g, GF.beard, L(0.8), 4.5, 53); ink(g, GF.torso, L(1.4), 5, 54); ink(g, GF.shawl, L(2), 4.5, 55);
  ink(g, GF.dhoti, L(2.6), 5.5, 56); ink(g, GF.legN, L(3.4), 4, 57); ink(g, GF.legF, L(3.6), 4, 58); ink(g, GF.foot1, L(3.9), 4, 59); ink(g, GF.foot2, L(4.1), 4, 60);
  const fr = ribEdges(GF.armF, 28, 20); ink(g, fr.map((q) => q[0]), L(4.4), 4, 61, false); ink(g, fr.map((q) => q[1]), L(4.5), 4, 62, false);
  if (L(4.8) > 0) { g.save(); g.globalAlpha *= L(4.8); g.strokeStyle = PAL.line; g.lineWidth = 4; g.beginPath(); g.ellipse(18, -902, 30, 40, 0.2, 0, TAU); g.stroke();
    for (let i = 0; i < 4; i++) { g.lineWidth = 2.5; g.beginPath(); g.moveTo(-34 + i * 12, -748); g.quadraticCurveTo(-30 + i * 10, -700, -14 + i * 6, -650 - i * 8); g.stroke(); } g.restore(); }
  // near arm (the curse): skin ribbon + ink both sides, hand with the index finger
  const armPts = [S0, E0, Hh];
  if (colour > 0.72) { g.save(); g.fillStyle = PAL.skinDk; g.fill(KIT.ribbon(KIT.densify(armPts, 6), (q) => 30 - q * 10)); g.beginPath(); g.arc(Hh[0], Hh[1], 17, 0, TAU); g.fill(); g.restore(); }
  const nr = ribEdges(armPts, 30, 20); ink(g, nr.map((q) => q[0]), L(5), 4, 63, false); ink(g, nr.map((q) => q[1]), L(5.2), 4, 64, false);
  if (L(5.5) > 0) { g.save(); g.globalAlpha *= L(5.5); g.strokeStyle = PAL.line; g.lineWidth = 4; g.fillStyle = PAL.skinDk;
    g.beginPath(); g.arc(Hh[0], Hh[1], 17, 0, TAU); g.stroke();
    if (point > 0) { const f2 = [Hh[0] + fa[0] * (16 + 34 * point), Hh[1] + fa[1] * (16 + 34 * point)]; g.lineCap = 'round'; g.lineWidth = 13; g.strokeStyle = PAL.line; g.beginPath(); g.moveTo(Hh[0], Hh[1]); g.lineTo(...f2); g.stroke();
      g.lineWidth = 6.5; g.strokeStyle = PAL.skinDk; g.beginPath(); g.moveTo(Hh[0], Hh[1]); g.lineTo(...f2); g.stroke(); }
    g.restore(); }
  // face details: long eye, angry brow slanting to the nose, red tilak
  const fd = L(6.5);
  if (fd > 0) { g.save(); g.globalAlpha *= fd; g.fillStyle = PAL.paper; g.beginPath(); g.moveTo(-42, -818); g.quadraticCurveTo(-22, -832, -2, -815); g.quadraticCurveTo(-22, -808, -42, -818); g.fill();
    g.strokeStyle = PAL.line; g.lineWidth = 3.5; g.stroke(); g.fillStyle = PAL.line; g.beginPath(); g.arc(-30, -818, 6, 0, TAU); g.fill();
    g.lineWidth = 5; g.beginPath(); g.moveTo(-46, -844); g.quadraticCurveTo(-22, -838, -2, -852); g.stroke();
    g.fillStyle = PAL.red; g.beginPath(); g.ellipse(-20, -834, 3.5, 7, 0, 0, TAU); g.fill(); g.restore(); }
  g.restore();
  // fingertip in world space (for the curse line)
  const m = new DOMMatrix().translate(x, y).scale(face > 0 ? -s : s, s).rotate(lean * 180 / Math.PI), f = m.transformPoint(new DOMPoint(Hh[0] + fa[0] * 50, Hh[1] + fa[1] * 50));
  return [f.x, f.y];
}

// ---------------- the brothers, ONLY as light ----------------
// silhouettes share 20 point indices so standing morphs into kneeling (no features ever). Local: facing right; stand origin = feet, kneel origin = knee.
const STAND = [[-30,0],[-36,-60],[-40,-200],[-48,-300],[-40,-400],[-44,-470],[-22,-512],[14,-508],[34,-484],[38,-450],[26,-424],[46,-372],[92,-418],[112,-470],[118,-456],[88,-394],[34,-350],[30,-300],[26,-150],[36,0]];
const KNEEL = [[-70,0],[-96,-20],[-100,-70],[-82,-150],[-60,-230],[-40,-280],[-10,-300],[24,-290],[40,-260],[34,-220],[18,-200],[40,-160],[90,-120],[120,-90],[118,-70],[80,-90],[30,-120],[0,-90],[20,-40],[60,0]];
const HEAD_S = [0, -560, 44], HEAD_K = [8, -342, 44];
// morph 0 stand .. 1 kneel; bow rad (forward); reach px extends the arms (a figure kneeling behind another still reaches the feet)
export function lightFigure(g, t, x, y, s, { morph = 0, bow = 0, a = 1, reach = 0, seed = 0, bob = 0 } = {}) {
  if (a <= 0) return;
  const m = eio(morph), pts = STAND.map((p, i) => { const q = KNEEL[i], ex = i >= 11 && i <= 15 ? reach * m : 0; return [lerp(p[0], q[0] + ex, m), lerp(p[1], q[1], m)]; });
  const hd = [lerp(HEAD_S[0], HEAD_K[0], m), lerp(HEAD_S[1], HEAD_K[1], m), 44];
  g.save(); g.translate(x, y + bob); g.scale(s, s); g.rotate(bow); g.globalAlpha *= a;
  // designed halo (prabhamandala): flat gold ring, 16 incised triangular rays, carved dots; turns slowly on twos. No gradient.
  g.save(); g.translate(hd[0], hd[1]); g.rotate(step(t) * 0.35 + seed);
  g.fillStyle = PAL.gold; for (let i = 0; i < 16; i++) { const an = i / 16 * TAU; g.beginPath(); g.moveTo(Math.cos(an - 0.09) * 84, Math.sin(an - 0.09) * 84); g.lineTo(Math.cos(an) * 112, Math.sin(an) * 112); g.lineTo(Math.cos(an + 0.09) * 84, Math.sin(an + 0.09) * 84); g.fill(); }
  g.beginPath(); g.arc(0, 0, 86, 0, TAU); g.arc(0, 0, 64, 0, TAU, true); g.fill('evenodd');
  g.fillStyle = PAL.groundDk; for (let i = 0; i < 20; i++) { const an = i / 20 * TAU; g.beginPath(); g.arc(Math.cos(an) * 75, Math.sin(an) * 75, 4, 0, TAU); g.fill(); }
  g.strokeStyle = PAL.line; g.lineWidth = 3; g.beginPath(); g.arc(0, 0, 86, 0, TAU); g.stroke(); g.restore();
  // body: flat light, black ink outline, a gold carved-dot inner border
  const body = smooth(pts); g.fillStyle = PAL.light; g.fill(body); g.beginPath(); g.arc(hd[0], hd[1], hd[2], 0, TAU); g.fill();
  P.brush(g, loop(pts), { w: 6, tone: 1, dry: 0.1, seed: 70 + seed, reveal: 1, bristles: 5, col: LINE, head: 0.02, tail: 0.05 });   // black ink outline, as every figure on the patta
  g.strokeStyle = PAL.line; g.lineWidth = 5; g.beginPath(); g.arc(hd[0], hd[1], hd[2], 0, TAU); g.stroke();
  const cx = pts.reduce((u, p) => u + p[0], 0) / pts.length, cy = pts.reduce((u, p) => u + p[1], 0) / pts.length, D = KIT.resample(KIT.densify(loop(pts), 4), 26);
  g.fillStyle = PAL.gold; for (const p of D) { const dx = cx - p[0], dy = cy - p[1], d = Math.hypot(dx, dy) || 1; g.beginPath(); g.arc(p[0] + dx / d * 14, p[1] + dy / d * 14, 3.5, 0, TAU); g.fill(); }
  g.restore();
}

// ---------------- curse motifs ----------------
export function curseLine(g, f, to, reveal, a = 1) {                          // the curse written as one red brush line with a folk curl
  if (reveal <= 0 || a <= 0) return; const pts = [];
  for (let i = 0; i <= 24; i++) { const q = i / 24; pts.push([lerp(f[0], to[0], q), lerp(f[1], to[1], q) + 26 * Math.sin(q * Math.PI * 3)]); }
  for (let i = 1; i <= 14; i++) { const an = -Math.PI / 2 + i / 14 * TAU * 1.1, r = 38 * (1 - i / 16); pts.push([to[0] + Math.cos(an) * r, to[1] - 38 + Math.sin(an) * r + 38]); }
  g.save(); g.globalAlpha *= a; P.brush(g, pts, { w: 9, tone: 1, dry: 0.25, seed: 91, reveal, bristles: 6, col: P.hex(PAL.red), head: 0.05, tail: 0.25 }); g.restore();
}
export function sunMoon(g, t, k, { x0 = 160, x1 = 920, y = 600, per = 0.8 } = {}) {   // "thousands of years": sun and moon cross the sky, again and again
  if (k <= 0) return; g.save(); g.globalAlpha *= k;
  for (let j = 0; j < 2; j++) { const q = ((step(t) / per + j * 0.5) % 1), x = lerp(x0, x1, q), yy = y - 120 * Math.sin(Math.PI * q);
    g.save(); g.translate(x, yy);
    if (j === 0) { g.fillStyle = PAL.saffron; for (let i = 0; i < 12; i++) { const an = i / 12 * TAU; g.beginPath(); g.moveTo(Math.cos(an - 0.2) * 40, Math.sin(an - 0.2) * 40); g.lineTo(Math.cos(an) * 62, Math.sin(an) * 62); g.lineTo(Math.cos(an + 0.2) * 40, Math.sin(an + 0.2) * 40); g.fill(); }
      g.fillStyle = PAL.gold; g.beginPath(); g.arc(0, 0, 42, 0, TAU); g.fill(); g.strokeStyle = PAL.line; g.lineWidth = 4; g.stroke(); g.fillStyle = PAL.red; g.beginPath(); g.arc(0, 0, 14, 0, TAU); g.fill(); }
    else { g.fillStyle = PAL.paper; g.beginPath(); g.arc(0, 0, 40, 0, TAU); g.arc(16, -8, 34, 0, TAU, true); g.fill('evenodd'); g.strokeStyle = PAL.line; g.lineWidth = 4; g.beginPath(); g.arc(0, 0, 40, 0, TAU); g.stroke(); }
    g.restore(); }
  g.restore();
}
export function windCurls(g, t, k, { y0 = 700, y1 = 1400 } = {}) {             // "living on air": paper-white wind curls sweep left to right
  if (k <= 0) return; const r = rng(23);
  for (let i = 0; i < 9; i++) { const yy = lerp(y0, y1, r()), sp = 380 + r() * 260, x = ((step(t) * sp + r() * 1400) % 1500) - 200, L = 160 + r() * 120, pts = [];
    for (let j = 0; j <= 16; j++) { const q = j / 16; pts.push([x - L + L * q, yy + 14 * Math.sin(q * 6 + i)]); }
    for (let j = 1; j <= 10; j++) { const an = -Math.PI / 2 + j / 10 * TAU * 0.9, rr = 26 * (1 - j / 12); pts.push([x + Math.cos(an) * rr, yy - 26 + Math.sin(an) * rr + 26]); }
    g.save(); g.globalAlpha *= k * 0.9; P.brush(g, pts, { w: 5, tone: 1, dry: 0.3, seed: 100 + i, reveal: 1, bristles: 4, col: P.hex(PAL.paper), head: 0.1, tail: 0.3 }); g.restore(); }
}
export function ashMound(g, t, x, y, k, s = 1) {                               // "lying on ash": a grey folk mound, ember dots blinking on twos
  if (k <= 0) return; const st = step(t), h = 70 * eio(k);
  g.save(); g.translate(x, y); g.scale(s, s); g.fillStyle = PAL.ash; g.strokeStyle = PAL.line; g.lineWidth = 4;
  g.beginPath(); g.moveTo(-170, 0); g.quadraticCurveTo(0, -h * 2, 170, 0); g.closePath(); g.fill(); g.stroke();
  const r = rng(5); for (let i = 0; i < 12; i++) { const q = r(), px = lerp(-130, 130, q), py = -h * (1 - Math.pow(2 * q - 1, 2)) * 0.9 * r(); g.fillStyle = (Math.floor(st * 6) + i) % 3 ? PAL.saffron : PAL.paper; g.beginPath(); g.arc(px, py, 4.5, 0, TAU); g.fill(); }
  g.restore();
}
