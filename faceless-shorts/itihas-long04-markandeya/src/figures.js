// Painted figures for long-form #4: soft shapes, no outlines, lit by the scene. Units: a standing adult is ~700 high at s = 1, origin between the feet, facing +x.
// Arm / leg angles are absolute: 0 = straight down, + = forward (+x), PI = straight up.
const TAU = Math.PI * 2;
export const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), lerp = (a, b, k) => a + (b - a) * k;
export const eio = (k) => { k = clamp(k); return k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2; }, eo = (k) => 1 - Math.pow(1 - clamp(k), 3);
export const hash = (i) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
export const mix = (a, b, k) => { const p = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)), A = p(a), B = p(b); return '#' + A.map((v, i) => Math.round(lerp(v, B[i], clamp(k))).toString(16).padStart(2, '0')).join(''); };
const dir = (a, l) => [Math.sin(a) * l, Math.cos(a) * l], add = (p, q) => [p[0] + q[0], p[1] + q[1]];
// ---- light a drawing: it is painted into a buffer, shaded away from the light, and given a rim on the light side ----
const BUFS = [0, 1].map(() => { const c = document.createElement('canvas'); c.width = 1920; c.height = 1080; return c; }), [B0, B1] = BUFS, b0 = B0.getContext('2d'), b1 = B1.getContext('2d');
export function lit(g, draw, { L = [0.7, -0.7], rim = '#ffd090', rw = 5, ra = 0.9, dark = '#05070f', shade = 0.62, a = 1, soft = 1, post = null } = {}) {
  const T = g.getTransform(), sc = Math.hypot(T.a, T.b) || 1, l = Math.hypot(L[0], L[1]) || 1, ox = (L[0] / l) * rw * sc, oy = (L[1] / l) * rw * sc;
  for (const b of [b0, b1]) { b.setTransform(1, 0, 0, 1, 0, 0); b.globalAlpha = 1; b.globalCompositeOperation = 'source-over'; b.filter = 'none'; b.clearRect(0, 0, 1920, 1080); }
  b0.setTransform(T); draw(b0); if (post) { b0.save(); b0.globalCompositeOperation = 'source-atop'; post(b0); b0.restore(); } b0.setTransform(1, 0, 0, 1, 0, 0);
  b1.drawImage(B0, 0, 0); b1.globalCompositeOperation = 'source-in'; b1.fillStyle = rim; b1.fillRect(0, 0, 1920, 1080); b1.globalCompositeOperation = 'destination-out'; if (soft) b1.filter = `blur(${(rw * 0.55 * sc).toFixed(2)}px)`; b1.drawImage(B0, -ox * 1.25, -oy * 1.25); b1.filter = 'none';
  b0.globalCompositeOperation = 'source-atop'; b0.globalAlpha = shade; b0.fillStyle = dark; b0.fillRect(0, 0, 1920, 1080); b0.globalAlpha = 1;
  b0.globalCompositeOperation = 'lighter'; b0.globalAlpha = ra; b0.drawImage(B1, 0, 0); b0.globalAlpha = 1;
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha *= a; g.drawImage(B0, 0, 0); g.restore();
}
function limb(c, A, B, wa, wb, col) { const an = Math.atan2(B[1] - A[1], B[0] - A[0]), n = [Math.sin(an), -Math.cos(an)]; c.fillStyle = col; c.beginPath(); c.moveTo(A[0] + n[0] * wa, A[1] + n[1] * wa);
  c.quadraticCurveTo((A[0] + B[0]) / 2 + n[0] * (wa * 0.62 + wb * 0.55), (A[1] + B[1]) / 2 + n[1] * (wa * 0.62 + wb * 0.55), B[0] + n[0] * wb, B[1] + n[1] * wb); c.arc(B[0], B[1], wb, an - Math.PI / 2, an + Math.PI / 2); c.quadraticCurveTo((A[0] + B[0]) / 2 - n[0] * (wa * 0.62 + wb * 0.55), (A[1] + B[1]) / 2 - n[1] * (wa * 0.62 + wb * 0.55), A[0] - n[0] * wa, A[1] - n[1] * wa); c.arc(A[0], A[1], wa, an + Math.PI / 2, an - Math.PI / 2); c.fill(); }
