// ep11 "Spotify Wrapped 2026" choreography. ONE paused GSAP timeline in absolute seconds (bang-motion architecture): it tweens the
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

  tl.set(state, { phoneO: 0, ...STD(0, { camZ: 2.2, camY: 1.95, tY: 1.95, roll: -0.06 }) }, 0);
  tl.fromTo('#camwrap', { opacity: 0, scale: 0.3, rotation: -8, x: 0, y: 0 }, { opacity: 1, scale: 1, rotation: -2, duration: 0.55, ease: 'back.out(1.8)', immediateRender: false }, 0.35);
  cue(0.62, 'pop', { gain: 0.35 });

  // ================= L0 hook: Wrapped stopped on 15 November; 16 Nov - 2 Dec (17 days) never counted =================
  const tStop = A(0, 'pata'), tIs = A(0, 'ismein') - 0.25, tEk = A(0, 'ek') - 0.1, tEnd0 = A(0, 'gaya', 1, 'e') + 0.1;
  shot('A1', 0, tIs, 'close on the chalk date counter, already rolling at frame 0 (1 Jan -> 15 Nov) over the year bar; slow pull-back, the roll stops on "15 Nov", a chalk ring closes round it, chalk dust falls');
  // 2 Dec 2026: retention gate measured 0.16 frame change in the first 3 s (target 0.25): start tight on the rolling digits (they fill the
  // frame) and pull back continuously with a small roll-out, so the opening moves from frame 0
  F({ camZ: 2.2, camY: 1.95, tY: 1.95, camX: -0.12, tX: -0.12, roll: -0.06 }, { camZ: 6.2, camY: 1.9, tY: 1.9, camX: 0.06, tX: 0.06, roll: 0, duration: tIs - 0.05, ease: 'power1.inOut' }, 0);
  S({ hDate: 1, duration: tStop, ease: 'power1.out' }, 0); S({ hBox: 1, duration: 0.35, ease: 'power2.out' }, tStop); cue(tStop, 'thud', { gain: 0.5 }); TM.hookDust = tStop + 0.3;   // chalk dust off the ring round 15 Nov
  shot('A2', tIs, tEk, 'tilt down + pull back to the Nov-Dec weeks as they are chalked in; 15 is ringed in orange on "15"');
  S({ camZ: 7.3, camY: 0.75, tY: 0.75, camX: 0, tX: 0, duration: 0.7, ease: 'power2.inOut' }, tIs);
  S({ hCal: 1, duration: 0.8, ease: 'power1.out' }, tIs + 0.15); S({ hCirc: 1, duration: 0.4, ease: 'power1.inOut' }, A(0, '15') - 0.05); cue(A(0, '15') - 0.05, 'tap', { gain: 0.4 });
  shot('A3', tEk, LS(1) - 0.1, 'slow push-in while 16 Nov -> 2 Dec are struck out one by one and the orange counter climbs to 17 din; then the camera accelerates right into the whip');
  S({ hStrike: 17, duration: Math.max(0.8, tEnd0 - tEk), ease: 'none' }, tEk); S({ hCnt: 1, duration: 0.3 }, tEk); cue(tEk, 'tock', { gain: 0.35 });
  cue(tEk + Math.max(0.8, tEnd0 - tEk), 'thud', { gain: 0.45 });
  S({ camZ: 6.9, camY: 0.55, tY: 0.55, duration: Math.max(0.5, LS(1) - 0.45 - tEk), ease: 'sine.inOut' }, tEk);

  // ================= L1 window: 1 Jan -> 15 Nov only; the last 17 days are not in your top songs =================
  const T1 = LS(1) - 0.1; whip(T1, 0, 40);
  shot('W1', T1, A(1, 'sirf') - 0.1, 'whip lands on the year bar while "1 Jan -> 15 Nov" is chalked; the bar fills orange up to 15 Nov as it is said');
  S({ wTitle: 1, duration: 0.7, ease: 'none' }, T1 + 0.1);
  S({ wBar: 1, duration: Math.max(0.6, A(1, 'tak', 0, 'e') - A(1, 'january')), ease: 'power1.inOut' }, A(1, 'january')); cue(A(1, 'january'), 'tap', { gain: 0.35 });
  shot('W2', A(1, 'sirf') - 0.1, A(1, 'yaani') - 0.2, 'slow push; a brace under the counted part, "sirf yahi gina gaya" + an orange tick');
  S({ camZ: 7.2, duration: Math.max(0.5, A(1, 'yaani') - A(1, 'sirf')), ease: 'sine.inOut' }, A(1, 'sirf') - 0.1);
  S({ wTick: 1, duration: Math.max(0.6, A(1, 'hai', 0, 'e') - A(1, 'sirf') + 0.15), ease: 'none' }, A(1, 'sirf') - 0.05); cue(A(1, 'hai', 0, 'e'), 'ding', { gain: 0.35 });
  shot('W3', A(1, 'yaani') - 0.2, LS(2) - 0.1, 'tilt down: the 17-day gap is hatched, an arrow drops to "17 din", and its songs fall off the board (cut on the falling notes)');
  S({ camY: 0.3, tY: 0.3, camZ: 7.0, duration: 0.8, ease: 'power2.inOut' }, A(1, 'yaani') - 0.2);
  S({ wGap: 1, duration: 0.6, ease: 'none' }, A(1, 'pichhle') - 0.1); S({ wBox: 1, duration: 0.5, ease: 'power1.out' }, A(1, '17') - 0.05); cue(A(1, '17') - 0.05, 'pop', { gain: 0.45 });
  S({ wDrop: 1, duration: 1.1, ease: 'none' }, A(1, 'hain') - 0.3); cue(A(1, 'hain') - 0.2, 'plop', { gain: 0.3 });

  // ================= L2 rules: 5 artists, 30 different songs, 30 s each =================
  const T2 = LS(2) - 0.1; hard(T2, 80, { camZ: 7.9 }); cue(T2, 'tock', { gain: 0.3, ev: 'cut' });
  shot('R1', T2, A(2, 'aur') - 0.1, 'hard cut, slow push on the board; "Wrapped ki 3 shartein", then "5 artist" + five tallies on "5"');
  S({ camZ: 7.5, duration: Math.max(0.6, A(2, 'aur') - T2), ease: 'sine.inOut' }, T2); tl.set(state, { rTitle: 1 }, T2);
  S({ r1: 1, duration: Math.max(0.6, A(2, 'aur') - A(2, '5')), ease: 'none' }, A(2, '5') - 0.1); cue(A(2, '5') - 0.05, 'tap', { gain: 0.4 });
  const tR2 = A(2, '30') - 0.1, tR2e = Math.max(tR2 + 1.0, A(2, 'gaane', 0, 'e') + 0.35);
  shot('R2', A(2, 'aur') - 0.1, A(2, '30-30') - 0.1, 'tilt down a touch: thirty tallies sweep across in bundles of five; chalk dust when the last bundle closes');
  S({ camY: 0.42, tY: 0.42, camZ: 7.3, duration: tR2e - A(2, 'aur') + 0.1, ease: 'sine.inOut' }, A(2, 'aur') - 0.1);
  S({ r2: 1, duration: tR2e - tR2, ease: 'none' }, tR2); cue(tR2, 'tap', { gain: 0.35 }); TM.rulesDust = tR2e - 0.1;
  shot('R3', A(2, '30-30') - 0.1, LS(3) - 0.1, 'a chalk stopwatch sweeps to 30 s; camera accelerates right into the whip');
  S({ r3: 1, duration: Math.max(0.8, A(2, 'zyada', 0, 'e') - A(2, '30-30') + 0.3), ease: 'none' }, A(2, '30-30') - 0.1); cue(A(2, '30-30') - 0.05, 'tock', { gain: 0.35 });

  // ================= L3 noise (fun): white noise + private sessions count in your total minutes =================
  const T3 = LS(3) - 0.1; whip(T3, 80, 120);
  shot('N1', T3, A(3, 'white') - 0.1, '"Kul minutes" counter ticking over on the board, bhaiya laughs in the cam');
  tl.set(state, { nTitle: 1 }, T3); S({ nV: 1, duration: LE(3) - T3, ease: 'none' }, T3);
  shot('N2', A(3, 'white') - 0.1, A(3, 'kul') - 0.1, 'paper chits slap onto the board: "white noise" from the left, "private session" from the right');
  S({ nW: 1, duration: 0.45, ease: 'power3.out' }, A(3, 'white') - 0.1); cue(A(3, 'white') + 0.3, 'pop', { gain: 0.4 });
  S({ nP: 1, duration: 0.45, ease: 'power3.out' }, A(3, 'private') - 0.1); cue(A(3, 'private') + 0.3, 'plop', { gain: 0.4 });
  shot('N3', A(3, 'kul') - 0.1, LS(4) - 0.1, 'push in: both chits fly into the counter on "judte" and the count jumps twice (orange)');
  S({ camZ: 7.0, camY: 0.7, tY: 0.7, duration: 0.9, ease: 'power2.inOut' }, A(3, 'kul') - 0.1);
  const tIn = A(3, 'judte') - 0.25; S({ nIn: 1, duration: 0.45, ease: 'power2.in' }, tIn); S({ nIn: 2, duration: 0.45, ease: 'power2.in' }, tIn + 0.5);
  cue(tIn + 0.45, 'coin', { gain: 0.45 }); cue(tIn + 0.95, 'ding', { gain: 0.4 });

  // ================= L4 Listening Power: a 1-1000 score of how big a fan you are, worldwide =================
  const T4 = LS(4) - 0.1; hard(T4, 160, { camZ: 7.8 }); cue(T4, 'tock', { gain: 0.3, ev: 'cut' });
  shot('P1', T4, A(4, 'ye') - 0.1, 'hard cut: "Listening Power" written and underlined, the dial chalked in, the steel needle resting on 1');
  tl.set(state, { pTitle: 1, pDial: 0.25 }, T4); S({ pDial: 1, duration: Math.max(0.8, A(4, 'ye') - T4 - 0.3), ease: 'power1.inOut' }, T4 + 0.05);
  S({ camZ: 7.4, duration: Math.max(0.6, A(4, 'jo') - T4), ease: 'sine.inOut' }, T4);
  shot('P2', A(4, 'ye') - 0.1, A(4, 'duniya') - 0.3, '"1" and "1000" chalked on their words; the needle swings 1 -> 1000 and settles back to 870');
  S({ pLbl1: 1, duration: 0.3 }, A(4, '1') - 0.05); S({ pLbl2: 1, duration: 0.4 }, A(4, 'hazaar') - 0.05);
  const tN = A(4, '1', 1); S({ pVal: 1000, duration: Math.max(0.4, A(4, 'hazaar', 0, 'e') - tN), ease: 'power2.in' }, tN); cue(A(4, 'hazaar', 0, 'e'), 'slam', { gain: 0.45 });
  S({ pVal: 870, duration: 0.7, ease: 'power2.out' }, A(4, 'hazaar', 0, 'e'));
  shot('P3', A(4, 'duniya') - 0.3, LS(5) - 0.1, 'tilt down to a row of chalk listeners; "tum" (orange) walks up to the front of the line; camera accelerates right into the whip');
  S({ camY: 0.2, tY: 0.2, camZ: 7.1, duration: 0.8, ease: 'power2.inOut' }, A(4, 'duniya') - 0.3);
  S({ pFans: 1, duration: 0.8, ease: 'power1.out' }, A(4, 'duniya') - 0.1); S({ pTum: 1, duration: 0.9, ease: 'power2.inOut' }, A(4, 'tum') - 0.1); cue(A(4, 'tum') + 0.6, 'pop', { gain: 0.4 });

  // ================= L5 Listening Receipts: first time, month by month =================
  const T5 = LS(5) - 0.1; whip(T5, 160, 200, { camZ: 7.5 });
  shot('RC1', T5, A(5, 'jinmein') - 0.1, 'whip lands low; the newsroom\'s Listening Receipts screen is pinned up (credit "Spotify Newsroom"), the steel printer starts');
  tl.set(state, { rcTitle: 1 }, T5); S({ rcPhoto: 1, duration: 0.45, ease: 'power3.out' }, T5 + 0.2); cue(T5 + 0.55, 'tap', { gain: 0.4 });
  S({ rcPrint: 0.13, duration: 0.6, ease: 'none' }, A(5, 'receipts')); cue(A(5, 'receipts'), 'buzz', { gain: 0.25 });
  shot('RC2', A(5, 'jinmein') - 0.1, LS(6) - 0.1, 'slight tilt up with the paper as the receipt prints month by month, JAN .. NOV, ending on the 15 Nov cut-off');
  const tP = A(5, 'har') - 0.1; S({ rcPrint: 1, duration: Math.max(1.2, LE(5) + 0.25 - tP), ease: 'none' }, tP); cue(tP, 'buzz', { gain: 0.25 });
  S({ camY: 0.7, tY: 0.7, camZ: 7.1, duration: Math.max(1.2, LE(5) + 0.25 - tP), ease: 'sine.inOut' }, tP);

  // ================= L6 CTA: comment WRAPPED + your score =================
  const T6 = LS(6) - 0.1; hard(T6, 240, { camZ: 7.8 }); cue(T6, 'tock', { gain: 0.3, ev: 'cut' }); camTo('big', T6, 0.6);
  shot('C1', T6, A(6, 'comment') - 0.1, 'hard cut; the cam window grows (bhaiya asks you); "Tumhara Listening Power? ____ / 1000" chalked');
  tl.set(state, { cQ: 0.75 }, T6); S({ cQ: 1, duration: Math.max(0.6, A(6, 'aaya', 0, 'e') - T6 - 0.6), ease: 'none' }, T6 + 0.3); S({ cBlank: 1, duration: 0.5 }, A(6, 'kitna') - 0.1);
  S({ camZ: 7.3, duration: LE(6) - T6, ease: 'sine.inOut' }, T6);
  shot('C2', A(6, 'comment') - 0.1, LS(7) - 0.1, 'the comment chip slides up and types "WRAPPED", then the score');
  const cbox = el('cbox', '<div class="av">T</div><div class="tx"><b>@tum</b><span class="ty"></span><i class="cur"></i></div>');
  const tCm = A(6, 'comment') - 0.1; tl.fromTo(cbox, { opacity: 0, y: 60 }, { opacity: 1, y: 0, duration: 0.4, ease: 'power3.out', immediateRender: false }, tCm); cue(tCm + 0.1, 'pop', { gain: 0.4 });
  const TY = { i: 0 }, msg = 'WRAPPED, score 870'; const typ = (to, at, d) => tl.to(TY, { i: to, duration: d, ease: 'none' }, at);
  Object.assign(CBOX, { el: $('.ty', cbox), TY, msg }); typ(7, A(6, 'wrapped') - 0.1, 0.45); typ(msg.length, A(6, 'score') - 0.1, 0.5); cue(A(6, 'wrapped'), 'tap', { gain: 0.35 });

  // ================= L7 mytop: bhaiya's own 2026 #1 =================
  const T7 = LS(7) - 0.1; tl.to(cbox, { opacity: 0, y: 60, duration: 0.3, ease: 'power2.in' }, T7 - 0.3);
  tl.set(state, { ...STD(280, { camZ: 7.7, camY: 1.15, tY: 1.15 }), mCard: 0.35 }, T7); cue(T7, 'tock', { gain: 0.3, ev: 'cut' }); camTo('br', T7 - 0.35, 0.4);
  shot('M1', T7, A(7, 'number') - 0.15, 'hard cut to his own board (cam window steps right): a card hangs on a nail, back side "Mera 2026 ka #1"; slow push-in');
  S({ mCard: 1, duration: 0.5, ease: 'power3.out' }, T7); S({ camZ: 7.0, camY: 1.4, tY: 1.4, duration: LE(7) - T7, ease: 'sine.inOut' }, T7);
  shot('M2', A(7, 'number') - 0.15, A(7, 'raga') - 0.1, 'the card flips on its nail: our top-song card, orange, the cover pinned at a tilt, "#1"');
  S({ mFlip: 1, duration: 0.55, ease: 'power2.inOut' }, A(7, 'number') - 0.15); cue(A(7, 'number') + 0.1, 'swipe', { gain: 0.35 });
  shot('M3', A(7, 'raga') - 0.1, LS(8) - 0.1, '"RAGA x BELLA" then PART / OF / THE / PLAN printed word by word on his words');
  S({ mArt: 1, duration: 0.4 }, A(7, 'raga') - 0.1); ['part', 'of', 'the', 'plan'].forEach((w, k) => { tl.set(state, { mTitle: k + 1 }, A(7, w) - 0.04); });
  cue(A(7, 'plan'), 'pop', { gain: 0.35 });

  // ================= L8 outro: the coding soundtrack; the drop lands as the line ends =================
  const T8 = LS(8) - 0.1, DROP = LE(8); TM.outroEnd = DROP; camTo('bl', T8, 0.6);
  shot('O1', T8, A(8, 'to') - 0.1, 'pull back + right: the card slides up-left, a turntable on the counter spins the record (label = the cover); song intro under the voice');
  S({ mSlide: 1, duration: 1.0, ease: 'power2.inOut' }, T8); S({ camZ: 8.3, camY: 1.6, tY: 0.0, camX: 280.1, tX: 280.1, duration: 1.3, ease: 'power2.inOut' }, T8);
  S({ oTT: 1, duration: 0.6, ease: 'power3.out' }, T8 + 0.2); cue(T8 + 0.5, 'tock', { gain: 0.3 });
  shot('O2', A(8, 'to') - 0.1, A(8, 'agla') - 0.2, '"Aaj ka coding soundtrack" chalked beside the card, the credit under it');
  S({ oChalk: 1, duration: Math.max(0.9, A(8, 'soundtrack', 0, 'e') - A(8, 'to') + 0.2), ease: 'none' }, A(8, 'to') - 0.1); S({ oCredit: 1, duration: 0.5 }, A(8, 'bhi') - 0.1);
  shot('O3', A(8, 'agla') - 0.2, DROP, 'push in; the card\'s title lights up word by word with "Part Of The Plan"');
  S({ camZ: 7.8, camY: 1.5, tY: 0.05, duration: DROP - A(8, 'agla') + 0.2, ease: 'sine.inOut' }, A(8, 'agla') - 0.2);
  ['part', 'of', 'the', 'plan'].forEach((w, k) => { tl.set(state, { mHi: k }, A(8, w) - 0.04); }); tl.set(state, { mHi: -1 }, DROP + 0.3);
  shot('O4', DROP, DUR, 'the drop: the chalk equaliser and the frame pulse with the real song (data/outro_env.json); slow pull-back, fade out');
  S({ oEq: 1, duration: 0.2 }, DROP - 0.05); S({ camZ: 8.8, camY: 1.65, tY: 0.05, duration: Math.max(1.5, DUR - DROP), ease: 'sine.inOut' }, DROP);
  tl.set({}, {}, DUR);
  return tl;
}
