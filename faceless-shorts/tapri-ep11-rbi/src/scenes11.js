// ep11b "Scam mein paise gaye? 1 January se RBI 85% wapas" topic scenes, one tapri set each (world.js SETS: a chalkboard in a wooden
// frame, a tube light, a steel counter). Everything on a board is chalk drawn into ONE live canvas per set (redrawn only when its state
// changes), so the scene reads as a hand writing on the board; real objects in front of it only in the outro (the song card, a turntable).
// Source: RBI notification 13543 (DOR.MCS.REC.No.130/01-01-032/2026-27, 24 Jun 2026), research/rbi-13543-fraud-ebt-directions-2026-06-24.txt
//   x=0    HOOK    a chalk phone: "Aapka OTP" types in from frame 0, an arrow takes it to a caller, the balance rolls Rs 40,000 -> 0;
//                  "Bank: galti tumhari hai" is struck out, "1 Jan 2027 se naya niyam" (para 3: EBTs on or after 1 Jan 2027)
//   x=40   RULE    loss bar up to Rs 50,000, "85% paisa wapas", worked example 40,000 -> 34,000 struck -> "max Rs 25,000" (76T)
//   x=80   CATCH   "2 shartein": once in a lifetime; a 7-day strip, days 1-5 lit, 6-7 crossed, "5 din ke andar report" (76T)
//   x=120  REPORT  "1930" + "cybercrime.gov.in" + "apna bank", ticked one by one (76T: portal/helpline AND the bank)
//   x=160  BANK    a chalk bank, "100% poora paisa wapas", "report ki ho / ya nahi -> phir bhi" (76L)
//   x=200  SEND    a chalk family; "BHEJO": a paper plane to the member who gets the most OTP calls; "OTP batao?" chits pop round them
//   x=240  CTA     "Ghar mein kabhi online fraud hua?" + "Comment 1930" + a checklist (+ the comment chip, DOM, timeline.js)
//   x=280  OUTRO   a card on a nail flips to OUR song card (the release artwork pinned on it), a turntable, "Aaj ka coding soundtrack" + credit,
//                  after the drop a chalk equaliser driven by the real song
// Direction: one bright thing per set (the typed OTP, the orange 85%, the struck days, the big 1930, the 100%, the lit family member,
// the comment, the orange card). Effects budget: 2 matte chalk-dust beats (balance hits 0; 1930), 0 stamps, 0 glow, no emoji.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import * as WD from './world.js';
import * as LK from './look.js';
import * as M from './media.js';
import * as FXQ from './fx.js';

const { PAL } = LK;
const TAU = Math.PI * 2;
const hash = (i) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const eo = (x) => 1 - Math.pow(1 - clamp(x), 3);
const cv = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };
const tex = (c) => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
const fmtIN = (n) => { const s = String(Math.round(n)); if (s.length <= 3) return s; const last = s.slice(-3), rest = s.slice(0, -3); return rest.replace(/\B(?=(\d{2})+(?!\d))/g, ',') + ',' + last; };
let scene; const R = {}; let ENV = null, TM = {};

// ---------- the live chalk layer of a board: 1100 x 1500 px over 4.4 x 6.0 units (250 px a unit), centred on the board ----------
// At the standard frame (camZ 7.6, camY = tY = 0.6, camX = set x) board px ~= screen px x 0.97 (screen = (px + 117) / 0.969 vertically).
// Keep chalk inside X 90-1000; the presenter cam (bottom-left) covers X < 346 below Y 1022; the counter hides Y > 1420.
const CW = 1100, CH = 1500, PPU = 250;
let ERODE = null;
function erodeMask() {                                              // the slate's grain, fixed (chalk does not flicker between frames)
  const [c, g] = cv(CW, CH); g.fillStyle = '#000';
  for (let i = 0; i < CW * CH / 70; i++) { const x = hash(i * 1.7 + 5) * CW, y = hash(i * 2.3 + 9.1) * CH, r = 0.6 + hash(i + 21) * 1.9; g.globalAlpha = 0.25 + 0.6 * hash(i * 0.7 + 3); g.fillRect(x, y, r, r * 0.7); }
  for (let i = 0; i < 60; i++) { g.globalAlpha = 0.16; g.fillRect(0, hash(i * 9.1 + 2) * CH, CW, 1); }
  g.globalAlpha = 1; return c;
}
function layer(setX) {
  const [c, g] = cv(CW, CH), t = tex(c);
  const m = new THREE.Mesh(new THREE.PlaneGeometry(CW / PPU, CH / PPU), new THREE.MeshStandardMaterial({ map: t, transparent: true, roughness: 0.95, depthWrite: false }));
  m.position.set(0, 0.85, WD.BZ + 0.02); WD.BOARDS[setX].add(m);
  return { c, g, t, m, key: null, x: setX };
}
const boardXY = (X, Y) => [X / PPU - 2.2, 3.85 - Y / PPU];          // board px -> set-local world (x, y)
function finish(L) { const g = L.g; g.save(); g.globalCompositeOperation = 'destination-out'; g.drawImage(ERODE, 0, 0); g.restore(); L.t.needsUpdate = true; }
function redraw(L, key, draw) { if (key === L.key) return; L.key = key; L.g.clearRect(0, 0, CW, CH); draw(L.g); finish(L); }

