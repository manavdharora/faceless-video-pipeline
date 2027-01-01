// ep11 "Spotify Wrapped 2026" topic scenes, one tapri set each (world.js SETS: a chalkboard in a wooden frame, a tube light, a steel
// counter). Everything on a board is chalk drawn into ONE live canvas per set (redrawn only when its state changes), so the scene reads
// as a hand writing on the board; a few real objects stand in front of it (a steel needle, a receipt printer + paper, a pinned
// newsroom print, the top-song card, a turntable).
//   x=0    HOOK      a chalk date counter rolls 1 Jan -> 15 Nov and stops; the Nov-Dec weeks, 16 Nov -> 2 Dec struck out, "17 din"
//   x=40   WINDOW    the year bar filled 1 Jan -> 15 Nov, "sirf yahi gina gaya", the 17-day gap, its songs fall off the board
//   x=80   RULES     chalk tallies: 5 artist, 30 alag gaane, a stopwatch to 30 s
//   x=120  NOISE     a "kul minutes" counter; paper chits "white noise" and "private session" fly in and the count jumps (fun beat)
//   x=160  POWER     a 1-1000 dial with a real steel needle; a row of fans, "tum" walks to the front
//   x=200  RECEIPTS  the newsroom's Listening Receipts screen pinned up (credit: Spotify Newsroom) + a paper receipt printing Jan..Nov
//   x=240  CTA       "Tumhara Listening Power?  ____ / 1000" (+ the comment chip, DOM, timeline.js)
//   x=280  MYTOP     the presenter's own 2026 #1 as a top-song card in OUR design (flips over), then OUTRO: a turntable spins the
//                    record, "Aaj ka coding soundtrack" + credit, and after the drop a chalk equaliser driven by the real song
// Direction (ART-DIRECTION.md section 1):
//   Subject   Spotify Wrapped 2026 only counts 1 Jan - 15 Nov; the 5/30/30 rule; white noise counts in minutes; Listening Power
//             (1-1000); Listening Receipts (month by month); bhaiya's own #1 (Part Of The Plan, Raga x Bella).
//   Character nosy, warm, chalk-dusty.
//   World     the tapri at night: board green, tin, steel, one tube light; ONE accent = Tapri orange #C8673A.
//   Moment    per set one bright thing: the stopped date, the struck days, the filled bar, the tallies, the jumping counter, the steel
//             needle, the paper receipt, the comment, the orange top-song card.
//   Signature chalk handwriting on the board.  Effects budget: 2 matte chalk-dust beats (fx.js), 0 stamps, 0 glow, no emoji.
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

export const S11 = {
  hDate: 0, hBox: 0, hCal: 0, hCirc: 0, hStrike: 0, hCnt: 0,
  wTitle: 0, wBar: 0, wTick: 0, wGap: 0, wBox: 0, wDrop: 0,
  rTitle: 0, r1: 0, r2: 0, r3: 0,
  nTitle: 0, nV: 0, nW: 0, nP: 0, nIn: 0,
  pTitle: 0, pDial: 0, pLbl1: 0, pLbl2: 0, pVal: 1, pFans: 0, pTum: 0,
  rcTitle: 0, rcPhoto: 0, rcPrint: 0,
  cQ: 0, cBlank: 0,
  mCard: 0, mFlip: 0, mArt: 0, mTitle: 0, mHi: -1, mSlide: 0, oTT: 0, oChalk: 0, oCredit: 0, oEq: 0,
  phoneO: 0,
};

