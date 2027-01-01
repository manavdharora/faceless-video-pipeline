// ep11b "Scam mein paise gaye? RBI 85% wapas" choreography. ONE paused GSAP timeline in absolute seconds (bang-motion architecture): it tweens the
// world `state` (camera + the scene keys of scenes11.js), the Tapri cam window and the comment chip. Every beat is anchored on a CAPTION
// word: A(line, 'word', nth) finds that word in the line's script "caps" and returns its spoken start from data/words.json (caps map
// 1:1 onto the spoken words, captions.js relies on the same), so the cut re-times itself when the real voice replaces the placeholder.
// Shot direction: one line per shot in SHOTS (OP.shots(), `node tools/capture.mjs check`). Moves INTO a cut ease in, moves OUT ease
// out (peak speed on the cut); 3 whip-pans continue the camera's own move, the other cuts are hard cuts on an action (no leak or flash
// frames). Cues sit on the picture event (contact frame / cut); tools/mix.py places each SFX by its peak.
import { state, TRANS } from './world.js';
const gsap = window.gsap;
const $ = (s, r = document) => r.querySelector(s);
function el(cls, html, parent = $('#hud')) { const d = document.createElement('div'); d.className = cls; d.innerHTML = html; parent.appendChild(d); return d; }
export const camState = { zoom: 0 };
export const CUES = [];
export const SHOTS = [];
export const CBOX = { el: null, TY: null, msg: '' };   // the comment chip's typed text is set from TY.i every seek (main.js)
const norm = (w) => String(w).toLowerCase().replace(/[*^]/g, '').replace(/[^a-z0-9'-]+/g, '');

// caption-word anchors: A(i, 'November') = start of the first caption word of line i that equals 'november' (nth = later repeats)
export function anchors(script, words, lines) {
  const capsW = script.lines.map((l) => (l.caps || l.text).split('|').join(' ').split(/\s+/).filter(Boolean).map(norm));
  const lw = (i) => words.filter((w) => w.line === i);
  const A = (i, word, nth = 0, which = 's') => {
    const n = norm(word); let k = -1, seen = 0;
    capsW[i].forEach((w, j) => { if (k < 0 && w === n) { if (seen === nth) k = j; seen++; } });
    if (k < 0) throw new Error(`anchor "${word}" (#${nth}) not in the caps of line ${i}`);
    const ws = lw(i); return (ws[Math.min(k, ws.length - 1)] || { s: lines[i].start, e: lines[i].end })[which];
  };
  return A;
}

export function build({ words, lines, DUR, script, TM }) {
  const tl = gsap.timeline({ paused: true });
  const LL = lines.lines, LS = (i) => LL[i].start, LE = (i) => LL[i].end, A = anchors(script, words, LL);
  const S = (vars, at) => tl.to(state, { ...vars }, at);
  const F = (from, to, at) => tl.fromTo(state, from, { ...to, immediateRender: false }, at);
  const cue = (t, type, o = {}) => CUES.push({ t: +Math.max(0, t).toFixed(3), type, ...o });
  const shot = (id, at, end, note) => SHOTS.push({ id, at: +at.toFixed(2), end: +end.toFixed(2), note });
  const POS = { bl: { x: 0, y: 0, scale: 1 }, br: { x: 690, y: 0, scale: 1 }, big: { x: 311, y: -100, scale: 1.25 } };
  const camTo = (k, at, dur = 0.5) => tl.to('#camwrap', { ...POS[k], duration: dur, ease: 'power3.inOut' }, at);
  const STD = (x, o = {}) => ({ camX: x, camY: 0.6, camZ: 7.6, tX: x, tY: 0.6, tZ: 0, roll: 0, ...o });
  // a whip-pan: the outgoing camera accelerates right for `lead` s, the shader smears the cut, the new set arrives still moving right
  const whip = (at, fromX, toX, o = {}, lead = 0.35) => {
    S({ camX: fromX + 0.9, tX: fromX + 0.9, duration: lead, ease: 'power2.in' }, at - lead);
    TRANS.push({ at, d: 0.36, kind: 'whip-pan' }); tl.set(state, STD(toX - 0.9, o), at);
    S({ camX: toX, tX: toX, duration: 0.65, ease: 'power3.out' }, at); cue(at, 'whoosh', { gain: 0.45, ev: 'cut' });
  };
  const hard = (at, toX, o = {}) => tl.set(state, STD(toX, o), at);

  tl.set(state, { phoneO: 0, ...STD(0, { camZ: 1.7, camY: 2.3, tY: 2.3, camX: -0.55, tX: -0.4, roll: -0.12 }) }, 0);   // 13 Dec: retention gate wanted more motion in the first 3 s
  tl.fromTo('#camwrap', { opacity: 0, scale: 0.3, rotation: -8, x: 0, y: 0 }, { opacity: 1, scale: 1, rotation: -2, duration: 0.55, ease: 'back.out(1.8)', immediateRender: false }, 0.35);
  cue(0.62, 'pop', { gain: 0.35 });

  // ================= L0 hook: the OTP goes, Rs 40,000 gone; "galti tumhari" struck; 1 Jan 2027 =================
  const tGive = A(0, 'tumne') - 0.1, tBal = A(0, '40-hazaar') - 0.1, tAb = A(0, 'ab') - 0.2, tPar = A(0, 'par') - 0.1, tJan = A(0, '1-january') - 0.05;
  shot('A1', 0, tGive, 'close on a chalk phone: an SMS "Aapka OTP" types 4 8 2 9 1 6 from frame 0; continuous pull-back');
  // 13 Dec v3: the smooth pull-back alone measured 0.16 motion; two hard cuts (on "tumne" and "40-hazaar") keep the first 3 s moving
  const tMg = A(0, 'maanga') - 0.1, tAur = A(0, 'aur') - 0.1;
  F({ camZ: 1.7, camY: 2.3, tY: 2.3, camX: -0.55, tX: -0.4, roll: -0.12 }, { camZ: 2.5, camY: 2.25, tY: 2.25, camX: -0.3, tX: -0.3, roll: -0.05, duration: tMg, ease: 'none' }, 0);
  hard(tMg, 0.15, { camZ: 2.3, camY: 2.05, tY: 2.05, tX: -0.05, roll: 0.09 });
  S({ camZ: 3.6, camY: 2.0, tY: 2.0, camX: -0.1, tX: -0.1, roll: 0.02, duration: tGive - tMg, ease: 'none' }, tMg);
  hard(tGive, 0.35, { camZ: 6.7, camY: 1.35, tY: 1.35, roll: 0.05 });
  S({ camZ: 5.9, camY: 1.4, tY: 1.4, camX: 0.25, tX: 0.25, roll: 0, duration: tAur - tGive, ease: 'none' }, tGive);
  hard(tAur, 0.3, { camZ: 5.6, camY: 1.3, tY: 1.3, roll: -0.06 });
  S({ camZ: 5.0, camY: 1.35, tY: 1.35, camX: 0.4, tX: 0.4, roll: -0.02, duration: tBal - tAur, ease: 'none' }, tAur);
  hard(tBal, 0.5, { camZ: 4.8, camY: 1.3, tY: 1.3, roll: -0.03 }); cue(tBal, 'tock', { gain: 0.3 });
  S({ camZ: 5.4, camY: 1.3, tY: 1.3, camX: 0.25, tX: 0.25, roll: 0, duration: Math.max(0.4, tAb - tBal), ease: 'sine.out' }, tBal);
  // scam alarm: the board edges pulse red from "tumne de diya" until the money is gone, then clear before "ab tak"
  for (let t = tGive + 0.05; t < tAb - 0.45; t += 0.5) { tl.to('#alarm', { opacity: 0.9, duration: 0.1, ease: 'power2.out' }, t); tl.to('#alarm', { opacity: 0.08, duration: 0.3, ease: 'power1.in' }, t + 0.12); }   // 2 flashes/s: under the 3/s photosensitivity limit
  tl.to('#alarm', { opacity: 0, duration: 0.3 }, tAb - 0.3);
  camTo('br', tGive - 0.15, 0.4); camTo('bl', tAb + 0.1, 0.45);   // the badge steps aside while the balance drains (it covered the Rs digits)
  S({ hOtp: 1, duration: Math.max(0.7, A(0, 'maanga', 0, 'e')), ease: 'none' }, 0); cue(0.1, 'tap', { gain: 0.3 });
  shot('A2', tGive, tAb, 'the code leaves the phone: an orange arrow to a caller with a "?"; on "40-hazaar" the balance rolls to Rs 0 (orange), chalk dust');
  S({ hGive: 1, duration: 0.7, ease: 'power1.out' }, tGive); cue(tGive + 0.2, 'swipe', { gain: 0.35 });
  const dBal = Math.max(0.6, A(0, 'gaayab', 0, 'e') - tBal); S({ hBal: 1, duration: dBal, ease: 'power2.in' }, tBal);
  cue(tBal + dBal, 'thud', { gain: 0.5 }); TM.hookDust = tBal + dBal;
  shot('A3', tAb, LS(1) - 0.1, 'tilt down: "Bank: galti tumhari hai" chalked, struck through in orange on "par", then "1 Jan 2027 se naya niyam"; camera accelerates right into the whip');
  S({ camZ: 7.3, camY: 0.75, tY: 0.75, camX: 0, tX: 0, duration: 0.8, ease: 'power2.inOut' }, tAb);
  S({ hBank: 1, duration: Math.max(0.8, A(0, 'hai', 0, 'e') - tAb - 0.1), ease: 'none' }, tAb + 0.1);
  S({ hStrike: 1, duration: 0.35, ease: 'power2.out' }, tPar); cue(tPar + 0.1, 'tock', { gain: 0.35 });
  S({ hJan: 1, duration: 0.6, ease: 'power1.out' }, tJan); cue(tJan, 'ding', { gain: 0.4 });
  S({ camZ: 7.0, camY: 0.5, tY: 0.5, duration: Math.max(0.5, LS(1) - 0.45 - tJan), ease: 'sine.inOut' }, Math.max(tJan, tAb + 0.85));

  // ================= L1 rule: your fault, loss up to 50k: 85% back, max 25k (76T) =================
  const T1 = LS(1) - 0.1; whip(T1, 0, 40);
  shot('U1', T1, A(1, 'agar') - 0.1, 'whip lands: "Galti tumhari ho, tab bhi:" chalked');
  S({ uTitle: 1, duration: Math.max(0.6, A(1, 'ho', 0, 'e') - T1), ease: 'none' }, T1 + 0.1);
  shot('U2', A(1, 'agar') - 0.1, A(1, 'to') - 0.1, 'slow push: the loss bar is drawn and hatched up to "Rs 50,000 tak"');
  S({ camZ: 7.2, duration: Math.max(0.5, A(1, 'to') - A(1, 'agar')), ease: 'sine.inOut' }, A(1, 'agar') - 0.1);
  S({ uBar: 1, duration: Math.max(0.6, A(1, 'hai', 0, 'e') - A(1, 'nuksaan')), ease: 'power1.inOut' }, A(1, 'nuksaan') - 0.05); cue(A(1, '50-hazaar'), 'tap', { gain: 0.35 });
  shot('U3', A(1, 'to') - 0.1, LS(2) - 0.1, 'tilt down: "85% paisa wapas"; a worked example 40,000 -> 85% = 34,000, struck on "zyada", "max Rs 25,000" in orange; then the cut');
  S({ camY: 0.35, tY: 0.35, camZ: 7.1, duration: 0.8, ease: 'power2.inOut' }, A(1, 'to') - 0.1);
  S({ u85: 1, duration: 0.5 }, A(1, '85-percent') - 0.05); cue(A(1, '85-percent'), 'pop', { gain: 0.45 });
  S({ uEx: 1, duration: 0.7, ease: 'none' }, A(1, 'milega') - 0.1);
  S({ uCap: 1, duration: Math.max(0.8, A(1, '25-hazaar', 0, 'e') - A(1, 'zyada')), ease: 'none' }, A(1, 'zyada') - 0.05); cue(A(1, '25-hazaar'), 'slam', { gain: 0.4 });

  // ================= L2 catch: once in a lifetime + report within 5 days =================
  const T2 = LS(2) - 0.1; hard(T2, 80, { camZ: 7.9 }); cue(T2, 'tock', { gain: 0.3, ev: 'cut' });
  shot('C1', T2, A(2, 'ye') - 0.1, 'hard cut, slow push: "2 shartein" written and underlined');
  S({ camZ: 7.5, duration: Math.max(0.6, A(2, 'aur') - T2), ease: 'sine.inOut' }, T2); S({ cTitle: 1, duration: Math.max(0.5, A(2, 'hain', 0, 'e') - T2 - 0.05), ease: 'none' }, T2 + 0.05);
  shot('C2', A(2, 'ye') - 0.1, A(2, 'aur') - 0.1, '"1  zindagi mein sirf 1 baar", the 1 lands in orange');
  S({ c1: 1, duration: Math.max(0.8, A(2, 'milegi', 0, 'e') - A(2, 'ye')), ease: 'none' }, A(2, 'ye') - 0.05); cue(A(2, 'ek-baar'), 'pop', { gain: 0.4 });
  shot('C3', A(2, 'aur') - 0.1, LS(3) - 0.1, 'tilt down to a 7-day strip: days 1-5 light orange one by one, days 6 and 7 are crossed out, a brace "5 din ke andar report"; then the whip');
  S({ camY: 0.4, tY: 0.4, camZ: 7.2, duration: 0.8, ease: 'power2.inOut' }, A(2, 'aur') - 0.1);
  S({ cDays: 5, duration: Math.max(0.8, A(2, 'andar') - A(2, 'fraud')), ease: 'none' }, A(2, 'fraud') - 0.05); cue(A(2, '5-din'), 'tap', { gain: 0.35 });
  S({ cLate: 1, duration: 0.45 }, A(2, 'andar')); cue(A(2, 'andar') + 0.1, 'tock', { gain: 0.3 });
  S({ cRep: 1, duration: Math.max(0.6, A(2, 'hogi', 0, 'e') - A(2, 'report')), ease: 'none' }, A(2, 'report') - 0.1); cue(A(2, 'hogi', 0, 'e'), 'ding', { gain: 0.35 });

  // ================= L3 report: 1930 or cybercrime.gov.in, AND your bank =================
  const T3 = LS(3) - 0.1; whip(T3, 80, 120);
  shot('P1', T3, A(3, '1930') - 0.2, 'whip lands: "Report: 2 jagah"');
  S({ pTitle: 1, duration: Math.max(0.5, A(3, 'hai', 0, 'e') - T3 - 0.05), ease: 'none' }, T3 + 0.05);
  shot('P2', A(3, '1930') - 0.2, A(3, 'aur') - 0.1, 'push in: "1930" lands in orange with a chalk handset (chalk dust), then "ya cybercrime.gov.in" underlined; a tick each');
  S({ camZ: 7.0, camY: 0.9, tY: 0.9, duration: 0.7, ease: 'power2.inOut' }, A(3, '1930') - 0.2);
  S({ p1: 1, duration: 0.6, ease: 'power2.out' }, A(3, '1930') - 0.05); cue(A(3, '1930'), 'slam', { gain: 0.45 }); TM.reportDust = A(3, '1930') + 0.1;
  S({ p2: 1, duration: Math.max(0.7, A(3, 'jaao', 0, 'e') - A(3, 'cybercrime.gov.in')), ease: 'none' }, A(3, 'cybercrime.gov.in') - 0.1); cue(A(3, 'jaao'), 'tap', { gain: 0.35 });
  shot('P3', A(3, 'aur') - 0.1, LS(4) - 0.1, 'tilt down: "+ apna bank" and its tick; then the cut');
  S({ camY: 0.55, tY: 0.55, camZ: 7.3, duration: 0.7, ease: 'power2.inOut' }, A(3, 'aur') - 0.1);
  S({ p3: 1, duration: Math.max(0.6, A(3, 'batao', 0, 'e') - A(3, 'apne')), ease: 'none' }, A(3, 'apne') - 0.1); cue(A(3, 'batao'), 'ding', { gain: 0.35 });

  // ================= L4 bank's fault: everything back, reported or not (76L) =================
  const T4 = LS(4) - 0.1; hard(T4, 160, { camZ: 7.8 }); cue(T4, 'tock', { gain: 0.3, ev: 'cut' });
  shot('B1', T4, A(4, 'to') - 0.1, 'hard cut: "Galti bank ki?" and a chalk bank drawn column by column');
  S({ camZ: 7.4, duration: Math.max(0.6, A(4, 'to') - T4), ease: 'sine.inOut' }, T4);
  S({ bTitle: 1, duration: Math.max(0.6, A(4, 'nikli', 0, 'e') - T4 - 0.05), ease: 'none' }, T4 + 0.05);
  S({ bBank: 1, duration: Math.max(0.8, A(4, 'nikli', 0, 'e') - A(4, 'bank') + 0.3), ease: 'none' }, A(4, 'bank') - 0.1);
  shot('B2', A(4, 'to') - 0.1, A(4, 'chahe') - 0.1, '"100%" lands in orange: "poora paisa wapas"');
  S({ bBar: 1, duration: 0.6 }, A(4, 'poora') - 0.05); cue(A(4, 'poora'), 'coin', { gain: 0.4 });
  shot('B3', A(4, 'chahe') - 0.1, LS(5) - 0.1, 'tilt down: "report ki ho" (tick), "ya nahi" (cross), braced "phir bhi"; then the whip');
  S({ camY: 0.4, tY: 0.4, camZ: 7.2, duration: 0.8, ease: 'power2.inOut' }, A(4, 'chahe') - 0.1);
  S({ bEither: 1, duration: Math.max(0.8, A(4, 'nahi', 0, 'e') - A(4, 'chahe')), ease: 'none' }, A(4, 'chahe')); cue(A(4, 'nahi'), 'tap', { gain: 0.35 });

  // ================= L5 send it to the family member who gets the most OTP calls =================
  const T5 = LS(5) - 0.1; whip(T5, 160, 200);
  shot('S1', T5, A(5, 'member') - 0.1, 'whip lands on a chalk family of four and a video icon; "Ye video" chalked');
  S({ sFam: 1, duration: Math.max(0.8, A(5, 'member') - T5 - 0.1), ease: 'power1.out' }, T5 + 0.05);
  shot('S2', A(5, 'member') - 0.1, A(5, 'jise') - 0.1, 'one member lights up orange; "BHEJO" and a chalk arrow flies from the video to them');
  tl.set(state, { sHi: 1 }, A(5, 'member') - 0.05); cue(A(5, 'member'), 'tap', { gain: 0.35 });
  S({ sSend: 1, duration: 0.7, ease: 'power2.inOut' }, A(5, 'bhejo') - 0.1); cue(A(5, 'bhejo') + 0.1, 'pop', { gain: 0.4 });
  shot('S3', A(5, 'jise') - 0.1, LS(6) - 0.1, 'push in on the lit member: "OTP batao?" call chits pop round them one after another');
  S({ camZ: 7.0, camY: 0.65, tY: 0.65, camX: 200.12, tX: 200.12, duration: Math.max(0.8, LS(6) - A(5, 'jise')), ease: 'sine.inOut' }, A(5, 'jise') - 0.1);
  const tC = A(5, 'otp') - 0.1, dC = Math.max(0.9, A(5, 'hain', 0, 'e') - tC); S({ sCalls: 3, duration: dC, ease: 'none' }, tC);
  cue(tC + 0.05, 'plop', { gain: 0.35 }); cue(tC + dC / 3 + 0.05, 'pop', { gain: 0.3 }); cue(tC + 2 * dC / 3 + 0.05, 'tap', { gain: 0.3 });

  // ================= L6 CTA: ever had a fraud at home? comment 1930 for the checklist =================
  const T6 = LS(6) - 0.1; hard(T6, 240, { camZ: 7.8 }); cue(T6, 'tock', { gain: 0.3, ev: 'cut' }); camTo('big', T6, 0.6);
  shot('Q1', T6, A(6, 'comment') - 0.1, 'hard cut; the cam window grows (bhaiya asks you); "Ghar mein kabhi online fraud hua?" chalked');
  S({ qQ: 1, duration: Math.max(0.8, A(6, 'hai', 0, 'e') - T6 - 0.1), ease: 'none' }, T6 + 0.1);
  S({ camZ: 7.3, duration: LE(6) - T6, ease: 'sine.inOut' }, T6);
  shot('Q2', A(6, 'comment') - 0.1, LS(7) - 0.1, 'the comment chip slides up and types "1930"; "Comment: 1930" boxed on the board; the checklist ticks itself');
  S({ qCm: 1, duration: 0.5 }, A(6, '1930') - 0.1);
  S({ qList: 1, duration: Math.max(0.9, A(6, 'dunga', 0, 'e') - A(6, 'poori') + 0.3), ease: 'none' }, A(6, 'poori') - 0.1); cue(A(6, 'checklist'), 'ding', { gain: 0.35 });
  const cbox = el('cbox', '<div class="av">T</div><div class="tx"><b>@tum</b><span class="ty"></span><i class="cur"></i></div>');
  const tCm = A(6, 'comment') - 0.1; tl.fromTo(cbox, { opacity: 0, y: 60 }, { opacity: 1, y: 0, duration: 0.4, ease: 'power3.out', immediateRender: false }, tCm); cue(tCm + 0.1, 'pop', { gain: 0.4 });
  const TY = { i: 0 }, msg = '1930'; const typ = (to, at, d) => tl.to(TY, { i: to, duration: d, ease: 'none' }, at);
  Object.assign(CBOX, { el: $('.ty', cbox), TY, msg }); typ(msg.length, A(6, '1930') - 0.1, 0.45); cue(A(6, '1930'), 'tap', { gain: 0.35 });

  // ================= L7 outro: the coding soundtrack (THANK GOD, Umair ft. aleemrk); the drop lands as the line ends =================
  const T7 = LS(7) - 0.1, DROP = LE(7); TM.outroEnd = DROP; tl.to(cbox, { opacity: 0, y: 60, duration: 0.3, ease: 'power2.in' }, T7 - 0.3);
  tl.set(state, { ...STD(280, { camZ: 7.7, camY: 1.15, tY: 1.15 }), mCard: 0.35 }, T7); cue(T7, 'tock', { gain: 0.3, ev: 'cut' }); camTo('bl', T7 - 0.2, 0.5);
  const tFlip = A(7, 'soundtrack') - 0.1, tFr = A(7, 'fraud') - 0.15;
  shot('M1', T7, tFlip, 'hard cut: a card hangs on a nail, its back chalked "Aaj ka gaana ?"; slow push-in');
  S({ mCard: 1, duration: 0.5, ease: 'power3.out' }, T7); S({ camZ: 7.0, camY: 1.4, tY: 1.4, duration: Math.max(0.6, tFr - T7), ease: 'sine.inOut' }, T7);
  shot('M2', tFlip, tFr, 'the card flips to our orange song card; "UMAIR", "ft. ALEEMRK", then THANK GOD printed on the words');
  S({ mFlip: 1, duration: 0.55, ease: 'power2.inOut' }, tFlip); cue(tFlip + 0.2, 'swipe', { gain: 0.35 });
  tl.set(state, { mArt: 1 }, A(7, 'umair') - 0.04); tl.set(state, { mArt: 2 }, A(7, 'aleemrk') - 0.04);
  tl.set(state, { mTitle: 2 }, A(7, 'thank-god') - 0.04); cue(A(7, 'thank-god'), 'pop', { gain: 0.35 });
  shot('O1', tFr, DROP, 'pull back + right: the card slides up-left, a turntable rises and spins the record; "Aaj ka coding soundtrack" + credit chalked; THANK / GOD light up on the words');
  S({ mSlide: 1, duration: 0.9, ease: 'power2.inOut' }, tFr); S({ camZ: 8.3, camY: 1.6, tY: 0.0, camX: 280.1, tX: 280.1, duration: Math.max(1.0, DROP - tFr), ease: 'power2.inOut' }, tFr);
  S({ oTT: 1, duration: 0.6, ease: 'power3.out' }, tFr + 0.1); cue(tFr + 0.4, 'tock', { gain: 0.3 });
  S({ oChalk: 1, duration: 0.9, ease: 'none' }, tFr + 0.2); S({ oCredit: 1, duration: 0.5 }, A(7, 'to') - 0.1);
  tl.set(state, { mHi: 0 }, A(7, 'thank') - 0.04); tl.set(state, { mHi: 1 }, A(7, 'god') - 0.04); tl.set(state, { mHi: -1 }, DROP + 0.3);
  shot('O2', DROP, DUR, 'the drop: the chalk equaliser and the frame pulse with the real song (data/outro_env.json); slow pull-back, fade out');
  S({ oEq: 1, duration: 0.2 }, DROP - 0.05); S({ camZ: 8.8, camY: 1.65, tY: 0.05, duration: Math.max(1.5, DUR - DROP), ease: 'sine.inOut' }, Math.max(DROP, tFr + Math.max(1.0, DROP - tFr)));
  tl.set({}, {}, DUR);
  return tl;
}