// chalk primitives (Kalam; a soft double print like the template's chalkText)
function ct(g, txt, x, y, size, { col = PAL.chalk, align = 'left', weight = 700, a = 1, k = 1 } = {}) {
  if (k <= 0 || a <= 0) return 0;
  g.save(); g.font = `${weight} ${size}px Kalam`; g.textAlign = align; g.textBaseline = 'alphabetic'; const w = g.measureText(txt).width;
  if (k < 1) { const x0 = align === 'center' ? x - w / 2 : align === 'right' ? x - w : x; g.beginPath(); g.rect(x0 - 10, y - size * 1.3, (w + 20) * k, size * 1.8); g.clip(); }
  g.fillStyle = col; for (const [dx, dy, al] of [[0, 0, 1], [1.6, 1.2, 0.33], [-1.2, 1.6, 0.22]]) { g.globalAlpha = a * al; g.fillText(txt, x + dx, y + dy); }
  g.restore(); return w;
}
function polyLen(p) { let L = 0; for (let i = 1; i < p.length; i++) L += Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]); return L; }
function cl(g, pts, { k = 1, w = 7, col = PAL.chalk, a = 1 } = {}) {   // a chalk stroke along pts, drawn on to fraction k of its length
  if (k <= 0 || pts.length < 2) return; const tot = polyLen(pts) * clamp(k);
  g.save(); g.lineCap = 'round'; g.lineJoin = 'round'; g.strokeStyle = col;
  for (const [dx, dy, al, ww] of [[0, 0, 1, 1], [1.5, 1, 0.35, 0.7]]) {
    g.globalAlpha = a * al; g.lineWidth = w * ww; g.beginPath(); g.moveTo(pts[0][0] + dx, pts[0][1] + dy); let acc = 0;
    for (let i = 1; i < pts.length; i++) { const sl = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
      if (acc + sl >= tot) { const u = (tot - acc) / (sl || 1); g.lineTo(pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * u + dx, pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * u + dy); break; }
      g.lineTo(pts[i][0] + dx, pts[i][1] + dy); acc += sl; }
    g.stroke(); }
  g.restore();
}
const arcPts = (cx, cy, r, a0, a1, n = 48, wob = 0, seed = 1) => Array.from({ length: n + 1 }, (_, i) => { const a = a0 + (a1 - a0) * i / n, rr = r * (1 + wob * (hash(i * 3.1 + seed) - 0.5)); return [cx + Math.cos(a) * rr, cy + Math.sin(a) * rr]; });
const rectPts = (x, y, w, h) => [[x, y], [x + w, y + 2], [x + w - 1, y + h], [x + 2, y + h - 1], [x, y]];
function note(g, x, y, s, rot, col) {                               // a drawn eighth note (no glyph / emoji)
  g.save(); g.translate(x, y); g.rotate(rot); g.scale(s, s); g.fillStyle = col; g.strokeStyle = col; g.lineWidth = 7; g.lineCap = 'round';
  g.beginPath(); g.ellipse(0, 0, 22, 16, -0.4, 0, TAU); g.fill(); g.beginPath(); g.moveTo(18, -6); g.lineTo(18, -78); g.quadraticCurveTo(40, -60, 46, -36); g.stroke(); g.restore();
}

const roundPts = (x, y, w, h, r, n = 8) => {
  const p = []; for (const [cx, cy, a0] of [[x + w - r, y + r, -Math.PI / 2], [x + w - r, y + h - r, 0], [x + r, y + h - r, Math.PI / 2], [x + r, y + r, Math.PI]])
    for (let i = 0; i <= n; i++) { const a = a0 + (Math.PI / 2) * i / n; p.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]); }
  p.push(p[0]); return p;
};
const tick = (g, x, y, k, s = 1, col = PAL.accentHi) => { if (k > 0) cl(g, [[x - 26 * s, y - 4 * s], [x - 6 * s, y + 20 * s], [x + 34 * s, y - 34 * s]], { k, w: 9 * s, col }); };
const cross = (g, x, y, k, r = 28, col = PAL.accent) => { if (k <= 0) return; cl(g, [[x - r, y - r], [x + r, y + r]], { k: clamp(k * 2), w: 8, col }); cl(g, [[x + r, y - r], [x - r, y + r]], { k: clamp(k * 2 - 1), w: 8, col }); };
const arrowTo = (g, pts, k, col = PAL.accent, w = 7) => {               // a chalk arrow along pts; the head appears at the end
  cl(g, pts, { k, w, col }); if (k < 0.98) return; const [a, b] = [pts[pts.length - 2], pts[pts.length - 1]], ang = Math.atan2(b[1] - a[1], b[0] - a[0]);
  cl(g, [[b[0] - 36 * Math.cos(ang - 0.5), b[1] - 36 * Math.sin(ang - 0.5)], b, [b[0] - 36 * Math.cos(ang + 0.5), b[1] - 36 * Math.sin(ang + 0.5)]], { w, col });
};
function chit(g, x, y, w, h, rot, drawIn) { g.save(); g.translate(x, y); g.rotate(rot); g.fillStyle = 'rgba(0,0,0,0.35)'; g.fillRect(-w / 2 + 8, -h / 2 + 10, w, h);
  g.fillStyle = '#EFE4CC'; g.fillRect(-w / 2, -h / 2, w, h); g.fillStyle = 'rgba(200,103,58,0.85)'; g.fillRect(-22, -h / 2 - 10, 44, 20); drawIn(g, w, h); g.restore(); }