// ---------- HOOK (x=0) ----------
const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const D_NOV15 = 319, D_DEC2 = 336, D_YEAR = 365;                    // day of year 2026 (1 Jan = 1)
const dateOf = (d) => { const dt = new Date(Date.UTC(2026, 0, 1) + (Math.round(d) - 1) * 864e5); return `${dt.getUTCDate()} ${MON[dt.getUTCMonth()]}`; };
// Nov-Dec 2026 weeks: 15 Nov is a Sunday. Row 0: 15-21, row 1: 22-28, row 2: 29, 30, 1 Dec, 2 Dec (aaj), 3-5 (dim, not struck)
const CAL = []; for (let i = 0; i < 21; i++) { const d = 15 + i, dec = d > 30; CAL.push({ i, r: Math.floor(i / 7), c: i % 7, lbl: String(dec ? d - 30 : d), dec, future: d > 32 }); }
const calXY = (r, c) => [190 + c * 120, 690 + r * 112];
function drawHook(g, s) {
  // the date counter (rolls 1 Jan -> 15 Nov and stops; the bar under it is the whole year, "aaj" = 2 Dec)
  const d = 1 + (D_NOV15 - 1) * clamp(s.hDate), stopped = s.hDate >= 0.999;
  ct(g, 'Wrapped 2026 ka data', 550, 170, 64, { col: PAL.chalkDim, align: 'center', weight: 400 });
  ct(g, dateOf(d), 550, 380, 190, { col: stopped ? PAL.accentHi : PAL.chalk, align: 'center' });
  if (s.hBox > 0) cl(g, arcPts(550, 318, 280, -2.9, -2.9 + TAU * 1.04, 64, 0.06, 4).map(([x, y]) => [x, 318 + (y - 318) * 0.42]), { k: s.hBox, w: 9, col: PAL.accent });
  const X0 = 260, X1 = 840, BY = 470, xd = (dd) => X0 + (X1 - X0) * (dd - 1) / (D_YEAR - 1);
  cl(g, [[X0, BY], [X1, BY + 3]], { w: 6, col: PAL.chalkDim });
  cl(g, [[X0, BY], [xd(d), BY + 1]], { w: 16, col: PAL.accent });
  cl(g, [[xd(D_DEC2), BY - 26], [xd(D_DEC2), BY + 26]], { w: 6 }); ct(g, 'aaj', xd(D_DEC2), BY + 74, 50, { align: 'center', weight: 400 });
  ct(g, '1 Jan', X0, BY + 74, 50, { weight: 400, col: PAL.chalkDim });
  // 2 Dec 2026: the whole year as 365 chalk day-ticks (25 x 15) under the counter, lit orange as the roll passes them and stopping at
  // 15 Nov (the rest stay dim): fills the empty lower board with motion in the first 3 s (retention gate 0.16 -> target 0.25)
  const ga = 1 - clamp(s.hCal * 2.5);
  if (ga > 0) { g.save(); g.globalAlpha = ga;
    for (let k = 1; k <= D_YEAR; k++) { const cx = 222 + ((k - 1) % 25) * 26, cy = 585 + Math.floor((k - 1) / 25) * 22, on = k <= d;   // 25 x 15, kept above the captions
      g.fillStyle = on ? PAL.accent : PAL.chalkDim; g.globalAlpha = ga * (on ? 1 : 0.45); g.fillRect(cx, cy, on ? 20 : 18, on ? 12 : 7); }
    g.restore(); }
  // the weeks after the cut-off, then 16 Nov -> 2 Dec struck out one by one
  if (s.hCal > 0) {
    const kc = s.hCal; ct(g, 'Nov', calXY(0, 0)[0], 640, 32, { align: 'center', weight: 400, col: PAL.chalkDim, a: clamp(kc * 3) });
    for (const q of CAL) { const u = clamp(kc * 1.4 - q.i / 21 * 0.9); if (u <= 0) continue; const [x, y] = calXY(q.r, q.c);
      ct(g, q.lbl, x, y + 22, 64, { align: 'center', a: u * (q.future ? 0.35 : 1), col: q.dec ? PAL.cream : PAL.chalk });
      if (q.dec && q.lbl === '1') ct(g, 'Dec', x, y - 34, 32, { align: 'center', weight: 400, col: PAL.chalkDim, a: u }); }
    if (s.hCirc > 0) { const [x, y] = calXY(0, 0); cl(g, arcPts(x, y, 50, -1.7, -1.7 + TAU * 1.08, 40, 0.1, 7), { k: s.hCirc, w: 8, col: PAL.accent }); }
    const ns = s.hStrike;                                             // 0..17 strikes (16 Nov .. 2 Dec)
    for (let j = 0; j < 17; j++) { const u = clamp(ns - j); if (u <= 0) break; const q = CAL[j + 1], [x, y] = calXY(q.r, q.c), r = 40;
      cl(g, [[x - r, y - r + 4], [x + r, y + r - 2]], { k: clamp(u * 2), w: 8 }); cl(g, [[x + r - 2, y - r + 2], [x - r + 3, y + r]], { k: clamp(u * 2 - 1), w: 8 }); }
    if (ns > 16.9) { const [x, y] = calXY(2, 3); ct(g, 'aaj', x, y + 78, 40, { align: 'center', weight: 400, col: PAL.accentHi }); }
    if (s.hCnt > 0) { const n = Math.round(clamp(ns / 17) * 17);
      ct(g, String(n), 600, 1205, 210, { align: 'right', col: PAL.accentHi, a: clamp(s.hCnt * 2) }); ct(g, 'din', 615, 1150, 92, { a: clamp(s.hCnt * 2) });
      ct(g, 'gine hi nahi gaye', 615, 1222, 46, { weight: 400, col: PAL.chalkDim, a: clamp(s.hCnt * 2 - 1) }); }
  }
}

