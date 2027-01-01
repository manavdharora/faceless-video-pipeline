// Itihas Untold "epic 2D" kit v2: jointed cartoon characters drawn in code (no AI art, always on-model).
// Rig: bang-motion kartun-panggung Law 4 (pelvis -> thighs/shins/feet; torso -> arms (upper/fore/hand) + head on a neck pivot),
// hand-written transforms. Style: warm Indian-epic palette, ink outlines, flat cel shading, gold ornament.
// Deities: light form (aura, halo, sparkles; the face is washed out in radiant light: no drawn deity face).
//   char(g, x, y, s, {who, pose, face, t, gesture, talk, glow, alpha}) - (x, y) = between the feet on the ground, facing +x (face -1 mirrors).
//   pose: from POSES (cast.js), eased with poseAt() (puppet.js); + walk: speed (legs/arms cycle, caller moves x).
//   gesture: {type: laugh, t0, dur} (see idle() in puppet.js). talk: 0..1 mouth flapping (narration or dialogue).
import { PW, PH, FLOOR, clamp, lerp, idle } from './puppet.js';
import { CAST, POSES } from './cast.js';
export { CAST, POSES };
const TAU = Math.PI * 2;

export const EP = {
  ink: '#24160F', cream: '#FFF4DE', sil: '#1A1210', rim: '#FFD58A', gold: '#E2A93B', goldDk: '#A8761F', goldHi: '#FFE08A',
  mouth: '#5A1410', tongue: '#C8504A', iris: '#2A1810', lips: '#9E3A34', white: '#FFF7EA', red: '#B8322A', bead: '#5A2A1A',
};

