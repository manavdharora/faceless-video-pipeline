// Day 7 deity kit (owner feedback, 2 Dec 2026: "the deities are the characters that should be the most detailed and fleshed out").
// Rama, Lakshmana and Hanuman are full Pattachitra figures: body, costume, jewellery, weapons, and a DESIGNED LIGHT-DISC FACE under the
// crown (layered flat rings, petal rays, warm gold-cream core, thin ink outline) with a lotus prabhamandala behind. No eyes, nose or
// mouth, ever (channel rule: deities only in light form). Same material as Sushena (src/patta.js): one self-writing ink line, flat colour
// floods, motif bands. No gradients, no blur, no glow.
// Odisha conventions: Rama blue (one teal-blue), yellow pitambara, tall crown with lotus finial and peacock-eye fan, Kodanda + quiver,
// vaijayanti garland. Lakshmana fair gold, saffron dhoti with a red border, smaller crown, bow + quiver, green diagonal sash. Hanuman
// vermilion, gold langot, kirita crown, gada, long curling tail with a tuft. style 'puppet' turns any of them into a translucent
// cut-leather shadow puppet (Tholu Bommalata) with perforations and joint rivets (the shadow-screen telling).
// A small forward-kinematics rig: one drawing serves every pose (stand, struck, lying, sit-up, kneel, leap, flight).
// Local units: feet at 0,0, facing RIGHT (+x), ~1000 tall to the crown tip. Pure function of film time t (frame-exact capture).
import { PAL, ink, smooth, ribEdges, step } from './patta.js';
const KIT = window.KIT, { clamp, lerp } = window.U, TAU = Math.PI * 2;
// deity gold / fair skin sit just under value 0.9 so flat gold never reads as a glowing core (frame_lint halo gate)
const DG = '#DEB046';

const SEG = { thigh: 238, shin: 222, up: 150, fore: 132, torso: 252, neck: 22, R: 70 };
// limb profiles [q, width] along the centre line: thigh to calf to ankle, shoulder to elbow to wrist (Pattachitra: full thigh, shaped calf)
const LEGW = [[0, 74], [0.42, 52], [0.5, 44], [0.64, 50], [0.86, 34], [1, 30]], ARMW = [[0, 46], [0.3, 40], [0.52, 31], [0.66, 33], [1, 24]];
const prof = (W) => (q) => { for (let i = 1; i < W.length; i++) if (q <= W[i][0]) return lerp(W[i - 1][1], W[i][1], (q - W[i - 1][0]) / (W[i][0] - W[i - 1][0])); return W[W.length - 1][1]; };
const edges = (D, wf) => D.map((p, i) => { const a = D[Math.max(0, i - 1)], b = D[Math.min(D.length - 1, i + 1)], d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, hw = wf(i / (D.length - 1)) / 2;
  return [[p[0] - (b[1] - a[1]) / d * hw, p[1] + (b[0] - a[0]) / d * hw], [p[0] + (b[1] - a[1]) / d * hw, p[1] - (b[0] - a[0]) / d * hw]]; });
export const HIPY = -(SEG.thigh + SEG.shin + 14);
const V = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k];
const tdir = (a) => [Math.sin(a), -Math.cos(a)];                  // torso / head axis: 0 = up, + = leaning forward
const adir = (a) => [Math.cos(a), Math.sin(a)];                   // arms, bow, gada: 0 = forward, + = down
const ldir = (a) => [Math.sin(a), Math.cos(a)];                   // legs: 0 = down, + = forward
const PI = Math.PI;

export const CHAR = {
  // Parashurama (Bala 1.74.18: जटामण्डलधारिणम्, matted hair; the parashu on his shoulder; "ज्वलन्तमिव तेजोभिः", blazing): light-disc face like
  // every avatar, ascetic's ochre and deer-skin, rudraksha, a matted-hair crown (no gold), the axe in the gada slot.
  parashurama: { skin: '#D08A3C', skinDk: '#A9692A', dhoti: '#C8642A', dhotiB: '#7A3A14', motif: '#F2E6CC', scarf: '#B8873E', scarfB: '#7A3A14',
    ring: '#E8542A', crown: 'jata', hair: true, bow: 0, quiver: false, garland: false, gada: true, axe: true, jewel: '#7A3A14', haloDot: '#E8542A', fan: false },
  rama: { skin: '#2F7B9C', skinDk: '#215B75', dhoti: DG, dhotiB: '#C8352B', motif: '#C8352B', scarf: '#E58A2A', scarfB: DG,
    ring: '#2F7B9C', crown: 'tall', hair: true, bow: 560, quiver: true, garland: true, jewel: '#C8352B', haloDot: '#2E6F68', fan: true },
  lakshmana: { skin: '#E4BD66', skinDk: '#CFA04E', dhoti: '#E58A2A', dhotiB: '#9E2420', motif: '#F2E6CC', scarf: '#2E6F68', scarfB: DG,
    ring: '#E58A2A', crown: 'mid', hair: true, bow: 500, quiver: true, garland: false, sash: '#2E6F68', jewel: '#2E6F68', haloDot: '#9E2420', fan: false },
  hanuman: { skin: '#E2622C', skinDk: '#B4461C', dhoti: DG, dhotiB: '#C8352B', motif: '#C8352B', scarf: null,
    ring: '#D2482A', crown: 'kirita', hair: false, langot: true, tail: true, gada: true, jewel: '#2E6F68', haloDot: '#9E2420', fan: false },
};
// Tholu Bommalata leather: translucent dyed hide on the lit screen (warm, light shows through), dark cut edges, light through perforations
const PUP = { line: '#3A1A0A', hole: '#FFE7B0', map: { '#E2622C': '#C9512A', '#B4461C': '#9E3A1C', [DG]: '#E0A63A', '#C8352B': '#8E2A1A',
  '#2E6F68': '#3E6A4A', '#B07A22': '#9A6420', '#F2E6CC': '#F4D9A0', '#17110C': '#3A1A0A', '#E58A2A': '#D4802C' } };