// ---------- WINDOW (x=40) ----------
function drawWindow(g, s) {
  ct(g, '1 Jan  →  15 Nov', 110, 330, 120, { k: s.wTitle, col: PAL.chalk });
  const X0 = 110, X1 = 990, BY = 520, BH = 70, xd = (dd) => X0 + (X1 - X0) * (dd - 1) / (D_YEAR - 1);
  cl(g, rectPts(X0, BY - BH / 2, X1 - X0, BH), { w: 6, col: PAL.chalkDim });
  if (s.wBar > 0) { g.save(); g.fillStyle = PAL.accent; g.globalAlpha = 0.92; const xe = X0 + (xd(D_NOV15) - X0) * clamp(s.wBar); g.fillRect(X0 + 5, BY - BH / 2 + 6, Math.max(0, xe - X0 - 5), BH - 12); g.restore();
    for (let x = X0 + 30; x < X0 + (xd(D_NOV15) - X0) * clamp(s.wBar) - 10; x += 26) cl(g, [[x, BY + BH / 2 - 8], [x + 18, BY - BH / 2 + 8]], { w: 3, col: '#E8A57C', a: 0.6 }); }
  ct(g, 'Jan', X0, BY + 96, 46, { weight: 400, col: PAL.chalkDim }); ct(g, 'Dec', X1, BY + 96, 46, { weight: 400, col: PAL.chalkDim, align: 'right' });
  if (s.wBar > 0.95) { cl(g, [[xd(D_NOV15), BY - 60], [xd(D_NOV15), BY + 40]], { w: 6 }); ct(g, '15 Nov', xd(D_NOV15), BY - 72, 50, { align: 'right' }); }
  if (s.wTick > 0) {                                                 // the brace under the counted part + the line
    const xe = xd(D_NOV15), y = BY + 130; cl(g, [[X0 + 10, y - 20], [X0 + 30, y], [(X0 + xe) / 2 - 20, y], [(X0 + xe) / 2, y + 24], [(X0 + xe) / 2 + 20, y], [xe - 30, y], [xe - 10, y - 20]], { k: clamp(s.wTick * 2), w: 6 });
    ct(g, 'sirf yahi gina gaya', (X0 + xe) / 2, y + 100, 70, { align: 'center', k: clamp(s.wTick * 2 - 0.8) });
    if (s.wTick > 0.9) cl(g, [[(X0 + xe) / 2 + 310, y + 70], [(X0 + xe) / 2 + 330, y + 92], [(X0 + xe) / 2 + 370, y + 42]], { k: clamp((s.wTick - 0.9) * 10), w: 8, col: PAL.accentHi });
  }
  if (s.wGap > 0) {                                                  // 16 Nov -> aaj: hatched, an arrow down to the box
    const xa = xd(D_NOV15 + 1), xb = xd(D_DEC2); g.save(); g.beginPath(); g.rect(xa, BY - BH / 2, xb - xa, BH); g.clip();
    for (let x = xa - BH; x < xb; x += 10) cl(g, [[x, BY + BH / 2], [x + BH, BY - BH / 2]], { w: 3, col: PAL.chalk, k: clamp(s.wGap * 2) }); g.restore();
    cl(g, [[xb, BY - 50], [xb, BY + 40]], { w: 5, k: clamp(s.wGap * 2) }); ct(g, 'aaj', xb + 4, BY - 62, 42, { weight: 400, a: clamp(s.wGap * 2) });
    cl(g, [[(xa + xb) / 2, BY + 50], [(xa + xb) / 2 - 30, BY + 300], [(xa + xb) / 2 - 90, 900]], { k: clamp(s.wGap * 2 - 0.6), w: 6, col: PAL.accentHi });
  }
  if (s.wBox > 0) {
    ct(g, '17 din', 440, 1040, 170, { col: PAL.accentHi, k: clamp(s.wBox * 1.6) });
    ct(g, 'top gaanon se bahar', 450, 1130, 62, { weight: 400, a: clamp(s.wBox * 2 - 1) });
  }
  if (s.wDrop > 0) for (let i = 0; i < 6; i++) {                       // the gap's songs fall off the board
    const u = clamp(s.wDrop * 1.6 - i * 0.12); if (u <= 0) continue; const x0 = xd(D_NOV15 + 2 + i * 2.6), x = x0 + (hash(i) - 0.5) * 160 * u - 40 * u, y = BY + u * u * 1100;
    note(g, x, y, 0.9 + 0.3 * hash(i + 2), (hash(i + 5) - 0.5) * 2.5 * u, i % 3 ? PAL.chalk : PAL.accentHi);
  }
}

// ---------- RULES (x=80) ----------
function tally(g, x, y, n, k, h = 110) {                             // n marks in bundles of 5 (4 + a slash), drawn on to k (0..1)
  const per = n; for (let j = 0; j < n; j++) { const u = clamp(k * per - j); if (u <= 0) break; const b = Math.floor(j / 5), m = j % 5, bx = x + b * 104;
    if (m < 4) cl(g, [[bx + m * 20, y], [bx + m * 20 + 3, y + h]], { k: u, w: 7 }); else cl(g, [[bx - 12, y + h * 0.78], [bx + 78, y + h * 0.18]], { k: u, w: 7, col: PAL.accentHi }); }
}
function drawRules(g, s) {
  ct(g, 'Wrapped ki 3 shartein', 110, 250, 84, { k: s.rTitle });
  const rows = [[430, '5', 'artist', 5, s.r1], [660, '30', 'alag gaane', 30, s.r2]];
  for (const [y, n, lbl, cnt, k] of rows) { if (k <= 0) continue; ct(g, n, 270, y + 70, 180, { align: 'right', col: PAL.accentHi, a: clamp(k * 4) }); ct(g, lbl, 320, y - 6, 64, { k: clamp(k * 3) }); tally(g, 330, y + 20, cnt, clamp(k * 1.15 - 0.1), 96); }
  if (s.r3 > 0) { const y = 920, k = s.r3; ct(g, '30', 270, y + 60, 180, { align: 'right', col: PAL.accentHi, a: clamp(k * 4) }); ct(g, 'sec', 278, y + 60, 60, { weight: 400, a: clamp(k * 4) });
    const cx = 450, cy = y + 14, r = 62; cl(g, arcPts(cx, cy, r, -Math.PI / 2, Math.PI * 1.5, 40, 0.04, 2), { k: clamp(k * 3), w: 6 }); cl(g, [[cx - 14, cy - r - 16], [cx + 14, cy - r - 16]], { w: 7, a: clamp(k * 3) });
    const sw = clamp((k - 0.25) / 0.6); if (sw > 0) { g.save(); g.globalAlpha = 0.55; g.fillStyle = PAL.accent; g.beginPath(); g.moveTo(cx, cy); g.arc(cx, cy, r - 8, -Math.PI / 2, -Math.PI / 2 + Math.PI * sw); g.closePath(); g.fill(); g.restore(); }
    const a = -Math.PI / 2 + Math.PI * sw; cl(g, [[cx, cy], [cx + Math.cos(a) * (r - 10), cy + Math.sin(a) * (r - 10)]], { w: 6 });
    ct(g, 'har gaana', 540, y + 34, 64, { k: clamp(k * 2 - 0.6) }); }
}