function fig(g, x, y, sc, { col = PAL.chalk, a = 1, k = 1, cane = false, seed = 1 } = {}) {   // a chalk person standing on (x, y)
  if (k <= 0) return; const o = { w: 6, col, a };
  cl(g, arcPts(x, y - 150 * sc, 24 * sc, -1.6, -1.6 + TAU, 20, 0.06, seed), { ...o, k: clamp(k * 3) });
  cl(g, [[x, y - 124 * sc], [x + 2, y - 52 * sc]], { ...o, k: clamp(k * 3 - 1) });
  cl(g, [[x - 34 * sc, y - 76 * sc], [x, y - 106 * sc], [x + 34 * sc, y - 76 * sc]], { ...o, k: clamp(k * 3 - 1.5) });
  cl(g, [[x - 26 * sc, y], [x + 1, y - 52 * sc], [x + 26 * sc, y]], { ...o, k: clamp(k * 3 - 2) });
  if (cane) cl(g, [[x + 36 * sc, y - 76 * sc], [x + 44 * sc, y], [x + 44 * sc, y]], { ...o, k: clamp(k * 3 - 2) });
}

export const S11 = {
  hOtp: 0, hGive: 0, hBal: 0, hBank: 0, hStrike: 0, hJan: 0,
  uTitle: 0, uBar: 0, u85: 0, uEx: 0, uCap: 0,
  cTitle: 0, c1: 0, cDays: 0, cLate: 0, cRep: 0,
  pTitle: 0, p1: 0, p2: 0, p3: 0,
  bTitle: 0, bBank: 0, bBar: 0, bEither: 0,
  sFam: 0, sHi: 0, sSend: 0, sCalls: 0,
  qQ: 0, qCm: 0, qList: 0,
  mCard: 0, mFlip: 0, mArt: 0, mTitle: 0, mHi: -1, mSlide: 0, oTT: 0, oChalk: 0, oCredit: 0, oEq: 0,
  phoneO: 0,
};

// ---------- HOOK (x=0) ----------
const PH = { x: 330, y: 190, w: 440, h: 700 }, OTP = '482916';
function drawHook(g, s) {
  const { x, y, w, h } = PH, cx = x + w / 2;
  cl(g, roundPts(x, y, w, h, 46), { w: 8 }); cl(g, [[cx - 50, y + 36], [cx + 50, y + 36]], { w: 6, col: PAL.chalkDim });
  ct(g, 'SMS', x + 44, y + 104, 40, { col: PAL.chalkDim, weight: 400 });
  cl(g, roundPts(x + 34, y + 130, w - 68, 210, 26), { w: 6 });
  ct(g, 'Aapka OTP', x + 62, y + 196, 46, { weight: 400 });
  const nd = Math.min(6, Math.floor(clamp(s.hOtp) * 7));
  if (nd > 0) ct(g, OTP.slice(0, nd).split('').join(' '), x + 62, y + 292, 62, { col: PAL.accentHi });
  if (s.hGive > 0) {                                                  // "tumne de diya": the code goes out to a caller
    arrowTo(g, [[x + w - 30, y + 250], [x + w + 50, y + 236], [x + w + 116, y + 272]], clamp(s.hGive * 1.6));
    const fx = 905, fy = y + 520, u = clamp(s.hGive * 2 - 0.8); fig(g, fx, fy, 1.05, { k: u, seed: 4 }); ct(g, '?', fx + 40, fy - 190, 90, { col: PAL.accentHi, a: u });
  }
  const ba = clamp(s.hGive * 2.5);                                    // the balance appears as the code leaves (frame 0 = phone + OTP only)
  ct(g, 'Balance', x + 50, y + 440, 44, { col: PAL.chalkDim, weight: 400, a: ba });
  const bal = 40000 * (1 - eo(s.hBal)), zero = s.hBal >= 0.999;
  ct(g, '₹' + fmtIN(bal), cx, y + 556, 100, { align: 'center', col: zero ? PAL.accentHi : PAL.chalk, a: ba });
  if (s.hBal > 0.5) ct(g, '−₹40,000', cx, y + 646, 62, { align: 'center', col: PAL.accentHi, a: clamp((s.hBal - 0.5) * 2.5) });
  if (s.hBank > 0) { ct(g, 'Bank:', 380, 990, 56, { k: clamp(s.hBank * 3), col: PAL.chalkDim, weight: 400 });
    ct(g, '"galti tumhari hai"', 380, 1080, 74, { k: clamp(s.hBank * 1.5 - 0.3) }); }
  if (s.hStrike > 0) cl(g, [[366, 1056], [968, 1046]], { k: s.hStrike, w: 10, col: PAL.accent });
  if (s.hJan > 0) { ct(g, '1 Jan 2027 se', 380, 1250, 100, { col: PAL.accentHi, k: clamp(s.hJan * 1.6) });
    ct(g, 'naya niyam', 386, 1338, 58, { weight: 400, a: clamp(s.hJan * 2 - 1) }); }
}