// ---------------- poses (facing right). hip: pelvis point; torso/head rad; arms [upper, fore] absolute; legs [thigh, shin] absolute ----
// bow / gada: the weapon's axis angle in the hand (adir); tail: Hanuman's tail points from its root, figure frame
const TAIL_UP = [[0, 0], [-70, -10], [-128, -90], [-150, -220], [-128, -360], [-74, -440], [-22, -432], [-14, -380], [-46, -356]];
const TAIL_FLY = [[0, 0], [-90, 30], [-190, 36], [-280, -10], [-330, -96], [-300, -170], [-246, -176], [-226, -130], [-252, -104]];
export const POSE = {
  stand: { hip: [0, HIPY], torso: 0, head: 0, armN: [1.22, 0.12], armF: [1.5, 1.22], legN: [0.08, 0.03], legF: [-0.1, -0.06], bow: -PI / 2, gada: -PI / 2 - 0.5 },
  struck: { hip: [-36, HIPY + 14], torso: -0.42, head: -0.38, armN: [-0.15, -0.55], armF: [0.35, -0.25], legN: [0.32, 0.16], legF: [-0.16, -0.04], bow: -PI / 2 - 0.7, gada: -PI / 2 },
  lie: { hip: [0, -50], torso: -PI / 2, head: 0.42, armN: [0.06, 0.03], armF: [-0.04, -0.02], legN: [PI / 2 + 0.78, PI / 2 - 0.78], legF: [PI / 2 + 0.42, PI / 2 - 0.42], bow: PI, gada: PI },
  sit: { hip: [0, -50], torso: 0.12, head: 0.08, armN: [1.85, 1.62], armF: [1.2, 0.5], legN: [PI / 2 + 0.5, PI / 2 - 0.9], legF: [PI / 2 + 0.4, PI / 2 - 0.8], bow: PI, gada: PI },   // knees up: keeps his feet clear of Sushena
  kneel: { hip: [0, -252], torso: 0.16, head: 0.02, armN: [0.95, 0.35], armF: [1.4, 1.0], legN: [1.52, -0.04], legF: [0.12, -1.45], bow: -PI / 2 - 0.1, gada: -PI / 2 },
  // Hanuman
  hStand: { hip: [0, HIPY], ground: true, torso: 0.04, head: -0.04, armN: [1.15, -1.25], armF: [1.55, 1.3], legN: [0.36, -0.06], legF: [-0.22, 0.02], gada: -PI / 2 - 1.0, gh: 'N', tail: TAIL_UP },
  hOrder: { hip: [0, HIPY], ground: true, torso: 0.08, head: 0.1, armN: [0.2, 2.46], armF: [1.28, 0.62], legN: [0.3, -0.04], legF: [-0.2, 0.0], gada: -PI / 2 + 0.05, tail: TAIL_UP },
  hCrouch: { hip: [-10, -370], torso: 0.55, head: -0.25, armN: [2.3, 2.0], armF: [2.1, 1.7], legN: [0.95, -0.38], legF: [0.62, -0.72], gada: PI + 0.5, tail: TAIL_UP },
  hLeap: { hip: [0, HIPY], torso: 0.95, head: -0.38, armF: [-0.9, -1.1], armN: [2.2, 2.4], legN: [-0.55, -1.2], legF: [-0.95, -0.85], gada: 2.55, gh: 'N', carry: true, tail: TAIL_FLY },
  hFly: { hip: [0, HIPY], torso: 1.36, head: -0.72, armF: [-1.42, -1.56], armN: [2.7, 2.85], legN: [-1.2, -1.8], legF: [-1.48, -1.42], gada: 2.95, gh: 'N', carry: true, tail: TAIL_FLY },
};
export function mixPose(a, b, k) {
  if (k <= 0) return a; if (k >= 1) return b; const o = {};
  for (const key of new Set([...Object.keys(a), ...Object.keys(b)])) {
    const x = a[key] ?? b[key], y = b[key] ?? a[key];
    if (Array.isArray(x) && Array.isArray(x[0])) o[key] = x.map((p, i) => [lerp(p[0], y[i][0], k), lerp(p[1], y[i][1], k)]);
    else if (Array.isArray(x)) o[key] = x.map((v, i) => lerp(v, y[i], k)); else if (typeof x === 'number') o[key] = lerp(x, y, k); else o[key] = k < 0.5 ? x : y;
  }
  return o;
}
// a whole-figure rotation r (canvas sense, about the feet) expressed in pose terms, so the ground contact can be blended afterwards
export function rotPose(p, r, lift = 0) {
  const c = Math.cos(r), s = Math.sin(r), [hx, hy] = p.hip;
  return { ...p, hip: [hx * c - hy * s, hx * s + hy * c - lift], torso: p.torso + r, armN: p.armN.map((v) => v + r), armF: p.armF.map((v) => v + r),
    legN: p.legN.map((v) => v - r), legF: p.legF.map((v) => v - r), bow: (p.bow ?? -PI / 2) + r, gada: (p.gada ?? -PI / 2) + r };
}

// ---------------- forward kinematics ----------------
export function joints(p) {
  if (p.ground) { const J0 = joints({ ...p, ground: false }), lo = Math.max(J0.lN.A[1] + J0.lN.sd[1] * 15, J0.lF.A[1] + J0.lF.sd[1] * 15); return joints({ ...p, ground: false, hip: [p.hip[0], p.hip[1] - lo] }); }
  const H = p.hip, td = tdir(p.torso), tn = [-td[1], td[0]], N = V(H, td, SEG.torso);
  const hd = tdir(p.torso + p.head), C = V(N, hd, SEG.neck + SEG.R);
  const Sn = V(V(N, td, -26), tn, -6), Sf = V(V(N, td, -30), tn, 10);
  const arm = (S, a) => { const E = V(S, adir(a[0]), SEG.up), Wr = V(E, adir(a[1]), SEG.fore); return { S, E, W: Wr, h: V(Wr, adir(a[1]), 13) }; };
  const leg = (Hp, l) => { const K = V(Hp, ldir(l[0]), SEG.thigh), A = V(K, ldir(l[1]), SEG.shin); return { H: Hp, K, A, sd: ldir(l[1]), fd: [Math.cos(l[1]), -Math.sin(l[1])] }; };
  return { H, td, tn, N, hd, C, aN: arm(Sn, p.armN), aF: arm(Sf, p.armF), lN: leg(V(H, tn, -4), p.legN), lF: leg(V(H, tn, 9), p.legF) };
}
const toWorld = (x, y, s, face, rot, origin, p) => { const q = origin ? [p[0] - origin[0], p[1] - origin[1]] : p, c = Math.cos(rot), sn = Math.sin(rot);
  const r = [q[0] * c - q[1] * sn, q[0] * sn + q[1] * c]; return [x + face * s * r[0], y + s * r[1]]; };
// world-space helpers for the shots (boxes, breath target, the carried load)
export function deityHead(x, y, s, { pose = POSE.stand, face = 1, rot = 0, origin = null, who = 'rama' } = {}) {
  const J = joints(pose), c = toWorld(x, y, s, face, rot, origin, J.C), up = toWorld(x, y, s, face, rot, origin, V(J.C, J.hd, SEG.R + (who === 'rama' ? 128 : 100)));
  const r = 128 * s, xs = [c[0] - r, c[0] + r, up[0] - 24 * s, up[0] + 24 * s], ys = [c[1] - r, c[1] + r, up[1] - 10 * s];
  return { c, r, box: [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)] };
}
export const deityNose = (x, y, s, o = {}) => { const J = joints(o.pose || POSE.stand), hn = [-J.hd[1], J.hd[0]]; return toWorld(x, y, s, o.face ?? 1, o.rot || 0, o.origin, V(J.C, hn, SEG.R * 0.95)); };
export const palmOf = (pose) => { const J = joints(pose), A = pose.carry ? J.aF : J.aN, fa = pose.carry ? pose.armF[1] : pose.armN[1]; return V(A.h, adir(fa), 24); };
export const handOf = (x, y, s, o = {}) => { const J = joints(o.pose || POSE.stand); return toWorld(x, y, s, o.face ?? 1, o.rot || 0, o.origin, J.aN.h); };

// ---------------- offscreen for fades (a detailed figure must fade as one sheet, not as see-through overlapping parts) ----------------
let OFF = null;
function sheet(g, a, fn) {
  if (a >= 1) { fn(g); return; } if (a <= 0) return;
  if (!OFF) { OFF = document.createElement('canvas'); }
  if (OFF.width !== g.canvas.width || OFF.height !== g.canvas.height) { OFF.width = g.canvas.width; OFF.height = g.canvas.height; }
  const o = OFF.getContext('2d'); o.setTransform(1, 0, 0, 1, 0, 0); o.clearRect(0, 0, OFF.width, OFF.height); o.setTransform(g.getTransform()); o.globalAlpha = 1;
  fn(o); g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha *= a; g.drawImage(OFF, 0, 0); g.restore();
}