export const LOOKS = {
  rishi: { skin: '#b07c52', cloth: '#dd7c2c', cloth2: '#f0a24a', hair: '#f3eee4', style: 'jata', beard: 'long' },
  yudh: { skin: '#b9865e', cloth: '#d9c9a4', cloth2: '#efe2c2', hair: '#2a1c14', style: 'jata', beard: 'short' }, bhima: { skin: '#9a6444', cloth: '#93402c', cloth2: '#b85a3c', hair: '#1c120d', style: 'long', build: 1.32 },
  arjun: { skin: '#80543a', cloth: '#3d6c8c', cloth2: '#5d92b0', hair: '#1c120d', style: 'jata' }, twin: { skin: '#b98a62', cloth: '#5a7a4a', cloth2: '#7c9c66', hair: '#241812', style: 'long', build: 0.92 },
  drau: { skin: '#7e4e36', cloth: '#a8384c', cloth2: '#d06a5a', hair: '#140c08', style: 'long', fem: 1, build: 0.88 }, yash: { skin: '#c08a60', cloth: '#d08a28', cloth2: '#c8492a', hair: '#1a100b', style: 'braid', fem: 1, veil: '#c8492a', build: 0.92 },
  king: { skin: '#a87650', cloth: '#e0b868', cloth2: '#8a2f50', hair: '#d9d2c6', style: 'crown', beard: 'short', robe: '#7a2a4a' }, girl: { skin: '#c89468', cloth: '#2f7a6a', cloth2: '#e2a93b', hair: '#1a100b', style: 'braid', fem: 1, build: 0.86 },
  krishna: { skin: '#4a6ea8', cloth: '#f2b838', cloth2: '#f7d070', hair: '#141018', style: 'mukut', noFace: 1 },
  man: { skin: '#9c6a48', cloth: '#cbb890', cloth2: '#e0d2ac', hair: '#1c120d', style: 'short' }, scribe: { skin: '#a87650', cloth: '#e4d6b2', cloth2: '#f4ead0', hair: '#30241c', style: 'bun', beard: 'short' },
};
export const POSE = {
  stand: { lean: 0.02, head: 0, aN: [0.12, 0.35], aF: [-0.12, 0.15], lN: [0.06, 0.02], lF: [-0.08, -0.05] },
  wade: { lean: 0.06, head: 0.05, aN: [0.45, 0.9], aF: [-0.35, 0.05], lN: [0.2, 0.05], lF: [-0.15, -0.3] },
  tired: { lean: 0.22, head: 0.28, aN: [0.05, 0.25], aF: [-0.05, 0.12], lN: [0.1, 0.02], lF: [-0.06, -0.12] },
  talk: { lean: 0.05, head: -0.02, aN: [0.75, 1.75], aF: [0.1, 0.9], lN: [0.05, 0.02], lF: [-0.07, -0.05] },
  look: { lean: -0.06, head: -0.32, aN: [0.1, 0.4], aF: [-0.15, 0.1], lN: [0.06, 0.02], lF: [-0.1, -0.05] },
  reach: { lean: 0.26, head: -0.12, aN: [1.6, 1.75], aF: [1.35, 1.6], lN: [0.55, 0.15], lF: [-0.45, -0.7] },
  joined: { lean: 0.08, head: 0.12, aN: [0.35, 2.35], aF: [0.45, 2.3], lN: [0.05, 0.02], lF: [-0.06, -0.05] },
  awe: { lean: -0.12, head: -0.3, aN: [1.1, 2.3], aF: [0.8, 2.0], lN: [0.12, 0.04], lF: [-0.2, -0.15] },
  sit: { sit: 1, lean: 0.02, head: 0.02, aN: [0.35, 1.25], aF: [0.25, 1.0] }, sitTalk: { sit: 1, lean: 0.07, head: -0.04, aN: [0.95, 2.05], aF: [0.25, 1.05] }, sitListen: { sit: 1, lean: 0.14, head: 0.02, aN: [0.45, 2.3], aF: [0.25, 1.1] },
  dhyan: { sit: 1, lean: 0, head: 0.08, aN: [0.3, 0.95], aF: [0.2, 0.85] }, kneel: { sit: 1, lean: 0.34, head: 0.3, aN: [0.75, 2.2], aF: [0.65, 2.15] },
};
export const mixPose = (a, b, k) => { const o = { ...a }; for (const q of ['lean', 'head']) o[q] = lerp(a[q], b[q], k); for (const q of ['aN', 'aF', 'lN', 'lF']) if (a[q] && b[q]) o[q] = a[q].map((v, i) => lerp(v, b[q][i], k)); return o; };
export const walk = (ph, base = POSE.stand) => { const s = Math.sin(ph), c = Math.cos(ph); return { ...base, lN: [0.42 * s, 0.42 * s - 0.35 * Math.max(0, c)], lF: [-0.42 * s, -0.42 * s - 0.35 * Math.max(0, -c)], aN: [-0.3 * s + 0.1, -0.3 * s + 0.45], aF: [0.3 * s, 0.3 * s + 0.35], bob: Math.abs(c) * 8 }; };
// one figure, colours only (call it inside lit())
export function figure(c, x, y, s, t, { look = 'rishi', pose = POSE.stand, face = 1, wind = 0.35, rot = 0, legs = 1 } = {}) {
  const K = LOOKS[look], P = pose, bd = K.build || 1, dk = (h, k = 0.35) => mix(h, '#0a0608', k), sit = P.sit;
  c.save(); c.translate(x, y); c.rotate(rot); c.scale(s * face, s); c.lineCap = 'round'; c.lineJoin = 'round'; const br = Math.sin(t * 1.5) * 2;
  const hip = [0, (sit ? -52 : -352) + (P.bob || 0)], sh = add(hip, [Math.sin(P.lean) * 205, -Math.cos(P.lean) * 205 - br]), nk = add(sh, [Math.sin(P.lean + P.head * 0.4) * 34, -36]), hd = add(nk, [Math.sin(P.head + P.lean * 0.5) * 52 + 8, -Math.cos(P.head) * 50]);
  const w = (k, a = 1) => Math.sin(t * 2.1 + k) * a * wind;
  // far arm
  const arm = (A, S0, far) => { const el = add(S0, dir(A[0], 118)), wr = add(el, dir(A[1], 104)), hn = add(wr, dir(A[1] + 0.12, 26)), col = far ? dk(K.skin, 0.4) : K.skin; limb(c, S0, el, 23 * bd, 16 * bd, col); limb(c, el, wr, 16.5 * bd, 10, col); limb(c, wr, hn, 11, 7.5, col); for (let i = -1; i < 2; i++) limb(c, hn, add(hn, dir(A[1] + 0.1 + i * 0.22, 17)), 4.6, 3, col); };
  if (!P.noF) arm(P.aF, add(sh, [-10 * bd, 16]), 1);
  // legs + lower cloth
  if (sit) { c.fillStyle = dk(K.cloth, 0.3); c.beginPath(); c.moveTo(-120 * bd, -4); c.bezierCurveTo(-140, -70, -50, -98, 10, -84); c.bezierCurveTo(90, -96, 176, -62, 190, -26); c.bezierCurveTo(196, -2, 120, 4, 30, 2); c.closePath(); c.fill();
    c.fillStyle = K.cloth; c.beginPath(); c.moveTo(-104 * bd, -2); c.bezierCurveTo(-112, -50, -40, -92, 30, -76); c.bezierCurveTo(110, -66, 150, -38, 166, -14); c.bezierCurveTo(110, 6, -40, 6, -104 * bd, -2); c.fill(); limb(c, [120, -14], [-6, -8], 15, 10, K.skin); limb(c, [-6, -8], [-44, -10], 11, 8, K.skin);
    c.strokeStyle = dk(K.cloth, 0.35); c.lineWidth = 4; for (let i = 0; i < 5; i++) { c.beginPath(); c.moveTo(-40 + i * 24, -76 + i * 3); c.quadraticCurveTo(-10 + i * 34, -48, 10 + i * 34, -16); c.stroke(); } }
  else if (legs) { const L = (A, far) => { const kn = add(hip, add([far ? -8 : 8, 0], dir(A[0], 172))), an = add(kn, dir(A[1], 168)), col = far ? dk(K.skin, 0.42) : K.skin; limb(c, add(hip, [far ? -8 : 8, 0]), kn, 34 * bd, 21, col); limb(c, kn, an, 20, 11.5, col); c.fillStyle = col; c.beginPath(); c.ellipse(an[0] + 15, an[1] + 8, 32, 10.5, 0.03, 0, TAU); c.fill(); return [kn, an]; };
    const F = L(P.lF, 1), N = L(P.lN, 0), hem = K.fem || K.robe ? 0.92 : 0.38, h = (J) => [lerp(J[0][0], J[1][0], hem), lerp(J[0][1], J[1][1], hem)], f = h(F), n = h(N), l0 = f[0] < n[0] ? f : n, r0 = f[0] < n[0] ? n : f;
    const cl = (col, dx) => { c.fillStyle = col; c.beginPath(); c.moveTo(hip[0] - 42 * bd, hip[1] - 26); c.lineTo(hip[0] + 42 * bd, hip[1] - 26); c.bezierCurveTo(hip[0] + 60 * bd, hip[1] + 70, r0[0] + 44, r0[1] - 70, r0[0] + 38 + dx + w(1, 12), r0[1] + 10); c.quadraticCurveTo((l0[0] + r0[0]) / 2, Math.max(l0[1], r0[1]) + 28, l0[0] - 36 + w(2, 16) - 10 * wind, l0[1] + 8); c.bezierCurveTo(l0[0] - 46, l0[1] - 80, hip[0] - 62 * bd, hip[1] + 60, hip[0] - 42 * bd, hip[1] - 26); c.fill(); };
    cl(K.cloth, 0); c.strokeStyle = dk(K.cloth, 0.32); c.lineWidth = 5; for (let i = 0; i < 6; i++) { const u = i / 5; c.beginPath(); c.moveTo(hip[0] - 30 + u * 62, hip[1] - 18); c.bezierCurveTo(hip[0] - 40 + u * 84, hip[1] + 60, lerp(l0[0], r0[0], u) - 8 + w(i, 6), lerp(l0[1], r0[1], u) - 70, lerp(l0[0] - 26, r0[0] + 26, u) + w(i, 9), lerp(l0[1], r0[1], u) + 8); c.stroke(); }
    c.strokeStyle = K.cloth2; c.lineWidth = 7; c.beginPath(); c.moveTo(l0[0] - 34 + w(2, 16) - 10 * wind, l0[1] + 6); c.quadraticCurveTo((l0[0] + r0[0]) / 2, Math.max(l0[1], r0[1]) + 26, r0[0] + 37 + w(1, 12), r0[1] + 8); c.stroke(); }
  // torso
  const p = (u, off) => [lerp(hip[0], sh[0], u) + Math.cos(P.lean) * off, lerp(hip[1], sh[1], u) + Math.sin(P.lean) * off], T = (col) => { c.fillStyle = col; const a = p(-0.08, -40 * bd), b = p(0.5, -40 * bd), d = p(0.98, -44 * bd), e = p(1.1, -6), f = p(0.98, 40 * bd), h = p(0.55, 46 * bd), i = p(-0.08, 40 * bd); c.beginPath(); c.moveTo(...a); c.quadraticCurveTo(...b, ...d); c.quadraticCurveTo(...p(1.1, -30 * bd), ...e); c.quadraticCurveTo(...p(1.09, 28 * bd), ...f); c.quadraticCurveTo(...h, ...i); c.closePath(); c.fill(); };
  T(K.fem ? K.cloth2 : K.robe || K.skin); if (!K.fem && !K.robe) { c.strokeStyle = dk(K.skin, 0.28); c.lineWidth = 4; for (let i = 0; i < 3; i++) { c.beginPath(); c.moveTo(...p(0.5 + i * 0.13, 30 * bd)); c.quadraticCurveTo(...p(0.46 + i * 0.13, 6), ...p(0.5 + i * 0.13, -10)); c.stroke(); } }
  // sash / shawl with a tail in the wind
  c.fillStyle = K.cloth2; c.beginPath(); c.moveTo(...p(1.04, -30 * bd)); c.quadraticCurveTo(...p(0.66, 34 * bd), ...p(0.1, 42 * bd)); c.lineTo(...p(-0.06, 36 * bd)); c.quadraticCurveTo(...p(0.5, 10 * bd), ...p(0.9, -46 * bd)); c.fill();
  { const q = p(1.0, -34 * bd), W2 = clamp(wind, 0, 1.6), e = [q[0] - 26 - 150 * W2 * W2 + w(3, 26), q[1] + 250 - 120 * W2 * W2 + w(4, 20)], m = [lerp(q[0], e[0], 0.45) - 16, lerp(q[1], e[1], 0.5) - 26 * W2]; c.beginPath(); c.moveTo(q[0] + 16, q[1] - 14); c.bezierCurveTo(q[0] - 22, q[1] - 4, m[0] - 10, m[1] - 50, m[0] - 8 + w(7, 10), m[1]); c.quadraticCurveTo(m[0] - 14, e[1] - 50, e[0] - 8, e[1]); c.quadraticCurveTo(e[0] + 14, e[1] + 12, e[0] + 34, e[1] - 4); c.bezierCurveTo(m[0] + 44, e[1] - 40, m[0] + 34, m[1], q[0] + 20, q[1] + 34); c.fill(); }
  // neck, hair behind, head
  limb(c, add(sh, [2, 4]), add(nk, [4, -6]), 19 * bd, 16, dk(K.skin, 0.2));
  const H = K.hair; c.save(); c.translate(hd[0], hd[1]); c.rotate(P.head * 0.9);
  if (K.style === 'long' || K.style === 'jata' || K.style === 'crown' || K.style === 'mukut') { c.fillStyle = dk(H, 0.14); c.beginPath(); c.moveTo(-18, -44); c.bezierCurveTo(-62, -40, -60 - 10 * wind + w(1, 8), 30, -56 - 34 * wind + w(2, 16), 92); c.quadraticCurveTo(-34, 96 + w(4, 8), -20, 74); c.bezierCurveTo(-24, 30, -10, 10, 4, 4); c.fill(); }
  if (K.style === 'braid') { c.fillStyle = H; for (let i = 0; i < 9; i++) { c.beginPath(); c.ellipse(-40 - i * 2 + w(i * 0.4, 5), 10 + i * 24, 13 - i * 0.7, 15, 0.2, 0, TAU); c.fill(); } }
  c.fillStyle = K.skin; c.beginPath(); c.moveTo(-34, -20); c.bezierCurveTo(-34, -58, 22, -62, 34, -28); c.quadraticCurveTo(37, -16, 36, -9); c.quadraticCurveTo(46, 2, 48, 8); c.quadraticCurveTo(45, 12, 38, 12); c.quadraticCurveTo(41, 18, 37, 23); c.quadraticCurveTo(38, 38, 22, 40); c.quadraticCurveTo(-2, 40, -16, 20); c.quadraticCurveTo(-34, 6, -34, -20); c.fill();
  if (!K.noFace) { c.strokeStyle = dk(K.skin, 0.75); c.lineWidth = 3; c.beginPath(); c.moveTo(20, -8); c.quadraticCurveTo(27, -5, 33, -8); c.stroke(); c.strokeStyle = K.beard === 'long' ? H : dk(K.skin, 0.8); c.lineWidth = 4.5; c.beginPath(); c.moveTo(16, -19); c.quadraticCurveTo(26, -25, 35, -19); c.stroke(); }
  c.fillStyle = H; c.beginPath(); c.moveTo(34, -30); c.bezierCurveTo(26, -72, -46, -66, -40, -10); c.quadraticCurveTo(-34, 8, -20, 10); c.bezierCurveTo(-22, -14, -4, -30, 34, -30); c.fill();
  if (K.style === 'jata') { c.beginPath(); c.ellipse(-8, -72, 19, 25, -0.15, 0, TAU); c.fill(); c.beginPath(); c.ellipse(-4, -55, 25, 11, -0.1, 0, TAU); c.fill(); c.strokeStyle = dk(H, 0.3); c.lineWidth = 2.5; for (let i = -2; i < 3; i++) { c.beginPath(); c.moveTo(-6 + i * 6, -52); c.quadraticCurveTo(-8 + i * 9, -74, -8 + i * 3, -95); c.stroke(); } }
  if (K.style === 'bun') { c.beginPath(); c.ellipse(-40, -26, 18, 20, 0, 0, TAU); c.fill(); }
  if (K.style === 'crown') { c.fillStyle = '#e8b040'; c.beginPath(); c.moveTo(-40, -30); c.lineTo(-34, -74); c.lineTo(-18, -58); c.lineTo(-4, -104); c.lineTo(12, -58); c.lineTo(28, -72); c.lineTo(36, -30); c.quadraticCurveTo(0, -44, -40, -30); c.fill(); }
  if (K.style === 'mukut') { c.fillStyle = '#f2c050'; c.beginPath(); c.moveTo(-42, -22); c.quadraticCurveTo(-46, -52, -34, -66); c.quadraticCurveTo(-26, -100, -6, -112); c.quadraticCurveTo(6, -98, 18, -72); c.quadraticCurveTo(34, -64, 37, -34); c.quadraticCurveTo(0, -46, -42, -22); c.fill(); c.beginPath(); c.arc(-6, -118, 9, 0, TAU); c.fill(); c.beginPath(); c.ellipse(-20, 6, 7, 11, 0, 0, TAU); c.fill(); }
  if (K.veil) { c.fillStyle = K.veil; c.beginPath(); c.moveTo(30, -44); c.bezierCurveTo(8, -78, -60, -66, -54, 0); c.bezierCurveTo(-60, 60, -74 + w(1, 10), 120, -60 + w(2, 14), 190); c.lineTo(-8, 180); c.bezierCurveTo(-30, 100, -30, 20, -14, -14); c.quadraticCurveTo(0, -40, 30, -44); c.fill(); }
  if (K.beard) { const L = K.beard === 'long' ? 150 : 34; c.fillStyle = H; c.beginPath(); c.moveTo(-14, 6); c.quadraticCurveTo(4, 24, 24, 17); c.quadraticCurveTo(36, 13, 40, 20); c.bezierCurveTo(46, 40, 34 + w(1, 6), L * 0.6, 14 - 24 * wind + w(2, 14), L + 24); c.bezierCurveTo(4 + w(3, 8), L * 0.7, -22, 60, -14, 6); c.fill();
    if (L > 60) { c.strokeStyle = dk(H, 0.2); c.lineWidth = 2.5; for (let i = 0; i < 5; i++) { c.beginPath(); c.moveTo(-2 + i * 8, 30); c.quadraticCurveTo(-2 + i * 7 + w(i, 4), 80, 8 + i * 2 - 22 * wind + w(2, 12), 140 + i * 5); c.stroke(); } } }
  c.restore();
  arm(P.aN, add(sh, [8 * bd, 18]), 0);
  c.restore(); return { hd, sh };
}
// lit figure in one call
export const person = (g, x, y, s, t, o = {}, L = {}) => lit(g, (c) => figure(c, x, y, s, t, o), { ...L, L: L.L || [0.7, -0.6], rw: (L.rw || 7) * s });
// ---- the child of light: seated boy, no face. fill 'light' (default) or a paint(c) callback (e.g. the cosmos) clipped to the body ----
let KT = 0; // time for the swinging legs / waving hand, set by child()
const CURL = [[-54, -176, 15], [-61, -198, 17], [-55, -222, 19], [-38, -241, 20], [-14, -251, 21], [12, -251, 21], [36, -241, 20], [54, -222, 19], [61, -198, 17], [55, -176, 14], [22, -268, 13]];
export function kidPath(c) { const t = KT, w = Math.sin(t * 2.6) * 7, l1 = Math.sin(t * 2.1) * 12, l2 = Math.sin(t * 2.1 + 2.2) * 12, hx = 5 * Math.sin(t * 0.9), M = (x, y) => c.moveTo(x, y), B = (...a) => c.bezierCurveTo(...a);
  c.beginPath(); c.ellipse(hx, -192, 58, 54, 0, 0, TAU); for (const [x, y, r] of CURL) { M(x + hx + r, y); c.arc(x + hx, y, r, 0, TAU); }
  M(-15, -146); B(-36, -138, -46, -110, -50, -70); B(-54, -44, -58, -36, -74, -22); B(-92, -4, -88, 26, -62, 30); B(-30, 36, 30, 36, 62, 30); B(88, 26, 92, -4, 74, -22); B(58, -36, 54, -44, 50, -70); B(46, -110, 36, -138, 15, -146); c.closePath();   // tummy and lap
  M(-68, 14); B(-66 + l1 * 0.4, 44, -62 + l1 * 0.8, 62, -60 + l1, 82); B(-76 + l1, 86, -80 + l1, 104, -60 + l1, 105); c.lineTo(-40 + l1, 104); B(-30 + l1, 99, -34 + l1, 86, -33 + l1, 78); B(-31 + l1 * 0.6, 56, -28, 40, -26, 14); c.closePath();   // legs swinging over the edge
  M(26, 14); B(28, 40, 31 + l2 * 0.6, 56, 33 + l2, 78); B(33 + l2, 90, 32 + l2, 100, 42 + l2, 104); c.lineTo(62 + l2, 105); B(82 + l2, 103, 76 + l2, 86, 60 + l2, 82); B(62 + l2 * 0.8, 62, 66 + l2 * 0.4, 44, 68, 14); c.closePath();
  M(24, -138); B(50, -132, 68, -140, 80 + w, -164); B(82 + w, -186, 108 + w, -188, 108 + w, -166); B(106 + w, -136, 78, -104, 42, -98); c.closePath();                                                   // the wave
  M(-24, -138); B(-56, -122, -78, -84, -82, -42); B(-88, -18, -62, -8, -58, -30); B(-56, -60, -50, -82, -38, -98); c.closePath(); }