// ---------- RULE (x=40) ----------
function drawRule(g, s) {
  ct(g, 'Galti tumhari ho,', 110, 220, 80, { k: clamp(s.uTitle * 2) }); ct(g, 'tab bhi:', 110, 312, 76, { k: clamp(s.uTitle * 2 - 1), col: PAL.chalkDim });
  const X0 = 130, X1 = 970, BY = 470, BH = 64;
  if (s.uBar > 0) {
    ct(g, 'nuksaan', X0, BY - 52, 46, { weight: 400, col: PAL.chalkDim, a: clamp(s.uBar * 3) });
    cl(g, rectPts(X0, BY - BH / 2, X1 - X0, BH), { k: clamp(s.uBar * 1.5), w: 6 });
    const xe = X0 + (X1 - X0) * clamp(s.uBar * 1.4 - 0.4);
    for (let xx = X0 + 18; xx < xe - 10; xx += 22) cl(g, [[xx, BY + BH / 2 - 8], [xx + 16, BY - BH / 2 + 8]], { w: 3, col: PAL.chalk, a: 0.55 });
    ct(g, '₹0', X0, BY + 84, 44, { weight: 400, col: PAL.chalkDim, a: clamp(s.uBar * 3) });
    ct(g, '₹50,000 tak', X1, BY + 88, 56, { align: 'right', col: PAL.accentHi, a: clamp(s.uBar * 2 - 1) });
  }
  if (s.u85 > 0) { ct(g, '85%', 110, 830, 230, { col: PAL.accentHi, a: clamp(s.u85 * 3) });
    ct(g, 'paisa', 600, 712, 66, { k: clamp(s.u85 * 2 - 0.4) }); ct(g, 'wapas', 600, 812, 96, { k: clamp(s.u85 * 2 - 0.8) }); }
  if (s.uEx > 0) { ct(g, 'misaal: ₹40,000 gaye', 380, 960, 48, { weight: 400, col: PAL.chalkDim, a: clamp(s.uEx * 3) });
    ct(g, '85% = ₹34,000', 380, 1062, 76, { k: clamp(s.uEx * 1.6 - 0.4) }); }
  if (s.uCap > 0) { cl(g, [[372, 1038], [900, 1030]], { k: clamp(s.uCap * 3), w: 9, col: PAL.accent });
    ct(g, 'max ₹25,000', 380, 1206, 108, { col: PAL.accentHi, k: clamp(s.uCap * 2 - 0.6) }); }
}

// ---------- CATCH (x=80) ----------
function drawCatch(g, s) {
  ct(g, '2 shartein', 110, 240, 104, { k: s.cTitle }); if (s.cTitle > 0.9) cl(g, [[115, 270], [400, 276], [560, 266]], { k: clamp((s.cTitle - 0.9) * 10), w: 7, col: PAL.accent });
  if (s.c1 > 0) { ct(g, '1', 120, 500, 170, { col: PAL.accentHi, a: clamp(s.c1 * 4) }); ct(g, 'zindagi mein', 250, 410, 54, { weight: 400, k: clamp(s.c1 * 2.5) });
    ct(g, 'sirf 1 baar', 250, 496, 88, { k: clamp(s.c1 * 2 - 0.7) }); }
  const X0 = 130, DW = 118, Y0 = 690, DH = 118;
  if (s.cDays > 0) {
    ct(g, 'fraud ke baad', X0, 652, 50, { weight: 400, col: PAL.chalkDim, a: clamp(s.cDays * 2) });
    for (let d = 0; d < 7; d++) { const x = X0 + d * DW, u = clamp(s.cDays * 2 - d * 0.25); if (u <= 0) continue;
      cl(g, rectPts(x + 6, Y0, DW - 12, DH), { k: u, w: 5, col: PAL.chalkDim });
      const lit = d < 5 && s.cDays >= d + 1;
      if (lit) { g.save(); g.globalAlpha = 0.85; g.fillStyle = PAL.accent; g.fillRect(x + 14, Y0 + 8, DW - 28, DH - 16); g.restore(); }
      ct(g, String(d + 1), x + DW / 2, Y0 + 84, 64, { align: 'center', a: u, col: lit ? PAL.cream : PAL.chalk }); }
  }
  if (s.cLate > 0) { cross(g, X0 + 5.5 * DW, Y0 + DH / 2, s.cLate, 40); cross(g, X0 + 6.5 * DW, Y0 + DH / 2, clamp(s.cLate * 1.4 - 0.4), 40); }
  if (s.cRep > 0) { const xe = X0 + 5 * DW, y = Y0 + DH + 30, mid = (X0 + xe) / 2;
    cl(g, [[X0 + 10, y - 16], [X0 + 30, y], [mid - 20, y], [mid, y + 22], [mid + 20, y], [xe - 30, y], [xe - 10, y - 16]], { k: clamp(s.cRep * 2), w: 6 });
    ct(g, '5 din ke andar report', mid, y + 100, 64, { align: 'center', k: clamp(s.cRep * 2.4 - 0.8), col: PAL.accentHi }); }
}