// ---------------- the light disc (face) and the prabhamandala (halo): flat painted rings, no blur ----------------
function faceDisc(g, t, R, C, pup, seed) {
  const L = pup ? PUP.line : PAL.line, gold = pup ? '#E8A040' : DG, saff = pup ? '#D4802C' : C.ring, core = pup ? '#FFE3A0' : '#F1E2B8', cream = pup ? '#FFF0C8' : PAL.paper;
  g.save(); g.rotate(step(t) * 0.25 + seed);                                     // the ray ring turns on twos
  g.fillStyle = gold; g.strokeStyle = L; g.lineWidth = 2.2;
  for (let i = 0; i < 20; i++) { const an = i / 20 * TAU, a2 = an + TAU / 40; g.beginPath(); g.moveTo(Math.cos(an - 0.1) * R * 0.96, Math.sin(an - 0.1) * R * 0.96);
    g.lineTo(Math.cos(an) * R * 1.24, Math.sin(an) * R * 1.24); g.lineTo(Math.cos(an + 0.1) * R * 0.96, Math.sin(an + 0.1) * R * 0.96); g.closePath(); g.fill(); g.stroke();
    g.beginPath(); g.arc(Math.cos(a2) * R * 1.1, Math.sin(a2) * R * 1.1, R * 0.045, 0, TAU); g.fill(); }
  g.restore();
  g.fillStyle = saff; g.beginPath(); g.arc(0, 0, R, 0, TAU); g.fill();
  g.fillStyle = cream; for (let i = 0; i < 14; i++) { const an = i / 14 * TAU; g.beginPath(); g.arc(Math.cos(an) * R * 0.9, Math.sin(an) * R * 0.9, R * 0.055, 0, TAU); g.fill(); }
  g.fillStyle = gold; g.beginPath(); g.arc(0, 0, R * 0.79, 0, TAU); g.fill();
  g.save(); g.rotate(-step(t) * 0.15 - seed);                                    // twelve small lotus petals on the gold band
  for (let i = 0; i < 12; i++) { const an = i / 12 * TAU; g.save(); g.rotate(an); g.fillStyle = cream; g.beginPath(); g.moveTo(R * 0.6, 0);
    g.quadraticCurveTo(R * 0.69, -R * 0.09, R * 0.77, 0); g.quadraticCurveTo(R * 0.69, R * 0.09, R * 0.6, 0); g.fill(); g.strokeStyle = L; g.lineWidth = 1.4; g.stroke(); g.restore(); }
  g.restore();
  g.strokeStyle = L; g.lineWidth = 2; g.beginPath(); g.arc(0, 0, R * 0.79, 0, TAU); g.stroke();
  g.fillStyle = core; g.beginPath(); g.arc(0, 0, R * 0.58, 0, TAU); g.fill(); g.lineWidth = 2.4; g.stroke();
  g.strokeStyle = gold; g.lineWidth = 2; for (let i = 0; i < 8; i++) { const an = i / 8 * TAU; g.save(); g.rotate(an); g.beginPath(); g.moveTo(R * 0.1, 0);   // fine eight-petal rosette in the core
    g.quadraticCurveTo(R * 0.28, -R * 0.13, R * 0.46, 0); g.quadraticCurveTo(R * 0.28, R * 0.13, R * 0.1, 0); g.stroke(); g.restore(); }
  g.fillStyle = gold; g.beginPath(); g.arc(0, 0, R * 0.1, 0, TAU); g.fill();
}
function halo(g, t, Rr, pup, dot, seed) {                                       // lotus prabhamandala: petal ring + carved-dot band
  g.save(); g.rotate(-step(t) * 0.12 + seed);
  const L = pup ? PUP.line : PAL.line, gold = pup ? '#B8702A' : DG, band = pup ? '#7A3A14' : PAL.goldDk;
  for (let i = 0; i < 28; i++) { const an = i / 28 * TAU; g.save(); g.rotate(an); g.fillStyle = i % 2 ? gold : (pup ? '#D49A50' : PAL.saffron); g.beginPath(); g.moveTo(Rr * 0.8, -Rr * 0.075);
    g.quadraticCurveTo(Rr * 0.95, -Rr * 0.09, Rr * 1.04, 0); g.quadraticCurveTo(Rr * 0.95, Rr * 0.09, Rr * 0.8, Rr * 0.075); g.closePath(); g.fill(); g.strokeStyle = L; g.lineWidth = 2.4; g.stroke(); g.restore(); }
  g.fillStyle = band; g.beginPath(); g.arc(0, 0, Rr * 0.84, 0, TAU); g.arc(0, 0, Rr * 0.7, 0, TAU, true); g.fill('evenodd');
  g.fillStyle = pup ? PUP.hole : (dot || PAL.paper); for (let i = 0; i < 24; i++) { const an = i / 24 * TAU; g.beginPath(); g.arc(Math.cos(an) * Rr * 0.77, Math.sin(an) * Rr * 0.77, Rr * 0.03, 0, TAU); g.fill(); }
  g.strokeStyle = L; g.lineWidth = 2.6; g.beginPath(); g.arc(0, 0, Rr * 0.84, 0, TAU); g.stroke(); g.beginPath(); g.arc(0, 0, Rr * 0.7, 0, TAU); g.stroke();
  g.restore();
}
// crowns, in the head frame (origin = disc centre, -y = up along the head). Drawn over the top of the disc.
function crown(g, kind, R, C, pal, I) {
  const y0 = -R * 0.76, gold = pal(DG), dk = pal(PAL.goldDk), L = pal(PAL.line);
  if (kind === 'jata') {                                                         // an ascetic's matted-hair crown: coiled locks piled high, rudraksha band
    const hair = pal('#4A2A16'), hairHi = pal('#7A4A24');
    const pile = [[-R * 0.96, y0 + 24], [-R * 0.9, y0 - 16], [-56, y0 - 58], [-40, y0 - 104], [-14, y0 - 132], [14, y0 - 132], [40, y0 - 104], [56, y0 - 58], [R * 0.9, y0 - 16], [R * 0.96, y0 + 24]];
    g.fillStyle = hair; g.beginPath(); g.moveTo(pile[0][0], pile[0][1]); for (const p of pile) g.lineTo(p[0], p[1]); g.quadraticCurveTo(0, y0 + 6, pile[0][0], pile[0][1]); g.fill();
    g.strokeStyle = hairHi; g.lineWidth = 3;                                     // the coils: stacked loops of matted locks
    for (const [cy, w] of [[y0 - 22, 62], [y0 - 62, 50], [y0 - 100, 34]]) for (let i = -2; i <= 2; i++) { g.beginPath(); g.ellipse(i * w * 0.42, cy, w * 0.26, 15, 0, 0, TAU); g.stroke(); }
    I(pile.concat([[0, y0 + 6]]), 'crown');
    g.fillStyle = pal('#6A2A14'); g.strokeStyle = L; g.lineWidth = 1.6;            // rudraksha beads round the base and one string up the pile
    for (let i = -4; i <= 4; i++) { g.beginPath(); g.arc(i * R * 0.2, y0 + 12 - Math.abs(i) * 1.2, 6, 0, TAU); g.fill(); g.stroke(); }
    for (let i = 0; i < 4; i++) { g.beginPath(); g.arc(0, y0 - 30 - i * 26, 5, 0, TAU); g.fill(); g.stroke(); }
    return;
  }
  const H = kind === 'tall' ? 150 : kind === 'mid' ? 112 : 104;
  if (C.fan) {                                                                   // Rama: a fan of peacock-eye plumes behind the crown
    for (let i = 0; i < 5; i++) { const an = -PI / 2 - 0.35 - i * 0.3, len = 108 - i * 8; g.save(); g.translate(-16, y0 - 40); g.rotate(an + PI / 2);
      g.fillStyle = pal(PAL.leaf); g.beginPath(); g.moveTo(-9, 0); g.quadraticCurveTo(-24, -len * 0.6, 0, -len); g.quadraticCurveTo(24, -len * 0.6, 9, 0); g.closePath(); g.fill();
      g.strokeStyle = L; g.lineWidth = 2.6; g.stroke();
      g.fillStyle = gold; g.beginPath(); g.ellipse(0, -len * 0.7, 10, 15, 0, 0, TAU); g.fill(); g.stroke();
      g.fillStyle = pal('#24506E'); g.beginPath(); g.ellipse(0, -len * 0.7, 5, 8, 0, 0, TAU); g.fill(); g.restore(); }
  }
  let body;
  if (kind === 'kirita') body = [[-R * 0.98, y0 + 26], [-R * 0.9, y0 - 14], [-44, y0 - 44], [-30, y0 - 66], [-16, y0 - 80], [0, y0 - H], [16, y0 - 80], [30, y0 - 66], [44, y0 - 44], [R * 0.9, y0 - 14], [R * 0.98, y0 + 26]];
  else body = [[-R * 0.98, y0 + 26], [-R * 0.86, y0 - 22], [-40, y0 - H * 0.42], [-30, y0 - H * 0.66], [-17, y0 - H * 0.86], [0, y0 - H], [17, y0 - H * 0.86], [30, y0 - H * 0.66], [40, y0 - H * 0.42], [R * 0.86, y0 - 22], [R * 0.98, y0 + 26]];
  g.fillStyle = gold; g.beginPath(); g.moveTo(body[0][0], body[0][1]); for (const p of body) g.lineTo(p[0], p[1]); g.quadraticCurveTo(0, y0 + 6, body[0][0], body[0][1]); g.fill();
  g.save(); g.clip(); g.strokeStyle = L; g.lineWidth = 2.2;                       // tiers: scalloped bands with inlaid jewels
  const tiers = kind === 'tall' ? [0.18, 0.42, 0.66] : kind === 'mid' ? [0.2, 0.5] : [0.22, 0.52];
  tiers.forEach((q, ti) => { const yy = y0 - H * q; g.fillStyle = ti % 2 ? pal(C.jewel) : dk; g.fillRect(-R, yy - 7, 2 * R, 14);
    g.beginPath(); g.moveTo(-R, yy - 7); g.lineTo(R, yy - 7); g.moveTo(-R, yy + 7); g.lineTo(R, yy + 7); g.stroke();
    g.fillStyle = pal(PAL.paper); for (let xx = -R; xx < R; xx += 14) { g.beginPath(); g.arc(xx + 7, yy, 3, 0, TAU); g.fill(); }
    g.fillStyle = gold; for (let xx = -R; xx < R; xx += 18) { g.beginPath(); g.moveTo(xx, yy - 7); g.quadraticCurveTo(xx + 9, yy - 22, xx + 18, yy - 7); g.fill(); g.stroke(); } });
  g.restore();
  I(body.concat([[0, y0 + 6]]), 'crown');
  g.fillStyle = dk; g.beginPath(); g.moveTo(-R * 0.98, y0 + 26); g.quadraticCurveTo(0, y0 + 2, R * 0.98, y0 + 26); g.lineTo(R * 0.96, y0 + 10); g.quadraticCurveTo(0, y0 - 14, -R * 0.96, y0 + 10); g.closePath(); g.fill();
  g.strokeStyle = L; g.lineWidth = 2.6; g.stroke();
  g.fillStyle = pal(C.jewel); for (let i = -2; i <= 2; i++) { g.beginPath(); g.arc(i * 22, y0 + 13 - Math.abs(i) * 1.5 - 4, 5, 0, TAU); g.fill(); g.lineWidth = 1.6; g.stroke(); }
  // finial
  g.lineWidth = 2.4;
  if (kind === 'kirita') { g.fillStyle = pal(C.jewel); g.beginPath(); g.ellipse(0, y0 - H + 4, 9, 13, 0, 0, TAU); g.fill(); g.stroke();
    for (const sd of [-1, 1]) { g.fillStyle = gold; g.beginPath(); g.moveTo(sd * R * 0.9, y0 - 4); g.quadraticCurveTo(sd * (R + 34), y0 - 24, sd * (R + 26), y0 + 26); g.quadraticCurveTo(sd * (R + 10), y0 + 10, sd * R * 0.9, y0 + 18); g.closePath(); g.fill(); g.stroke(); } }
  else { const top = y0 - H; g.fillStyle = pal(PAL.red); g.beginPath(); g.moveTo(0, top + 6); g.quadraticCurveTo(-16, top - 10, 0, top - 32); g.quadraticCurveTo(16, top - 10, 0, top + 6); g.fill(); g.stroke();   // lotus bud
    g.fillStyle = pal(PAL.paper); for (const sd of [-1, 1]) { g.beginPath(); g.moveTo(0, top + 6); g.quadraticCurveTo(sd * 24, top - 2, sd * 20, top - 22); g.quadraticCurveTo(sd * 8, top - 8, 0, top + 6); g.fill(); g.stroke(); }
    g.fillStyle = gold; g.beginPath(); g.arc(0, top - 36, 6, 0, TAU); g.fill(); g.stroke(); }
}