// ---------- NOISE (x=120) ----------
const N0 = 41206, N1 = 42880, N2 = 44315;                            // an illustrative minutes counter (labelled "misaal" on the board)
function chit(g, x, y, w, h, rot, drawIn) { g.save(); g.translate(x, y); g.rotate(rot); g.fillStyle = 'rgba(0,0,0,0.35)'; g.fillRect(-w / 2 + 8, -h / 2 + 10, w, h);
  g.fillStyle = '#EFE4CC'; g.fillRect(-w / 2, -h / 2, w, h); g.fillStyle = 'rgba(200,103,58,0.85)'; g.fillRect(-26, -h / 2 - 12, 52, 24); drawIn(g, w, h); g.restore(); }
function drawNoise(g, s) {
  ct(g, 'Kul minutes', 550, 250, 92, { align: 'center', k: s.nTitle });
  cl(g, rectPts(190, 300, 720, 250), { w: 7, k: clamp(s.nTitle * 1.5) });
  const v = s.nIn < 1 ? N0 + (N1 - N0) * clamp(s.nIn) : N1 + (N2 - N1) * clamp(s.nIn - 1), idle = s.nV * 37;
  ct(g, fmtIN(v + idle), 550, 490, 170, { align: 'center', col: s.nIn > 0.02 ? PAL.accentHi : PAL.chalk, a: clamp(s.nTitle * 2) });
  ct(g, 'misaal', 900, 590, 40, { align: 'right', weight: 400, col: PAL.chalkDim, a: clamp(s.nTitle * 2) });
  const fly = (k0, sx, sy) => { const u = clamp(k0); return [sx + (550 - sx) * eo(u), sy + (425 - sy) * eo(u), 1 - 0.8 * u, 1 - clamp((u - 0.7) / 0.3)]; };
  if (s.nW > 0) { const [x, y, sc, a] = fly(s.nIn * 1.0, 300, 820), ent = eo(clamp(s.nW)); g.save(); g.globalAlpha = a; g.translate(x - 500 * (1 - ent), y); g.scale(sc, sc);
    chit(g, 0, 0, 360, 230, -0.06, (g) => { g.strokeStyle = '#17110D'; g.lineWidth = 5; g.beginPath(); for (let i = 0; i <= 60; i++) { const xx = -140 + i * 4.7, yy = -30 + Math.sin(i * 1.7) * 14 * hash(i) + Math.sin(i * 0.6) * 8; i ? g.lineTo(xx, yy) : g.moveTo(xx, yy); } g.stroke();
      g.fillStyle = '#17110D'; g.font = '800 56px Baloo'; g.textAlign = 'center'; g.fillText('white noise', 0, 72); }); g.restore(); }
  if (s.nP > 0) { const [x, y, sc, a] = fly(s.nIn - 1.0, 800, 840), ent = eo(clamp(s.nP)); g.save(); g.globalAlpha = a; g.translate(x + 500 * (1 - ent), y); g.scale(sc, sc);
    chit(g, 0, 0, 380, 230, 0.05, (g) => { g.strokeStyle = '#17110D'; g.fillStyle = '#17110D'; g.lineWidth = 9; g.beginPath(); g.arc(0, -52, 26, Math.PI, 0); g.stroke(); g.fillRect(-36, -52, 72, 52);
      g.font = '800 50px Baloo'; g.textAlign = 'center'; g.fillText('private session', 0, 72); }); g.restore(); }
  if (s.nIn > 0.05) { const a = clamp(s.nIn * 4) * (1 - clamp(s.nIn - 1.6) * 2); ct(g, '+', 160, 470, 120, { col: PAL.accentHi, a }); }
}