// ---------- REPORT (x=120) ----------
function drawReport(g, s) {
  ct(g, 'Report: 2 jagah', 110, 230, 92, { k: s.pTitle });
  if (s.p1 > 0) { ct(g, '1930', 140, 520, 230, { col: PAL.accentHi, a: clamp(s.p1 * 3) }); ct(g, 'helpline', 960, 400, 50, { align: 'right', weight: 400, col: PAL.chalkDim, a: clamp(s.p1 * 2 - 0.3) });
    ct(g, 'call karo', 150, 610, 54, { weight: 400, a: clamp(s.p1 * 2 - 0.6) }); tick(g, 950, 590, clamp(s.p1 * 2 - 1)); }
  if (s.p2 > 0) { ct(g, 'ya', 150, 706, 50, { weight: 400, col: PAL.chalkDim, a: clamp(s.p2 * 3) });
    ct(g, 'cybercrime.gov.in', 140, 806, 90, { k: clamp(s.p2 * 1.5) }); cl(g, [[146, 830], [600, 836], [900, 826]], { k: clamp(s.p2 * 2 - 1), w: 7, col: PAL.accent });
    tick(g, 950, 760, clamp(s.p2 * 2 - 1.2)); }
  if (s.p3 > 0) { ct(g, '+ apna bank', 140, 980, 86, { k: clamp(s.p3 * 1.5) }); tick(g, 700, 940, clamp(s.p3 * 2.5 - 1.2)); }
}

// ---------- BANK (x=160) ----------
function bankIcon(g, x, y, k) {
  cl(g, [[x, y + 90], [x + 170, y], [x + 340, y + 90], [x, y + 90]], { k: clamp(k * 3), w: 7 });
  ct(g, '₹', x + 170, y + 76, 56, { align: 'center', a: clamp(k * 3 - 0.5), col: PAL.accentHi });
  for (let i = 0; i < 4; i++) cl(g, [[x + 40 + i * 87, y + 112], [x + 40 + i * 87, y + 262]], { k: clamp(k * 3 - 1 - i * 0.25), w: 10 });
  cl(g, [[x - 14, y + 282], [x + 354, y + 282]], { k: clamp(k * 3 - 2), w: 8 });
}
function drawBank(g, s) {
  ct(g, 'Galti', 110, 250, 96, { k: clamp(s.bTitle * 3) }); ct(g, 'bank ki?', 110, 360, 110, { k: clamp(s.bTitle * 1.5 - 0.5), col: PAL.accentHi });
  bankIcon(g, 620, 300, s.bBank);
  if (s.bBar > 0) { ct(g, '100%', 110, 800, 210, { col: PAL.accentHi, a: clamp(s.bBar * 3) });
    ct(g, 'poora paisa', 590, 712, 64, { k: clamp(s.bBar * 2 - 0.4) }); ct(g, 'wapas', 590, 806, 92, { k: clamp(s.bBar * 2 - 0.8) }); }
  if (s.bEither > 0) { const u = s.bEither;
    tick(g, 400, 960, clamp(u * 3), 1, PAL.chalk); ct(g, 'report ki ho', 450, 984, 62, { k: clamp(u * 3 - 0.3) });
    cross(g, 400, 1062, clamp(u * 3 - 1), 24, PAL.chalk); ct(g, 'ya nahi', 450, 1084, 62, { k: clamp(u * 3 - 1.3) });
    ct(g, 'phir bhi wapas', 400, 1200, 74, { col: PAL.accentHi, k: clamp(u * 3.6 - 2.4) }); }
}