// ---------------- weapons ----------------
function bow(g, len, pal, I, lw) {                                               // Kodanda: grip at 0,0, axis up (-y), belly forward (+x)
  const pts = []; for (let i = 0; i <= 24; i++) { const u = -1 + i / 12, a = Math.abs(u); pts.push([38 * (1 - u * u) - (a > 0.82 ? 70 * (a - 0.82) : 0) - 8, u * len / 2]); }
  const D = KIT.densify(pts, 4), rib = KIT.ribbon(D, (q) => 22 - 12 * Math.abs(2 * q - 1));
  const tip = (sg) => [pts[sg < 0 ? 0 : 24][0], pts[sg < 0 ? 0 : 24][1]];
  g.strokeStyle = pal(PAL.line); g.lineWidth = 2.6 * lw; g.beginPath(); g.moveTo(...tip(-1)); g.lineTo(...tip(1)); g.stroke();      // string
  g.fillStyle = pal(PAL.goldDk); g.fill(rib);
  g.save(); g.clip(rib); for (let i = 1; i < 10; i++) { const yy = -len / 2 + i * len / 10; g.fillStyle = i % 2 ? pal(DG) : pal(PAL.red); g.fillRect(-60, yy - 6, 120, 12); }
  g.fillStyle = pal(PAL.red); g.fillRect(-60, -26, 120, 52); g.fillStyle = pal(DG); for (let k = -20; k <= 20; k += 10) g.fillRect(-60, k - 1.5, 120, 3); g.restore();
  const e = edges(D, (q) => 22 - 12 * Math.abs(2 * q - 1)); I(e.map((q) => q[0]), 'bow', false); I(e.map((q) => q[1]), 'bow', false);
  for (const sg of [-1, 1]) { const [tx, ty] = tip(sg); g.strokeStyle = pal(PAL.line); g.lineWidth = 3 * lw; g.fillStyle = pal(DG); g.beginPath(); g.arc(tx - 4, ty + sg * 2, 9, 0, TAU); g.fill(); g.stroke();
    g.beginPath(); g.arc(tx - 4, ty + sg * 2, 3.5, 0, TAU); g.fillStyle = pal(PAL.red); g.fill(); }
}
function gada(g, pal, I, lw) {                                                    // mace: grip at 0,0, axis along +x; fluted head at the far end
  g.strokeStyle = pal(PAL.line); g.lineWidth = 3.2 * lw; g.fillStyle = pal(PAL.goldDk);
  g.beginPath(); g.roundRect(-46, -9, 300, 18, 8); g.fill(); g.stroke();
  g.fillStyle = pal(PAL.red); for (const xx of [-34, 40, 180, 228]) { g.fillRect(xx, -9, 12, 18); g.strokeRect(xx, -9, 12, 18); }
  g.fillStyle = pal(DG); g.beginPath(); g.arc(-50, 0, 14, 0, TAU); g.fill(); g.stroke();
  const head = [[246, 0], [262, -40], [300, -60], [348, -52], [384, -24], [394, 0], [384, 24], [348, 52], [300, 60], [262, 40]];
  g.fillStyle = pal(DG); g.fill(smooth(head)); I(head, 'gada');
  g.save(); g.clip(smooth(head)); g.lineWidth = 2.6 * lw;
  for (const yy of [-36, -12, 12, 36]) { g.beginPath(); g.moveTo(256, yy * 0.6); g.quadraticCurveTo(320, yy * 1.35, 392, yy * 0.4); g.stroke(); }
  g.fillStyle = pal(PAL.red); g.fillRect(286, -70, 18, 140); g.strokeRect(286, -70, 18, 140); g.fillStyle = pal(PAL.paper); for (let yy = -48; yy <= 48; yy += 16) { g.beginPath(); g.arc(295, yy, 3.5, 0, TAU); g.fill(); }
  g.restore();
  g.fillStyle = pal(DG); g.beginPath(); g.moveTo(390, -10); g.lineTo(424, 0); g.lineTo(390, 10); g.closePath(); g.fill(); g.stroke();
}