// ---------- helpers ----------
function pts(g, p, close = true) { g.beginPath(); p.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); if (close) g.closePath(); }
export function smooth(g, p) {
  const n = p.length; g.beginPath();
  for (let i = 0; i < n; i++) {
    const p0 = p[(i - 1 + n) % n], p1 = p[i], p2 = p[(i + 1) % n], p3 = p[(i + 2) % n];
    if (!i) g.moveTo(p1[0], p1[1]);
    g.bezierCurveTo(p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6, p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6, p2[0], p2[1]);
  }
  g.closePath();
}
function paint(g, C, fill, lw = 3) { g.fillStyle = C.sil ? EP.sil : fill; g.fill(); if (!C.sil) { g.strokeStyle = EP.ink; g.lineWidth = lw; g.lineJoin = 'round'; g.stroke(); } }
function shadeIn(g, C, shapeFn, col, region) { if (C.sil) return; g.save(); shapeFn(); g.clip(); g.fillStyle = col; region(); g.restore(); }
function limb(g, P, W, col, C) {                          // jointed limb: ink pass under colour pass (seamless joints)
  g.save(); g.lineCap = 'round'; g.lineJoin = 'round';
  if (!C.sil) { g.strokeStyle = EP.ink; for (let i = 0; i < P.length - 1; i++) { g.lineWidth = W[i] + 6; g.beginPath(); g.moveTo(...P[i]); g.lineTo(...P[i + 1]); g.stroke(); } }
  g.strokeStyle = C.sil ? EP.sil : col; for (let i = 0; i < P.length - 1; i++) { g.lineWidth = W[i]; g.beginPath(); g.moveTo(...P[i]); g.lineTo(...P[i + 1]); g.stroke(); }
  g.restore();
}
function band(g, a, b, u0, u1, w, C, col = EP.gold) {
  if (C.sil) return; const p = (u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u)];
  g.save(); g.lineCap = 'butt'; g.strokeStyle = EP.ink; g.lineWidth = w + 6; g.beginPath(); g.moveTo(...p(u0 - 0.02)); g.lineTo(...p(u1 + 0.02)); g.stroke();
  g.strokeStyle = col; g.lineWidth = w + 2; g.beginPath(); g.moveTo(...p(u0)); g.lineTo(...p(u1)); g.stroke(); g.restore();
}
const at = (p, a, len) => [p[0] + Math.sin(a) * len, p[1] + Math.cos(a) * len];   // angle 0 = straight down, + = forward
export function shade(hex, k) {
  const n = parseInt(hex.slice(1), 16), f = (c) => Math.round(clamp(k < 0 ? c * (1 + k) : c + (255 - c) * k, 0, 255));
  return `rgb(${f(n >> 16)},${f((n >> 8) & 255)},${f(n & 255)})`;
}
const hexA = (hex, a) => { const n = parseInt(hex.slice(1), 16); return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${a})`; };

let BUF = null;
function buf() { if (!BUF) { const c = document.createElement('canvas'); c.width = PW; c.height = PH; BUF = { c, g: c.getContext('2d') }; } return BUF; }

// ---------- character ----------
export function char(g, x, y, s, { who = 'ravan', pose = {}, face = 1, t = 0, gesture = null, talk = 0, mouth = null, look = null, glow = 0, alpha = 1, sil = null } = {}) {
  const D = CAST[who]; if (!D) throw new Error('no cast member ' + who);
  s *= D.h || 1;
  const P = { ...POSES.stand, ...pose }; if (D.hunch) { P.lean = (P.lean || 0) + 0.28; P.head = (P.head || 0) - 0.2; }
  const A = idle(t, x * 0.013 + (D.h || 1) * 3.1, gesture);
  if (P.blink != null && P.blink > 0) A.blink = P.blink;
  A.look = look ?? D.look ?? 0.25;
  A.talk = mouth != null ? mouth : talk > 0 ? talk * (0.2 + 0.8 * Math.abs(Math.sin(t * 13.7) * Math.sin(t * 7.3 + 1))) : 0;
  if (P.walk) {                                                     // walk cycle (bang-motion: thigh step*15deg, shin max(0,step)*18deg, body bob)
    const ph = t * 8 * P.walk, st = Math.sin(ph);
    P.legN = [0.28 * st, 0.05 + Math.max(0, -st) * 0.5]; P.legF = [-0.28 * st, 0.05 + Math.max(0, st) * 0.5];
    P.armN = [(P.armN?.[0] ?? 0.1) - 0.25 * st, P.armN?.[1] ?? 0.3]; P.armF = [(P.armF?.[0] ?? -0.1) + 0.25 * st, P.armF?.[1] ?? 0.3];
    A.lift += -Math.abs(Math.cos(ph)) * 5;
  }
  const isSil = sil ?? !!D.sil, drop = P.drop || 0;
  g.save(); g.fillStyle = 'rgba(20,12,6,0.22)'; g.beginPath(); g.ellipse(x + 10 * s * face, y + 2, 84 * s * (D.build || 1), 15 * s, 0, 0, TAU); g.fill(); g.restore();   // contact shadow
  if (D.divine && !isSil) aura(g, x, y - (470 + (D.head === 'vanara' ? 0 : 0)) * s + drop * s, s, t, D, glow);
  if (!isSil) { g.save(); g.globalAlpha *= alpha; g.translate(x, y + drop * s); g.scale(s * face, s); body(g, D, P, A, t, { sil: false }); g.restore(); return; }
  // silhouette with a warm rim light: draw once into a buffer, tint gold offset, then dark on top
  if (glow) { g.save(); const hy = y - 470 * s, hg = g.createRadialGradient(x, hy, 10, x, hy, 300 * s); hg.addColorStop(0, `rgba(255,214,140,${0.75 * glow})`); hg.addColorStop(1, 'rgba(255,214,140,0)'); g.fillStyle = hg; g.fillRect(x - 320 * s, hy - 320 * s, 640 * s, 640 * s); g.restore(); }
  const o = buf(); o.g.setTransform(1, 0, 0, 1, 0, 0); o.g.clearRect(0, 0, PW, PH); o.g.setTransform(g.getTransform());
  o.g.translate(x, y + drop * s); o.g.scale(s * face, s); body(o.g, D, P, A, t, { sil: true });
  o.g.setTransform(1, 0, 0, 1, 0, 0); o.g.globalCompositeOperation = 'source-in';
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha *= alpha;
  o.g.fillStyle = EP.rim; o.g.fillRect(0, 0, PW, PH); g.drawImage(o.c, 6, -5);
  o.g.fillStyle = EP.sil; o.g.fillRect(0, 0, PW, PH); g.drawImage(o.c, 0, 0);
  g.restore(); o.g.globalCompositeOperation = 'source-over';
}

function aura(g, x, hy, s, t, D, glow) {                            // divine light: soft glow, slow ray fan, rising sparkles
  const col = D.aura || '#FFE3A0', k = 1 + 0.4 * (glow || 0);
  g.save();
  const r = 360 * s * k, gr = g.createRadialGradient(x, hy + 120 * s, 20, x, hy + 120 * s, r);
  gr.addColorStop(0, hexA(col, 0.55)); gr.addColorStop(0.45, hexA(col, 0.22)); gr.addColorStop(1, hexA(col, 0));
  g.fillStyle = gr; g.fillRect(x - r, hy + 120 * s - r, 2 * r, 2 * r);
  g.translate(x, hy + 40 * s); g.rotate(t * 0.12);
  for (let i = 0; i < 14; i++) { const a = (i / 14) * TAU, w = 0.07, L = 300 * s * k * (0.8 + 0.2 * Math.sin(t * 1.3 + i));
    g.fillStyle = hexA(col, 0.12 + 0.05 * Math.sin(t * 2 + i)); g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(a - w) * L, Math.sin(a - w) * L); g.lineTo(Math.cos(a + w) * L, Math.sin(a + w) * L); g.closePath(); g.fill(); }
  g.rotate(-t * 0.12); g.translate(-x, -(hy + 40 * s));
  for (let i = 0; i < 14; i++) { const u = (t * 0.25 + i * 0.137) % 1, px = x + Math.sin(i * 2.3 + t * 0.7) * 150 * s, py = hy + 380 * s - u * 520 * s;
    g.fillStyle = `rgba(255,248,220,${0.8 * Math.sin(u * Math.PI)})`; g.beginPath(); g.arc(px, py, (2 + (i % 3)) * s, 0, TAU); g.fill(); }
  g.restore();
}

function body(g, D, P, A, t, C) {
  const b = D.build || 1, fem = !!D.female, skin = D.skin || '#000', skinDk = D.skin ? shade(D.skin, -0.2) : '#000';
  const hipN = [12 * b, -250], hipF = [-14 * b, -250];
  const leg = (hip, [h, k]) => { const kn = at(hip, h, 125); return { kn, an: at(kn, h - k, 128) }; };
  const LF = leg(hipF, P.legF), LN = leg(hipN, P.legN);
  const torsoT = () => { g.translate(0, -255 + A.lift); g.rotate(P.lean + A.torso); g.scale(1, 1 + A.breath); };
  const hold = D.hold || {};
  if (D.tail) { g.save(); g.lineCap = 'round'; const w = Math.sin(t * 1.7) * 14, tail = () => { g.beginPath(); g.moveTo(-30 * b, -245); g.bezierCurveTo(-120 * b, -210 + w, -130 * b, -70, -78 * b + w * 0.5, -50); g.quadraticCurveTo(-50 * b, -40, -60 * b, -78); };
    if (!C.sil) { g.strokeStyle = EP.ink; g.lineWidth = 19; tail(); g.stroke(); } g.strokeStyle = C.sil ? EP.sil : skin; g.lineWidth = 13; tail(); g.stroke(); g.restore(); }
  if (D.quiver && !C.sil) { g.save(); torsoT(); g.rotate(-0.35); pts(g, [[-58, -170], [-34, -172], [-30, -40], [-54, -38]]); paint(g, C, '#6B4424', 2.5);
    for (let i = 0; i < 4; i++) { g.strokeStyle = EP.ink; g.lineWidth = 3; g.beginPath(); g.moveTo(-52 + i * 5, -170); g.lineTo(-54 + i * 6, -206); g.stroke(); g.fillStyle = '#E8DCC0'; pts(g, [[-58 + i * 6, -206], [-54 + i * 6, -196], [-50 + i * 6, -206]]); g.fill(); }
    g.restore(); }
  if (D.lower === 'pants') { modernBody(g, D, P, A, t, C, LN, LF, torsoT, hold); return; }
  // far leg
  const lowLen = D.lowLen || (fem ? 'ankle' : 'knee');
  if (lowLen !== 'ankle') { foot(g, LF.an, skinDk, C); limb(g, [LF.kn, LF.an], [24 * b], skinDk, C); band(g, LF.kn, LF.an, 0.82, 0.9, 20 * b, C); }
  // far arm (behind the torso)
  g.save(); torsoT(); arm(g, D, [-24 * b, -146], P.armF[0] + A.armF, P.armF[1], skinDk, C, false, 0, P.handF, hold.far); g.restore();
  lower(g, D, LN, LF, C, lowLen);
  if (lowLen === 'ankle') { foot(g, LF.an, skinDk, C); }
  // near leg
  if (lowLen !== 'ankle') { limb(g, [LN.kn, LN.an], [26 * b], skin, C); band(g, LN.kn, LN.an, 0.82, 0.9, 22 * b, C); } else if (lowLen === 'ankle' && !fem) { limb(g, [lerp2(LN.kn, LN.an, 0.75), LN.an], [24 * b], skin, C); }
  foot(g, LN.an, skin, C);
  if (fem && lowLen === 'ankle') band(g, lerp2(LN.kn, LN.an, 0.5), LN.an, 0.8, 0.95, 18, C);
  // torso, head, near arm
  g.save(); torsoT();
  pts(g, [[-6, -180], [16, -180], [16, -146], [-6, -146]]); paint(g, C, skin, 2.5);              // neck
  torso(g, D, C, b, fem, skin, skinDk);
  g.save(); g.translate(4, -176); g.rotate(P.head + A.head);
  if (D.divine && !C.sil) halo(g, D, t);
  heads(g, D, P, A, C);
  g.restore();
  arm(g, D, [22 * b, -142], P.armN[0] + A.armN, P.armN[1], skin, C, true, A.staff, P.handN, hold.near);
  g.restore();
}
const lerp2 = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u)];

function sneaker(g, an, col, C) { smooth(g, [[an[0] - 16, an[1] - 14], [an[0] + 10, an[1] - 16], [an[0] + 44, an[1] - 4], [an[0] + 44, an[1] + 8], [an[0] - 16, an[1] + 8]]); paint(g, C, col, 2.5);
  if (!C.sil) { g.fillStyle = '#F4F1EA'; g.fillRect(an[0] - 16, an[1] + 2, 60, 6); g.strokeStyle = EP.ink; g.lineWidth = 2; g.strokeRect(an[0] - 16, an[1] + 2, 60, 6); } }
function modernBody(g, D, P, A, t, C, LN, LF, torsoT, hold) {
  const b = D.build || 1, fem = !!D.female, skin = D.skin, skinDk = shade(skin, -0.2), low = D.low || '#2A3448', lowDk = shade(low, -0.25), top = D.top || '#2F5D62', topDk = shade(top, -0.25);
  const hipN = [12 * b, -250], hipF = [-14 * b, -250], shoe = D.shoes || '#E2533B';
  if (D.backpack && !C.sil) { g.save(); torsoT(); smooth(g, [[-70 * b, -150], [-40 * b, -160], [-36 * b, -20], [-72 * b, -14]]); paint(g, C, D.backpack, 2.5); g.restore(); }
  sneaker(g, LF.an, shade(shoe, -0.2), C); limb(g, [hipF, LF.kn, LF.an], [32 * b, 28 * b], lowDk, C);                       // far leg
  g.save(); torsoT(); sleeveArm(g, D, [-24 * b, -146], P.armF[0] + A.armF, P.armF[1], topDk, skinDk, C, false, 0, P.handF, hold.far); g.restore();
  smooth(g, [[-40 * b, -262], [38 * b, -262], [40 * b, -220], [-40 * b, -214]]); paint(g, C, low);                             // hips
  limb(g, [hipN, LN.kn, LN.an], [34 * b, 30 * b], low, C); sneaker(g, LN.an, shoe, C);                                          // near leg
  if (!C.sil) { g.strokeStyle = shade(low, 0.25); g.lineWidth = 2; g.setLineDash([5, 5]); g.beginPath(); g.moveTo(...lerp2(hipN, LN.kn, 0.1)); g.lineTo(...lerp2(LN.kn, LN.an, 0.9)); g.stroke(); g.setLineDash([]); }   // jeans seam
  g.save(); torsoT();
  pts(g, [[-6, -180], [16, -180], [16, -146], [-6, -146]]); paint(g, C, skin, 2.5);
  const o = D.outfit, tor = () => smooth(g, [[-42 * b, 22], [40 * b, 22], [44 * b, -60], [48 * b, -118], [34 * b, -152], [6, -160], [-28 * b, -158], [-46 * b, -128], [-46 * b, -60]]);
  if (o === 'hoodie') { smooth(g, [[-40 * b, -150], [-22, -184], [12, -186], [30 * b, -160], [4, -148]]); paint(g, C, shade(top, 0.12), 2.5); }   // folded hood behind the neck
  tor(); paint(g, C, top); shadeIn(g, C, tor, topDk, () => { g.beginPath(); g.ellipse(-64 * b, -70, 42 * b, 120, 0, 0, TAU); g.fill(); });
  if (!C.sil) {
    if (o === 'hoodie') { g.beginPath(); g.roundRect(-14 * b, -58, 54 * b, 46, 12); g.fillStyle = topDk; g.fill(); g.strokeStyle = EP.ink; g.lineWidth = 2.5; g.stroke();   // kangaroo pocket
      g.fillStyle = shade(top, -0.15); g.fillRect(-42 * b, 8, 82 * b, 14); g.strokeStyle = '#F4F1EA'; g.lineWidth = 3; g.beginPath(); g.moveTo(14, -150); g.lineTo(12, -96); g.moveTo(26, -148); g.lineTo(28, -100); g.stroke(); }   // hem + drawstrings
    else if (o === 'tshirt') { g.strokeStyle = shade(top, -0.3); g.lineWidth = 3; g.beginPath(); g.ellipse(6, -156, 20, 9, 0, 0.1, Math.PI - 0.1); g.stroke(); if (D.print) { g.fillStyle = D.print; g.font = '700 26px monospace'; g.textAlign = 'center'; g.fillText('</>', 14, -92); } }
    else if (o === 'shirt') { g.strokeStyle = EP.ink; g.lineWidth = 2.5; g.beginPath(); g.moveTo(6, -158); g.lineTo(8, 20); g.stroke(); pts(g, [[-10, -160], [6, -140], [20, -160]]); paint(g, C, '#F4F1EA', 2); g.fillStyle = EP.ink; for (let i = 0; i < 5; i++) { g.beginPath(); g.arc(12, -130 + i * 30, 2.4, 0, TAU); g.fill(); } }
    if (D.gamchha) { g.save(); const gm = () => { g.beginPath(); g.moveTo(14 * b, -160); g.lineTo(40 * b, -150); g.lineTo(30 * b, -40); g.lineTo(8 * b, -46); g.closePath(); };   // red-white check towel over the near shoulder
      gm(); g.fillStyle = '#F2E9DA'; g.fill(); g.save(); gm(); g.clip(); g.fillStyle = 'rgba(214,64,52,0.85)'; for (let k = 0; k < 8; k++) { g.fillRect(0 + k * 9, -170, 4, 140); g.fillRect(0, -160 + k * 16, 60, 5); } g.restore(); gm(); g.strokeStyle = EP.ink; g.lineWidth = 2.5; g.stroke(); g.restore(); }
    if (D.headphones) { g.save(); g.strokeStyle = '#1B1B1E'; g.lineWidth = 9; g.beginPath(); g.ellipse(4, -160, 34, 14, 0, 0.1, Math.PI - 0.1); g.stroke(); smooth(g, [[22, -170], [42, -168], [44, -146], [24, -144]]); paint(g, C, '#26262B', 2.5); g.fillStyle = D.hpAccent || '#C8673A'; g.fillRect(28, -164, 10, 14); g.restore(); }
  }
  g.save(); g.translate(4, -176); g.rotate(P.head + A.head); heads(g, D, P, A, C); g.restore();
  sleeveArm(g, D, [22 * b, -142], P.armN[0] + A.armN, P.armN[1], top, skin, C, true, A.staff, P.handN, hold.near);
  g.restore();
}
function sleeveArm(g, D, sh, a, e, col, skinC, C, near, st, hand, held) {            // arm in a sleeve (long: hoodie/shirt, short: t-shirt)
  const b = D.build || 1, el = at(sh, a, 100), fa = a + clamp(e, 0, 2.4), wr = at(el, fa, 92), long = D.outfit !== 'tshirt';
  if (long) { limb(g, [sh, el, wr], [32 * b, 27 * b], col, C); if (!C.sil) band(g, el, wr, 0.84, 0.96, 26 * b, C, shade(D.top || '#2F5D62', near ? -0.18 : -0.38)); }
  else { limb(g, [sh, el, wr], [27 * b, 22 * b], skinC, C); limb(g, [sh, lerp2(sh, el, 0.55)], [34 * b], col, C); }
  const hp = at(wr, fa, 8), sk = D.skin;
  if (hand === 'point' || hand === 'thumb') { g.save(); g.translate(...hp); g.rotate(-fa); g.beginPath(); g.arc(0, 0, 14 * b, 0, TAU); paint(g, C, sk, 2.5); if (hand === 'point') limb(g, [[2, 6], [4, 34 * b]], [8 * b], sk, C); else limb(g, [[-6, -2], [-10, -24 * b]], [9 * b], sk, C); g.restore(); }
  else if (hand === 'open') { g.save(); g.translate(...hp); g.rotate(-fa); g.beginPath(); g.ellipse(0, 6, 11 * b, 17 * b, 0, 0, TAU); paint(g, C, sk, 2.5); g.beginPath(); g.ellipse(-10 * b, -2, 5, 9, -0.5, 0, TAU); paint(g, C, sk, 2); g.restore(); }
  else { g.beginPath(); g.arc(...hp, 14 * b, 0, TAU); paint(g, C, sk, 2.5); }
  if (held) heldItem(g, held, hp, fa, st, C, b);
}

function lower(g, D, LN, LF, C, len) {                             // dhoti / saree skirt / tiger skin over the hips (root frame)
  const b = D.build || 1, fem = !!D.female, col = D.low || '#000', dk = shade(col, -0.25), hi = shade(col, 0.15);
  const kneeY = Math.max(LN.kn[1], LF.kn[1]);
  const ky = len === 'ankle' ? Math.max(LN.an[1], LF.an[1]) - 18 : len === 'shin' ? kneeY + 50 : kneeY - 6;
  const xs = len === 'ankle' ? [LN.an[0], LF.an[0]] : len === 'shin' ? [lerp(LN.kn[0], LN.an[0], 0.4), lerp(LF.kn[0], LF.an[0], 0.4)] : [LN.kn[0], LF.kn[0]];
  const fl = fem ? 40 : 26, kx0 = Math.min(...xs) - fl * b, kx1 = Math.max(...xs) + fl * b;
  const sh = () => { g.beginPath(); g.moveTo(-42 * b, -268); g.lineTo(40 * b, -268); g.quadraticCurveTo(kx1 + 4, -200, kx1, ky); g.quadraticCurveTo((kx0 + kx1) / 2, ky + 14, kx0, ky); g.quadraticCurveTo(kx0 - 6, -200, -42 * b, -268); g.closePath(); };
  sh(); paint(g, C, col);
  shadeIn(g, C, sh, dk, () => g.fillRect(kx0 - 20, -280, 52 * b, ky + 300));
  if (C.sil) return;
  if (D.outfit === 'tiger') { g.fillStyle = '#2A1A10'; for (let i = 0; i < 6; i++) { const yy = -240 + i * 26; pts(g, [[kx0 + 10 + (i % 2) * 20, yy], [kx0 + 40 + (i % 2) * 20, yy + 6], [kx0 + 14 + (i % 2) * 20, yy + 12]]); g.fill(); pts(g, [[kx1 - 10 - (i % 2) * 16, yy + 10], [kx1 - 38 - (i % 2) * 16, yy + 14], [kx1 - 12 - (i % 2) * 16, yy + 20]]); g.fill(); } return; }
  if (D.outfit === 'bark') { g.strokeStyle = shade(col, -0.35); g.lineWidth = 2.5; for (let i = 0; i < 7; i++) { const xx = lerp(kx0 + 10, kx1 - 10, i / 6); g.beginPath(); g.moveTo(lerp(-30 * b, 30 * b, i / 6), -250); g.lineTo(xx, ky - 4); g.stroke(); } return; }
  g.fillStyle = hi; pts(g, [[6 * b, -264], [22 * b, -264], [(kx1 + xs[0]) / 2 - 6, ky + 2], [xs[0] - 10, ky + 6]]); g.fill();          // front pleat
  g.save(); g.strokeStyle = EP.gold; g.lineWidth = 7; g.beginPath(); g.moveTo(kx1, ky); g.quadraticCurveTo((kx0 + kx1) / 2, ky + 14, kx0, ky); g.stroke(); g.restore();
}

function torso(g, D, C, b, fem, skin, skinDk) {
  const o = D.outfit || 'royal', bare = o === 'ascetic' || o === 'pitambar' || o === 'tiger', top = bare ? skin : (D.top || D.low || '#000');
  if (D.hunch) { g.beginPath(); g.ellipse(-34 * b, -128, 30 * b, 34, -0.4, 0, TAU); paint(g, C, o === 'saree' ? (D.pallu || top) : top); }   // hump
  const belly = D.belly ? 26 : 0, w = fem ? 0.86 : 1;
  const tor = () => smooth(g, fem
    ? [[-34 * b, 16], [32 * b, 16], [30 * b, -40], [40 * b, -96], [36 * b, -140], [6, -160], [-26 * b, -156], [-40 * b, -126], [-36 * b, -60]]
    : [[-38 * b, 18], [36 * b + belly, 18], [42 * b + belly * 1.6, -60], [48 * b + belly * 0.6, -118], [34 * b, -152], [6, -164], [-28 * b, -160], [-46 * b, -128], [-44 * b, -60]]);
  if (o === 'saree') {                                             // blouse over a bare midriff
    const pc = D.pallu || D.top; smooth(g, [[-4, -160], [-34 * b, -150], [-60 * b, -60], [-56 * b, 14], [-36 * b, 4], [-38 * b, -110]]); paint(g, C, pc, 2.5);   // pallu falling behind
    tor(); paint(g, C, skin); if (C.sil) { tor(); paint(g, C, '#000'); return; }
    g.save(); tor(); g.clip(); g.fillStyle = D.top; g.fillRect(-80, -200, 180, 130); shadeIn(g, C, tor, shade(D.top, -0.25), () => g.fillRect(-90, -200, 50 * b, 130)); g.restore();
    g.strokeStyle = EP.ink; g.lineWidth = 2.5; g.beginPath(); g.moveTo(-40 * b, -70); g.quadraticCurveTo(0, -64, 40 * b, -72); g.stroke(); tor(); g.stroke();
    // pallu: from the waist over the near shoulder, falling behind
    pts(g, [[-30 * b, 16], [4 * b, 16], [34 * b, -118], [26 * b, -150], [0, -162], [-12 * b, -150]]); paint(g, C, pc, 2.5);   // pallu band across the chest
    g.save(); g.strokeStyle = EP.gold; g.lineWidth = 5; g.beginPath(); g.moveTo(4 * b, 14); g.lineTo(34 * b, -118); g.lineTo(26 * b, -148); g.stroke(); g.restore();
    necklace(g, C, b, true); return;
  }
  tor(); paint(g, C, top);
  shadeIn(g, C, tor, bare ? skinDk : shade(top, -0.28), () => { g.beginPath(); g.ellipse(-62 * b, -70, 42 * b, 120, 0, 0, TAU); g.fill(); });
  if (C.sil) return;
  if (bare) {
    g.strokeStyle = shade(skin, -0.32); g.lineWidth = 2.5; g.beginPath(); g.moveTo(-6, -120); g.quadraticCurveTo(14, -108, 34 * b, -118); g.moveTo(10, -60); g.quadraticCurveTo(12, -40, 10, -20); g.stroke();   // chest + belly line
    if (o === 'ascetic' || o === 'tiger') { g.strokeStyle = '#F4EEE2'; g.lineWidth = 4; g.beginPath(); g.moveTo(28 * b, -150); g.quadraticCurveTo(0, -70, -32 * b, 10); g.stroke(); }   // sacred thread
    if (o === 'ascetic' || o === 'tiger') { g.fillStyle = EP.bead; for (let i = 0; i < 11; i++) { const a = 0.25 + i * 0.24; g.beginPath(); g.arc(6 + Math.cos(a) * 30 * b, -158 + Math.sin(a) * 30, 4.2, 0, TAU); g.fill(); } }  // rudraksha
    if (o === 'tiger') { g.save(); g.lineCap = 'round'; g.strokeStyle = EP.ink; g.lineWidth = 13; g.beginPath(); g.moveTo(-26, -158); g.quadraticCurveTo(6, -120, 36 * b, -150); g.stroke(); g.strokeStyle = '#4E7A5A'; g.lineWidth = 8; g.stroke(); g.fillStyle = '#4E7A5A'; g.beginPath(); g.ellipse(40 * b, -156, 9, 6, 0.4, 0, TAU); g.fill(); g.restore(); }   // snake
    if (o === 'pitambar') { necklace(g, C, b, false); g.save(); g.lineCap = 'round'; g.strokeStyle = EP.ink; g.lineWidth = 20; g.beginPath(); g.moveTo(34 * b, -150); g.quadraticCurveTo(-6, -60, -40 * b, -20); g.stroke(); g.strokeStyle = D.low; g.lineWidth = 14; g.stroke(); g.restore(); }   // uttariya scarf
  } else {
    if (o === 'armor') {                                            // gold scale breastplate
      g.save(); tor(); g.clip(); g.fillStyle = EP.gold; g.fillRect(-60 * b, -150, 130 * b + belly * 2, 110);
      g.strokeStyle = EP.goldDk; g.lineWidth = 2; for (let r = 0; r < 6; r++) for (let c = -3; c < 5; c++) { g.beginPath(); g.arc(c * 18 * b + (r % 2) * 9, -140 + r * 17, 9, 0, Math.PI); g.stroke(); } g.restore();
      g.strokeStyle = EP.ink; g.lineWidth = 2.5; g.beginPath(); g.moveTo(-46 * b, -40); g.quadraticCurveTo(0, -30, 44 * b + belly, -42); g.stroke();
    } else {
      g.save(); g.lineCap = 'round'; g.strokeStyle = EP.ink; g.lineWidth = 18; g.beginPath(); g.moveTo(30 * b, -150); g.lineTo(-30 * b, 8); g.stroke(); g.strokeStyle = EP.gold; g.lineWidth = 12; g.stroke(); g.restore();   // sash
    }
    necklace(g, C, b, false);
  }
  if (o === 'bark' && !bare) { g.strokeStyle = shade(top, -0.35); g.lineWidth = 2.5; for (let i = 0; i < 5; i++) { g.beginPath(); g.moveTo(-30 * b + i * 14, -150); g.lineTo(-34 * b + i * 16, 10); g.stroke(); } }
  if (o !== 'ascetic' && o !== 'bark') { pts(g, [[-40 * b, -6], [38 * b + belly, -6], [38 * b + belly, 14], [-40 * b, 14]]); paint(g, C, EP.gold, 2.5); g.fillStyle = EP.red; g.beginPath(); g.arc(14 * b, 4, 6, 0, TAU); g.fill(); g.strokeStyle = EP.ink; g.lineWidth = 2; g.stroke(); }
}
function necklace(g, C, b, fem) {
  if (C.sil) return;
  g.beginPath(); g.ellipse(6, -150, (fem ? 26 : 34) * b, fem ? 16 : 20, 0, 0.15, Math.PI - 0.15); g.strokeStyle = EP.ink; g.lineWidth = 12; g.stroke(); g.strokeStyle = EP.gold; g.lineWidth = 7; g.stroke();
  g.fillStyle = EP.red; g.beginPath(); g.arc(14, fem ? -132 : -126, 6, 0, TAU); g.fill(); g.strokeStyle = EP.ink; g.lineWidth = 2; g.stroke();
}

function arm(g, D, sh, a, e, col, C, near, st, hand = 'fist', held = null) {
  const b = D.build || 1, fem = !!D.female, el = at(sh, a, fem ? 94 : 100), fa = a + clamp(e, 0, 2.4), wr = at(el, fa, fem ? 88 : 92);
  limb(g, [sh, el, wr], [(fem ? 22 : 30) * b, (fem ? 18 : 24) * b], col, C);
  if (!C.sil) { band(g, sh, el, 0.3, 0.42, (fem ? 22 : 30) * b, C); if (fem) { band(g, el, wr, 0.72, 0.78, 18 * b, C); band(g, el, wr, 0.84, 0.9, 18 * b, C, EP.red); } else band(g, el, wr, 0.8, 0.9, 24 * b, C); }
  const hp = at(wr, fa, 8);
  if (hand === 'point' || hand === 'thumb') { g.save(); g.translate(...hp); g.rotate(-fa); g.beginPath(); g.arc(0, 0, (fem ? 11 : 14) * b, 0, TAU); paint(g, C, col, 2.5);
    if (hand === 'point') limb(g, [[2, 6], [4, 34 * b]], [8 * b], col, C); else limb(g, [[-6, -2], [-10, -24 * b]], [9 * b], col, C); g.restore(); }
  else if (hand === 'open') { g.save(); g.translate(...hp); g.rotate(-fa); g.beginPath(); g.ellipse(0, 6, 11 * b, 17 * b, 0, 0, TAU); paint(g, C, col, 2.5); g.beginPath(); g.ellipse(-10 * b, -2, 5, 9, -0.5, 0, TAU); paint(g, C, col, 2); g.restore(); }
  else { g.beginPath(); g.arc(...hp, (fem ? 11 : 14) * b, 0, TAU); paint(g, C, col, 2.5); }
  if (near && !C.sil && (D.outfit === 'armor' || D.outfit === 'royal')) { g.beginPath(); g.arc(sh[0], sh[1] + 4, 20 * b, Math.PI * 1.05, Math.PI * 2.0); g.closePath(); paint(g, C, EP.gold, 2.5); }   // shoulder guard
  if (held) heldItem(g, held, hp, fa, st, C, b);
}
function heldItem(g, kind, h, fa, st, C, b) {
  const ink = C.sil ? EP.sil : EP.ink; g.save(); g.translate(...h); g.lineCap = 'round';
  if (kind === 'staff' || kind === 'spear' || kind === 'trishul') {
    g.rotate(st); g.strokeStyle = ink; g.lineWidth = 11; g.beginPath(); g.moveTo(0, -230); g.lineTo(0, 250); g.stroke();
    if (!C.sil) { g.strokeStyle = kind === 'staff' ? '#7A5230' : '#8A8A92'; g.lineWidth = 6; g.beginPath(); g.moveTo(0, -226); g.lineTo(0, 246); g.stroke(); }
    if (kind === 'spear') { pts(g, [[-11, -228], [0, -290], [11, -228]]); paint(g, C, '#C8CCD4', 2.5); }
    if (kind === 'trishul') { g.strokeStyle = ink; g.lineWidth = 8; g.beginPath(); g.moveTo(-30, -300); g.quadraticCurveTo(-30, -236, 0, -232); g.quadraticCurveTo(30, -236, 30, -300); g.moveTo(0, -232); g.lineTo(0, -318); g.stroke();
      if (!C.sil) { g.strokeStyle = '#D8DCE4'; g.lineWidth = 4; g.stroke(); } g.fillStyle = C.sil ? EP.sil : '#C9973F'; g.beginPath(); g.ellipse(0, -214, 12, 16, 0, 0, TAU); g.fill(); }   // trishul + damaru-like knot
  } else if (kind === 'sword') { g.rotate(-fa + Math.PI); pts(g, [[-7, 0], [-5, 210], [0, 240], [5, 210], [7, 0]]); paint(g, C, '#E4E8EE', 2.5); pts(g, [[-24, -4], [24, -4], [24, 6], [-24, 6]]); paint(g, C, EP.gold, 2); }
  else if (kind === 'mace') { g.rotate(-fa + Math.PI * 0.85); limb(g, [[0, 8], [0, -150]], [10], '#8A5A2A', C); g.beginPath(); g.arc(0, -180, 38 * b, 0, TAU); paint(g, C, EP.gold, 3); if (!C.sil) { g.strokeStyle = EP.goldDk; g.lineWidth = 3; for (let i = -1; i <= 1; i++) { g.beginPath(); g.ellipse(0, -180, 38 * b, 12, 0, 0, TAU); g.stroke(); g.beginPath(); g.ellipse(0, -180 + i * 18, 34 * b, 6, 0, 0, TAU); g.stroke(); } } }
  else if (kind === 'bow') { g.rotate(-fa); g.strokeStyle = ink; g.lineWidth = 11; g.beginPath(); g.arc(-60, 0, 170, -0.95, 0.95); g.stroke(); if (!C.sil) { g.strokeStyle = '#8A5A2A'; g.lineWidth = 6; g.stroke(); }
    g.strokeStyle = C.sil ? EP.sil : '#EDE3D0'; g.lineWidth = 2; g.beginPath(); g.moveTo(-60 + Math.cos(-0.95) * 170, Math.sin(-0.95) * 170); g.lineTo(-60 + Math.cos(0.95) * 170, Math.sin(0.95) * 170); g.stroke(); }
  else if (kind === 'chai') { g.rotate(0); g.translate(4, -20); pts(g, [[-13, -26], [13, -26], [10, 14], [-10, 14]]); g.fillStyle = 'rgba(255,248,235,0.55)'; g.fill(); g.strokeStyle = EP.ink; g.lineWidth = 2.5; g.stroke();
    g.fillStyle = '#C8823A'; pts(g, [[-11.5, -12], [11.5, -12], [10, 12], [-10, 12]]); g.fill(); for (let i = -1; i <= 1; i++) { g.strokeStyle = 'rgba(255,255,255,0.5)'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(i * 6, -24); g.lineTo(i * 5, 12); g.stroke(); } }
  else if (kind === 'phone') { g.rotate(-fa + Math.PI); g.translate(0, 10); g.beginPath(); g.roundRect(-16, -6, 32, 58, 6); paint(g, C, '#1A1A1E', 2.5); if (!C.sil) { g.fillStyle = '#5FE3FF'; g.fillRect(-12, -1, 24, 46); } }
  else if (kind === 'kamandal') { g.translate(0, 26); g.beginPath(); g.ellipse(0, 18, 22, 20, 0, 0, TAU); paint(g, C, '#6B4424', 2.5); g.strokeStyle = ink; g.lineWidth = 4; g.beginPath(); g.arc(0, 0, 18, Math.PI, TAU); g.stroke(); }
  g.restore();
}
function foot(g, an, col, C) { smooth(g, [[an[0] - 12, an[1] - 10], [an[0] + 10, an[1] - 12], [an[0] + 40, an[1] - 2], [an[0] + 38, an[1] + 6], [an[0] - 12, an[1] + 6]]); paint(g, C, col, 2.5); }

function halo(g, D, t) {                                           // prabhavali: a glowing disc + flame-edged ring behind the head
  const col = D.aura || '#FFE3A0'; g.save(); g.translate(0, -60);
  const gr = g.createRadialGradient(0, 0, 10, 0, 0, 120); gr.addColorStop(0, hexA(col, 0.9)); gr.addColorStop(0.7, hexA(col, 0.45)); gr.addColorStop(1, hexA(col, 0));
  g.fillStyle = gr; g.beginPath(); g.arc(0, 0, 120, 0, TAU); g.fill();
  g.strokeStyle = hexA('#FFF4D0', 0.85); g.lineWidth = 4; g.beginPath(); g.arc(0, 0, 92, 0, TAU); g.stroke();
  g.fillStyle = hexA('#FFE8B0', 0.7); for (let i = 0; i < 24; i++) { const a = (i / 24) * TAU + t * 0.2, f = 1 + 0.12 * Math.sin(t * 5 + i * 1.7); g.beginPath(); g.moveTo(Math.cos(a - 0.08) * 94, Math.sin(a - 0.08) * 94); g.lineTo(Math.cos(a) * 112 * f, Math.sin(a) * 112 * f); g.lineTo(Math.cos(a + 0.08) * 94, Math.sin(a + 0.08) * 94); g.fill(); }
  g.restore();
}

// ---------- heads ----------
const HEADCACHE = new Map();
function heads(g, D, P, A, C) {
  const F = { expr: A.mouth > 0.05 ? 'laugh' : P.expr || 'neutral', k: A.mouth > 0.05 ? A.mouth : 1, blink: A.blink, talk: A.talk, look: A.look ?? 0.25 };
  g.save(); g.translate(8, -50);
  if (D.heads > 1 && !C.sil) {                                     // the other nine heads in a row behind, farthest first; cached bitmaps
    const slots = [[-232, 4], [-186, 2], [-140, 0], [-94, -2], [-48, -4], [188, 4], [142, 2], [96, 0], [50, -2]].sort((p, q) => Math.abs(q[0]) - Math.abs(p[0]));
    const img = smallHead(D, F);
    for (const [hx, hy] of slots) g.drawImage(img.c, hx * 0.62 - img.ax, hy - 6 - img.ay, img.w, img.h);
  }
  face(g, D, F, C, false);
  g.restore();
}
function smallHead(D, F) {
  const key = `${D.name}|${F.expr}|${Math.round(clamp(F.k) * 4)}|${F.blink > 0.45 ? 1 : 0}`;
  let e = HEADCACHE.get(key); if (e) return e;
  const R = 2.6, sc = 0.6, W = 200, H = 300, c = document.createElement('canvas'); c.width = W * sc * R; c.height = H * sc * R;
  const x = c.getContext('2d'); x.translate(c.width * 0.5, c.height * 0.62); x.scale(sc * R, sc * R);
  face(x, D, { ...F, k: Math.round(clamp(F.k) * 4) / 4 }, { sil: false }, true);
  x.setTransform(1, 0, 0, 1, 0, 0); x.globalCompositeOperation = 'source-atop'; x.fillStyle = 'rgba(30,14,6,0.26)'; x.fillRect(0, 0, c.width, c.height);
  e = { c, w: c.width / R, h: c.height / R, ax: c.width * 0.5 / R, ay: c.height * 0.62 / R }; HEADCACHE.set(key, e); return e;
}

const LAYOUT = {
  human:  { path: [[-40, -26], [-22, -44], [8, -47], [34, -36], [45, -18], [48, -6], [58, 6], [48, 12], [47, 22], [39, 36], [22, 48], [0, 48], [-22, 38], [-38, 16]], eyeN: [17, -8, 11, 7], eyeF: [42, -8, 5.5, 6.5], mouth: [22, 48, 25], ear: [-20, 4] },
  female: { path: [[-38, -24], [-20, -42], [8, -45], [32, -34], [42, -18], [45, -6], [52, 4], [45, 10], [44, 20], [36, 33], [20, 42], [0, 43], [-20, 35], [-36, 16]], eyeN: [16, -8, 11, 7.5], eyeF: [40, -8, 5.5, 7], mouth: [24, 44, 24], ear: [-20, 4] },
  vanara: { path: [[-40, 10], [-38, -26], [-14, -46], [16, -44], [34, -28], [40, -10], [62, 2], [70, 20], [62, 38], [38, 46], [14, 40], [-10, 36], [-32, 28]], mask: [[4, -26], [36, -28], [44, -6], [66, 6], [70, 22], [60, 38], [36, 44], [14, 36], [2, 8]], eyeN: [16, -12, 10, 7], eyeF: [38, -12, 5, 6.5], mouth: [36, 64, 31], ear: [-30, -2] },
};
const LIDS = { neutral: [0.08, 0.08], smile: [0.12, 0.12], smirk: [0.25, 0.1], angry: [0.15, 0.55], determined: [0.12, 0.42], sad: [0.5, 0.08], calm: [0.5, 0.5], fear: [0.02, 0.02], shock: [0, 0] };
function face(g, D, F, C, small) {
  const kind = D.head === 'vanara' || D.head === 'monkey' ? 'vanara' : D.female ? 'female' : 'human', L = LAYOUT[kind];
  const skin = D.skin, skinDk = shade(skin, -0.22), hair = D.hair || '#1C120D', hs = D.hairStyle || 'short';
  // hair behind
  if (!small && (hs === 'long' || hs === 'wild')) { smooth(g, hs === 'wild' ? [[-28, -40], [-70, -30], [-86, 20], [-70, 80], [-40, 70], [-56, 40], [-24, 20]] : [[-30, -34], [-56, -14], [-64, 34], [-56, 74], [-34, 66], [-24, 24]]); paint(g, C, hair, 2.5); }
  if (hs === 'bun') { g.beginPath(); g.arc(-40, -10, 20, 0, TAU); paint(g, C, hair, 2.5); if (!C.sil) { g.strokeStyle = EP.gold; g.lineWidth = 3; g.beginPath(); g.arc(-40, -10, 13, -1, 1.6); g.stroke(); } }
  if (hs === 'braid' && !small) { g.save(); g.lineCap = 'round'; for (let i = 0; i < 6; i++) { g.beginPath(); g.ellipse(-36 - i * 2, 6 + i * 22, 11 - i * 0.6, 13, 0.1, 0, TAU); paint(g, C, hair, 2); } g.restore(); }
  // ear
  g.beginPath(); g.ellipse(L.ear[0], L.ear[1], kind === 'vanara' ? 15 : 9, kind === 'vanara' ? 16 : 13, 0, 0, TAU); paint(g, C, skin, 2.5);
  // face
  const fc = () => smooth(g, L.path); fc(); paint(g, C, skin);
  if (kind === 'vanara' && !C.sil) { smooth(g, L.mask); g.fillStyle = D.mask || '#E8B888'; g.fill(); }
  shadeIn(g, C, fc, skinDk, () => { g.beginPath(); g.ellipse(-50, 6, 36, 62, 0, 0, TAU); g.fill(); });
  // short hair cap / jata / wild top
  if (hs === 'short' || hs === 'long' || hs === 'bun' || hs === 'braid' || hs === 'wild' || hs === 'curly') { smooth(g, [[-40, -20], [-36, -40], [-10, -52], [22, -50], [40, -36], [30, -30], [6, -34], [-20, -26]]); paint(g, C, hair, 2.5); }
  if (hs === 'quiff') { smooth(g, [[-42, -18], [-40, -44], [-16, -60], [16, -78], [50, -74], [60, -54], [44, -40], [22, -46], [-4, -40], [-24, -26]]); paint(g, C, hair, 2.5);
    if (!C.sil) { g.strokeStyle = shade(hair.length === 7 ? hair : '#21160F', 0.25); g.lineWidth = 3; g.beginPath(); g.moveTo(-10, -52); g.quadraticCurveTo(14, -70, 46, -66); g.moveTo(-24, -40); g.quadraticCurveTo(0, -56, 30, -54); g.stroke(); } }
  if (hs === 'ponytail') { smooth(g, [[-40, -20], [-36, -40], [-10, -52], [22, -50], [40, -36], [30, -30], [6, -34], [-20, -26]]); paint(g, C, hair, 2.5);
    if (!small) { g.save(); g.lineCap = 'round'; g.strokeStyle = C.sil ? EP.sil : EP.ink; g.lineWidth = 26; g.beginPath(); g.moveTo(-38, -24); g.quadraticCurveTo(-70, 0, -62, 50); g.stroke(); g.strokeStyle = C.sil ? EP.sil : hair; g.lineWidth = 20; g.stroke(); g.restore(); } }
  if (hs === 'curly') { g.fillStyle = C.sil ? EP.sil : hair; for (const [cx, cy, r] of [[-36, -24, 16], [-30, -44, 18], [-10, -56, 18], [14, -58, 17], [34, -48, 15], [-44, -4, 13], [42, -34, 11]]) { g.beginPath(); g.arc(cx, cy, r, 0, TAU); g.fill(); if (!C.sil) { g.strokeStyle = EP.ink; g.lineWidth = 2; g.stroke(); } } }
  if (hs === 'jata') { smooth(g, [[-40, -18], [-40, -42], [-24, -54], [-12, -58], [-14, -82], [-2, -98], [14, -94], [18, -76], [12, -58], [30, -50], [40, -36], [8, -38], [-20, -28]]); paint(g, C, hair, 2.5);
    if (!C.sil) { g.strokeStyle = D.divine ? EP.gold : EP.bead; g.lineWidth = 4; g.beginPath(); g.moveTo(-14, -60); g.lineTo(14, -60); g.stroke(); }
    if (!C.sil) { g.strokeStyle = shade(hair.length === 7 ? hair : '#1C120D', -0.3); g.lineWidth = 2; for (let i = 0; i < 3; i++) { g.beginPath(); g.moveTo(-8 + i * 7, -62); g.quadraticCurveTo(-6 + i * 6, -78, -2 + i * 4, -94); g.stroke(); g.beginPath(); g.moveTo(-34 + i * 14, -24); g.quadraticCurveTo(-30 + i * 14, -38, -22 + i * 14, -50); g.stroke(); } }
    if (!small) { g.save(); g.lineCap = 'round'; g.strokeStyle = C.sil ? EP.sil : hair; g.lineWidth = 9; for (let i = 0; i < 3; i++) { g.beginPath(); g.moveTo(-38 + i * 6, -10); g.quadraticCurveTo(-56 - i * 4, 30, -48 - i * 6, 80 + i * 8); g.stroke(); } g.restore(); } }
  if (C.sil) { crown(g, D, C, small); return; }
  g.beginPath(); g.ellipse(L.ear[0], L.ear[1], 9, 13, 0, -1.2, 1.4); g.strokeStyle = EP.ink; g.lineWidth = 2.5; g.stroke();
  if (D.divine) { crown(g, D, C, small); radiance(g, L); return; }   // no drawn deity face: radiant light over it
  // beard (under the mouth)
  if (D.beard) { smooth(g, D.beard === 'long' ? [[-6, 26], [50, 26], [46, 62], [28, 110], [10, 96], [-8, 56]] : [[-6, 28], [48, 26], [44, 46], [22, 58], [2, 50]]); paint(g, C, hair, 2.5); }
  const ex = F.expr, eye = (cx, cy, w, h, inner) => eyeShape(g, D, F, skin, cx, cy, w, h, inner);
  eye(...L.eyeN, 1); eye(...L.eyeF, -1);
  brows(g, D, F, L);
  if (D.old) { g.strokeStyle = shade(skin, -0.4); g.lineWidth = 1.6; g.beginPath(); g.moveTo(L.eyeN[0] - 12, L.eyeN[1] + 10); g.quadraticCurveTo(L.eyeN[0], L.eyeN[1] + 16, L.eyeN[0] + 10, L.eyeN[1] + 11); g.moveTo(4, -32); g.quadraticCurveTo(16, -36, 30, -31); g.stroke(); }
  if (D.tilak) { g.fillStyle = '#E8DCC0'; g.fillRect(26, -40, 3, 14); g.fillRect(32, -40, 3, 14); g.fillStyle = EP.red; g.fillRect(29, -38, 3, 12); }
  if (D.bindi) { g.fillStyle = EP.red; g.beginPath(); g.arc(30, -24, 3.2, 0, TAU); g.fill(); }
  mouthShape(g, D, F, L);
  if (D.moustache) { g.save(); g.lineCap = 'round'; g.strokeStyle = hair; const m = D.moustache, mx = L.mouth[1] + 2, my = L.mouth[2] - 9;
    if (m === 'curl') { g.lineWidth = 7; g.beginPath(); g.moveTo(mx, my); g.quadraticCurveTo(mx - 18, my - 4, mx - 28, my + 2); g.quadraticCurveTo(mx - 38, my + 6, mx - 38, my - 5); g.stroke(); g.lineWidth = 5; g.beginPath(); g.moveTo(mx, my); g.quadraticCurveTo(mx + 8, my - 1, mx + 10, my - 9); g.stroke(); }
    else { g.lineWidth = m === 'thick' ? 8 : 4; g.beginPath(); g.moveTo(mx + 2, my); g.quadraticCurveTo(mx - 14, my - 3, mx - 26, my + 4); g.stroke(); }
    g.restore(); }
  if (D.nosering) { g.strokeStyle = EP.gold; g.lineWidth = 2.5; g.beginPath(); g.arc(50, 12, 6, -0.5, 3.6); g.stroke(); }
  if (D.earring === 'hoop') { g.strokeStyle = EP.gold; g.lineWidth = 4; g.beginPath(); g.arc(L.ear[0], L.ear[1] + 20, 8, 0, TAU); g.stroke(); }
  else if (D.earring === 'stud') { g.fillStyle = EP.gold; g.beginPath(); g.arc(L.ear[0], L.ear[1] + 12, 4, 0, TAU); g.fill(); }
  if (D.glasses) { const [ax, ay, aw] = L.eyeN, [bx, by] = L.eyeF; g.save(); g.strokeStyle = D.glasses === 'neon' ? '#5FE3FF' : '#1A1A1E'; g.lineWidth = 3.5; g.fillStyle = 'rgba(180,220,255,0.18)';
    g.beginPath(); g.roundRect(ax - aw - 5, ay - 12, 2 * aw + 10, 22, 7); g.fill(); g.stroke(); g.beginPath(); g.roundRect(bx - 8, by - 12, 14, 22, 6); g.fill(); g.stroke();
    g.beginPath(); g.moveTo(ax + aw + 5, ay - 4); g.lineTo(bx - 8, by - 4); g.moveTo(ax - aw - 5, ay - 4); g.lineTo(L.ear[0] + 6, L.ear[1] - 4); g.stroke(); g.restore(); }
  if (D.cap) { g.save(); smooth(g, [[-44, -22], [-40, -50], [-10, -62], [24, -58], [42, -40], [40, -26]]); paint(g, C, D.cap, 2.5); pts(g, [[-44, -26], [-80, -22], [-80, -14], [-42, -16]]); paint(g, C, shade(D.cap, -0.2), 2.5); g.restore(); }   // cap worn backwards
  crown(g, D, C, small);
}
function radiance(g, L) {
  const cx = (L.eyeN[0] + L.eyeF[0]) / 2, cy = L.eyeN[1] + 10, gr = g.createRadialGradient(cx, cy, 4, cx, cy, 64);
  gr.addColorStop(0, 'rgba(255,253,240,1)'); gr.addColorStop(0.55, 'rgba(255,240,200,0.92)'); gr.addColorStop(1, 'rgba(255,226,160,0)');
  g.fillStyle = gr; g.beginPath(); g.arc(cx, cy, 64, 0, TAU); g.fill();
}
function eyeShape(g, D, F, skin, cx, cy, w, h, inner) {
  const ex = F.expr; g.strokeStyle = EP.ink; g.lineCap = 'round';
  if (ex === 'laugh') { g.lineWidth = 4; g.beginPath(); g.moveTo(cx - w, cy + 3); g.quadraticCurveTo(cx, cy - 8, cx + w, cy + 3); g.stroke(); return; }
  if (F.blink > 0.45) { g.lineWidth = 3.5; g.beginPath(); g.moveTo(cx - w, cy); g.quadraticCurveTo(cx, cy + 5, cx + w, cy); g.stroke(); return; }
  const op = ex === 'shock' || ex === 'fear' ? 1.35 : 1, bot = ex === 'smile' ? 0.5 : 1.1;
  const sh = () => { g.beginPath(); g.moveTo(cx - w, cy); g.quadraticCurveTo(cx, cy - h * 1.5 * op, cx + w, cy); g.quadraticCurveTo(cx, cy + h * bot * op, cx - w, cy); };
  sh(); g.fillStyle = EP.cream; g.fill(); g.lineWidth = 2; g.stroke();
  g.save(); sh(); g.clip();
  const lk = F.look ?? 0.25; g.fillStyle = EP.iris; g.beginPath(); g.arc(cx + w * lk, cy, h * (op > 1 ? 0.55 : 0.8), 0, TAU); g.fill();
  g.fillStyle = '#fff'; g.beginPath(); g.arc(cx + w * lk + 2, cy - 2.5, 1.8, 0, TAU); g.fill();
  const [ci, co] = LIDS[ex] || LIDS.neutral, cl = inner > 0 ? co : ci, cr = inner > 0 ? ci : co;   // [inner, outer] lid cover; near eye's inner corner is +x
  const yL = cy - h * 1.6 + h * 2.4 * cl, yR = cy - h * 1.6 + h * 2.4 * cr;
  g.fillStyle = skin; g.beginPath(); g.moveTo(cx - w - 3, cy - h * 3); g.lineTo(cx + w + 3, cy - h * 3); g.lineTo(cx + w + 3, yR); g.lineTo(cx - w - 3, yL); g.closePath(); g.fill();
  if (F.blink > 0.1) { g.fillRect(cx - w - 3, cy - h * 3, 2 * w + 6, h * 3 - h * 1.6 + h * 2.6 * F.blink); }
  g.restore();
  g.lineWidth = D.female ? 4 : 3.5; g.beginPath(); g.moveTo(cx - w - 1, Math.max(yL, cy - h * 1.2) ); g.lineTo(cx + w + 1, Math.max(yR, cy - h * 1.2)); g.stroke();   // lid line
  if (D.female) { g.lineWidth = 3; g.beginPath(); g.moveTo(cx + w * inner, cy - 1); g.lineTo(cx + (w + 6) * inner, cy - 6); g.stroke(); }   // lash flick
}
function brows(g, D, F, L) {
  const ex = F.expr, fierce = D.brow === 'fierce', lw = fierce ? 7 : D.female ? 3.5 : 5.5;
  g.save(); g.strokeStyle = D.old ? shade(D.hair || '#888888', -0.1) : (D.hair || '#1C120D'); if (D.head === 'vanara') g.strokeStyle = shade(D.hair, -0.35);
  g.lineCap = 'round'; g.lineWidth = lw;
  const one = ([cx, cy, w], inner) => {
    const base = cy - 18, xi = cx + (w + 2) * inner, xo = cx - (w + 2) * inner;
    let yi = base, yo = base;
    if (ex === 'angry' || ex === 'determined' || (fierce && ex === 'neutral')) { yi = base + 8; yo = base - 4; }
    else if (ex === 'sad' || ex === 'fear') { yi = base - 7; yo = base + 3; }
    else if (ex === 'shock' || ex === 'laugh') { yi = base - 7; yo = base - 6; }
    else if (ex === 'smirk') { yi = base + (inner > 0 ? 2 : -6); yo = base - 2; }
    g.beginPath(); g.moveTo(xo, yo); g.quadraticCurveTo(cx, Math.min(yi, yo) - 4, xi, yi); g.stroke();
  };
  one(L.eyeN, 1); one(L.eyeF, -1); g.restore();
}
function mouthShape(g, D, F, L) {
  const [x0, x1, y0] = L.mouth, y = y0 + (D.moustache ? 6 : 0), ex = F.expr, open = F.talk > 0.05 ? F.talk : ex === 'laugh' ? clamp(F.k) : 0;
  g.strokeStyle = EP.ink; g.lineCap = 'round';
  if (open > 0.05 || ex === 'shock' || ex === 'fear') {
    if (ex === 'shock' || (ex === 'fear' && open < 0.05)) { g.fillStyle = EP.mouth; g.beginPath(); g.ellipse((x0 + x1) / 2 + 2, y + 6, 6, 9, 0, 0, TAU); g.fill(); g.lineWidth = 2.5; g.stroke(); return; }
    const k = clamp(open), big = ex === 'laugh', mo = () => { g.beginPath(); g.moveTo(x0, y); g.quadraticCurveTo((x0 + x1) / 2, y - 3, x1, y - 4); g.quadraticCurveTo(x1 - 8, y + (big ? 24 : 16) * k, x0, y); g.closePath(); };
    mo(); g.fillStyle = EP.mouth; g.fill();
    g.save(); mo(); g.clip(); g.fillStyle = EP.white; g.fillRect(x0 - 2, y - 7, x1 - x0 + 4, 7); g.fillStyle = EP.tongue; g.beginPath(); g.ellipse((x0 + x1) / 2, y + 3 + 20 * k, 10, 7, 0, 0, TAU); g.fill(); g.restore();
    mo(); g.lineWidth = 2.5; g.stroke();
  } else {
    const yy = { smile: [y + 2, y + 7, y - 3], smirk: [y + 4, y + 4, y - 2], angry: [y + 4, y + 2, y + 5], sad: [y + 4, y - 2, y + 5], determined: [y + 3, y + 3, y + 3], calm: [y + 2, y + 5, y] }[ex] || [y + 3, y + 3, y + 1];
    g.lineWidth = D.female ? 3.5 : 3; g.strokeStyle = D.female ? EP.lips : EP.ink; g.beginPath(); g.moveTo(x0 + 4, yy[0]); g.quadraticCurveTo((x0 + x1) / 2, yy[1], x1, yy[2]); g.stroke();
  }
  if (D.fangs) { g.fillStyle = EP.white; g.strokeStyle = EP.ink; g.lineWidth = 1.5; for (const fx of [x0 + 8, x1 - 6]) { pts(g, [[fx - 3, y + 1], [fx, y + 11], [fx + 3, y + 1]]); g.fill(); g.stroke(); } }
}
function crown(g, D, C, small) {
  const c = D.crown; if (!c) return; g.save(); if (small) g.scale(0.8, 0.8);
  if (c === 'mukut' || c === 'small') {
    const H = c === 'mukut' ? 152 : 104;
    pts(g, [[-30, -46], [34, -48], [22, -46 - (H - 46) * 0.5], [6, -H], [-10, -46 - (H - 46) * 0.5]]); paint(g, C, EP.gold, 2.5);
    if (!C.sil) { g.strokeStyle = EP.goldDk; g.lineWidth = 3; for (let i = 0; i < (c === 'mukut' ? 4 : 2); i++) { const y = -60 - i * 20, w = 28 - i * 6; g.beginPath(); g.moveTo(4 - w, y); g.lineTo(6 + w, y - 1); g.stroke(); }
      g.fillStyle = '#2E8A5E'; g.beginPath(); g.arc(6, -46 - (H - 46) * 0.36, 5, 0, TAU); g.fill(); g.fillStyle = EP.goldHi; g.beginPath(); g.arc(6, -H - 4, 5, 0, TAU); g.fill(); }
    pts(g, [[-42, -30], [44, -32], [42, -50], [-38, -48]]); paint(g, C, EP.gold, 2.5);
    if (!C.sil) { g.fillStyle = EP.red; g.beginPath(); g.arc(18, -40, 6, 0, TAU); g.fill(); g.strokeStyle = EP.ink; g.lineWidth = 2; g.stroke(); }
    pts(g, [[-38, -44], [-58, -78], [-26, -56]]); paint(g, C, EP.gold, 2.5); pts(g, [[40, -46], [56, -82], [26, -58]]); paint(g, C, EP.gold, 2.5);
  } else if (c === 'tiara') { pts(g, [[-34, -34], [36, -36], [28, -54], [14, -46], [4, -64], [-6, -46], [-20, -54]]); paint(g, C, EP.gold, 2.5); if (!C.sil) { g.fillStyle = EP.red; g.beginPath(); g.arc(4, -48, 4.5, 0, TAU); g.fill(); } }
  else if (c === 'band') { pts(g, [[-42, -28], [44, -30], [42, -42], [-40, -40]]); paint(g, C, EP.gold, 2.5); if (!C.sil) { g.fillStyle = EP.red; g.beginPath(); g.arc(20, -35, 4.5, 0, TAU); g.fill(); } }
  else if (c === 'crescent') { g.beginPath(); g.arc(14, -84, 20, -0.6, 2.4); g.arc(18, -90, 16, 2.4, -0.6, true); g.closePath(); paint(g, C, '#F4F1E6', 2); }
  g.restore();
}
