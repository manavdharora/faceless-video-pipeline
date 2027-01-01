// Upgrade #6 (lab 30 Nov 2026): Pattachitra-inspired art layer for the Valmiki colour scenes, adapted from
// lab/2026-11-30-upgrades/A-styles/proto-ahalya/src/scene.js. Uses the huashu-art-motion libs unchanged (vendor/huashu, MIT, LICENSE kept),
// loaded by index.html as globals: U (util), PAINT (texture, grain, brush), KIT (densify, ribbon).
// Material logic: red primed cloth (the patta), one confident black ink line that writes itself in the painter's order, then flat
// colour floods; a lotus-petal border band travelling round the panel. No gradients, no glow, no particles.
// Deities (Rama, Lakshmana, Hanuman) live in src/deity.js: full figures whose face is a designed flat light disc (never a face, never
// a bloom). Ahalya, Gautama, Sushena and Ravana (not deities) are drawn here.
// Everything is a pure function of film time t (frame-exact for tools/capture.mjs).
const P = window.PAINT, KIT = window.KIT, { clamp, lerp, ss, rng } = window.U, TAU = Math.PI * 2;
export const W = 1080, H = 1920, GY = 1500;                                   // ground line of the painted world (feet)
export const PANEL = [74, 196, 1006, 1724];                                    // inside of the border band, screen space
export const PAL = { ground: '#A8322A', groundDk: '#7E1F1A', line: '#17110C', paper: '#F2E6CC', skin: '#E7AE4C', skinDk: '#C9893F', sari: '#D9A72C',
  sariB: '#B8322A', blouse: '#2E6F68', pallu: '#F2E6CC', hair: '#17110C', leaf: '#2E6F68', leafDk: '#1E4A45', trunk: '#5A3220', earth: '#3A2A1E',
  gold: '#F2C14E', goldDk: '#B07A22', saffron: '#E58A2A', beard: '#EFE4CF', red: '#C8352B', ash: '#8E8478', light: '#FFF3D4',
  fur: '#D08A34', water: '#3F7FA6', waterDk: '#24506E', rakshasa: '#5E8A3C', stone: '#B98A4E', leafPale: '#D9B45A', herb: '#7FD06A' };   // Day 7: Sushena's fur, Varuna's water, Ravana, the herb mountain