// ---------- SEND (x=200) ----------
const FAM = [[440, 1.0, false], [570, 1.12, false], [710, 0.95, true], [860, 0.86, false]], HI = 2, FY = 960;
function drawSend(g, s) {
  ct(g, 'Ye video', 110, 230, 84, { k: clamp(s.sFam * 2) });
  if (s.sSend > 0) ct(g, 'BHEJO', 110, 360, 124, { col: PAL.accentHi, k: clamp(s.sSend * 2) });
  cl(g, roundPts(130, 420, 190, 130, 18), { w: 6, a: clamp(s.sFam * 3) }); cl(g, [[205, 455], [205, 515], [255, 485], [205, 455]], { w: 6, a: clamp(s.sFam * 3), col: PAL.accentHi });
  FAM.forEach(([x, sc, cane], i) => { const lit = i === HI && s.sHi > 0.5; fig(g, x, FY, sc * 1.6, { k: clamp(s.sFam * 1.8 - i * 0.2), col: lit ? PAL.accentHi : PAL.chalk, cane, seed: i + 2 }); });
  if (s.sFam > 0.8) ct(g, 'tum', FAM[3][0], FY + 62, 44, { align: 'center', weight: 400, col: PAL.chalkDim, a: clamp((s.sFam - 0.8) * 5) });
  if (s.sSend > 0) arrowTo(g, [[330, 485], [520, 520], [640, 600], [680, 690]], clamp(s.sSend * 1.4 - 0.2), PAL.accentHi, 7);
  for (let j = 0; j < 3; j++) { const u = clamp(s.sCalls - j); if (u <= 0) continue; const [cx, cy, r] = [[700, 470, -0.05], [890, 600, 0.07], [470, 620, -0.06]][j];
    g.save(); g.globalAlpha = clamp(u * 3); const sc = 0.7 + 0.3 * eo(clamp(u * 2)); g.translate(cx, cy); g.scale(sc, sc);
    chit(g, 0, 0, 220, 104, r, (g) => { g.fillStyle = '#17110D'; g.font = '800 44px Baloo'; g.textAlign = 'center'; g.fillText('OTP batao?', 0, 16); }); g.restore(); }
}

// ---------- CTA (x=240) ----------
function drawCta(g, s) {
  ct(g, 'Ghar mein kabhi', 110, 280, 92, { k: clamp(s.qQ * 2) }); ct(g, 'online fraud hua?', 110, 400, 100, { k: clamp(s.qQ * 2 - 1), col: PAL.accentHi });
  if (s.qCm > 0) { ct(g, 'Comment:', 120, 500, 54, { weight: 400, a: clamp(s.qCm * 3) }); ct(g, '1930', 130, 650, 150, { col: PAL.accentHi, a: clamp(s.qCm * 3) });
    cl(g, roundPts(104, 525, 390, 160, 24), { k: clamp(s.qCm * 2 - 0.5), w: 7, col: PAL.accent }); }
  if (s.qList > 0) { ct(g, 'checklist', 580, 500, 52, { k: clamp(s.qList * 3) });
    ['1930 / portal', '5 din ke andar', 'bank ko likho'].forEach((t, i) => { const u = clamp(s.qList * 3.6 - 0.6 - i * 0.7), y = 568 + i * 60;
      cl(g, rectPts(580, y - 32, 36, 36), { w: 5, a: clamp(u * 3) }); tick(g, 600, y - 16, clamp(u * 2 - 0.5), 0.65); ct(g, t, 634, y, 42, { weight: 400, k: clamp(u * 2) }); }); }
}

// ---------- OUTRO (x=280) ----------
function cardFront(k, hi, art) {                                     // OUR song card: Tapri orange, cream type, the release artwork pinned at a tilt
  const [c, g] = cv(700, 1000); g.fillStyle = PAL.accent; g.beginPath(); g.roundRect(0, 0, 700, 1000, 34); g.fill();
  for (let i = 0; i < 2600; i++) { g.fillStyle = `rgba(${hash(i) > 0.5 ? '255,235,210' : '60,25,10'},${0.04 * hash(i * 1.3)})`; g.fillRect(hash(i * 2.1) * 700, hash(i * 4.3) * 1000, 3, 3); }
  g.fillStyle = PAL.cream; g.textBaseline = 'alphabetic'; g.textAlign = 'left'; g.font = '700 50px Kalam'; g.fillText('Aaj ka soundtrack', 48, 84);
  const aw = M.img('coverwide');                                    // the release artwork (Umair's official audio upload), pinned as a print
  g.save(); g.translate(350, 300); g.rotate(-0.025); g.fillStyle = 'rgba(0,0,0,0.35)'; g.fillRect(-318 + 10, -184 + 14, 636, 368);
  g.fillStyle = PAL.cream; g.fillRect(-318, -184, 636, 368); if (aw) g.drawImage(aw, -306, -172, 612, 344); g.restore();
  g.fillStyle = 'rgba(23,17,13,0.8)'; g.font = '800 30px Baloo'; g.textAlign = 'left'; g.fillText('ROCKSTAR WITHOUT A GUITAR · 2024', 50, 540);
  const W2 = ['THANK', 'GOD']; g.textAlign = 'left'; g.font = '800 140px Baloo';
  W2.forEach((w, i) => { if (k > i) { g.fillStyle = hi === i ? PAL.ink : PAL.cream; g.fillText(w, 46, 730 + i * 128); } });
  g.font = '800 46px Baloo'; g.fillStyle = PAL.ink; if (art >= 1) g.fillText('UMAIR', 50, 948); if (art >= 2) { const w = g.measureText('UMAIR ').width; g.fillText('ft. ALEEMRK', 50 + w, 948); }
  return c;
}
function cardBack() { const [c, g] = cv(700, 1000); g.fillStyle = PAL.board; g.beginPath(); g.roundRect(0, 0, 700, 1000, 34); g.fill(); g.strokeStyle = PAL.accent; g.lineWidth = 14; g.beginPath(); g.roundRect(20, 20, 660, 960, 24); g.stroke();
  g.fillStyle = PAL.chalk; g.textAlign = 'center'; g.font = '700 84px Kalam'; g.fillText('Aaj ka', 350, 360); g.fillText('gaana', 350, 460); g.font = '700 260px Kalam'; g.fillStyle = PAL.accentHi; g.fillText('?', 350, 740); LK.erode(g, 700, 1000, 13); return c; }