function parashu(g, pal, I, lw) {                                                // Parashurama's axe: grip at 0,0, haft along +x; crescent blade at the far end
  g.strokeStyle = pal(PAL.line); g.lineWidth = 3.2 * lw; g.fillStyle = pal('#7A4A24');
  g.beginPath(); g.roundRect(-46, -8, 330, 16, 7); g.fill(); g.stroke();
  g.fillStyle = pal(PAL.red); for (const xx of [-30, 60, 250]) { g.fillRect(xx, -8, 12, 16); g.strokeRect(xx, -8, 12, 16); }
  const blade = [[240, -8], [236, -50], [250, -102], [284, -138], [326, -126], [320, -84], [308, -42], [300, -8]];
  g.fillStyle = pal('#C9C2B0'); g.fill(smooth(blade)); I(blade, 'gada');
  g.save(); g.clip(smooth(blade)); g.fillStyle = pal(DG); g.fillRect(230, -140, 30, 140); g.strokeStyle = pal(PAL.line); g.lineWidth = 2.4 * lw;
  g.beginPath(); g.moveTo(262, -130); g.lineTo(262, 0); g.stroke(); g.fillStyle = pal(PAL.paper); for (let yy = -100; yy <= -20; yy += 26) { g.beginPath(); g.arc(246, yy, 4, 0, TAU); g.fill(); } g.restore();
  g.fillStyle = pal(DG); g.beginPath(); g.moveTo(262, 8); g.lineTo(286, 46); g.lineTo(300, 8); g.closePath(); g.fill(); g.stroke();   // back spike
  g.fillStyle = pal(DG); g.beginPath(); g.arc(-50, 0, 12, 0, TAU); g.fill(); g.stroke();
}