const LINE = P.hex(PAL.line), GOLDC = P.hex(PAL.goldDk);
export const eio = (x) => { x = clamp(x); return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
export const step = (t, fps = 12) => U.stepTime(t, fps);                              // folk animation on twos

const path = (pts, closed = true) => { const p = new Path2D(); p.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) p.lineTo(pts[i][0], pts[i][1]); if (closed) p.closePath(); return p; };
export const smooth = (pts, closed = true) => { const D = KIT.densify(closed ? [...pts, pts[0], pts[1]] : pts, 6); return path(closed ? D.slice(0, D.length - 6) : D, closed); };
const loop = (pts) => [...pts, pts[0]];
export function ink(c, pts, reveal, w, seed, closed = true, col = LINE) {
  if (reveal <= 0) return;
  P.brush(c, closed ? loop(pts) : pts, { w, tone: 0.95, dry: 0.18, seed, reveal, bristles: 6, col, head: 0.04, tail: 0.15 });
}
export function fill(c, pts, col, a) { if (a <= 0) return; c.save(); c.globalAlpha *= a; c.fillStyle = col; c.fill(smooth(pts)); c.restore(); }
export const ribEdges = (pts, w0, w1) => { const arm = KIT.densify(pts, 6); return arm.map((p, i) => { const a = arm[Math.max(0, i - 1)], b = arm[Math.min(arm.length - 1, i + 1)], d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, hw = lerp(w0, w1, i / (arm.length - 1)) / 2;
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
export function ahalya(g, t, x, y, s, { line = 1, colour = 1, drain = 0, erase = 0, lean = 0, dress = null, crown = false } = {}) {
  const D = { sari: PAL.sari, sariB: PAL.sariB, blouse: PAL.blouse, pallu: PAL.pallu, ...(dress || {}) };
  g.save(); g.translate(x, y); g.rotate(lean); g.scale(s, s * (1 + 0.006 * Math.sin(t * 3.2)));
  g.save();
  if (drain > 0) { g.beginPath(); g.rect(-400, -1200, 800, 1200 + lerp(40, -900, drain)); g.clip(); }
  if (colour > 0 && colour < 1) { const top = lerp(60, -960, eio(colour)); g.beginPath(); g.rect(-400, top, 800, 60 - top); g.clip(); }   // the flood rises from the feet
  colour = colour > 0 ? 1 : 0;
  fill(g, FIG.tail, D.pallu, colour); fill(g, FIG.skirt, D.sari, colour); fill(g, FIG.blouse, D.blouse, colour); fill(g, FIG.pallu, D.pallu, colour);
  fill(g, FIG.face, PAL.skin, colour); fill(g, FIG.hair, PAL.hair, colour);
  if (colour > 0) { g.save(); g.globalAlpha *= colour; g.fillStyle = PAL.hair; g.beginPath(); g.ellipse(66, -786, 30, 28, 0, 0, TAU); g.fill();
    g.fillStyle = PAL.paper; for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; g.beginPath(); g.arc(66 + Math.cos(a) * 24, -786 + Math.sin(a) * 22, 4.5, 0, TAU); g.fill(); }
    g.clip(smooth(FIG.skirt)); g.fillStyle = D.sariB; g.fillRect(-140, -70, 280, 60); g.fillStyle = PAL.paper;
    for (let xx = -130; xx < 130; xx += 20) { g.beginPath(); g.moveTo(xx, -12); g.lineTo(xx + 10, -40); g.lineTo(xx + 20, -12); g.fill(); }
    for (let xx = -120; xx < 120; xx += 30) for (let yy = -480; yy < -100; yy += 60) { g.fillStyle = D.sariB; g.beginPath(); g.arc(xx + ((yy / 60) % 2) * 15, yy, 5, 0, TAU); g.fill(); }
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
  if (crown && line > 0.9) { g.globalAlpha = clamp((line - 0.9) * 10) * (1 - 0.85 * erase);           // a queen's small mukut (Tara)
    g.fillStyle = PAL.gold; g.strokeStyle = PAL.line; g.lineWidth = 3.5; g.beginPath(); g.moveTo(-34, -862); g.lineTo(-26, -900); g.lineTo(-10, -878); g.lineTo(4, -912); g.lineTo(18, -880); g.lineTo(32, -902); g.lineTo(38, -864); g.quadraticCurveTo(2, -876, -34, -862); g.fill(); g.stroke();
    g.fillStyle = PAL.red; g.beginPath(); g.arc(4, -884, 5, 0, TAU); g.fill(); }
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

// ---------------- Sushena: an elder vanara (drawn in colour: vanaras are not worshipped deities in our kit) ----------------
// Local: feet at 0,0, facing LEFT (as FIG/GF); face = 1 flips him to face right. Body after Gautama's; new vanara head, tail, crown band,
// white brows and goatee (elder), a herb pouch at the waist (the army's physician). arm: [upper, fore] like GARM; bowl 0..1 shows the
// stone mortar in his hand and crush 0..1 works the pestle (on twos).
export const VARM = { rest: [1.45, 1.1], point: [-0.55, -0.75], ask: [0.95, -0.35], bowl: [1.05, -0.35], guard: [1.2, 0.2] };
const VF = {
  head: [[10,-884],[-24,-876],[-46,-854],[-54,-826],[-50,-800],[-44,-776],[-30,-752],[-8,-736],[20,-732],[42,-748],[54,-780],[56,-820],[46,-858],[30,-878]],
  mask: [[-34,-842],[-58,-828],[-82,-810],[-92,-788],[-84,-764],[-62,-750],[-36,-746],[-18,-760],[-18,-792],[-22,-826]],
  goatee: [[-74,-760],[-52,-750],[-26,-752],[-14,-738],[-28,-712],[-46,-702],[-64,-718]],
  tail: [[46,-480],[120,-500],[166,-600],[160,-720],[118,-770],[86,-744],[108,-712]],
};
export function sushena(g, t, x, y, s, { face = 1, line = 1, colour = 1, arm = VARM.rest, lean = 0, bowl = 0, crush = 0, staff = true, talk = 0 } = {}) {
  g.save(); g.translate(x, y); g.scale(face > 0 ? -s : s, s); g.rotate(lean); g.scale(1, 1 + 0.005 * Math.sin(t * 2.4));
  const FUR = PAL.fur, S0 = [-26, -690], ua = dirA(arm[0]), fa = dirA(arm[1]), E0 = [S0[0] + ua[0] * 150, S0[1] + ua[1] * 150], H0 = [E0[0] + fa[0] * 135, E0[1] + fa[1] * 135];
  g.save(); if (colour > 0 && colour < 1) { const top = lerp(60, -1000, eio(colour)); g.beginPath(); g.rect(-400, top, 800, 60 - top); g.clip(); }
  const cw = colour > 0 ? 1 : 0;
  // tail (behind everything), staff, far arm
  const tsw = Math.round(Math.sin(step(t) * 2.6) * 2) * 5, TL = VF.tail.map((p, i) => [p[0] + (i > 2 ? tsw : 0), p[1]]);
  if (cw) { g.save(); g.fillStyle = FUR; g.fill(KIT.ribbon(KIT.densify(TL, 6), (q) => 30 - q * 16)); g.restore(); }
  if (staff && line > 0.02) { g.save(); g.globalAlpha *= clamp(line * 8); g.fillStyle = PAL.trunk; g.strokeStyle = PAL.line; g.lineWidth = 4; g.fillRect(50, -800, 14, 800); g.strokeRect(50, -800, 14, 800); g.restore(); }
  g.save(); g.globalAlpha *= cw; g.fillStyle = FUR; g.fill(KIT.ribbon(KIT.densify(GF.armF, 6), (q) => 28 - q * 8)); g.restore();
  fill(g, GF.legN, FUR, cw); fill(g, GF.legF, FUR, cw); fill(g, GF.foot1, FUR, cw); fill(g, GF.foot2, FUR, cw);
  fill(g, GF.torso, FUR, cw); fill(g, GF.dhoti, PAL.blouse, cw);
  if (cw) { g.save(); g.clip(smooth(GF.dhoti)); g.fillStyle = PAL.gold; g.fillRect(-90, -262, 180, 36); g.fillStyle = PAL.red;
    for (let xx = -80; xx < 80; xx += 18) { g.beginPath(); g.moveTo(xx, -230); g.lineTo(xx + 9, -256); g.lineTo(xx + 18, -230); g.fill(); } g.restore();
  }
  fill(g, GF.shawl, PAL.saffron, cw); fill(g, VF.head, FUR, cw); fill(g, VF.mask, PAL.paper, cw); fill(g, VF.goatee, PAL.beard, cw);
  if (cw) { g.save(); g.fillStyle = FUR; g.beginPath(); g.ellipse(36, -806, 15, 22, 0.2, 0, TAU); g.fill(); g.fillStyle = PAL.skin; g.beginPath(); g.ellipse(36, -806, 7, 12, 0.2, 0, TAU); g.fill();   // ear
    g.fillStyle = '#7A4A26'; g.beginPath(); g.ellipse(46, -452, 30, 24, 0.3, 0, TAU); g.fill(); g.fillStyle = PAL.leaf; for (let i = 0; i < 3; i++) { g.beginPath(); g.ellipse(36 + i * 10, -480, 6, 16, -0.4 + i * 0.4, 0, TAU); g.fill(); }   // herb pouch
    g.fillStyle = PAL.gold; g.beginPath(); g.moveTo(-46, -846); g.quadraticCurveTo(4, -870, 52, -846); g.lineTo(54, -828); g.quadraticCurveTo(4, -852, -46, -830); g.closePath(); g.fill();   // crown band
    g.beginPath(); g.moveTo(-6, -858); g.lineTo(6, -900); g.lineTo(18, -860); g.closePath(); g.fill(); g.restore(); }
  g.restore();
  const L = (k, n = 8) => clamp(line * n - k);
  const tr = ribEdges(TL, 30, 14); ink(g, tr.map((q) => q[0]), L(0.1), 4, 80, false); ink(g, tr.map((q) => q[1]), L(0.15), 4, 79, false);
  ink(g, VF.head, L(0), 5, 81); ink(g, VF.mask, L(0.4), 4.5, 82); ink(g, VF.goatee, L(0.8), 4, 83); ink(g, GF.torso, L(1.4), 5, 84); ink(g, GF.shawl, L(2), 4.5, 85);
  ink(g, GF.dhoti, L(2.6), 5.5, 86); ink(g, GF.legN, L(3.4), 4, 87); ink(g, GF.legF, L(3.6), 4, 88); ink(g, GF.foot1, L(3.9), 4, 89); ink(g, GF.foot2, L(4.1), 4, 90);
  const fr = ribEdges(GF.armF, 28, 20); ink(g, fr.map((q) => q[0]), L(4.4), 4, 91, false); ink(g, fr.map((q) => q[1]), L(4.5), 4, 92, false);
  if (L(4.8) > 0) { g.save(); g.globalAlpha *= L(4.8); g.strokeStyle = PAL.line; g.lineWidth = 3.5; g.beginPath(); g.ellipse(36, -806, 15, 22, 0.2, 0, TAU); g.stroke();
    g.beginPath(); g.moveTo(-46, -846); g.quadraticCurveTo(4, -870, 52, -846); g.lineTo(54, -828); g.quadraticCurveTo(4, -852, -46, -830); g.closePath(); g.stroke();
    g.beginPath(); g.moveTo(-6, -858); g.lineTo(6, -900); g.lineTo(18, -860); g.stroke(); g.beginPath(); g.ellipse(46, -452, 30, 24, 0.3, 0, TAU); g.stroke();
    g.fillStyle = PAL.gold; for (let i = 0; i < 9; i++) { const q = i / 8; g.beginPath(); g.arc(lerp(-30, 34, q), -712 + 22 * Math.sin(Math.PI * q), 6, 0, TAU); g.fill(); g.stroke(); }   // gold bead necklace
    g.restore(); }
  // near arm (fur ribbon + ink both sides), hand; optional mortar + pestle
  const trem = crush > 0 ? Math.round(Math.sin(step(t) * 17) * 1.5) * 4 * crush : 0, Hh = [H0[0], H0[1] + trem];
  const armPts = [S0, E0, Hh];
  if (colour > 0.72) { g.save(); g.fillStyle = FUR; g.fill(KIT.ribbon(KIT.densify(armPts, 6), (q) => 30 - q * 10)); g.beginPath(); g.arc(Hh[0], Hh[1], 18, 0, TAU); g.fill(); g.restore(); }
  const nr = ribEdges(armPts, 30, 20); ink(g, nr.map((q) => q[0]), L(5), 4, 93, false); ink(g, nr.map((q) => q[1]), L(5.2), 4, 94, false);
  if (L(5.5) > 0) { g.save(); g.globalAlpha *= L(5.5); g.strokeStyle = PAL.line; g.lineWidth = 4; g.beginPath(); g.arc(Hh[0], Hh[1], 18, 0, TAU); g.stroke();
    if (bowl > 0) { g.globalAlpha *= bowl; g.translate(Hh[0] - 10, Hh[1] - 14);                                   // stone mortar held in the palm
      g.fillStyle = PAL.ash; g.beginPath(); g.moveTo(-46, -20); g.quadraticCurveTo(-40, 26, 0, 30); g.quadraticCurveTo(40, 26, 46, -20); g.closePath(); g.fill(); g.stroke();
      g.fillStyle = PAL.leaf; g.beginPath(); g.ellipse(0, -20, 44, 9, 0, 0, TAU); g.fill(); g.stroke();
      const pb = crush > 0 ? Math.abs(Math.round(Math.sin(step(t) * 9) * 2)) * 10 * crush : 0;                       // the pestle works on twos
      g.fillStyle = '#6E655B'; g.save(); g.translate(8, -30 - pb); g.rotate(0.35); g.beginPath(); g.roundRect(-9, -70, 18, 80, 9); g.fill(); g.stroke(); g.restore(); }
    g.restore(); }
  // face: long eye, white brow, nostril, mouth (talk opens it on twos)
  const fd = L(6.5);
  if (fd > 0) { g.save(); g.globalAlpha *= fd; g.fillStyle = PAL.paper; g.beginPath(); g.moveTo(-50, -816); g.quadraticCurveTo(-32, -830, -12, -814); g.quadraticCurveTo(-32, -806, -50, -816); g.fill();
    g.strokeStyle = PAL.line; g.lineWidth = 3.5; g.stroke(); g.fillStyle = PAL.line; g.beginPath(); g.arc(-36, -816, 6, 0, TAU); g.fill();
    g.strokeStyle = PAL.beard; g.lineWidth = 9; g.lineCap = 'round'; g.beginPath(); g.moveTo(-54, -838); g.quadraticCurveTo(-30, -848, -6, -838); g.stroke();
    g.fillStyle = PAL.line; g.beginPath(); g.ellipse(-86, -794, 4, 6, 0.3, 0, TAU); g.fill();
    const mo = talk > 0 ? Math.abs(Math.round(Math.sin(step(t) * 11) * 2)) * 3 * talk : 0; g.strokeStyle = PAL.line; g.lineWidth = 3.5; g.beginPath(); g.moveTo(-86, -772); g.quadraticCurveTo(-72, -766 + mo, -56, -770); g.stroke();
    g.fillStyle = PAL.red; g.beginPath(); g.ellipse(-28, -846, 3.5, 7, 0, 0, TAU); g.fill(); g.restore(); }
  g.restore();
}
// a hand point in world space (for lines from his hand: the herb breath)
export function sushenaHand(x, y, s, face, arm, lean = 0) {
  const S0 = [-26, -690], ua = dirA(arm[0]), fa = dirA(arm[1]), H = [S0[0] + ua[0] * 150 + fa[0] * 135, S0[1] + ua[1] * 150 + fa[1] * 135 - 40];
  const m = new DOMMatrix().translate(x, y).scale(face > 0 ? -s : s, s).rotate(lean * 180 / Math.PI), p = m.transformPoint(new DOMPoint(H[0], H[1])); return [p.x, p.y];
}
// small vanara soldiers for the army rows: bust (tunic, round head, pale mask, ear, eye), a spear; bob on twos
export function troop(g, t, x, y, s, { seed = 0, face = 1, k = 1 } = {}) {
  if (k <= 0) return; const r = rng(seed * 7 + 3), bob = Math.round(Math.sin(step(t) * 3 + seed * 1.7) * 2) * 3, tunic = [PAL.saffron, PAL.blouse, PAL.sariB, PAL.gold][Math.floor(r() * 4)];
  g.save(); g.translate(x, y + bob); g.scale(face * s, s); g.globalAlpha *= k; g.strokeStyle = PAL.line; g.lineWidth = 4;
  g.fillStyle = PAL.trunk; g.fillRect(52, -250, 9, 260); g.fillStyle = PAL.gold; g.beginPath(); g.moveTo(46, -250); g.lineTo(56, -296); g.lineTo(66, -250); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = tunic; g.beginPath(); g.moveTo(-58, 0); g.quadraticCurveTo(-56, -84, 0, -96); g.quadraticCurveTo(56, -84, 58, 0); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = PAL.fur; g.beginPath(); g.arc(0, -140, 46, 0, TAU); g.fill(); g.stroke();
  g.beginPath(); g.ellipse(-40, -146, 11, 16, 0, 0, TAU); g.fill(); g.stroke();
  g.fillStyle = PAL.paper; g.beginPath(); g.ellipse(18, -126, 30, 22, 0, 0, TAU); g.fill(); g.stroke();
  g.fillStyle = PAL.line; g.beginPath(); g.arc(14, -156, 5, 0, TAU); g.fill(); g.beginPath(); g.arc(36, -130, 3.5, 0, TAU); g.fill();
  g.fillStyle = PAL.fur; g.beginPath(); g.ellipse(52, -60, 14, 14, 0, 0, TAU); g.fill(); g.stroke();                                      // fist on the spear
  g.restore();
}
// Lanka's golden wall with one arched gate (doors studded), crenellations, a tower; domes behind. Ground at y.
export function lankaWall(g, t, x0, x1, y, { gateX = null, h = 420, open = 0 } = {}) {
  g.save(); const top = y - h;
  for (let i = 0; i < 5; i++) { const dx = x0 + 60 + i * (x1 - x0 - 120) / 4, dh = 160 + 70 * ((i * 37) % 3);                         // domes behind the wall
    g.fillStyle = i % 2 ? PAL.sariB : PAL.goldDk; g.strokeStyle = PAL.line; g.lineWidth = 4;
    g.beginPath(); g.moveTo(dx - 70, top + 10); g.lineTo(dx - 70, top - dh + 60); g.quadraticCurveTo(dx - 70, top - dh - 30, dx, top - dh - 60); g.quadraticCurveTo(dx + 70, top - dh - 30, dx + 70, top - dh + 60); g.lineTo(dx + 70, top + 10); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = PAL.gold; g.fillRect(dx - 3, top - dh - 100, 6, 40); g.strokeRect(dx - 3, top - dh - 100, 6, 40); }
  g.fillStyle = PAL.gold; g.strokeStyle = PAL.line; g.lineWidth = 5; g.fillRect(x0, top, x1 - x0, h); g.strokeRect(x0, top, x1 - x0, h);
  for (let xx = x0; xx < x1; xx += 56) { g.fillRect(xx + 6, top - 36, 40, 38); g.strokeRect(xx + 6, top - 36, 40, 38); }                // merlons
  g.strokeStyle = 'rgba(23,17,12,0.35)'; g.lineWidth = 2.5; for (let yy = top + 46; yy < y; yy += 46) { g.beginPath(); g.moveTo(x0, yy); g.lineTo(x1, yy); g.stroke();
    for (let xx = x0 + ((yy / 46) % 2) * 45; xx < x1; xx += 90) { g.beginPath(); g.moveTo(xx, yy); g.lineTo(xx, yy - 46); g.stroke(); } }
  g.fillStyle = PAL.sariB; g.fillRect(x0, top + 24, x1 - x0, 22); g.fillStyle = PAL.paper; for (let xx = x0 + 14; xx < x1; xx += 28) { g.beginPath(); g.arc(xx, top + 35, 5, 0, TAU); g.fill(); }
  if (gateX != null) { const gw = 120, gh = h - 60;
    g.fillStyle = PAL.goldDk; g.strokeStyle = PAL.line; g.lineWidth = 5; g.beginPath(); g.rect(gateX - gw - 40, top - 90, 2 * gw + 80, h + 90); g.fill(); g.stroke();     // gate tower
    g.fillStyle = PAL.sariB; g.beginPath(); g.moveTo(gateX - gw - 60, top - 90); g.quadraticCurveTo(gateX, top - 230, gateX + gw + 60, top - 90); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = PAL.line; g.beginPath(); g.moveTo(gateX - gw, y); g.lineTo(gateX - gw, y - gh + gw); g.quadraticCurveTo(gateX - gw, y - gh - 20, gateX, y - gh - 40); g.quadraticCurveTo(gateX + gw, y - gh - 20, gateX + gw, y - gh + gw); g.lineTo(gateX + gw, y); g.closePath(); g.fill();
    for (const sd of [-1, 1]) { const ow = gw * (1 - 0.5 * open); g.fillStyle = '#6B3A1E'; g.beginPath(); g.rect(gateX + (sd < 0 ? -gw : gw - ow) + sd * 4, y - gh + 40, ow - 8, gh - 40); g.fill(); g.stroke();
      g.fillStyle = PAL.gold; for (let r2 = 0; r2 < 6; r2++) for (let c2 = 0; c2 < 3; c2++) { g.beginPath(); g.arc(gateX + (sd < 0 ? -gw + 24 : gw - ow + 16) + c2 * (ow - 40) / 2 + sd * 4, y - gh + 80 + r2 * (gh - 120) / 5, 5, 0, TAU); g.fill(); } }
    g.fillStyle = PAL.gold; g.fillRect(gateX - 3, top - 300, 6, 80); g.fillStyle = PAL.saffron; const fl = Math.round(Math.sin(step(t) * 4) * 2) * 6;
    g.beginPath(); g.moveTo(gateX + 3, top - 300); g.lineTo(gateX + 80, top - 284 + fl); g.lineTo(gateX + 3, top - 262); g.closePath(); g.fill(); g.strokeStyle = PAL.line; g.lineWidth = 3; g.stroke(); }
  g.restore();
}
// Varuna (a god): never a figure. A flat water disc: wave scallops, an incised ring of rays, carved dots; a thin stream comes down from it.
export function varunaDisc(g, t, x, y, k, { r = 110, to = null } = {}) {
  if (k <= 0) return; const e = eio(k); g.save(); g.globalAlpha *= clamp(k * 2);
  if (to) { const pts = []; for (let i = 0; i <= 20; i++) { const q = i / 20; pts.push([lerp(x, to[0], q) + 18 * Math.sin(q * 9 + step(t) * 3), lerp(y + r, to[1], q)]); }
    P.brush(g, pts, { w: 7, tone: 1, dry: 0.2, seed: 120, reveal: clamp(k * 1.6 - 0.6), bristles: 5, col: P.hex(PAL.water), head: 0.05, tail: 0.2 }); }
  g.translate(x, y); g.scale(e, e); g.rotate(step(t) * 0.2);
  g.fillStyle = PAL.paper; for (let i = 0; i < 18; i++) { const an = i / 18 * TAU; g.beginPath(); g.moveTo(Math.cos(an - 0.08) * r, Math.sin(an - 0.08) * r); g.lineTo(Math.cos(an) * (r + 30), Math.sin(an) * (r + 30)); g.lineTo(Math.cos(an + 0.08) * r, Math.sin(an + 0.08) * r); g.fill(); }
  g.fillStyle = PAL.water; g.strokeStyle = PAL.line; g.lineWidth = 4; g.beginPath(); g.arc(0, 0, r, 0, TAU); g.fill(); g.stroke();
  g.save(); g.beginPath(); g.arc(0, 0, r - 8, 0, TAU); g.clip(); g.strokeStyle = PAL.paper; g.lineWidth = 4;
  for (let row = -3; row <= 3; row++) { g.beginPath(); for (let xx = -r; xx <= r; xx += 30) { g.moveTo(xx, row * 30); g.arc(xx + 15, row * 30, 15, Math.PI, 0); } g.stroke(); } g.restore();
  g.fillStyle = PAL.waterDk; for (let i = 0; i < 16; i++) { const an = i / 16 * TAU; g.beginPath(); g.arc(Math.cos(an) * (r - 14), Math.sin(an) * (r - 14), 4, 0, TAU); g.fill(); }
  g.restore();
}
// Ravana (mortal, drawn): ten crowned heads in a fan, olive-green skin, red dhoti; arm throws the spear. Facing LEFT; face 1 flips right.
export const RARM = { rest: [1.45, 1.1], back: [-1.3, -2.2], throw: [0.05, -0.1] };
export function ravana(g, t, x, y, s, { face = -1, arm = RARM.rest, line = 1, lean = 0 } = {}) {
  g.save(); g.translate(x, y); g.scale(face > 0 ? -s : s, s); g.rotate(lean);
  const SK = PAL.rakshasa, S0 = [-26, -690], ua = dirA(arm[0]), fa = dirA(arm[1]), E0 = [S0[0] + ua[0] * 150, S0[1] + ua[1] * 150], H0 = [E0[0] + fa[0] * 135, E0[1] + fa[1] * 135];
  const head = (hx, hy, sc, seed) => { g.save(); g.translate(hx, -800 + hy); g.scale(sc, sc); g.translate(0, 800);
    fill(g, GF.face, SK, 1); ink(g, GF.face, clamp(line * 2), 4.5 / sc, seed);
    g.fillStyle = PAL.line; g.beginPath(); g.moveTo(-58, -770); g.quadraticCurveTo(-36, -756, -14, -770); g.quadraticCurveTo(-30, -762, -58, -770); g.fill();      // moustache
    g.fillStyle = PAL.paper; g.beginPath(); g.moveTo(-42, -818); g.quadraticCurveTo(-22, -832, -2, -815); g.quadraticCurveTo(-22, -808, -42, -818); g.fill(); g.strokeStyle = PAL.line; g.lineWidth = 3; g.stroke();
    g.fillStyle = PAL.line; g.beginPath(); g.arc(-28, -818, 5.5, 0, TAU); g.fill();
    g.fillStyle = PAL.gold; g.strokeStyle = PAL.line; g.lineWidth = 3.5; g.beginPath(); g.moveTo(-40, -846); g.lineTo(-30, -900); g.lineTo(-10, -880); g.lineTo(6, -930); g.lineTo(22, -880); g.lineTo(40, -900); g.lineTo(44, -846); g.closePath(); g.fill(); g.stroke(); g.restore(); };
  for (let i = 4; i >= 1; i--) for (const sd of [1, -1]) { if (sd < 0 && i === 4) continue; head(sd * i * 50 - 6, -30 + i * 10, 0.6, 140 + i * 2 + (sd > 0 ? 0 : 1)); }
  fill(g, GF.legN, SK, 1); fill(g, GF.legF, SK, 1); fill(g, GF.foot1, SK, 1); fill(g, GF.foot2, SK, 1); fill(g, GF.torso, SK, 1); fill(g, GF.dhoti, PAL.red, 1); fill(g, GF.shawl, PAL.gold, 1);
  g.save(); g.clip(smooth(GF.dhoti)); g.fillStyle = PAL.gold; g.fillRect(-90, -262, 180, 30); g.restore();
  for (const p of [GF.legN, GF.legF, GF.foot1, GF.foot2, GF.torso, GF.dhoti, GF.shawl]) ink(g, p, line, 4.5, 150);
  head(0, 0, 1, 160);
  const armPts = [S0, E0, H0]; g.fillStyle = SK; g.fill(KIT.ribbon(KIT.densify(armPts, 6), (q) => 30 - q * 10)); g.beginPath(); g.arc(H0[0], H0[1], 18, 0, TAU); g.fill();
  const nr = ribEdges(armPts, 30, 20); ink(g, nr.map((q) => q[0]), line, 4, 161, false); ink(g, nr.map((q) => q[1]), line, 4, 162, false);
  g.strokeStyle = PAL.line; g.lineWidth = 4; g.beginPath(); g.arc(H0[0], H0[1], 18, 0, TAU); g.stroke();
  g.restore();
  const m = new DOMMatrix().translate(x, y).scale(face > 0 ? -s : s, s).rotate(lean * 180 / Math.PI), f = m.transformPoint(new DOMPoint(H0[0], H0[1])); return [f.x, f.y];
}
// Ravana's spear (Maya-made): gold shaft, flame-shaped blade. Drawn from p (butt) pointing along angle ang.
export function spear(g, x, y, ang, s = 1) {
  g.save(); g.translate(x, y); g.rotate(ang); g.scale(s, s); g.strokeStyle = PAL.line; g.lineWidth = 4;
  g.fillStyle = PAL.goldDk; g.fillRect(-260, -6, 260, 12); g.strokeRect(-260, -6, 260, 12);
  g.fillStyle = PAL.gold; g.beginPath(); g.moveTo(0, -18); g.quadraticCurveTo(50, -26, 96, 0); g.quadraticCurveTo(50, 26, 0, 18); g.quadraticCurveTo(14, 0, 0, -18); g.fill(); g.stroke();
  g.fillStyle = PAL.red; g.beginPath(); g.moveTo(10, -6); g.quadraticCurveTo(40, -8, 60, 0); g.quadraticCurveTo(40, 8, 10, 6); g.fill(); g.restore();
}
// a folk mountain peak (lobed rock, green bands) with herb plants whose flowers blink on twos; base broken (jagged) when lifted.
// Local: base centre at 0,0, top at about -420*s. glint 0..1 makes the four herb kinds blink.
export function peak(g, t, x, y, s, { glint = 0, broken = false, herbs = true } = {}) {
  g.save(); g.translate(x, y); g.scale(s, s); g.strokeStyle = PAL.line; g.lineWidth = 5;
  const lobes = [[-170, -60, 110], [170, -60, 110], [-90, -170, 120], [90, -170, 120], [0, -280, 130], [-40, -380, 80], [50, -360, 70]];
  const base = broken ? [[-260, 0], [-200, 24], [-140, 6], [-80, 30], [-20, 8], [40, 34], [110, 6], [170, 28], [260, 0]] : [[-280, 0], [280, 0]];
  const M = new Path2D(); for (const [lx, ly, lr] of lobes) { M.moveTo(lx + lr, ly); M.arc(lx, ly, lr, 0, TAU); }
  M.moveTo(-270, 0); M.lineTo(-250, -150); M.lineTo(250, -150); M.lineTo(270, 0); for (let i = base.length - 1; i >= 0; i--) M.lineTo(base[i][0], base[i][1]); M.closePath();
  g.fillStyle = PAL.stone; g.fill(M);
  g.save(); g.clip(M); for (const [lx, ly, lr] of lobes) { g.fillStyle = PAL.leafDk; g.beginPath(); g.arc(lx, ly - lr * 0.15, lr * 0.9, Math.PI * 1.05, Math.PI * 1.95); g.fill(); } g.restore();
  g.beginPath(); for (let i = 0; i < base.length; i++) (i ? g.lineTo : g.moveTo).call(g, base[i][0], base[i][1]); g.stroke();
  for (const [lx, ly, lr] of lobes) { g.beginPath(); g.arc(lx, ly, lr, Math.PI * 0.95, Math.PI * 2.05); g.stroke(); }
  const r = rng(77), st = Math.floor(step(t) * 4), kinds = [PAL.red, PAL.gold, PAL.paper, PAL.water];
  for (let i = 0; i < (herbs ? 26 : 0); i++) { const px = -220 + r() * 440, py = -40 - r() * 320, kd = i % 4;
    if (Math.abs(px) > 250 - (-py) * 0.3) continue;
    g.strokeStyle = PAL.leafDk; g.lineWidth = 3; g.beginPath(); g.moveTo(px, py + 20); g.lineTo(px, py); g.stroke();
    P.leaf(g, px - 4, py + 14, -2.3, 22, 5, 0.9, P.hex(PAL.leaf)); P.leaf(g, px + 4, py + 14, -0.8, 22, 5, 0.9, P.hex(PAL.leaf));
    const on = glint > 0 && (st + i) % 3 === 0; g.fillStyle = kinds[kd]; g.beginPath(); g.arc(px, py - 4, on ? 9 : 7, 0, TAU); g.fill(); g.strokeStyle = PAL.line; g.lineWidth = 2.5; g.stroke();
    if (on) { g.globalAlpha *= glint; g.strokeStyle = PAL.paper; g.lineWidth = 3; for (let j = 0; j < 4; j++) { const an = j * Math.PI / 2 + 0.4; g.beginPath(); g.moveTo(px + Math.cos(an) * 13, py - 4 + Math.sin(an) * 13); g.lineTo(px + Math.cos(an) * 21, py - 4 + Math.sin(an) * 21); g.stroke(); } g.globalAlpha /= glint; } }
  g.restore();
}
// a raised rock terrace (a flat-topped ledge) standing on the ground line behind the foreground: lets a figure stand BEHIND another
// (depth by height, the folk way). x = centre, top = y of the flat top, w = width of the top.
export function ledge(g, t, x, top, w) {
  const b = GY + 20, h = b - top, L = x - w / 2, R = x + w / 2;
  const S = [[L - 112, b], [L - 86, top + h * 0.6], [L - 62, top + h * 0.26], [L - 18, top + 10], [L + 50, top + 1], [x, top], [R - 50, top + 1], [R + 18, top + 10],
    [R + 62, top + h * 0.26], [R + 86, top + h * 0.6], [R + 112, b]];
  const M = smooth(S, false); M.closePath();
  g.save(); g.clip(M); g.drawImage(P.texture('gr_stone', PAL.stone, { scale: 0.004, amt: 18, grain: 12, dark: PAL.goldDk, seed: 8 }), 0, 0);   // grained stone, never a flat wash
  g.fillStyle = PAL.goldDk; g.globalAlpha *= 0.8; g.beginPath(); g.ellipse(x, b + h * 0.2, w * 0.95, h * 0.62, 0, 0, TAU); g.fill(); g.globalAlpha /= 0.8;            // the shaded foot of the rock
  g.strokeStyle = PAL.line; g.lineWidth = 3.4; const r = rng(31);
  for (let i = 0; i < 6; i++) { const cx = L - 30 + (i % 3) * (w + 60) / 2.4 + r() * 30, cy = top + 40 + Math.floor(i / 3) * h * 0.34 + r() * 20, rr = 26 + r() * 18;   // incised folk rock curls
    g.beginPath(); g.arc(cx, cy, rr, Math.PI * 1.1, Math.PI * 1.9); g.stroke(); g.beginPath(); g.arc(cx, cy, rr * 0.55, Math.PI * 1.15, Math.PI * 1.85); g.stroke(); }
  g.restore();
  g.save(); g.strokeStyle = PAL.line; g.lineWidth = 4.5; g.stroke(smooth(S, false)); const st = step(t), q = rng(9);
  for (let i = 0; i < 9; i++) { const xx = L - 10 + q() * (w + 20), a = -Math.PI / 2 + (q() - 0.5) * 0.7 + 0.07 * Math.sin(st * 2 + i);
    P.leaf(g, xx, top + 6 + Math.abs(xx - x) / w * 14, a, 20 + q() * 18, 4, 0.9, P.hex(i % 2 ? PAL.leaf : PAL.gold)); }
  g.restore();
}
// one of the four herbs on a small palm-leaf roundel (6.101: vishalyakarani, savarnyakarani, sanjivakarani, sandhani)
export function herbIcon(g, t, x, y, kind, k) {
  if (k <= 0) return; const e = eio(k), col = [PAL.red, PAL.gold, PAL.paper, PAL.water][kind];
  g.save(); g.translate(x, y + (1 - e) * 30); g.scale(0.7 + 0.3 * e, 0.7 + 0.3 * e); g.globalAlpha *= clamp(k * 2);
  g.fillStyle = PAL.leafPale; g.strokeStyle = PAL.line; g.lineWidth = 4; g.beginPath(); g.arc(0, 0, 62, 0, TAU); g.fill(); g.stroke();
  g.strokeStyle = PAL.leafDk; g.lineWidth = 4; g.beginPath(); g.moveTo(0, 40); g.lineTo(0, -12); g.stroke();
  for (const [a2, L2] of [[-2.4, 30], [-0.7, 30], [-2.0, 22], [-1.1, 22]]) P.leaf(g, 0, 26, a2, L2, 6, 1, P.hex(PAL.leaf));
  g.fillStyle = col; g.strokeStyle = PAL.line; g.lineWidth = 3;
  if (kind === 0) for (let i = 0; i < 5; i++) { const an = i / 5 * TAU; g.beginPath(); g.ellipse(Math.cos(an) * 10, -22 + Math.sin(an) * 10, 9, 6, an, 0, TAU); g.fill(); g.stroke(); }
  else if (kind === 1) { g.beginPath(); g.arc(0, -24, 14, 0, TAU); g.fill(); g.stroke(); g.beginPath(); g.arc(0, -24, 5, 0, TAU); g.fillStyle = PAL.saffron; g.fill(); }
  else if (kind === 2) { g.beginPath(); for (let i = 0; i < 10; i++) { const an = i / 10 * TAU, rr = i % 2 ? 7 : 17; g.lineTo(Math.cos(an) * rr, -24 + Math.sin(an) * rr); } g.closePath(); g.fill(); g.stroke(); }
  else { for (const dx of [-12, 0, 12]) { g.beginPath(); g.arc(dx, -22 - (dx ? 0 : 8), 7, 0, TAU); g.fill(); g.stroke(); } }
  g.restore();
}
// folk cloud: paper lobes with an ink scallop and inner curls
export function cloudP(g, x, y, s) {
  g.save(); g.translate(x, y); g.scale(s, s); g.fillStyle = PAL.paper; g.strokeStyle = PAL.line; g.lineWidth = 4;
  const L = [[-90, 0, 46], [-40, -26, 58], [26, -30, 54], [84, -4, 44], [20, 14, 50], [-44, 14, 48]];
  g.beginPath(); for (const [lx, ly, lr] of L) { g.moveTo(lx + lr, ly); g.arc(lx, ly, lr, 0, TAU); } g.fill();
  for (const [lx, ly, lr] of L) { g.beginPath(); g.arc(lx, ly, lr, Math.PI * 0.9, Math.PI * 2.1); g.stroke(); }
  g.lineWidth = 3; for (const [lx, ly] of [[-40, -20], [26, -24]]) { g.beginPath(); g.arc(lx, ly, 14, Math.PI, Math.PI * 2.4); g.stroke(); }
  g.restore();
}
// the herb's breath: a green folk curl from the mortar to his nose; reveal 0..1, a 0..1
export function breathLine(g, t, f, to, reveal, a = 1) {
  if (reveal <= 0 || a <= 0) return; const pts = [];
  for (let i = 0; i <= 28; i++) { const q = i / 28; pts.push([lerp(f[0], to[0], q) + 30 * Math.sin(q * Math.PI * 2.5 + step(t) * 2), lerp(f[1], to[1], q) - 90 * Math.sin(Math.PI * q)]); }
  g.save(); g.globalAlpha *= a; P.brush(g, pts, { w: 10, tone: 1, dry: 0.25, seed: 130, reveal, bristles: 6, col: P.hex(PAL.herb), head: 0.05, tail: 0.25 }); g.restore();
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