function drawOutroBoard(g, s, eq) {
  const X = 560; ct(g, 'Aaj ka', X, 330, 80, { k: clamp(s.oChalk * 3) }); ct(g, 'coding', X, 430, 92, { k: clamp(s.oChalk * 3 - 1) }); ct(g, 'soundtrack', X, 530, 88, { k: clamp(s.oChalk * 3 - 2), col: PAL.accentHi });
  if (s.oCredit > 0) { ct(g, 'Thank God', X, 620, 52, { a: clamp(s.oCredit * 2) }); ct(g, 'Umair ft. aleemrk', X, 672, 40, { weight: 400, col: PAL.chalkDim, a: clamp(s.oCredit * 2 - 0.5) }); }
  if (s.oEq > 0) for (let i = 0; i < 8; i++) {                         // a chalk equaliser: the real song's 8 bands (tools/song_env.py)
    const v = eq ? eq[i] : 0.2, h = 20 + 230 * v * clamp(s.oEq), x = X + 10 + i * 46; g.save(); g.fillStyle = i < 2 ? PAL.accent : PAL.chalk; g.globalAlpha = 0.85; g.fillRect(x, 960 - h, 30, h); g.restore(); }
}

// ---------- init ----------
export function init(times = {}) {
  TM = times; scene = WD.three().scene; Object.assign(WD.state, S11);
  ERODE = erodeMask();
  R.L = Object.fromEntries(WD.SETS.map((x) => [x, layer(x)]));
  const steel = new THREE.MeshStandardMaterial({ color: 0xb8bcc0, metalness: 0.8, roughness: 0.3 });
  // OUTRO: the card hangs on the board (a nail), front = our design, back = chalk "Aaj ka gaana ?"
  R.card = new THREE.Group(); R.card.position.set(-0.35, 1.75, WD.BZ + 0.14); WD.BOARDS[280].add(R.card);
  R.cardFrontC = cv(700, 1000); R.cardFrontT = tex(R.cardFrontC[0]); R.cardKey = null;
  const cf = new THREE.Mesh(new THREE.PlaneGeometry(1.82, 2.6), new THREE.MeshStandardMaterial({ map: R.cardFrontT, roughness: 0.7, transparent: true })); cf.position.z = 0.006; R.card.add(cf);
  const cb = new THREE.Mesh(new THREE.PlaneGeometry(1.82, 2.6), new THREE.MeshStandardMaterial({ map: tex(cardBack()), roughness: 0.8, transparent: true })); cb.rotation.y = Math.PI; cb.position.z = -0.006; R.card.add(cb);
  const nail = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.12, 12), steel); nail.rotation.x = Math.PI / 2; nail.position.set(-0.35, 3.12, WD.BZ + 0.1); WD.BOARDS[280].add(nail);
  // a turntable on the counter; the record's label = a square crop of the release artwork
  R.tt = new THREE.Group(); R.tt.position.set(0.6, -1.62, 0.45); R.tt.rotation.y = -0.12; WD.BOARDS[280].add(R.tt);
  R.tt.add(new THREE.Mesh(new RoundedBoxGeometry(2.0, 0.26, 1.6, 3, 0.05), new THREE.MeshStandardMaterial({ color: 0x4a3122, roughness: 0.6 })));
  const plat = new THREE.Mesh(new THREE.CylinderGeometry(0.72, 0.72, 0.05, 64), new THREE.MeshStandardMaterial({ color: 0x8a8f96, metalness: 0.8, roughness: 0.3 })); plat.position.set(-0.2, 0.15, 0); R.tt.add(plat);
  R.vinyl = new THREE.Group(); R.vinyl.position.set(-0.2, 0.19, 0); R.tt.add(R.vinyl);
  { const [lc, lg] = cv(512, 512); lg.fillStyle = '#111114'; lg.fillRect(0, 0, 512, 512); lg.strokeStyle = 'rgba(255,255,255,0.06)'; lg.lineWidth = 2; for (let r = 120; r < 256; r += 6) { lg.beginPath(); lg.arc(256, 256, r, 0, TAU); lg.stroke(); }
    lg.save(); lg.beginPath(); lg.arc(256, 256, 104, 0, TAU); lg.clip(); const im = M.img('coversq'); if (im) lg.drawImage(im, 152, 152, 208, 208); else { lg.fillStyle = PAL.accent; lg.fill(); } lg.restore();
    lg.fillStyle = '#ddd'; lg.beginPath(); lg.arc(256, 256, 6, 0, TAU); lg.fill();
    const top = new THREE.MeshStandardMaterial({ map: tex(lc), roughness: 0.35 }), side = new THREE.MeshStandardMaterial({ color: 0x111114, roughness: 0.35 });
    R.vinyl.add(new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.68, 0.02, 72), [side, top, side])); }
  R.arm = new THREE.Group(); R.arm.position.set(0.7, 0.22, -0.55); R.tt.add(R.arm); const armM = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.04, 1.0), steel); armM.position.set(0, 0, 0.5); R.arm.add(armM); R.arm.rotation.y = 0.5;
  // particle beats (2 in the video, matte chalk dust): the balance hitting zero in the hook; 1930 landing
  FXQ.chalkDust(TM.hookDust ?? 1e9, [0, 1.0, WD.BZ + 0.15], { w: 2.0, seed: 3 });
  FXQ.chalkDust(TM.reportDust ?? 1e9, [119.8, 2.0, WD.BZ + 0.15], { w: 2.2, seed: 9, count: 55 });
  WD.hooks.push(update);
}
export const setEnv = (e) => (ENV = e);
const eqAt = (t) => { if (!ENV || TM.outroEnd == null) return null; const st = ENV.drop + (t - TM.outroEnd), f = Math.round(st * ENV.fps); return f >= 0 && f < ENV.bands.length ? ENV.bands[f] : null; };
export const kickAt = (t) => { if (!ENV || TM.outroEnd == null) return 0; const st = ENV.drop + (t - TM.outroEnd), f = Math.round(st * ENV.fps); return f >= 0 && f < ENV.kick.length ? ENV.kick[f] : 0; };

