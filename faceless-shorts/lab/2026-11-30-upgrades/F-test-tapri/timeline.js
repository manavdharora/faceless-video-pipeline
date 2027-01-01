// ep10 "Bigg Boss ka dimaag + tech" choreography. ONE paused GSAP timeline in absolute seconds (bang-motion architecture): it tweens the
// topic world's `state`, the DOM type in #hud, the Tapri cam window and the light leaks. Every beat sits on a narration word
// (wt(line, wordIndex)), so the cut re-times itself when the real voice replaces the placeholder timing.
// Scene changes use HyperFrames' shader transitions (src/transitions.js) registered in WD.TRANS.
import { state, TRANS } from './world.js';
// LAB (2026-11-30 upgrade test, 0-15 s): #4 shot direction (one camera line per shot, cuts on the fastest frame: the move INTO a cut eases in
// and the move OUT of it eases out, so peak speed sits on the cut; every transition is caused by the picture), #8 chalk headings + one
// stamp, #2 cues anchored on the picture event (cue t = contact frame / cut; tools/mix.py lines the SFX's peak up with it).
const gsap = window.gsap;
const $ = (s, r = document) => r.querySelector(s);
let NF = 0;
function blurFilter() {
  const id = 'mb' + NF++, svg = $('#fx'), f = document.createElementNS('http://www.w3.org/2000/svg', 'filter');
  f.setAttribute('id', id); f.setAttribute('x', '-70%'); f.setAttribute('y', '-70%'); f.setAttribute('width', '240%'); f.setAttribute('height', '240%');
  const b = document.createElementNS('http://www.w3.org/2000/svg', 'feGaussianBlur'); b.setAttribute('stdDeviation', '0 0'); f.appendChild(b); svg.appendChild(f); return { id, b };
}
function el(cls, html, parent = $('#hud')) { const d = document.createElement('div'); d.className = cls; d.innerHTML = html; parent.appendChild(d); return d; }
const split = (txt) => [...txt].map((c) => (c === ' ' ? '<span class="sp"> </span>' : `<span class="ch">${c}</span>`)).join('');
export const camState = { zoom: 0 };
export const CUES = [];
export const ODO = { at: 0, scr: 0, frz: 0 };                       // HUD odometer (drawn in main.js): roll start, scramble time, freeze time

