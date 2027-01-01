// ep12 "1 January se bina SIM ke WhatsApp band?" choreography. ONE paused GSAP timeline in absolute seconds (bang-motion architecture): it tweens the
// world `state` (camera + the scene keys of scenes12.js), the Tapri cam window and the comment chip. Every beat is anchored on a CAPTION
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
  const LL = lines.lines, LS = (i) => LL[i].start, LE = (i) => LL[i].end, A = anchors(script, words, LL); TM.A = A;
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

  // pushes and cuts: every line gets 2-4 shots; the camera is already moving on frame 0
  const push = (at, d, v, ease = 'sine.inOut') => S({ ...v, duration: Math.max(0.3, d), ease }, at);
  const cut = (at, v) => { tl.set(state, v, at); };
  const P = (x, y, z, o = {}) => { const k = z < 3.5 ? 1 : 1.17; return { camX: x, tX: x, camY: y - (k > 1 ? 0.3 : 0), tY: y - (k > 1 ? 0.3 : 0), camZ: z * k, roll: 0, ...o }; };
  const camOff = (at) => tl.to('#camwrap', { opacity: 0, scale: 0.6, duration: 0.25, ease: 'power2.in' }, at), camOn = (at) => tl.to('#camwrap', { opacity: 1, scale: 1, duration: 0.35, ease: 'back.out(1.6)' }, at);
  tl.fromTo('#camwrap', { opacity: 0, scale: 0.3, rotation: -8, x: 0, y: 0 }, { opacity: 1, scale: 1, rotation: -2, duration: 0.55, ease: 'back.out(1.8)', immediateRender: false }, 0.5); cue(0.75, 'pop', { gain: 0.3 });
  // L0 hook
  const h1 = A(0, 'to') - 0.06, h2 = A(0, 'band') - 0.1, h3 = Math.max(A(0, '1-january') - 0.35, h2 + 0.45), h4 = A(0, 'aur') - 0.08;
  shot('A1', 0, h1, 'macro on the phone edge: the tray is out, the SIM lifts off it and swings past the lens; fast pull-back'); F(P(1.15, 1.15, 2.6, { roll: 0.14 }), { ...P(0.0, 0.75, 5.6), duration: h1, ease: 'power1.out' }, 0); cue(0.05, 'slide', { gain: 0.45 }); cue(A(0, 'sim'), 'pop', { gain: 0.35 });
  shot('A2', h1, h2, 'hard cut low on the chat screen, push'); cut(h1, P(0.05, 0.35, 5.0, { roll: -0.05 })); push(h1, h2 - h1, P(0.1, 0.45, 4.3, { roll: -0.02 }), 'none');
  shot('A3', h2, h3, 'the screen dies: grey, a big "?", camera kicks back'); push(h2, 0.35, P(0.0, 0.5, 5.6), 'power3.out'); cue(h2 + 0.08, 'thud', { gain: 0.5 }); TM.dust1 = h2 + 0.1; S({ shake: 1, duration: 0.02 }, h2); S({ shake: 0, duration: 0.35 }, h2 + 0.05);
  shot('A4', h3, h4, 'the calendar drops on the board and tears from 31 Dec to 1 Jan'); push(h3, 0.55, P(-0.55, 1.0, 5.0, { roll: 0.03 }), 'power2.inOut'); cue(h3 + 0.32, 'thud', { gain: 0.4 }); cue(h3 + 0.65, 'slide', { gain: 0.4 }); push(h3 + 0.6, h4 - h3 - 0.6, P(-0.35, 0.95, 5.5), 'sine.inOut');
  shot('A5', h4, LS(1) - 0.1, 'pull out and tilt: Telegram, Signal, Snapchat tiles land in front of the phone'); push(h4, 0.6, P(0.0, 0.3, 6.9), 'power2.inOut'); [0, 1, 2].forEach((k) => cue(h4 + 0.32 + k * 0.2, 'tock', { gain: 0.35 })); camOff(h4 - 0.15); camOn(LS(1) - 0.2);
  // L1 rule
  const T1 = LS(1) - 0.1, r1 = A(1, 'sim') - 0.12, r2 = A(1, 'phone'), r3 = A(1, 'aur') - 0.12; whip(T1, 0, 40, { camZ: 7.72 }); shot('U1', T1, r1, 'whip lands on the SIM and the phone with the same number');
  shot('U2', r1, r3, 'the SIM winds up, flies into the tray, the tray snaps shut, green ring'); push(r1, 0.5, P(40.35, 0.75, 4.7, { roll: -0.03 }), 'power2.inOut'); cue(r1 + 0.05, 'whoosh', { gain: 0.35 }); cue(r2 + 0.12, 'slam', { gain: 0.45 }); cue(r2 + 0.3, 'sparkle', { gain: 0.4 });
  shot('U3', r3, LS(2) - 0.1, 'pull back low: Telegram, Signal, Snapchat drop in one by one'); push(r3, 0.5, P(40, 0.15, 6.5), 'power2.inOut'); camOff(r3 - 0.1); for (const w of ['telegram', 'signal', 'snapchat']) cue(A(1, w) + 0.05, 'tock', { gain: 0.42 }); push(A(1, 'snapchat') + 0.2, LS(2) - A(1, 'snapchat') - 0.3, P(40, 0.25, 5.9), 'sine.inOut');
  // L2 why
  const T2 = LS(2) - 0.1, w1 = A(2, 'thag') - 0.3, w2 = A(2, 'phir') - 0.05, w3 = A(2, 'logon') - 0.12, w4 = A(2, 'aur') - 0.08; hard(T2, 80, { camZ: 7.25, camY: 1.2, tY: 1.2, roll: 0.05 }); cue(T2, 'tock', { gain: 0.3, ev: 'cut' }); camOn(T2 + 0.05); camOff(w1 - 0.1); camOn(w4 + 0.1); shot('W1', T2, w1, 'hard cut, push on "Online fraud"'); push(T2, w1 - T2, P(80, 1.0, 5.6), 'none');
  shot('W2', w1, w2, 'the scammer pops up behind the counter; the SIM goes into the phone, account made'); push(w1, 0.4, P(80.25, 0.45, 5.5), 'power2.out'); cue(w1 + 0.1, 'plop', { gain: 0.45 }); cue(A(2, 'account'), 'sparkle', { gain: 0.35 });
  shot('W3', w2, w3, 'cut close: the SIM is flicked away'); cut(w2, P(80.5, 0.45, 4.2, { roll: 0.06 })); push(w2, w3 - w2, P(80.65, 0.55, 3.9, { roll: 0.03 }), 'none'); cue(A(2, 'hataakar') - 0.05, 'slide', { gain: 0.45 });
  shot('W4', w3, w4, 'wide: money streams out of three phones into the sack'); cut(w3, P(80, 0.35, 7.0)); push(w3, w4 - w3, P(80.05, 0.3, 6.2), 'none'); cue(w3 + 0.35, 'sparkle', { gain: 0.4 }); cue(w3 + 0.75, 'sparkle', { gain: 0.35 });
  shot('W5', w4, LS(3) - 0.1, 'a magnifier sweeps in; the scammer ducks, then peeks up again'); push(w4, 0.5, P(80.05, 0.55, 5.3, { roll: -0.03 }), 'power2.inOut'); cue(w4 + 0.3, 'whoosh', { gain: 0.35 });
  // L3 old accounts
  const T3 = LS(3) - 0.1, o1 = A(3, 'nahi') - 0.08, o2 = A(3, 'sim') - 0.1, O = [A(3, 'notification') - 0.25, A(3, 'kuch') - 0.2, A(3, 'logout') - 0.3]; whip(T3, 80, 120, { camZ: 7.72, camY: 1.0, tY: 1.0 }); camTo('bl', T3, 0.3);
  shot('O1', T3, o2, 'a shop sign "BAND" drops and rattles, then flips to "CHALU"'); push(T3 + 0.7, Math.max(0.4, o1 - T3 - 0.75), P(120, 1.2, 5.4), 'sine.inOut'); cue(T3 + 0.35, 'thud', { gain: 0.35 }); cue(o1 + 0.1, 'whoosh', { gain: 0.35 }); cue(o1 + 0.45, 'sparkle', { gain: 0.4 });
  shot('O2', o2, O[1], 'the sign goes up; step 1 rises: a bell rings'); push(o2, 0.5, P(119.85, 0.6, 6.4), 'power2.inOut'); push(O[0], 0.5, P(119.0, -0.5, 4.5, { roll: 0.03 }), 'power2.inOut'); cue(O[0] + 0.25, 'pop', { gain: 0.4 }); cue(O[0] + 0.45, 'sparkle', { gain: 0.45 }); camTo('br', O[0] - 0.1, 0.4);
  shot('O3', O[1], O[2], 'truck right to step 2: the lock snaps'); push(O[1], 0.5, P(120.0, -0.3, 4.5), 'power2.inOut'); cue(O[1] + 0.25, 'pop', { gain: 0.4 }); cue(O[1] + 0.5, 'tock', { gain: 0.45 }); camOff(O[1] - 0.1); camOn(LS(4) - 0.05);
  shot('O4', O[2], LS(4) - 0.1, 'truck to step 3: the door swings open, then the whole staircase'); push(O[2], 0.5, P(120.95, 0.05, 4.9, { roll: -0.03 }), 'power2.inOut'); cue(O[2] + 0.25, 'pop', { gain: 0.4 }); cue(O[2] + 0.5, 'thud', { gain: 0.4 }); push(O[2] + 0.75, Math.max(0.4, LS(4) - O[2] - 0.9), P(120, 0.0, 6.4), 'power2.inOut');
  // L4 new account / laptop
  const T4 = LS(4) - 0.1, n1 = A(4, 'nahi') - 0.15, n2 = A(4, 'aur') - 0.1, n3 = A(4, 'chalta') - 0.05; hard(T4, 160, { camZ: 7.49, camY: 0.5, tY: 0.5, roll: -0.04 }); cue(T4, 'tock', { gain: 0.3, ev: 'cut' }); shot('N1', T4, n1, 'hard cut: a new account looks for a SIM'); push(T4, n1 - T4, P(160.05, 0.55, 5.4), 'none');
  shot('N2', n1, n2, 'the barrier slams down in front of the phone'); cue(n1 + 0.22, 'slam', { gain: 0.5 }); TM.dust2 = n1 + 0.25; S({ shake: 1, duration: 0.02 }, n1 + 0.2); S({ shake: 0, duration: 0.3 }, n1 + 0.24); push(n1, 0.35, P(160.1, 0.1, 4.7, { roll: 0.02 }), 'power3.out');
  shot('N3', n2, LS(5) - 0.1, 'everything slides away; a laptop slides in and opens, web chat, a green tick'); push(n2, 0.6, P(160.12, 0.05, 6.0), 'power2.inOut'); cue(n2 + 0.1, 'whoosh', { gain: 0.4 }); cue(n2 + 0.6, 'tock', { gain: 0.35 }); cue(n3 + 0.1, 'sparkle', { gain: 0.45 }); push(n3 - 0.1, LS(5) - n3 - 0.05, P(160.15, 0.0, 5.5), 'sine.inOut'); camOff(n1 - 0.15); camOn(LS(5) + 0.1);
  // L5 send
  const T5 = LS(5) - 0.1, s1 = A(5, 'puraane') - 0.2, s2 = A(5, 'ye') - 0.1, s3 = A(5, 'bhej') - 0.1; whip(T5, 160, 200, { camZ: 7.72 }); shot('S1', T5, s1, 'Mummy and Papa phones spring up, name tags drop on'); cue(A(5, 'mummy-papa'), 'pop', { gain: 0.4 });
  shot('S2', s1, s2, 'push: an old grey SIM drops between them, question cards shake'); push(s1, 0.5, P(200.1, 0.75, 5.7, { roll: 0.03 }), 'power2.inOut'); cue(s1 + 0.4, 'thud', { gain: 0.35 });
  shot('S3', s2, LS(6) - 0.1, 'the video card splits in two and spins into both phones'); push(s2, 0.45, P(200.08, 0.55, 6.3), 'power2.inOut'); cue(s2 + 0.1, 'pop', { gain: 0.35 }); cue(s3 + 0.05, 'whoosh', { gain: 0.4 }); cue(s3 + 0.5, 'sparkle', { gain: 0.4 }); cue(s3 + 0.65, 'sparkle', { gain: 0.35 });
  // L6 CTA
  const T6 = LS(6) - 0.1, q1 = A(6, 'pehli') - 0.1, q2 = A(6, 'doosri') - 0.1, tCm = A(6, 'comment') - 0.1, tk = A(6, 'checklist') - 0.15; hard(T6, 240, { camZ: 7.96, camY: 0.7, tY: 0.7, roll: 0.03 }); cue(T6, 'tock', { gain: 0.3, ev: 'cut' }); shot('Q1', T6, q1, 'hard cut: which SIM?'); push(T6, q1 - T6, P(240.05, 0.7, 6.0), 'none');
  shot('Q2', q1, tCm, 'SIM 1 spins in left, SIM 2 right, the phone switches'); push(q1, 0.4, P(239.8, 0.65, 5.4, { roll: 0.03 }), 'power2.out'); push(q2, 0.4, P(240.3, 0.55, 5.4, { roll: -0.03 }), 'power2.out'); cue(q1 + 0.15, 'tock', { gain: 0.45 }); cue(q2 + 0.15, 'tock', { gain: 0.45 });
  shot('Q3', tCm, LS(7) - 0.1, 'the comment chip types SIM; the checklist drops and ticks itself'); push(tCm, 0.5, P(240, 0.75, 6.6), 'power2.inOut'); cue(tk + 0.3, 'pop', { gain: 0.4 }); cue(tk + 0.7, 'sparkle', { gain: 0.35 }); push(tk, 0.9, P(239.85, 0.95, 5.9), 'sine.inOut');
  const cbox = el('cbox', '<div class="av">T</div><div class="tx"><b>@tum</b><span class="ty"></span><i class="cur"></i></div>');
  tl.fromTo(cbox, { opacity: 0, y: 60 }, { opacity: 1, y: 0, duration: 0.4, ease: 'power3.out', immediateRender: false }, tCm); cue(tCm + 0.1, 'pop', { gain: 0.4 });
  const TY = { i: 0 }, msg = 'SIM'; Object.assign(CBOX, { el: $('.ty', cbox), TY, msg }); tl.to(TY, { i: msg.length, duration: 0.4, ease: 'none' }, A(6, 'sim', 1) - 0.1); cue(A(6, 'sim', 1), 'tock', { gain: 0.35 });

  // ================= L7 outro: the coding soundtrack (Imustknow, Vasu Kainth x Ansh4sure); the drop lands as the line ends =================
  camTo('br', LS(7) - 0.05, 0.35); camTo('bl', A(7, 'sim') + 0.2, 0.4); tl.to('#camwrap', { opacity: 0, duration: 0.9, ease: 'none' }, DUR - 1.05);
  const T7 = LS(7) - 0.1, DROP = LE(7); TM.outroEnd = DROP; tl.to(cbox, { opacity: 0, y: 60, duration: 0.3, ease: 'power2.in' }, T7 - 0.3);
  tl.set(state, { ...STD(280, { camZ: 7.7, camY: 1.15, tY: 1.15 }), mCard: 0.35 }, T7); cue(T7, 'tock', { gain: 0.3, ev: 'cut' }); camTo('bl', T7 - 0.2, 0.5);
  const tFlip = A(7, 'soundtrack') - 0.1, tFr = A(7, 'sim') - 0.15;
  shot('M1', T7, tFlip, 'hard cut: a card hangs on a nail, its back chalked "Aaj ka gaana ?"; slow push-in');
  S({ mCard: 1, duration: 0.5, ease: 'power3.out' }, T7); S({ camZ: 7.0, camY: 1.4, tY: 1.4, duration: Math.max(0.6, tFr - T7), ease: 'sine.inOut' }, T7);
  shot('M2', tFlip, tFr, 'the card flips to our orange song card; the two artists, then I MUST KNOW printed on the words');
  S({ mFlip: 1, duration: 0.55, ease: 'power2.inOut' }, tFlip); cue(tFlip + 0.2, 'slide', { gain: 0.35 });
  tl.set(state, { mArt: 1 }, A(7, 'vasu-kainth') - 0.04); tl.set(state, { mArt: 2 }, A(7, 'ansh4sure') - 0.04);
  tl.set(state, { mTitle: 2 }, A(7, 'imustknow') - 0.04); cue(A(7, 'imustknow'), 'pop', { gain: 0.35 });
  shot('O1', tFr, DROP, 'pull back + right: the card slides up-left, a turntable rises and spins the record; "Aaj ka coding soundtrack" + credit chalked; THANK / GOD light up on the words');
  S({ mSlide: 1, duration: 0.9, ease: 'power2.inOut' }, tFr); S({ camZ: 8.3, camY: 1.6, tY: 0.0, camX: 280.1, tX: 280.1, duration: Math.max(1.0, DROP - tFr), ease: 'power2.inOut' }, tFr);
  S({ oTT: 1, duration: 0.6, ease: 'power3.out' }, tFr + 0.1); cue(tFr + 0.4, 'tock', { gain: 0.3 });
  S({ oChalk: 1, duration: 0.9, ease: 'none' }, tFr + 0.2); S({ oCredit: 1, duration: 0.5 }, A(7, 'hai', 1) - 0.1);
  tl.set(state, { mHi: 0 }, A(7, 'i-must-know') - 0.04); tl.set(state, { mHi: 1 }, A(7, 'i-must-know') + 0.3); tl.set(state, { mHi: -1 }, DROP + 0.3);
  // 9 s of song: three shots, cut on the song's own kicks (data/outro_env.json: +3.13 s and +5.57 s after the drop)
  const e1 = DROP + 3.13, e2 = DROP + 5.57;
  shot('O2', DROP, e1, 'the drop: the chalk equaliser pulses with the real song; slow pull-back');
  S({ oEq: 1, duration: 0.2 }, DROP - 0.05); S({ camZ: 8.8, camY: 1.65, tY: 0.05, duration: e1 - DROP, ease: 'none' }, Math.max(DROP, tFr + Math.max(1.0, DROP - tFr)));
  shot('O3', e1, e2, 'cut close and low on the spinning record, drifting round it'); cut(e1, { camX: 281.5, tX: 280.45, camY: 0.55, tY: -1.75, camZ: 3.9, roll: -0.05 }); push(e1, e2 - e1 - 0.02, { camX: 279.9, camY: 0.3, camZ: 3.5, roll: 0.03 }, 'none'); camOff(e1 - 0.2);
  shot('O4', e2, DUR, 'cut back wide: the comment chip asks for SIM, slow push-in, fade out'); cut(e2, { camX: 280.1, tX: 280.1, camY: 1.65, tY: 0.05, camZ: 8.9, roll: 0 }); push(e2, DUR - e2, { camZ: 7.9, camY: 1.55, tY: 0.1 }, 'none'); camOn(e2 + 0.05);
  const cbox2 = el('cbox', '<div class="av">T</div><div class="tx"><b>Comment karo</b>SIM likho, checklist lo</div>');
  cbox2.style.top = '950px'; tl.fromTo(cbox2, { opacity: 0, y: 60 }, { opacity: 1, y: 0, duration: 0.4, ease: 'back.out(1.6)', immediateRender: false }, e2 + 0.25); cue(e2 + 0.35, 'pop', { gain: 0.3 }); tl.to(cbox2, { opacity: 0, duration: 0.9, ease: 'none' }, DUR - 1.05);
  tl.set({}, {}, DUR);
  return tl;
}