export function child(g, x, y, s, t, { a = 1, halo = 1, fill = null, fillA = 0, mouth = 0, rays = 1, warm = '#ffe6b0' } = {}) {
  if (a <= 0) return; KT = t; const pu = 1 + 0.035 * Math.sin(t * 1.7); g.save(); g.globalAlpha *= a; g.translate(x, y); g.scale(s, s);
  g.save(); g.globalCompositeOperation = 'lighter'; for (const [r, k, col] of [[620, 0.2, '255,170,80'], [300, 0.26, '255,186,96'], [190, 0.16, '255,200,120']]) { const rg = g.createRadialGradient(0, -120, 0, 0, -120, r * pu); rg.addColorStop(0, `rgba(${col},${k * halo})`); rg.addColorStop(1, `rgba(${col},0)`); g.fillStyle = rg; g.fillRect(-r * 1.1, -120 - r * 1.1, r * 2.2, r * 2.2); }
  if (rays) for (let i = 0; i < 14; i++) { const an = i * TAU / 14 + t * 0.05, l = 330 + 90 * Math.sin(t * 0.8 + i * 2.3), rg = g.createLinearGradient(0, -120, Math.cos(an) * l, -120 + Math.sin(an) * l); rg.addColorStop(0.2, `rgba(255,222,160,${0.13 * halo * rays})`); rg.addColorStop(1, 'rgba(255,222,160,0)'); g.fillStyle = rg; g.beginPath(); g.moveTo(0, -120); g.lineTo(Math.cos(an - 0.05) * l, -120 + Math.sin(an - 0.05) * l); g.lineTo(Math.cos(an + 0.05) * l, -120 + Math.sin(an + 0.05) * l); g.fill(); }
  g.restore();
  const bg = g.createLinearGradient(0, -250, 0, 10); bg.addColorStop(0, '#ffeec2'); bg.addColorStop(0.5, '#ffd488'); bg.addColorStop(1, '#e0913c'); if (!(fillA > 0)) { g.save(); kidPath(g); g.strokeStyle = 'rgba(255,246,214,0.95)'; g.lineWidth = 6; g.lineJoin = 'round'; g.stroke(); g.restore(); } kidPath(g); g.fillStyle = bg; g.fill(); g.save(); kidPath(g); g.clip(); const sd = g.createLinearGradient(-90, 0, 90, 0); sd.addColorStop(0, 'rgba(190,96,30,0.42)'); sd.addColorStop(0.5, 'rgba(190,96,30,0)'); sd.addColorStop(1, 'rgba(255,250,226,0.4)'); g.fillStyle = sd; g.fillRect(-200, -320, 400, 460); g.restore();
  if (fill && fillA > 0) { g.save(); kidPath(g); g.strokeStyle = `rgba(255,232,180,${0.95 * fillA})`; g.lineWidth = 11; g.lineJoin = 'round'; g.shadowColor = '#ffcf80'; g.shadowBlur = 24; g.stroke(); g.restore(); g.save(); kidPath(g); g.clip(); g.globalAlpha *= fillA; fill(g); g.restore(); }
  if (!(fill && fillA > 0.5)) { const hx = 5 * Math.sin(t * 0.9); g.save(); kidPath(g); g.clip(); g.globalAlpha *= 1 - fillA; // yellow cloth, curls, no face
    g.fillStyle = 'rgba(214,112,24,0.55)'; g.beginPath(); g.moveTo(-60, -44); g.quadraticCurveTo(0, -26, 60, -44); g.lineTo(100, 0); g.lineTo(84, 40); g.quadraticCurveTo(46, 30, 0, 38); g.quadraticCurveTo(-46, 30, -84, 40); g.lineTo(-100, 0); g.fill(); g.strokeStyle = 'rgba(255,236,186,0.75)'; g.lineWidth = 3.4; g.beginPath(); g.moveTo(-60, -44); g.quadraticCurveTo(0, -26, 60, -44); g.moveTo(-84, 39); g.quadraticCurveTo(-46, 29, 0, 37); g.quadraticCurveTo(46, 29, 84, 39); g.stroke(); g.strokeStyle = 'rgba(170,80,20,0.35)'; g.beginPath(); for (const x of [-46, -20, 8, 34, 58]) { g.moveTo(x * 0.7, -34); g.quadraticCurveTo(x * 0.9, 0, x, 30); } g.stroke();
    g.fillStyle = 'rgba(150,74,24,0.55)'; g.beginPath(); g.moveTo(-90, -160); g.lineTo(-90, -300); g.lineTo(90, -300); g.lineTo(90, -160); g.lineTo(48 + hx, -164); g.bezierCurveTo(52 + hx, -196, 34 + hx, -210, 20 + hx, -222); g.bezierCurveTo(4 + hx, -200, -26 + hx, -206, -42 + hx, -204); g.quadraticCurveTo(-50 + hx, -190, -48 + hx, -164); g.closePath(); g.fill();
    g.strokeStyle = 'rgba(255,226,166,0.35)'; g.lineWidth = 3; g.lineCap = 'round'; for (const [x, y, r] of CURL) { g.beginPath(); g.arc(x + hx, y, r * 0.55, 2.8, 5.8); g.stroke(); } g.restore(); }
  if (mouth > 0) { const r = 3 + mouth * 17, rg = g.createRadialGradient(0, -174, 0, 0, -174, r * 4); rg.addColorStop(0, 'rgba(255,255,255,1)'); rg.addColorStop(0.2, 'rgba(255,246,214,0.9)'); rg.addColorStop(0.45, 'rgba(255,220,150,0.25)'); rg.addColorStop(1, 'rgba(255,220,150,0)'); g.globalCompositeOperation = 'lighter'; g.fillStyle = rg; g.fillRect(-r * 4, -174 - r * 4, r * 8, r * 8); }
  g.restore();
}
// Krishna: the same seated profile figure as the other listeners, as light (no face drawn). fill = paint callback clipped to the body
export function feather(c, x, y, s, t) { c.save(); c.translate(x, y); c.rotate(0.34 + 0.05 * Math.sin(t * 1.3)); c.scale(s, s); c.strokeStyle = '#d9b050'; c.lineWidth = 3; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(6, -40, 0, -84); c.stroke();
  for (let i = 0; i < 26; i++) { const u = i / 26, an = -Math.PI / 2 + (i % 2 ? 1 : -1) * (0.35 + u * 0.9), l = 44 * (1 - u * 0.4); c.strokeStyle = i % 3 ? '#2f9a6a' : '#5cc08a'; c.lineWidth = 2; c.beginPath(); c.moveTo(0, -84 + u * 60); c.quadraticCurveTo(Math.cos(an) * l * 0.6, -84 + u * 60 + Math.sin(an) * l * 0.7, Math.cos(an) * l, -84 + u * 60 + Math.sin(an) * l * 0.8); c.stroke(); }
  for (const [rx, ry, col] of [[24, 31, '#3aa676'], [18, 24, '#c9a23a'], [13, 18, '#1f8a9a'], [8, 11, '#1c2c7a']]) { c.fillStyle = col; c.beginPath(); c.ellipse(0, -96 + (24 - rx) * 0.3, rx, ry, 0, 0, TAU); c.fill(); } c.restore(); }