// ---------------- the figure ----------------
// who: rama | lakshmana | hanuman · pose: a POSE (or a mixPose) · face -1 faces left · line 0..1 writes the ink in the painter's order ·
// colour 0..1 floods the colour up from the feet · a 0..1 fades the whole sheet · rot about the feet · origin: a local point put at x,y
// (e.g. palmOf(pose) for a carried load) · breath 0..1 lifts the chest on twos · style 'puppet' (shadow screen)
export function deity(g, t, x, y, s, o = {}) { sheet(g, o.a ?? 1, (c) => drawDeity(c, t, x, y, s, o)); }
function drawDeity(g, t, x, y, s, { who = 'rama', pose = POSE.stand, face = 1, line = 1, colour = 1, rot = 0, origin = null, breath = 0, style = 'paint', seed = 0, lw = null, clipGround = false } = {}) {
  const C = CHAR[who], J = joints(pose), pup = style === 'puppet', lwk = lw ?? clamp(0.6 / s, 1, 1.9);
  const pal = (c) => (pup ? PUP.map[c] || c : c), sd0 = (who.length * 13 + seed * 7) | 0;
  const order = { halo: 0, tail: 0.2, quiver: 0.5, hair: 0.8, armF: 1.2, legF: 1.8, legN: 2.3, dhotiF: 2.8, dhotiN: 3.2, pelvis: 3.6, pleat: 4.0, torso: 4.4,
    neck: 5.0, disc: 5.3, crown: 5.8, garland: 6.4, armN: 6.8, bow: 7.3, gada: 7.3, hand: 7.8, foot: 2.6 };
  const N_ = 9.5, L = (k) => clamp(line * N_ - k);
  const cw = colour > 0 ? 1 : 0;
  // ink: the self-writing brush line (paint) or the crisp cut edge (puppet)
  const I = (pts, key, closed = true, w = 4.6) => { const k = typeof key === 'number' ? key : order[key] ?? 4;
    if (pup) { g.save(); g.strokeStyle = PUP.line; g.lineWidth = w * 0.9 * lwk; g.lineJoin = 'round'; g.stroke(closed ? smooth(pts) : KIT.densify(pts, 4).reduce((p, q, i) => (i ? p.lineTo(q[0], q[1]) : p.moveTo(q[0], q[1]), p), new Path2D())); g.restore(); return; }
    ink(g, pts, L(k), w * lwk, sd0 + Math.round(k * 10) + pts.length, closed); };
  const F = (pts, c) => { if (cw) { g.fillStyle = pal(c); g.fill(smooth(pts)); } };
  const FP = (p2, c) => { if (cw) { g.fillStyle = pal(c); g.fill(p2); } };
  const crisp = (k) => (pup ? 1 : L(k));                                          // details (dots, bands) arrive with their line
  const holes = (D, wq, n = 1) => { if (!pup) return; g.fillStyle = PUP.hole; for (let i = 3; i < D.length - 3; i += 4) for (let j = 0; j < n; j++) { const p = D[i]; g.beginPath(); g.arc(p[0], p[1] + (j - (n - 1) / 2) * 12, 3.2, 0, TAU); g.fill(); } };
  const limb = (pts, w0, w1, c, key) => { const D = KIT.densify(pts, 6), wf = Array.isArray(w0) ? prof(w0) : (q) => lerp(w0, w1, q); FP(KIT.ribbon(D, wf), c);
    if (C.tail && cw && !pup && crisp((order[key] ?? 4) + 0.3) > 0 && key !== 'neck') { g.save(); g.globalAlpha *= crisp((order[key] ?? 4) + 0.3); g.strokeStyle = pal(c === C.skin ? C.skinDk : '#8A3414'); g.lineWidth = 2.6;   // Hanuman's fur: fine chevron hatching (Pattachitra animal texture)
      for (let i = 3; i < D.length - 2; i += 3) { const a2 = D[i - 1], b2 = D[i + 1], an = Math.atan2(b2[1] - a2[1], b2[0] - a2[0]), w = wf(i / (D.length - 1)) * 0.22;
        g.save(); g.translate(D[i][0], D[i][1]); g.rotate(an); g.beginPath(); g.moveTo(-6, -w); g.lineTo(4, 0); g.lineTo(-6, w); g.stroke(); g.restore(); } g.restore(); }
    const e = edges(D, wf); I(e.map((q) => q[0]), key, false, 4.2); I(e.map((q) => q[1]), (order[key] ?? 4) + 0.15, false, 4.2); holes(D); return D; };
  // a jewellery band across a limb at fraction q of its densified centre line D (armlet / bracelet / anklet)
  const band = (D, q, w, th, c, key, point = false) => { const i = Math.round(q * (D.length - 1)), a = D[Math.max(0, i - 1)], b = D[Math.min(D.length - 1, i + 1)], p = D[i];
    const ang = Math.atan2(b[1] - a[1], b[0] - a[0]), k = crisp(order[key] ?? 4); if (k <= 0 || !cw) return;
    g.save(); g.globalAlpha *= k; g.translate(p[0], p[1]); g.rotate(ang); g.fillStyle = pal(c); g.strokeStyle = pal(PAL.line); g.lineWidth = 2.4 * lwk;
    g.beginPath(); g.roundRect(-th / 2, -w / 2 - 3, th, w + 6, 3); g.fill(); g.stroke();
    if (point) { g.beginPath(); g.moveTo(-th / 2, -w / 2 - 2); g.lineTo(0, -w / 2 - 16); g.lineTo(th / 2, -w / 2 - 2); g.closePath(); g.fill(); g.stroke(); g.fillStyle = pal(C.jewel); g.beginPath(); g.arc(0, -w / 2 - 6, 3, 0, TAU); g.fill(); }
    g.fillStyle = pal(PAL.red); g.beginPath(); g.arc(0, 0, 3, 0, TAU); g.fill(); g.restore(); };
  const hand = (h, fa, c, key, open = false) => { if (cw) { g.fillStyle = pal(c); g.beginPath(); g.arc(h[0], h[1], 17, 0, TAU); g.fill(); }
    const k = crisp(order[key] ?? 7.8); if (k <= 0) return; g.save(); g.globalAlpha *= k; g.strokeStyle = pal(PAL.line); g.lineWidth = 3.4 * lwk; g.beginPath(); g.arc(h[0], h[1], 17, 0, TAU); g.stroke();
    if (open && cw) { g.translate(h[0], h[1]); g.rotate(fa); g.fillStyle = pal(c); g.beginPath(); g.moveTo(8, -22); g.quadraticCurveTo(26, -26, 26, -12); g.lineTo(26, 14); g.quadraticCurveTo(26, 26, 8, 22); g.closePath(); g.fill(); g.stroke();
      g.lineWidth = 2 * lwk; for (const yy of [-10, 2, 13]) { g.beginPath(); g.moveTo(14, yy); g.lineTo(25, yy); g.stroke(); } }
    g.restore(); };
  const foot = (l, c) => { const A = l.A, fd = l.fd, sd = l.sd, P = (a, b) => [A[0] + fd[0] * a + sd[0] * b, A[1] + fd[1] * a + sd[1] * b];
    const pts = [P(-14, -6), P(-24, 10), P(-12, 15), P(56, 15), P(74, 10), P(70, 2), P(34, -2), P(14, -12)]; F(pts, c); I(pts, 'foot', true, 3.8); };

  g.save(); g.translate(x, y); g.scale(face * s, s); g.rotate(rot); if (origin) g.translate(-origin[0], -origin[1]);
  g.lineCap = 'round'; g.lineJoin = 'round';
  if (clipGround) { g.beginPath(); g.rect(-3000, -3000, 6000, 3008); g.clip(); }                // lying / sitting: nothing pokes through the ground line
  g.save(); if (colour > 0 && colour < 1) { const top = lerp(80, -1150, colour); g.beginPath(); g.rect(-1400, top, 2800, 2000); g.clip(); }   // the flood rises from the feet

  // 1. halo behind the head
  if (crisp(order.halo) > 0 && cw) { g.save(); g.globalAlpha *= crisp(order.halo); g.translate(J.C[0], J.C[1]); halo(g, t, 122, pup, pal(C.haloDot), sd0 * 0.1); g.restore(); }
  // 2. behind the body: uttariya tails, quiver, tail, hair
  const tor = (fn) => { g.save(); g.translate(J.H[0], J.H[1]); g.rotate(pose.torso); fn(); g.restore(); };
  const sw = Math.round(Math.sin(step(t) * 3.1 + seed) * 2) * 6;
  if (C.quiver) tor(() => { const q0 = [-30, -60], q1 = [-96, -300];
    const dl = Math.hypot(q1[0] - q0[0], q1[1] - q0[1]), dv = [(q1[0] - q0[0]) / dl, (q1[1] - q0[1]) / dl], pv = [-dv[1], dv[0]];
    const fl = (dx, c2) => { const b0 = V(q1, pv, dx), tip = V(b0, dv, 70), m = V(b0, dv, 36), pts = [V(m, pv, -11), V(tip, pv, -4), tip, V(tip, pv, 4), V(m, pv, 11), V(b0, dv, 30)];
      g.strokeStyle = pal(PAL.line); g.lineWidth = 4; g.beginPath(); g.moveTo(...b0); g.lineTo(...m); g.stroke(); F(pts, c2); I(pts, 'quiver', true, 3); };
    fl(-16, PAL.red); fl(4, PAL.paper); fl(22, PAL.red);
    const D = limb([q0, [(q0[0] + q1[0]) / 2 - 4, (q0[1] + q1[1]) / 2], q1], 38, 50, PAL.red, 'quiver');
    for (const q of [0.08, 0.5, 0.92]) band(D, q, 40, 12, DG, 'quiver');
    if (cw && crisp(order.quiver) > 0) { g.fillStyle = pal(PAL.paper); for (let i = 6; i < D.length - 4; i += 5) { if (Math.abs(i / (D.length - 1) - 0.5) < 0.06) continue; g.beginPath(); g.arc(D[i][0], D[i][1], 3.2, 0, TAU); g.fill(); } } });
  if (C.tail) { const B = V(V(J.H, J.tn, -42), J.td, 36), TP = (pose.tail || TAIL_UP).map((p, i) => [B[0] + p[0] + (i > 2 ? sw * (i - 2) * 0.35 : 0), B[1] + p[1]]);
    const D = limb(TP, 30, 16, C.skin, 'tail');
    const e = D[D.length - 1], a2 = Math.atan2(e[1] - D[D.length - 4][1], e[0] - D[D.length - 4][0]); g.save(); g.translate(e[0], e[1]); g.rotate(a2);   // the tuft
    const tf = [[-6, -10], [18, -22], [34, -10], [52, -16], [44, 0], [54, 14], [32, 12], [16, 22], [-6, 10]]; F(tf, C.skinDk); I(tf, 'tail', true, 3.4); g.restore(); }
  if (C.hair) { g.save(); g.translate(J.C[0], J.C[1]); g.rotate(pose.torso + pose.head);
    const hr = [[-20, -48], [-58, -26], [-72, 14], [-70, 60], [-86, 104], [-74, 132], [-52, 118], [-40, 84], [-30, 46], [-6, 30]]; F(hr, PAL.hair); I(hr, 'hair', true, 3.6);
    if (cw && crisp(order.hair) > 0) { g.strokeStyle = pal(PAL.goldDk); g.lineWidth = 3; for (const [cx, cy] of [[-66, 112], [-52, 76]]) { g.beginPath(); g.arc(cx, cy, 9, 0.5, 5.2); g.stroke(); } }
    g.restore(); }
  // 3. far arm, far weapon (Hanuman's gada rides in the far hand in flight / when receiving the order)
  const gadaHand = C.gada ? pose.gh || 'F' : null;
  const drawGada = (h) => { const k = crisp(order.gada); if (!cw || k <= 0) return; g.save(); g.globalAlpha *= k; g.translate(h[0], h[1]); g.rotate(pose.gada ?? 0); (C.axe ? parashu : gada)(g, pal, I, lwk); g.restore(); };   // arrives with its line
  if (gadaHand === 'F') drawGada(J.aF.h);
  { const D = limb([J.aF.S, J.aF.E, J.aF.W], ARMW, 0, C.skinDk, 'armF'); band(D, 0.3, 36, 12, DG, 'armF', true); band(D, 0.86, 28, 10, DG, 'armF'); hand(J.aF.h, pose.armF[1], C.skinDk, 'armF', !!pose.carry); }
  // 4. legs (far, near) and the dhoti / langot over the thighs
  const legDraw = (l, c, key) => { const D = limb([l.H, l.K, l.A], LEGW, 0, c, key); band(D, 0.95, 30, 10, DG, key);
    if (cw && crisp(order[key]) > 0) { g.fillStyle = pal(DG); const p = D[Math.round(0.95 * (D.length - 1))]; for (let i = -1; i <= 1; i++) { g.beginPath(); g.arc(p[0] + l.fd[0] * i * 10 + l.sd[0] * 9, p[1] + l.fd[1] * i * 10 + l.sd[1] * 9, 3.2, 0, TAU); g.fill(); } }
    foot(l, c); };
  const wrap = (l, key) => { const short = !!C.langot, K2 = short ? V(l.H, ldir(Math.atan2(l.K[0] - l.H[0], l.K[1] - l.H[1])), SEG.thigh * 0.42) : V(l.K, l.sd, 34);
    const pts = short ? [l.H, K2] : [l.H, V(l.H, [(l.K[0] - l.H[0]) / 2, (l.K[1] - l.H[1]) / 2]), K2], w0 = short ? 84 : 100, w1 = short ? 80 : 82;
    const D = KIT.densify(pts, 6), rib = KIT.ribbon(D, (q) => lerp(w0, w1, q)); FP(rib, C.dhoti);
    if (cw && crisp(order[key]) > 0) { g.save(); g.clip(rib);                    // motif dots + a patterned border at the hem
      g.fillStyle = pal(C.motif); for (let i = 1; i < D.length - 3; i += 2) for (const o2 of (i % 4 === 1 ? [-30, -2, 26] : [-16, 12, 38])) { const p = D[i], a = D[Math.max(0, i - 1)], b = D[i + 1], an = Math.atan2(b[1] - a[1], b[0] - a[0]);
        const qx = p[0] - Math.sin(an) * o2, qy = p[1] + Math.cos(an) * o2; for (let k2 = 0; k2 < 4; k2++) { g.beginPath(); g.arc(qx + Math.cos(k2 * PI / 2) * 4.5, qy + Math.sin(k2 * PI / 2) * 4.5, 2.6, 0, TAU); g.fill(); } }
      const e = D[D.length - 1], f = D[D.length - 5], an = Math.atan2(e[1] - f[1], e[0] - f[0]); g.translate(e[0], e[1]); g.rotate(an);
      g.fillStyle = pal(C.dhotiB); g.fillRect(-34, -70, 40, 140); g.fillStyle = pal(DG); for (let yy = -60; yy < 60; yy += 18) { g.beginPath(); g.moveTo(-30, yy); g.lineTo(-12, yy + 9); g.lineTo(-30, yy + 18); g.closePath(); g.fill(); }
      g.strokeStyle = pal(PAL.line); g.lineWidth = 2.4; g.beginPath(); g.moveTo(-34, -70); g.lineTo(-34, 70); g.stroke(); g.restore(); }
    const ed = ribEdges(pts, w0, w1); I(ed.map((q) => q[0]), key, false, 4.4); I(ed.map((q) => q[1]), order[key] + 0.1, false, 4.4); I([ed[ed.length - 1][0], ed[ed.length - 1][1]], order[key] + 0.2, false, 4.4); holes(D, 0, 2); };
  legDraw(J.lF, C.skinDk, 'legF'); wrap(J.lF, 'dhotiF'); legDraw(J.lN, C.skin, 'legN'); wrap(J.lN, 'dhotiN');
  // pelvis wrap, waist sash, front pleats
  tor(() => { const pv = [[-52, -12], [48, -12], [58, 30], [-54, 30]]; F(pv, C.dhoti); I(pv, 'pelvis', true, 4.4); });
  { const top = V(J.H, J.tn, 34), mid = [(J.lN.K[0] + J.lF.K[0]) / 2, (J.lN.K[1] + J.lF.K[1]) / 2], len = Math.hypot(mid[0] - top[0], mid[1] - top[1]) * (C.langot ? 0.5 : 0.95);
    const an = Math.atan2(mid[1] - top[1], mid[0] - top[0]); g.save(); g.translate(top[0], top[1]); g.rotate(an);
    const pl = [[0, -14], [len * 0.55, -22], [len, -34], [len + 8, 0], [len, 34], [len * 0.55, 18], [0, 12]]; F(pl, C.dhoti);
    if (cw && crisp(order.pleat) > 0) { g.save(); g.clip(smooth(pl)); g.fillStyle = pal(C.dhotiB); g.fillRect(len - 22, -40, 40, 80); g.fillStyle = pal(DG);
      for (let yy = -32; yy < 32; yy += 14) { g.beginPath(); g.arc(len - 8, yy + 7, 3.4, 0, TAU); g.fill(); }
      g.strokeStyle = pal(PAL.line); g.lineWidth = 2.2; for (const yy of [-12, 2, 16]) { g.beginPath(); g.moveTo(10, yy * 0.4); g.quadraticCurveTo(len * 0.5, yy * 1.1, len - 22, yy * 1.8); g.stroke(); } g.restore(); }
    I(pl, 'pleat', true, 4); g.restore(); }
  // 5. torso: chest, sacred thread, necklace, sash
  tor(() => { const bk = 1 + 0.05 * breath * Math.abs(Math.round(Math.sin(step(t, 8) * 2.2) * 2)) / 2;
    const TS = [[-42, 6], [-50, -60], [-60, -130], [-68, -192], [-66, -232], [-44, -256], [-12, -264], [16, -262], [44, -248], [62 * bk, -226], [72 * bk, -196], [72 * bk, -166], [62 * bk, -136], [50, -98], [43, -44], [42, 6]];
    F(TS, C.skin); I(TS, 'torso', true, 4.8);
    if (pup) { g.save(); g.clip(smooth(TS)); g.fillStyle = PUP.hole; for (let yy = -236; yy < -20; yy += 26) for (let xx = -44; xx < 60; xx += 24) { const ox = ((yy / 26) & 1) * 12;
      g.beginPath(); g.ellipse(xx + ox, yy, 3.2, 6, 0, 0, TAU); g.fill(); } g.restore(); }
    if (cw && crisp(order.torso + 0.5) > 0) { g.save(); g.globalAlpha *= crisp(order.torso + 0.5); g.clip(smooth(TS));
      g.strokeStyle = pal(PAL.line); g.lineWidth = 2.6; g.beginPath(); g.moveTo(68 * bk, -150); g.quadraticCurveTo(46, -128, 16, -146); g.stroke();       // pectoral line
      g.beginPath(); g.arc(30, -66, 4, 0, TAU); g.stroke();                                                                                 // navel
      g.lineWidth = 7; g.beginPath(); g.moveTo(-26, -250); g.quadraticCurveTo(26, -150, 46, -10); g.stroke(); g.strokeStyle = pal(PAL.paper); g.lineWidth = 3.6; g.stroke();   // yajnopavita
      g.restore(); }
    if (cw && crisp(order.torso + 0.7) > 0) { g.save(); g.globalAlpha *= crisp(order.torso + 0.7);                                          // gold bead hara with a pendant
      g.fillStyle = pal(DG); g.strokeStyle = pal(PAL.line); g.lineWidth = 1.8; for (let i = 0; i <= 9; i++) { const q = i / 9, bx = lerp(-18, 40, q), by = -246 + 44 * Math.sin(PI * q) - q * 10; g.beginPath(); g.arc(bx, by, 6, 0, TAU); g.fill(); g.stroke(); }
      g.fillStyle = pal(C.jewel); g.beginPath(); g.moveTo(16, -198); g.lineTo(26, -184); g.lineTo(16, -168); g.lineTo(6, -184); g.closePath(); g.fill(); g.stroke(); g.restore(); }
    const sh2 = [[-48, -16], [44, -16], [46, 10], [-50, 10]]; F(sh2, DG); I(sh2, 'pelvis', true, 3.6);                                      // kamarbandh
    if (cw && crisp(order.pelvis) > 0) { g.fillStyle = pal(PAL.red); for (let xx = -40; xx <= 36; xx += 13) { g.beginPath(); g.arc(xx, -3, 3.6, 0, TAU); g.fill(); }
      const ts = [[36, 0], [62, 40 + sw * 0.3], [70, 108 + sw * 0.5], [56, 112 + sw * 0.5], [48, 44], [28, 8]]; F(ts, C.langot ? PAL.red : (C.scarf || PAL.red)); I(ts, 'pelvis', true, 3.4); }
    if (C.sash) { const sf = [[-60, -200], [-40, -232], [8, -150], [52, -60], [44, -26], [26, -70], [-16, -140]]; F(sf, C.sash);
      if (cw && crisp(order.torso + 0.6) > 0) { g.save(); g.clip(smooth(sf)); g.strokeStyle = pal(DG); g.lineWidth = 5; g.beginPath(); g.moveTo(-58, -218); g.lineTo(-10, -146); g.lineTo(48, -42); g.stroke();
        g.fillStyle = pal(DG); for (let q = 0.1; q < 0.95; q += 0.14) { g.beginPath(); g.arc(lerp(-44, 34, q), lerp(-196, -60, q) + 6, 3.4, 0, TAU); g.fill(); } g.restore(); }
      I(sf, 'torso', true, 3.6); } });
  // 6. neck, the light-disc face, crown, earring
  { const D = limb([J.N, V(J.N, J.hd, SEG.neck + 20)], 40, 36, C.skin, 'neck'); }
  g.save(); g.translate(J.C[0], J.C[1]); g.rotate(pose.torso + pose.head);
  if (crisp(order.disc) > 0 && cw) { g.save(); g.globalAlpha *= crisp(order.disc); faceDisc(g, t, SEG.R, C, pup, sd0 * 0.37); g.restore(); }
  if (!pup) ink(g, Array.from({ length: 25 }, (_, i) => [Math.cos(i / 24 * TAU - PI / 2) * SEG.R, Math.sin(i / 24 * TAU - PI / 2) * SEG.R]), L(order.disc), 4 * lwk, sd0 + 3, false);
  if (cw && crisp(order.crown) > 0) { g.save(); g.globalAlpha *= crisp(order.crown); crown(g, C.crown, SEG.R, C, pal, (pts, key) => I(pts, key, true, 4));
    g.fillStyle = pal(DG); g.strokeStyle = pal(PAL.line); g.lineWidth = 2.2; g.beginPath(); g.moveTo(-SEG.R * 0.66, SEG.R * 0.62); g.quadraticCurveTo(-SEG.R * 0.84, SEG.R * 0.95, -SEG.R * 0.6, SEG.R * 1.06);   // kundala at the disc's back edge
    g.quadraticCurveTo(-SEG.R * 0.42, SEG.R * 0.92, -SEG.R * 0.66, SEG.R * 0.62); g.fill(); g.stroke(); g.fillStyle = pal(C.jewel); g.beginPath(); g.arc(-SEG.R * 0.62, SEG.R * 0.9, 4, 0, TAU); g.fill(); g.restore(); }
  g.restore();
  // 7. vaijayanti garland (Rama): five-colour flowers from the neck to the knees
  if (C.garland && cw && crisp(order.garland) > 0) tor(() => { g.save(); g.globalAlpha *= crisp(order.garland);
    const gp = KIT.resample(KIT.densify([[-14, -250], [46, -176], [62, -60], [56, 80], [40, 176], [22, 120], [24, -40], [16, -170], [4, -246]], 8), 21), cols = [PAL.red, PAL.paper, DG, PAL.leaf, PAL.saffron];
    g.strokeStyle = pal(PAL.leafDk); g.lineWidth = 4; g.beginPath(); gp.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); g.stroke();
    gp.forEach((p, i) => { g.fillStyle = pal(cols[i % 5]); g.strokeStyle = pal(PAL.line); g.lineWidth = 1.8; g.beginPath(); for (let k2 = 0; k2 < 5; k2++) { const an = k2 / 5 * TAU + i; g.moveTo(p[0], p[1]); g.arc(p[0] + Math.cos(an) * 5, p[1] + Math.sin(an) * 5, 5, 0, TAU); } g.fill(); g.stroke();
      g.fillStyle = pal(DG); g.beginPath(); g.arc(p[0], p[1], 2.6, 0, TAU); g.fill(); });
    g.restore(); });
  // 8. near arm with the bow (or the gada), hand on top
  if (C.bow) { const h = J.aN.h; g.save(); g.translate(h[0], h[1]); g.rotate((pose.bow ?? -PI / 2) + PI / 2); g.globalAlpha *= crisp(order.bow); if (cw && crisp(order.bow) > 0) bow(g, C.bow, pal, (pts, key, cl) => I(pts, key, cl, 3.8), lwk); g.restore(); }
  if (gadaHand === 'N') drawGada(J.aN.h);
  { const D = limb([J.aN.S, J.aN.E, J.aN.W], ARMW, 0, C.skin, 'armN'); band(D, 0.3, 38, 12, DG, 'armN', true); band(D, 0.84, 30, 10, DG, 'armN'); band(D, 0.92, 28, 8, PAL.red, 'armN');
    hand(J.aN.h, pose.armN[1], C.skin, 'hand'); }
  if (pup) { g.fillStyle = PUP.line; for (const p of [J.aN.S, J.aN.E, J.aF.E, J.lN.K, J.lF.K, J.N]) { g.beginPath(); g.arc(p[0], p[1], 7, 0, TAU); g.fill(); g.fillStyle = PUP.hole; g.beginPath(); g.arc(p[0], p[1], 2.6, 0, TAU); g.fill(); g.fillStyle = PUP.line; } }   // joint rivets
  g.restore();
  g.restore();
}