export function build({ words, lines, DUR, script }) {
  const tl = gsap.timeline({ paused: true });
  const wt = (i, n) => { const ws = words.filter((w) => w.line === i); return (ws[Math.min(n, ws.length - 1)] || { s: lines.lines[i].start }).s; };
  const LS = (i) => lines.lines[i].start, LE = (i) => lines.lines[i].end;
  const S = (vars, at) => tl.to(state, { ...vars }, at);
  const F = (from, to, at) => tl.fromTo(state, from, { ...to, immediateRender: false }, at);
  const inChars = (node, at, { dy = 70, dur = 0.7, st = 0.028, blur = 26, axis = 'y' } = {}) => {
    const ch = node.querySelectorAll('.ch'), f = blurFilter();
    tl.set(node, { opacity: 1, filter: `url(#${f.id})` }, at);
    tl.fromTo(ch, { opacity: 0, yPercent: axis === 'y' ? dy : 0, xPercent: axis === 'x' ? -dy : 0, scaleY: axis === 'y' ? 1.5 : 1 }, { opacity: 1, yPercent: 0, xPercent: 0, scaleY: 1, duration: dur, ease: 'power4.out', stagger: st, immediateRender: false }, at);
    tl.fromTo(f.b, { attr: { stdDeviation: axis === 'y' ? `0.5 ${blur}` : `${blur} 0.5` } }, { attr: { stdDeviation: '0 0' }, duration: dur, ease: 'power3.out', immediateRender: false }, at);
    tl.set(node, { filter: 'none' }, at + dur + 0.02);
  };
  const outFly = (node, at, { x = 0, y = -120, s = 1, dur = 0.35, blur = 30 } = {}) => {
    const f = blurFilter(); tl.set(node, { filter: `url(#${f.id})` }, at);
    tl.to(node, { opacity: 0, x: `+=${x}`, y: `+=${y}`, scale: s, duration: dur, ease: 'power2.in' }, at);
    tl.fromTo(f.b, { attr: { stdDeviation: '0 0' } }, { attr: { stdDeviation: x ? `${blur} 1` : `1 ${blur}` }, duration: dur, ease: 'power2.in', immediateRender: false }, at);
  };
  const cue = (t, type, o = {}) => CUES.push({ t: +Math.max(0, t).toFixed(3), type, ...o });
  const sent = (tag) => tag.split(' ').map((w, i) => (/[0-9#]/.test(w) ? w : i === 0 ? w[0] + w.slice(1).toLowerCase() : w.toLowerCase())).join(' ');
  const hdr = script.lines.map((l) => el('hdr chalk', `<span class="hdrIn">${sent(l.tag || '')}</span>`));
  const stamp = (txt, col, bg, top, rot) => { const d = el('stamp', `<span style="color:${col};background:${bg};border-color:${col};transform:rotate(${rot}deg)">${txt}</span>`); d.style.top = top + 'px'; return d; };
  const slam = (node, at, out) => { tl.fromTo(node, { opacity: 0, scale: 2.4 }, { opacity: 1, scale: 1, duration: 0.25, ease: 'power4.out', immediateRender: false }, at); F({ shake: 0.7 }, { shake: 0, duration: 0.4 }, at); cue(at, 'slam', { gain: 0.6 }); if (out) outFly(node, out, { y: -120 }); };
  const POS = { bl: { x: 0, y: 0, scale: 1 }, br: { x: 690, y: 0, scale: 1 }, big: { x: 311, y: -60, scale: 1.25 } };
  const camTo = (k, at, dur = 0.5) => tl.to('#camwrap', { ...POS[k], duration: dur, ease: 'power3.inOut' }, at);
  // a scene cut: register the shader transition, snap the camera + scene switches at `at`
  const cut = (at, kind, cam, vars = {}, d = 0.42) => { TRANS.push({ at, d, kind }); tl.set(state, { ...cam, roll: 0, ...vars }, at); cue(at, kind === 'glitch' ? 'zip' : kind === 'cinematic-zoom' && at < 15 ? 'tock' : 'whoosh', { gain: 0.5, ev: 'cut' }); };

  tl.fromTo('#camwrap', { opacity: 0, scale: 0.3, rotation: -8, x: 0, y: 0 }, { opacity: 1, scale: 1, rotation: -2, duration: 0.55, ease: 'back.out(1.8)', immediateRender: false }, 0.35);
  cue(0.62, 'pop', { gain: 0.4 });                                  // the cam window lands (back.out settles ~0.6 s)

  ODO.at = 1e9;
  tl.set(state, { phoneO: 0, cardO: 0, lineK: 0, calO: 0, aO: 1 }, 0);
  // chalk heading written on left to right (~30 ms a letter), like a hand on the board
  const H = (i, at) => { const n = hdr[i].textContent.length; tl.set(hdr[i], { opacity: 1 }, at); tl.fromTo(hdr[i], { clipPath: 'inset(-30% 100% -30% 0%)' }, { clipPath: 'inset(-30% 0% -30% 0%)', duration: Math.min(0.7, 0.03 * n), ease: 'none', immediateRender: false }, at);
    if (at < 15) tl.to(hdr[i], { opacity: 0, duration: 0.3, ease: 'power1.in' }, at + 3.3); };   // ART-DIRECTION 4: chrome only for ~3 s, then the picture has the frame
  // ================= L0 hook: 20 s teaser, 6.58 crore views; 20-year-old show still viral — how? =================
  const TML = window.TM_LAB;
  // SHOT A1 (0.00-2.04) close -> medium: open INSIDE the real teaser (the TV glass fills the frame at frame 0), then a continuous pull-back
  // with a slight drift right reveals it is playing on the tapri TV over the counter; still moving when A2 takes over.
  F({ camZ: 3.3, camY: 0.85, camX: -0.1, tX: 0, tY: 0.85 }, { camZ: 7.4, camY: 0.95, camX: 0.25, tY: 0.75, duration: 2.0, ease: 'power1.inOut' }, 0);
  H(0, 0.15);
  // SHOT A2 (2.19-4.28) tilt down + drift right onto the views card as it slides up; the card's landing is the beat, then the count rolls.
  const tV = wt(0, 10) - 0.15; S({ statK: 1, duration: 0.9, ease: 'none' }, tV); cue(tV + 0.3, 'slam', { gain: 0.45 });
  S({ camX: 0.55, camY: 0.15, camZ: 7.9, tX: 0.35, tY: -0.05, duration: 0.8, ease: 'power2.inOut' }, tV - 0.15);
  // SHOT A3 (4.28-5.80) the card drops off the bottom and the camera tilts down + pushes in on the board where the chalk writes
  // "20 saal purana show" in the card's place (the card falling is what opens the space).
  tl.to(state, { cardOut: 1, duration: 0.3, ease: 'power2.in' }, wt(0, 14) - 0.02);            // as "aa gaye" ends
  S({ camX: 0.6, tX: 0.5, camY: -0.1, tY: -0.35, camZ: 7.1, duration: 0.55, ease: 'power3.out' }, wt(0, 14) + 0.08);   // framed before the chalk starts
  S({ chalkK: 1, duration: TML.chalkEnd - TML.chalk0, ease: 'power1.inOut' }, TML.chalk0); cue(TML.chalk0, 'tap', { gain: 0.45 });
  // SHOT A4 (5.80-6.65) tilt up to the TV as the stamp is slapped onto its glass (its contact = the stop of the move and a small shake),
  // then the camera accelerates right into the whip-pan: the cut sits on the fastest frame and the next scene arrives moving the same way.
  const tHow = TML.stamp0; camTo('br', tHow - 0.2, 0.4);           // the cam window steps right so the chalk on the left stays readable
  S({ camX: 0.35, tX: 0.35, camY: 0.5, tY: 0.45, camZ: 6.6, duration: TML.stampHit - tHow + 0.12, ease: 'power3.out' }, tHow);
  S({ stampK: 1, duration: TML.stampHit - tHow, ease: 'power2.in' }, tHow); F({ shake: 0.35 }, { shake: 0, duration: 0.3 }, TML.stampHit); cue(TML.stampHit, 'thud', { gain: 0.6 });
  S({ camX: 1.9, tX: 1.9, duration: LS(1) - 0.1 - (TML.stampHit + 0.3), ease: 'power2.in' }, TML.stampHit + 0.3);

  // ================= L1 answer: reels — the show makes moments that get clipped =================
  const T1 = LS(1) - 0.1; outFly(hdr[0], T1 - 0.3);
  // SHOT R1 (6.65-8.99) the whip-pan lands moving right and settles on three phones playing the season's reels (power3.out after the cut).
  cut(T1, 'whip-pan', { camX: 618.6, camY: 0.5, camZ: 8.4, tX: 618.6, tY: 0.3, tZ: 0 }, { aO: 0, reelO: 1, reelK: 0 });
  S({ camX: 620, tX: 620, duration: 0.7, ease: 'power3.out' }, T1);
  camTo('br', T1); H(1, T1 + 0.15);
  const tR = T1 + 0.1; S({ reelK: 1, duration: 1.2, ease: 'power2.out' }, tR); cue(tR + 0.22, 'tap', { gain: 0.4 }); cue(tR + 1.2, 'pop', { gain: 0.35 });
  // SHOT R2 (8.99-11.6) slow push-in while "clip-worthy moments" is chalked on the board under the phones.
  S({ camZ: 7.6, camY: 0.3, tY: 0.2, duration: Math.max(0.6, LE(1) - 0.75 - tR - 0.7), ease: 'sine.inOut' }, tR + 0.7);
  S({ reelChalkK: 1, duration: TML.reelChalkEnd - TML.reelChalk0, ease: 'power1.inOut' }, TML.reelChalk0);
  // SHOT R3 (11.6-12.36) "seedhe tumhare phone tak": an accelerating push into the first phone's reel until its screen fills the frame;
  // the cut goes THROUGH that screen into the TV playing the same moment (transition caused by the picture, fastest frame on the cut).
  const T2p = LS(2) - 0.1; tl.to(state, { reelChalkO: 0, duration: 0.25, ease: 'power1.in' }, T2p - 0.75); S({ camX: 618.95, tX: 618.85, camY: 0.6, tY: 0.58, camZ: 2.9, duration: 0.75, ease: 'power2.in' }, T2p - 0.75);

  // ================= L2 moment 1: shirtless vs trolls; 16.8M -> 21M =================
  const T2 = LS(2) - 0.1; outFly(hdr[1], T2 - 0.3);
  // SHOT C1 (12.36-15) out of the phone screen onto the TV close, pulling back fast then easing (the zoom continues the push).
  cut(T2, 'cinematic-zoom', { camX: 340.0, camY: 1.4, camZ: 4.2, tX: 340, tY: 1.4, tZ: 0 }, { reelO: 0, statusO: 1, barK: 0 }, 0.3);
  S({ camZ: 7.4, camY: 1.0, tY: 0.95, duration: 1.1, ease: 'power3.out' }, T2);
  camTo('bl', T2); H(2, T2 + 0.15);
  cue(wt(2, 10) - 0.1, 'whoosh', { gain: 0.45 }); F({ bloom: 1.4 }, { bloom: 0.8, duration: 0.5 }, wt(2, 10));
  S({ camX: 340.3, camY: 0.4, camZ: 8.6, tX: 340.3, tY: 0.25, duration: 1.0, ease: 'power2.inOut' }, wt(2, 14) - 0.3);
  const tB = wt(2, 18) - 0.1; S({ barK: 1, duration: Math.max(0.8, wt(2, 21) - tB + 0.3), ease: 'power2.out' }, tB); cue(wt(2, 21) - 0.05, 'ding', { gain: 0.55 });
  // ================= L3 why: vindication (same scene, push in) =================
  const T3 = LS(3) - 0.1; outFly(hdr[2], T3 - 0.3); H(3, T3 + 0.1, 1);
  S({ camX: 340, camY: 1.1, camZ: 7.0, tX: 340, tY: 1.05, duration: 1.0, ease: 'power2.inOut' }, T3);
  const stS = stamp('TROLLS KI CLASS', '#17110D', '#8DFF6A', 1010, -4); slam(stS, wt(3, 23) - 0.05, LE(3) - 0.1);

  // ================= L4 the clip wall: 21 videos, 16+ channels, ~40 lakh views (3,897,186) =================
  const T4 = LS(4) - 0.1; outFly(hdr[3], T4 - 0.3);
  cut(T4, 'glitch', { camX: 660.0, camY: 1.0, camZ: 7.8, tX: 660, tY: 0.9, tZ: 0 }, { statusO: 0, wallO2: 1, wallK: 0 });
  camTo('br', T4); H(4, T4 + 0.15, 1);
  const tW = wt(4, 6) - 0.15; S({ wallK: 0.84, duration: Math.max(0.8, wt(4, 21) - tW - 0.2), ease: 'power1.in' }, tW); for (let k = 0; k < 10; k++) cue(tW + k * 0.22, 'plop', { gain: 0.2 });
  S({ camX: 660, camY: 0.2, camZ: 8.4, tX: 660, tY: 0.1, duration: Math.max(0.8, wt(4, 21) - tW), ease: 'sine.inOut' }, tW);
  const tT = wt(4, 21) - 0.1; S({ wallK: 1, duration: 0.3, ease: 'power2.out' }, tT); cue(tT, 'slam', { gain: 0.6 }); F({ shake: 0.5 }, { shake: 0, duration: 0.4 }, tT);

  // ================= L5 moment 2: chest-pain promo -> prank =================
  const T5 = LS(5) - 0.1; outFly(hdr[4], T5 - 0.3);
  cut(T5, 'whip-pan', { camX: 380.0, camY: 1.2, camZ: 7.4, tX: 380, tY: 1.1, tZ: 0 }, { wallO2: 0, cringeO: 1, brainK: 0, quoteO: 0 });
  camTo('bl', T5); H(5, T5 + 0.15);
  cue(wt(5, 8) - 0.1, 'thud', { gain: 0.55 }); F({ shake: 0.6 }, { shake: 0, duration: 0.4 }, wt(5, 8));
  const tPr = wt(5, 24) - 0.1; const stP = stamp('PRANK!', '#F6E7CF', '#B8322A', 1010, 5); slam(stP, tPr, LE(5) - 0.05);
  // ================= L6 curiosity gap + Salman's own words on the promo cut =================
  const T6 = LS(6) - 0.1; outFly(hdr[5], T6 - 0.3); H(6, T6 + 0.1, 1);
  S({ brainK: 1, duration: 0.5, ease: 'power2.out' }, wt(6, 3) - 0.1); cue(wt(6, 3) - 0.1, 'zip', { gain: 0.4 });
  S({ camX: 380, camY: 0.4, camZ: 8.2, tX: 380, tY: 0.2, duration: 0.9, ease: 'power2.inOut' }, wt(6, 5) - 0.2);
  const tQ = wt(6, 13) - 0.1; S({ quoteO: 1, duration: 0.45, ease: 'back.out(1.6)' }, tQ); cue(tQ, 'pop', { gain: 0.5 });

  // ================= L7 moment 3: video proof; 100+ cameras 24/7 =================
  const T7 = LS(7) - 0.1; outFly(hdr[6], T7 - 0.3);
  cut(T7, 'gravitational-lens', { camX: 460.0, camY: 1.1, camZ: 7.6, tX: 460, tY: 1.0, tZ: 0 }, { cringeO: 0, quoteO: 0, brainK: 0, feedO: 1, wallO: 0, camO: 0 }, 0.5);
  camTo('br', T7); H(7, T7 + 0.15, 1);
  const tC = wt(7, 15) - 0.1; S({ camO: 1, duration: 0.45, ease: 'back.out(1.7)' }, tC); S({ wallO: 1, duration: 0.4, ease: 'back.out(1.6)' }, tC + 0.15); cue(tC, 'slam', { gain: 0.5 });
  S({ camX: 459.9, camY: 0.4, camZ: 8.4, tX: 459.9, tY: 0.25, duration: 1.0, ease: 'power2.inOut' }, tC - 0.3);

  // ================= L8 proof -> team vs team (2x shares) -> 3.5 billion votes =================
  const T8 = LS(8) - 0.1; outFly(hdr[7], T8 - 0.3);
  cut(T8, 'whip-pan', { camX: 420.0, camY: 0.6, camZ: 8.6, tX: 420, tY: 0.4, tZ: 0 }, { feedO: 0, wallO: 0, camO: 0, warO: 1, swarmK: 0, crash: 0, vcountK: 0 });
  camTo('bl', T8); H(8, T8 + 0.15);
  const tSw = wt(8, 3) - 0.15; S({ swarmK: 1, duration: Math.max(0.6, wt(8, 8) - tSw), ease: 'power2.in' }, tSw); for (let k = 0; k < 6; k++) cue(tSw + k * 0.15, 'plop', { gain: 0.22 });
  const tCr = wt(8, 9) - 0.05; S({ crash: 1, duration: 0.5, ease: 'power3.out' }, tCr); F({ shake: 0.6 }, { shake: 0, duration: 0.4 }, tCr); cue(tCr, 'slam', { gain: 0.5 });
  const tX2 = wt(8, 16) - 0.1; S({ x2: 1, duration: 0.4, ease: 'back.out(2)' }, tX2); S({ crowdO: 1, duration: 0.4 }, tX2 + 0.1); cue(tX2, 'ding', { gain: 0.45 });
  S({ camX: 420, camY: 0.0, camZ: 8.2, tX: 420, tY: -0.3, duration: 1.0, ease: 'power2.inOut' }, wt(8, 20) - 0.3);
  const tVc = wt(8, 21) - 0.2; S({ x2: 0, duration: 0.3 }, tVc); S({ vcountK: 1, duration: Math.max(0.6, wt(8, 26) - tVc), ease: 'power2.out' }, tVc); cue(wt(8, 26) - 0.05, 'slam', { gain: 0.6 });

  // ================= L9 the server: 5.9 crore streams, the video must play =================
  const T9 = LS(9) - 0.1; outFly(hdr[8], T9 - 0.3);
  cut(T9, 'glitch', { camX: 540.0, camY: 1.0, camZ: 7.4, tX: 540, tY: 0.3, tZ: -1.2 }, { warO: 0, crowdO: 0, x2: 0, vcountK: 0, scaleO: 1, rackK: 0, mustO: 0, n59K: 0 });
  camTo('br', T9); H(9, T9 + 0.15, 1);
  S({ rackK: 1, duration: 1.1, ease: 'power2.out' }, T9 - 0.05); for (let k = 0; k < 8; k++) cue(T9 + 0.1 + k * 0.14, 'tock', { gain: 0.2 });
  const t59 = wt(9, 11) - 0.1; S({ n59K: 1, duration: 0.4, ease: 'back.out(1.8)' }, t59); cue(t59, 'slam', { gain: 0.5 });
  S({ camX: 540, camY: 1.6, camZ: 9.2, tX: 540, tY: -0.2, tZ: -1.6, duration: Math.max(0.8, LE(9) - T9), ease: 'sine.inOut' }, T9);
  const tMu = wt(9, 22) - 0.1; S({ mustO: 1, duration: 0.4, ease: 'back.out(1.8)' }, tMu); F({ bloom: 1.5 }, { bloom: 0.8, duration: 0.6 }, tMu); cue(tMu, 'slam', { gain: 0.6 });

  // ================= L10 the formula loop =================
  const T10 = LS(10) - 0.1; outFly(hdr[9], T10 - 0.3);
  cut(T10, 'cinematic-zoom', { camX: 580.0, camY: 0.4, camZ: 8.6, tX: 580, tY: 0.4, tZ: 0 }, { scaleO: 0, mustO: 0, n59K: 0, loopO: 1, loopK: 0 });
  camTo('bl', T10); H(10, T10 + 0.15);
  [5, 10, 11, 13, 15].forEach((w, k) => { const at = wt(10, w) - 0.1; S({ loopK: (k + 1) / 5, duration: 0.3, ease: 'power2.out' }, at); cue(at, 'pop', { gain: 0.35 }); });
  S({ loopSpin: -0.6, camZ: 7.8, duration: LE(10) - T10 + 0.3, ease: 'sine.inOut' }, T10);

  // ================= L11 CTA =================
  const T11 = LS(11) - 0.1; outFly(hdr[10], T11 - 0.3);
  cut(T11, 'cinematic-zoom', { camX: 160, camY: 0.6, camZ: 10.2, tX: 160, tY: 0.45, tZ: 0 }, { loopO: 0 });
  camTo('big', T11, 0.6); H(11, T11 + 0.15);
  const cbox = el('cbox', '<div class="av">T</div><div class="tx"><b>@tum</b><span class="ty"></span><i class="cur"></i></div>');
  S({ chA: 1, duration: 0.5, ease: 'back.out(2)' }, T11 + 0.2); cue(T11 + 0.2, 'pop', { gain: 0.5 });
  const tCm = wt(11, 4) - 0.1; tl.fromTo(cbox, { opacity: 0, y: 60, scale: 0.8 }, { opacity: 1, y: 0, scale: 1, duration: 0.4, ease: 'back.out(1.8)', immediateRender: false }, tCm); cue(tCm, 'pop', { gain: 0.4 });
  const TY = { i: 0 }, msg = 'LOOP 👇'; tl.fromTo(TY, { i: 0 }, { i: [...msg].length, duration: 0.6, ease: 'none', immediateRender: false, onUpdate: () => { $('.ty', cbox).textContent = [...msg].slice(0, Math.round(TY.i)).join(''); } }, wt(11, 6) - 0.1);
  S({ chB: 1, duration: 0.5, ease: 'back.out(2)' }, wt(11, 15) - 0.08); cue(wt(11, 15) - 0.08, 'pop', { gain: 0.5 });
  S({ camZ: 9.6, duration: LE(11) - T11, ease: 'sine.inOut' }, T11);

  // ================= L12 outro: Bas Jhut; promo cut = reality; the drop =================
  const T12 = LS(12) - 0.1; outFly(cbox, T12 - 0.3, { y: 80 }); outFly(hdr[11], T12 - 0.3);
  cut(T12, 'light-leak', { camX: 200.5, camY: 1.3, camZ: 8.6, tX: 200, tY: 1.0, tZ: 0 }, { chA: 0, chB: 0, eqK: 0.3 }, 0.5);
  camTo('bl', T12, 0.6);
  S({ recO: 1, duration: 0.6, ease: 'back.out(1.5)' }, T12 + 0.05); cue(T12 + 0.05, 'whoosh', { gain: 0.4 });
  S({ neonO: 1, duration: 0.5 }, T12 + 0.35); cue(T12 + 0.35, 'pop', { gain: 0.45 });
  S({ camX: 199.7, camY: 1.6, camZ: 7.6, tX: 199.9, tY: 1.5, duration: Math.max(0.5, wt(12, 21) - T12), ease: 'sine.inOut' }, T12 + 0.3);
  const tEd = wt(12, 21) - 0.15; S({ neonO: 0.25, duration: 0.3 }, tEd); S({ editO: 1, duration: 0.5, ease: 'back.out(1.6)' }, tEd); cue(tEd, 'whoosh', { gain: 0.4 });
  S({ editK: 1, duration: Math.max(0.6, wt(12, 31) - wt(12, 23)), ease: 'power1.inOut' }, wt(12, 23) - 0.1); for (let k = 0; k < 5; k++) cue(wt(12, 23) + k * 0.25, 'zip', { gain: 0.25 });
  S({ camX: 200.0, camY: 1.3, camZ: 7.4, tX: 200.0, tY: 1.2, duration: 0.8, ease: 'power2.inOut' }, tEd);
  const stJ = stamp('BAS JHUT!', '#F6E7CF', '#B8322A', 1010, -6); slam(stJ, wt(12, 33) - 0.05, LE(12) + 1.6);
  const drop = LE(12); S({ notesK: 1, duration: 0.6 }, drop - 0.2); S({ editO: 0, neonO: 1, duration: 0.5 }, drop + 1.4);
  S({ camX: 200.3, camY: 1.15, camZ: 10.8, tX: 200.2, tY: 1.0, tZ: 0, duration: Math.max(1.5, DUR - drop - 0.8), ease: 'sine.inOut' }, drop + 0.2); S({ eqK: 1, duration: 0.3 }, drop);
  for (let k = 0; drop + k * 0.6 < DUR - 0.5; k++) tl.fromTo('#world', { scale: 1.035 }, { scale: 1, duration: 0.6, ease: 'power2.out', immediateRender: false }, drop + k * 0.6);
  tl.fromTo('#world', { scale: 1.0 }, { scale: 1.025, duration: LS(1), ease: 'sine.inOut', immediateRender: false }, 0);
  tl.set({}, {}, DUR);
  return tl;
}