export function krishna(g, x, y, s, t, { a = 1, dim = 0, fill = null, fillA = 0, halo = 1, fe = 1, face = 1, pose = POSE.sit, wind = 0.15 } = {}) {
  if (a <= 0) return; g.save(); g.globalAlpha *= a; const H = halo * (1 - dim);
  if (H > 0) { g.save(); g.globalCompositeOperation = 'lighter'; for (const [r, k, col] of [[760, 0.18, '110,160,255'], [420, 0.24, '255,190,100'], [230, 0.12, '255,220,160']]) { const cy = y - 200 * s, R = r * s, rg = g.createRadialGradient(x, cy, 0, x, cy, R); rg.addColorStop(0, `rgba(${col},${k * H})`); rg.addColorStop(1, `rgba(${col},0)`); g.fillStyle = rg; g.fillRect(x - R, cy - R, 2 * R, 2 * R); } g.restore(); }
  if (fe > 0 && dim < 1) { g.save(); g.globalAlpha *= fe * (1 - dim); g.translate(x, y); g.scale(face, 1); feather(g, 2 * s, -428 * s, 0.95 * s, t); g.restore(); }
  lit(g, (c) => figure(c, x, y, s, t, { look: 'krishna', pose, face, wind }), { L: [0.6 * face, -0.7], rim: '#ffe2a0', rw: 6 * s, ra: (0.35 + 0.6 * fillA) * (1 - dim) + 0.12, shade: 0, dark: '#070506',
    post: (c) => { const l = c.createLinearGradient(0, y - 430 * s, 0, y); l.addColorStop(0, '#ffeec4'); l.addColorStop(0.45, '#ffcf80'); l.addColorStop(1, '#d98a34'); c.globalAlpha = 1; c.fillStyle = '#0d090b'; c.fillRect(x - 900, y - 900, 1800, 1200); c.globalAlpha = 1 - dim; c.fillStyle = l; c.fillRect(x - 900, y - 900, 1800, 1200); if (fill && fillA > 0) { c.globalAlpha = fillA; fill(c); } } });
  g.restore();
}
// ---- Markandeya close-up, profile facing +x (or mirrored). ~1000 px tall at s = 1; origin at the ear ----
export function bust(c, x, y, s, t, { face = 1, eye = 0, blink = 0, talk = 0, wind = 0.3, brow = 0 } = {}) {
  const w = (k, a) => Math.sin(t * 1.6 + k) * a * wind, sk = '#b98358', sk2 = '#8f5f3c', H = '#f3eee4', h2 = '#c9c2b6'; c.save(); c.translate(x, y); c.scale(s * face, s); c.lineCap = 'round'; c.lineJoin = 'round';
  // shoulders + shawl
  c.fillStyle = sk2; c.beginPath(); c.moveTo(-90, 150); c.bezierCurveTo(-100, 300, -300, 330, -420, 460); c.lineTo(-460, 900); c.lineTo(420, 900); c.bezierCurveTo(400, 560, 300, 420, 120, 360); c.lineTo(90, 180); c.fill();
  c.fillStyle = '#d9782a'; c.beginPath(); c.moveTo(-150, 330); c.bezierCurveTo(-300, 350, -440, 430, -480, 900); c.lineTo(60, 900); c.bezierCurveTo(20, 700, -40, 460, -150, 330); c.fill(); c.strokeStyle = '#a8561c'; c.lineWidth = 9; for (let i = 0; i < 5; i++) { c.beginPath(); c.moveTo(-170 - i * 45, 360 + i * 30); c.bezierCurveTo(-150 - i * 50, 520, -110 - i * 60, 700, -90 - i * 70, 900); c.stroke(); }
  // hair behind
  c.fillStyle = h2; c.beginPath(); c.moveTo(-60, -250); c.bezierCurveTo(-260, -200, -250, 60, -290 + w(1, 20), 330); c.bezierCurveTo(-240, 380, -170 + w(2, 14), 380, -130, 320); c.bezierCurveTo(-110, 200, -80, 120, -40, 60); c.fill();
  // neck (fills the gap between hair, jaw and shoulder)
  c.fillStyle = sk2; c.beginPath(); c.moveTo(-150, 20); c.lineTo(60, 60); c.lineTo(110, 380); c.lineTo(-150, 380); c.closePath(); c.fill();
  // head
  c.fillStyle = sk; c.beginPath(); c.moveTo(-160, -60); c.bezierCurveTo(-170, -270, 90, -330, 176, -176); c.bezierCurveTo(194, -140, 190, -112, 186, -92); c.bezierCurveTo(206, -50, 250, 6, 252, 26); c.bezierCurveTo(250, 46, 214, 48, 196, 50); c.bezierCurveTo(204, 72, 204, 84, 196, 96 + talk * 10); c.bezierCurveTo(204, 170, 150, 220, 90, 220); c.bezierCurveTo(-20, 210, -150, 110, -160, -60); c.fill();
  const sg = c.createLinearGradient(-160, 0, 190, 0); sg.addColorStop(0, 'rgba(70,36,20,0.6)'); sg.addColorStop(0.65, 'rgba(70,36,20,0.05)'); sg.addColorStop(1, 'rgba(255,220,170,0.16)'); c.fillStyle = sg; c.fill();
  // ear
  c.fillStyle = sk2; c.beginPath(); c.ellipse(-38, 0, 30, 48, -0.12, 0, TAU); c.fill(); c.strokeStyle = '#6d4428'; c.lineWidth = 6; c.beginPath(); c.arc(-36, -4, 20, 0.6, 4.6); c.stroke();
  // wrinkles
  c.strokeStyle = 'rgba(96,54,30,0.55)'; c.lineWidth = 5; for (let i = 0; i < 3; i++) { c.beginPath(); c.moveTo(66, -182 + i * 22); c.quadraticCurveTo(116, -196 + i * 24 - brow * 8, 168, -168 + i * 20); c.stroke(); } for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(66, -56 + i * 9); c.quadraticCurveTo(46, -58 + i * 16, 28, -68 + i * 26); c.stroke(); } c.beginPath(); c.moveTo(178, 30); c.quadraticCurveTo(140, 50, 138, 92); c.stroke();
  // eye
  const lid = clamp(blink); c.fillStyle = '#f6ecd8'; c.beginPath(); c.moveTo(88, -54); c.quadraticCurveTo(122, -80 + lid * 24, 160, -56); c.quadraticCurveTo(126, -38, 88, -54); c.fill(); if (lid < 0.8) { c.save(); c.clip(); c.fillStyle = '#3a2214'; c.beginPath(); c.arc(136 + eye * 8, -58, 15, 0, TAU); c.fill(); c.fillStyle = '#0c0604'; c.beginPath(); c.arc(138 + eye * 8, -58, 8, 0, TAU); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(142 + eye * 8, -64, 4, 0, TAU); c.fill(); c.restore(); }
  c.strokeStyle = '#5a341e'; c.lineWidth = 7; c.beginPath(); c.moveTo(82, -52); c.quadraticCurveTo(120, -84 + lid * 28, 166, -56); c.stroke(); c.lineWidth = 4; c.beginPath(); c.moveTo(92, -36); c.quadraticCurveTo(126, -24, 156, -38); c.stroke();
  c.strokeStyle = H; c.lineWidth = 17; c.beginPath(); c.moveTo(72, -100 - brow * 14); c.quadraticCurveTo(126, -134 - brow * 18, 186, -100 - brow * 6); c.stroke(); c.lineWidth = 5; for (let i = 0; i < 7; i++) { c.beginPath(); c.moveTo(80 + i * 15, -108 - brow * 16 - Math.sin(i / 2) * 6); c.lineTo(94 + i * 16, -132 - brow * 16 - Math.sin(i / 2) * 10); c.stroke(); }
  c.fillStyle = '#5a341e'; c.beginPath(); c.ellipse(222, 40, 10, 5, 0.2, 0, TAU); c.fill();
  // tilak
  c.strokeStyle = '#f2e6cf'; c.lineWidth = 9; for (let i = 0; i < 3; i++) { c.beginPath(); c.moveTo(104, -210 + i * 17); c.lineTo(158 + i * 6, -196 + i * 17); c.stroke(); } c.fillStyle = '#c8362a'; c.beginPath(); c.ellipse(150, -182, 8, 11, 0, 0, TAU); c.fill();
  // mouth, beard, moustache
  if (talk > 0.05) { c.fillStyle = '#4a1814'; c.beginPath(); c.ellipse(178, 88 + talk * 6, 20, 5 + talk * 13, 0.1, 0, TAU); c.fill(); }
  c.fillStyle = H; c.beginPath(); c.moveTo(-40, 48); c.bezierCurveTo(-10, 110, 60, 112, 110, 92); c.bezierCurveTo(140, 104 + talk * 12, 170, 112 + talk * 20, 200, 106 + talk * 22); c.bezierCurveTo(236, 220, 200 + w(1, 14), 420, 110 - 60 * wind + w(2, 34), 720); c.bezierCurveTo(60, 560, -80, 380, -40, 48); c.fill();
  c.strokeStyle = 'rgba(150,138,122,0.55)'; c.lineWidth = 6; for (let i = 0; i < 11; i++) { const u = i / 10; c.beginPath(); c.moveTo(-26 + u * 214, 104 + Math.sin(u * 3) * 14); c.bezierCurveTo(-24 + u * 222, 260, 20 + u * 150 + w(i, 10), 430, 100 - 56 * wind + (u - 0.5) * 60 + w(2, 30), 690 - Math.abs(u - 0.5) * 220); c.stroke(); }
  c.fillStyle = H; c.beginPath(); c.moveTo(206, 60); c.bezierCurveTo(160, 48, 110, 78, 74 + w(3, 6), 136); c.bezierCurveTo(120, 122, 160, 104, 200, 86); c.bezierCurveTo(222, 80, 222, 64, 206, 60); c.fill();
  // hair cap + jata
  c.fillStyle = H; c.beginPath(); c.moveTo(178, -196); c.bezierCurveTo(100, -330, -190, -310, -186, -40); c.bezierCurveTo(-180, 40, -120, 90, -80, 70); c.bezierCurveTo(-96, -10, -70, -40, -40, -60); c.bezierCurveTo(-20, -150, 60, -210, 178, -196); c.fill(); c.beginPath(); c.ellipse(-28, -372, 92, 104, -0.2, 0, TAU); c.fill(); c.beginPath(); c.ellipse(-18, -288, 108, 40, -0.14, 0, TAU); c.fill();
  c.strokeStyle = 'rgba(150,138,122,0.6)'; c.lineWidth = 6; for (let i = 0; i < 8; i++) { const u = i / 7; c.beginPath(); c.moveTo(150 - u * 60, -204 - u * 24); c.bezierCurveTo(60 - u * 80, -262, -90 - u * 40, -230 + u * 60, -140 + u * 30, -60 + u * 60); c.stroke(); } for (let i = 0; i < 6; i++) { c.beginPath(); c.moveTo(-90 + i * 26, -290); c.bezierCurveTo(-120 + i * 34, -370, -90 + i * 28, -430, -40 + i * 4, -468); c.stroke(); } c.strokeStyle = '#8a3a22'; c.lineWidth = 15; c.beginPath(); c.moveTo(-112, -292); c.quadraticCurveTo(-16, -262, 82, -306); c.stroke();
  c.restore();
}