// ---------- POWER (x=160) ----------
const DIAL = { x: 550, y: 760, r: 330 };
const FANS = 13;
function drawPower(g, s) {
  ct(g, 'Listening Power', 110, 250, 104, { k: s.pTitle }); if (s.pTitle > 0.9) cl(g, [[115, 280], [520, 286], [780, 276]], { k: clamp((s.pTitle - 0.9) * 10), w: 7, col: PAL.accent });
  const { x, y, r } = DIAL; cl(g, arcPts(x, y, r, Math.PI, TAU, 60, 0.012, 3), { k: s.pDial, w: 8 });
  for (let i = 0; i <= 10; i++) { const a = Math.PI + Math.PI * i / 10, u = clamp(s.pDial * 11 - i); if (u <= 0) continue; const r0 = i % 5 ? r - 28 : r - 50;
    cl(g, [[x + Math.cos(a) * r0, y + Math.sin(a) * r0], [x + Math.cos(a) * (r - 6), y + Math.sin(a) * (r - 6)]], { k: u, w: i % 5 ? 5 : 7 }); }
  ct(g, '1', x - r, y + 70, 76, { align: 'center', k: s.pLbl1 }); ct(g, '1000', x + r, y + 70, 76, { align: 'center', col: PAL.accentHi, k: s.pLbl2 });
  if (s.pLbl1 > 0.5) ct(g, String(Math.round(s.pVal)), x, y + 130, 110, { align: 'center', col: s.pVal > 600 ? PAL.accentHi : PAL.chalk });
  if (s.pFans > 0) {                                                 // the artist's listeners round the world; "tum" walks up to the front
    const y0 = 1105, x0 = 400, dx = 46, tumFrom = 10, slot = tumFrom - (tumFrom - 0) * eo(s.pTum);
    for (let i = 0; i < FANS; i++) { const u = clamp(s.pFans * 1.6 - i * 0.05); if (u <= 0) continue; const tum = i === tumFrom;
      const p = tum ? slot : i < tumFrom ? i + eo(s.pTum) : i;     // the ones ahead of "tum" step back one place
      const fx = x0 + p * dx, fy = y0 - (tum ? 10 * eo(s.pTum) : 0), col = tum && s.pTum > 0.05 ? PAL.accentHi : PAL.chalk, a = u * (tum ? 1 : 0.85);
      cl(g, arcPts(fx, fy - 46, 13, 0, TAU, 16, 0.08, i), { w: 5, col, a }); cl(g, [[fx - 18, fy + 18], [fx - 12, fy - 22], [fx + 12, fy - 22], [fx + 18, fy + 18]], { w: 5, col, a }); }
    ct(g, 'duniya bhar ke listeners', x0 - 20, y0 + 95, 54, { weight: 400, col: PAL.chalkDim, a: clamp(s.pFans * 2 - 0.5) });
    if (s.pTum > 0.3) ct(g, 'tum', x0 + slot * dx, y0 - 90, 56, { align: 'center', col: PAL.accentHi, a: clamp((s.pTum - 0.3) * 3) });
  }
}

// ---------- RECEIPTS (x=200) ----------
function drawReceiptsBoard(g, s) { ct(g, 'Listening Receipts', 150, 200, 92, { k: s.rcTitle });
  if (s.rcPhoto > 0.5) ct(g, 'Spotify Newsroom', 300, 870, 40, { align: 'center', weight: 400, col: PAL.chalkDim, a: clamp((s.rcPhoto - 0.5) * 3) }); }