const near = (camX, x) => Math.abs(camX - x) < 12;
const q = (v, n = 100) => Math.round(v * n);
function update(t, s, camera) {
  const cx = camera.position.x, L = R.L;
  for (const x of WD.SETS) L[x].m.visible = near(cx, x);
  if (near(cx, 0)) redraw(L[0], [q(s.hOtp, 20), q(s.hGive), q(s.hBal, 300), q(s.hBank), q(s.hStrike), q(s.hJan)].join(), (g) => drawHook(g, s));
  if (near(cx, 40)) redraw(L[40], [q(s.uTitle), q(s.uBar), q(s.u85), q(s.uEx), q(s.uCap)].join(), (g) => drawRule(g, s));
  if (near(cx, 80)) redraw(L[80], [q(s.cTitle), q(s.c1), q(s.cDays, 50), q(s.cLate), q(s.cRep)].join(), (g) => drawCatch(g, s));
  if (near(cx, 120)) redraw(L[120], [q(s.pTitle), q(s.p1), q(s.p2), q(s.p3)].join(), (g) => drawReport(g, s));
  if (near(cx, 160)) redraw(L[160], [q(s.bTitle), q(s.bBank), q(s.bBar), q(s.bEither)].join(), (g) => drawBank(g, s));
  if (near(cx, 200)) redraw(L[200], [q(s.sFam), q(s.sHi), q(s.sSend), q(s.sCalls, 50)].join(), (g) => drawSend(g, s));
  if (near(cx, 240)) redraw(L[240], [q(s.qQ), q(s.qCm), q(s.qList)].join(), (g) => drawCta(g, s));
  if (near(cx, 280)) {
    const eq = s.oEq > 0 ? eqAt(t) : null;
    redraw(L[280], [q(s.oChalk), q(s.oCredit), q(s.oEq), eq ? eq.map((v) => q(v, 20)).join('') : ''].join(), (g) => drawOutroBoard(g, s, eq));
    const ck = [Math.round(s.mTitle), s.mHi, Math.round(s.mArt)].join();
    if (ck !== R.cardKey) { R.cardKey = ck; const c = cardFront(s.mTitle, s.mHi, Math.round(s.mArt)), dst = R.cardFrontC[1]; dst.clearRect(0, 0, 700, 1000); dst.drawImage(c, 0, 0); R.cardFrontT.needsUpdate = true; }
    const kc = clamp(s.mCard); R.card.visible = kc > 0.01; R.card.scale.setScalar((0.7 + 0.3 * eo(kc)) * (1 - 0.3 * eo(s.mSlide))); R.card.position.set(-0.35 - 0.85 * eo(s.mSlide), 1.75 + (1 - eo(kc)) * 0.4 + 0.2 * eo(s.mSlide), WD.BZ + 0.14);
    R.card.rotation.y = Math.PI * (1 - clamp(s.mFlip)) + Math.sin(t * 1.1) * 0.03; R.card.rotation.z = Math.sin(t * 0.9) * 0.012;
    const kt = clamp(s.oTT); R.tt.visible = kt > 0.01; R.tt.scale.setScalar(Math.max(0.001, 0.6 + 0.4 * eo(kt))); R.vinyl.rotation.y = -t * 3.49 * kt; R.arm.rotation.y = 0.5 - 0.28 * eo(kt);
  }
}