const RW = 460, RH = 1220, MONTHS = [['JAN', 34], ['FEB', 41], ['MAR', 29], ['APR', 52], ['MAY', 47], ['JUN', 38], ['JUL', 61], ['AUG', 44], ['SEP', 57], ['OCT', 72], ['NOV', 39]];
function receiptTex() {                                              // thermal paper, printed top to bottom (shown from the top as it rises)
  const [c, g] = cv(RW, RH); g.fillStyle = '#F2EEE4'; g.fillRect(0, 0, RW, RH);
  for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(120,110,90,${0.03 + 0.04 * hash(i)})`; g.fillRect(hash(i * 3.3) * RW, hash(i * 5.1) * RH, 2, 2); }
  g.fillStyle = '#26221E'; g.textBaseline = 'alphabetic'; g.textAlign = 'center'; g.font = '700 34px JBM'; g.fillText('LISTENING RECEIPT', RW / 2, 70);
  g.font = '500 24px JBM'; g.fillText('1 JAN - 15 NOV 2026', RW / 2, 108); g.fillText('#1 gaana: streams har mahine', RW / 2, 140);
  const dash = (y) => { g.fillStyle = '#26221E'; for (let x = 24; x < RW - 24; x += 18) g.fillRect(x, y, 10, 3); }; dash(168);
  g.textAlign = 'left'; MONTHS.forEach(([m, n], i) => { const y = 220 + i * 72; g.font = '700 28px JBM'; g.fillStyle = '#26221E'; g.fillText(m, 26, y);
    g.fillStyle = '#26221E'; g.fillRect(104, y - 22, 230 * n / 72, 22); g.textAlign = 'right'; g.font = '500 26px JBM'; g.fillText(String(n), RW - 26, y); g.textAlign = 'left';
    });
  const yE = 220 + MONTHS.length * 72 - 24; dash(yE); g.textAlign = 'center'; g.fillStyle = '#26221E'; g.font = '700 26px JBM'; g.fillText('15 NOV: CUT-OFF', RW / 2, yE + 50);
  g.font = '500 20px JBM'; g.fillText('har category: top 20 tak', RW / 2, yE + 84);
  for (let x = 60, i = 0; x < RW - 60; i++) { const w = 2 + Math.floor(hash(i * 7.7) * 4); g.fillRect(x, yE + 112, w, 70); x += w + 2 + Math.floor(hash(i * 3.1) * 4); }
  g.fillText('(misaal)', RW / 2, yE + 214);
  return c;
}

// ---------- CTA (x=240) ----------
function drawCta(g, s) { ct(g, 'Tumhara', 110, 300, 100, { k: clamp(s.cQ * 2) }); ct(g, 'Listening Power?', 110, 420, 110, { k: clamp(s.cQ * 2 - 1), col: PAL.chalk });
  if (s.cBlank > 0) { cl(g, [[160, 640], [520, 646]], { k: clamp(s.cBlank * 2), w: 9, col: PAL.accent }); ct(g, '/ 1000', 560, 640, 120, { a: clamp(s.cBlank * 2 - 0.8) }); } }

// ---------- MYTOP + OUTRO (x=280) ----------
function cardFront(k, hi) {                                          // OUR top-song card: Tapri orange, cream type, the cover pinned at a tilt
  const [c, g] = cv(700, 1000); g.fillStyle = PAL.accent; g.beginPath(); g.roundRect(0, 0, 700, 1000, 34); g.fill();
  for (let i = 0; i < 2600; i++) { g.fillStyle = `rgba(${hash(i) > 0.5 ? '255,235,210' : '60,25,10'},${0.04 * hash(i * 1.3)})`; g.fillRect(hash(i * 2.1) * 700, hash(i * 4.3) * 1000, 3, 3); }
  g.fillStyle = PAL.cream; g.textBaseline = 'alphabetic'; g.textAlign = 'left'; g.font = '700 50px Kalam'; g.fillText('Mera 2026 Wrapped', 48, 84);
  g.font = '800 34px Baloo'; g.fillStyle = 'rgba(23,17,13,0.8)'; g.fillText('Top song', 50, 132);
  const img = M.img('coversq'); g.save(); g.translate(350, 420); g.rotate(-0.035); g.fillStyle = 'rgba(0,0,0,0.35)'; g.fillRect(-232 + 12, -232 + 16, 464, 464);
  g.fillStyle = PAL.cream; g.fillRect(-232, -232, 464, 464); if (img) g.drawImage(img, -218, -218, 436, 436); g.restore();
  g.fillStyle = PAL.ink; g.beginPath(); g.arc(150, 230, 74, 0, TAU); g.fill(); g.fillStyle = PAL.cream; g.font = '800 78px Baloo'; g.textAlign = 'center'; g.fillText('#1', 150, 258);
  const W4 = ['PART', 'OF', 'THE', 'PLAN']; g.textAlign = 'left'; g.font = '800 92px Baloo';
  const lines = [[W4[0], W4[1]], [W4[2], W4[3]]]; let wi = 0;
  lines.forEach((ln, li) => { let x = 50; const y = 770 + li * 96; for (const w of ln) { const on = k > wi; g.fillStyle = on ? (hi === wi ? PAL.ink : PAL.cream) : 'rgba(246,231,207,0.0)'; g.fillText(w, x, y); x += g.measureText(w + ' ').width; wi++; } });
  g.font = '800 46px Baloo'; g.fillStyle = PAL.ink; g.globalAlpha = 1; return { c, g, W4 };
}
function cardArtists(g, a) { g.save(); g.globalAlpha = a; g.font = '800 48px Baloo'; g.fillStyle = PAL.ink; g.textAlign = 'left'; g.fillText('RAGA x BELLA', 52, 960); g.restore(); }
function cardBack() { const [c, g] = cv(700, 1000); g.fillStyle = PAL.board; g.beginPath(); g.roundRect(0, 0, 700, 1000, 34); g.fill(); g.strokeStyle = PAL.accent; g.lineWidth = 14; g.beginPath(); g.roundRect(20, 20, 660, 960, 24); g.stroke();
  g.fillStyle = PAL.chalk; g.textAlign = 'center'; g.font = '700 84px Kalam'; g.fillText('Mera', 350, 380); g.fillText('2026 ka', 350, 480); g.font = '700 220px Kalam'; g.fillStyle = PAL.accentHi; g.fillText('#1', 350, 720); LK.erode(g, 700, 1000, 13); return c; }
function drawOutroBoard(g, s, eq) {
  const X = 560; ct(g, 'Aaj ka', X, 330, 80, { k: clamp(s.oChalk * 3) }); ct(g, 'coding', X, 430, 92, { k: clamp(s.oChalk * 3 - 1) }); ct(g, 'soundtrack', X, 530, 88, { k: clamp(s.oChalk * 3 - 2), col: PAL.accentHi });
  if (s.oCredit > 0) { ct(g, 'Part Of The Plan', X, 620, 48, { a: clamp(s.oCredit * 2) }); ct(g, 'Raga x Bella (prod. Wamp)', X, 670, 40, { weight: 400, col: PAL.chalkDim, a: clamp(s.oCredit * 2 - 0.5) }); }
  if (s.oEq > 0) for (let i = 0; i < 8; i++) {                         // a chalk equaliser: the real song's 8 bands (tools/song_env.py)
    const v = eq ? eq[i] : 0.2, h = 20 + 230 * v * clamp(s.oEq), x = X + 10 + i * 46; g.save(); g.fillStyle = i < 2 ? PAL.accent : PAL.chalk; g.globalAlpha = 0.85; g.fillRect(x, 960 - h, 30, h); g.restore(); }
}

// ---------- init ----------
export function init(times = {}) {
  TM = times; scene = WD.three().scene; Object.assign(WD.state, S11);
  ERODE = erodeMask();
  R.L = Object.fromEntries(WD.SETS.map((x) => [x, layer(x)]));
  // POWER: a real steel needle + hub in front of the chalk dial
  const steel = new THREE.MeshStandardMaterial({ color: 0xb8bcc0, metalness: 0.8, roughness: 0.3 });
  const [px, py] = boardXY(DIAL.x, DIAL.y); R.needle = new THREE.Group(); R.needle.position.set(px, py, WD.BZ + 0.12); WD.BOARDS[160].add(R.needle);
  const ng = new THREE.BoxGeometry(0.07, DIAL.r * 0.86 / PPU, 0.035); ng.translate(0, DIAL.r * 0.43 / PPU, 0); R.needle.add(new THREE.Mesh(ng, steel));
  const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.08, 24), steel); hub.rotation.x = Math.PI / 2; hub.position.set(px, py, WD.BZ + 0.13); WD.BOARDS[160].add(hub);
  // RECEIPTS: the newsroom print pinned up (white border + tape), a steel printer on the counter, the paper rising out of it
  { const img = M.img('nrphone'), [c, g] = cv(560, 1180); g.fillStyle = '#EDEAE2'; g.fillRect(0, 0, 560, 1180); if (img) { g.save(); g.beginPath(); g.roundRect(26, 26, 508, 1100, 34); g.clip(); g.drawImage(img, 3, 3, img.width - 6, img.height - 6, 26, 26, 508, 1100); g.restore(); }
    R.photo = new THREE.Mesh(new THREE.PlaneGeometry(1.09, 1.09 * 1180 / 560), new THREE.MeshStandardMaterial({ map: tex(c), roughness: 0.6 })); R.photo.position.set(-1.0, 1.7, WD.BZ + 0.06); WD.BOARDS[200].add(R.photo);
    const [tc, tg] = cv(200, 60); tg.fillStyle = 'rgba(232,222,196,0.85)'; tg.fillRect(0, 0, 200, 60); R.tape = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.15), new THREE.MeshStandardMaterial({ map: tex(tc), transparent: true, roughness: 0.8 })); R.tape.position.set(0, 1.14, 0.01); R.tape.rotation.z = 0.08; R.photo.add(R.tape); }
  const crate = new THREE.Mesh(new THREE.BoxGeometry(1.7, 1.0, 0.9), new THREE.MeshStandardMaterial({ color: 0x6b4a30, roughness: 0.8 })); crate.position.set(0.65, -1.25, 0.2); WD.BOARDS[200].add(crate);   // a chai-glass crate lifts the printer clear of the captions
  R.printer = new THREE.Group(); R.printer.position.set(0.65, -0.58, 0.2); WD.BOARDS[200].add(R.printer);
  R.printer.add(new THREE.Mesh(new RoundedBoxGeometry(1.5, 0.34, 0.75, 3, 0.06), new THREE.MeshStandardMaterial({ color: 0x8d9195, metalness: 0.75, roughness: 0.35 })));
  const slot = new THREE.Mesh(new THREE.BoxGeometry(1.25, 0.02, 0.06), new THREE.MeshStandardMaterial({ color: 0x111111 })); slot.position.set(0, 0.17, 0); R.printer.add(slot);
  R.rcTex = tex(receiptTex()); R.paperH = 1.1 * RH / RW;
  R.paper = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 1), new THREE.MeshStandardMaterial({ map: R.rcTex, roughness: 0.85, side: THREE.DoubleSide })); R.paper.position.set(0.65, -0.41, 0.2); WD.BOARDS[200].add(R.paper);
  // MYTOP: the card hangs on the board (a nail), front = our design, back = chalk "Mera 2026 ka #1"
  R.card = new THREE.Group(); R.card.position.set(-0.35, 1.75, WD.BZ + 0.14); WD.BOARDS[280].add(R.card);
  R.cardFrontC = cv(700, 1000); R.cardFrontT = tex(R.cardFrontC[0]); R.cardKey = null;
  const cf = new THREE.Mesh(new THREE.PlaneGeometry(1.82, 2.6), new THREE.MeshStandardMaterial({ map: R.cardFrontT, roughness: 0.7, transparent: true })); cf.position.z = 0.006; R.card.add(cf);
  const cb = new THREE.Mesh(new THREE.PlaneGeometry(1.82, 2.6), new THREE.MeshStandardMaterial({ map: tex(cardBack()), roughness: 0.8, transparent: true })); cb.rotation.y = Math.PI; cb.position.z = -0.006; R.card.add(cb);
  const nail = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.12, 12), steel); nail.rotation.x = Math.PI / 2; nail.position.set(-0.35, 3.12, WD.BZ + 0.1); WD.BOARDS[280].add(nail);
  // OUTRO: a turntable on the counter, the record's label = the cover
  R.tt = new THREE.Group(); R.tt.position.set(0.6, -1.62, 0.45); R.tt.rotation.y = -0.12; WD.BOARDS[280].add(R.tt);
  R.tt.add(new THREE.Mesh(new RoundedBoxGeometry(2.0, 0.26, 1.6, 3, 0.05), new THREE.MeshStandardMaterial({ color: 0x4a3122, roughness: 0.6 })));
  const plat = new THREE.Mesh(new THREE.CylinderGeometry(0.72, 0.72, 0.05, 64), new THREE.MeshStandardMaterial({ color: 0x8a8f96, metalness: 0.8, roughness: 0.3 })); plat.position.set(-0.2, 0.15, 0); R.tt.add(plat);
  R.vinyl = new THREE.Group(); R.vinyl.position.set(-0.2, 0.19, 0); R.tt.add(R.vinyl);
  { const [lc, lg] = cv(512, 512); lg.fillStyle = '#111114'; lg.fillRect(0, 0, 512, 512); lg.strokeStyle = 'rgba(255,255,255,0.06)'; lg.lineWidth = 2; for (let r = 120; r < 256; r += 6) { lg.beginPath(); lg.arc(256, 256, r, 0, TAU); lg.stroke(); }
    lg.save(); lg.beginPath(); lg.arc(256, 256, 104, 0, TAU); lg.clip(); const im = M.img('coversq'); if (im) lg.drawImage(im, 152, 152, 208, 208); lg.restore(); lg.fillStyle = '#ddd'; lg.beginPath(); lg.arc(256, 256, 6, 0, TAU); lg.fill();
    const top = new THREE.MeshStandardMaterial({ map: tex(lc), roughness: 0.35 }), side = new THREE.MeshStandardMaterial({ color: 0x111114, roughness: 0.35 });
    R.vinyl.add(new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.68, 0.02, 72), [side, top, side])); }
  R.arm = new THREE.Group(); R.arm.position.set(0.7, 0.22, -0.55); R.tt.add(R.arm); const armM = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.04, 1.0), steel); armM.position.set(0, 0, 0.5); R.arm.add(armM); R.arm.rotation.y = 0.5;
  // particle beats (2 in the video, matte chalk dust): the ring closing round 15 Nov in the hook; the 30 tallies finishing
  FXQ.chalkDust(TM.hookDust ?? 1e9, [0, 2.1, WD.BZ + 0.15], { w: 2.2, seed: 3 });
  FXQ.chalkDust(TM.rulesDust ?? 1e9, [80.35, 1.0, WD.BZ + 0.15], { w: 2.0, seed: 9, count: 55 });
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
  if (near(cx, 0)) redraw(L[0], [q(s.hDate, 400), q(s.hBox), q(s.hCal), q(s.hCirc), q(s.hStrike, 40), q(s.hCnt)].join(), (g) => drawHook(g, s));
  if (near(cx, 40)) redraw(L[40], [q(s.wTitle), q(s.wBar), q(s.wTick), q(s.wGap), q(s.wBox), q(s.wDrop, 200)].join(), (g) => drawWindow(g, s));
  if (near(cx, 80)) redraw(L[80], [q(s.rTitle), q(s.r1), q(s.r2, 200), q(s.r3, 200)].join(), (g) => drawRules(g, s));
  if (near(cx, 120)) redraw(L[120], [q(s.nTitle), q(s.nV, 30), q(s.nW), q(s.nP), q(s.nIn, 200)].join(), (g) => drawNoise(g, s));
  if (near(cx, 160)) { redraw(L[160], [q(s.pTitle), q(s.pDial), q(s.pLbl1), q(s.pLbl2), Math.round(s.pVal), q(s.pFans), q(s.pTum)].join(), (g) => drawPower(g, s));
    R.needle.rotation.z = Math.PI / 2 - Math.PI * (clamp(s.pVal, 1, 1000) - 1) / 999 + Math.sin(t * 9) * 0.004 * (s.pVal > 1.5 ? 1 : 0); R.needle.visible = s.pDial > 0.3; }
  if (near(cx, 200)) { redraw(L[200], [q(s.rcTitle), q(s.rcPhoto)].join(), (g) => drawReceiptsBoard(g, s));
    const kp = clamp(s.rcPhoto); R.photo.visible = kp > 0.01; R.photo.scale.setScalar(0.85 + 0.15 * eo(kp)); R.photo.rotation.z = -0.05 + (1 - eo(kp)) * 0.25; R.photo.material.opacity = kp; R.photo.material.transparent = kp < 1;
    const h = Math.max(0.001, R.paperH * clamp(s.rcPrint)); R.paper.visible = s.rcPrint > 0.002; R.paper.scale.y = h; R.paper.position.y = -0.41 + h / 2;
    R.rcTex.repeat.set(1, clamp(s.rcPrint)); R.rcTex.offset.set(0, 1 - clamp(s.rcPrint)); R.paper.rotation.x = -0.04 - 0.05 * clamp(s.rcPrint); }
  if (near(cx, 240)) redraw(L[240], [q(s.cQ), q(s.cBlank)].join(), (g) => drawCta(g, s));
  if (near(cx, 280)) {
    const eq = s.oEq > 0 ? eqAt(t) : null;
    redraw(L[280], [q(s.oChalk), q(s.oCredit), q(s.oEq), eq ? eq.map((v) => q(v, 20)).join('') : ''].join(), (g) => drawOutroBoard(g, s, eq));
    const ck = [q(s.mTitle, 1), s.mHi, q(s.mArt)].join(); if (ck !== R.cardKey && M.img('coversq')) { R.cardKey = ck; const { c, g } = cardFront(s.mTitle, s.mHi); cardArtists(g, clamp(s.mArt)); const dst = R.cardFrontC[1]; dst.clearRect(0, 0, 700, 1000); dst.drawImage(c, 0, 0); R.cardFrontT.needsUpdate = true; }
    const kc = clamp(s.mCard); R.card.visible = kc > 0.01; R.card.scale.setScalar((0.7 + 0.3 * eo(kc)) * (1 - 0.3 * eo(s.mSlide))); R.card.position.set(-0.35 - 0.85 * eo(s.mSlide), 1.75 + (1 - eo(kc)) * 0.4 + 0.2 * eo(s.mSlide), WD.BZ + 0.14);
    R.card.rotation.y = Math.PI * (1 - clamp(s.mFlip)) + Math.sin(t * 1.1) * 0.03; R.card.rotation.z = Math.sin(t * 0.9) * 0.012;
    const kt = clamp(s.oTT); R.tt.visible = kt > 0.01; R.tt.scale.setScalar(Math.max(0.001, 0.6 + 0.4 * eo(kt))); R.vinyl.rotation.y = -t * 3.49 * kt; R.arm.rotation.y = 0.5 - 0.28 * eo(kt);
  }
}
