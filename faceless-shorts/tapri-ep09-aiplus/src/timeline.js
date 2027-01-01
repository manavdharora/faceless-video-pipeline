// ep09 "Student ho? Google AI Plus 1 saal FREE" choreography. ONE paused GSAP timeline in absolute seconds (bang-motion architecture): it tweens the
// topic world's `state`, the DOM type in #hud, the Tapri cam window and the light leaks. Every beat sits on a narration word
// (wt(line, wordIndex)), so the cut re-times itself when the real voice replaces the placeholder timing.
// Scene changes use HyperFrames' shader transitions (src/transitions.js) registered in WD.TRANS.
import { state, TRANS } from './world.js';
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
  const hdr = script.lines.map((l) => el('hdr', `<span class="hdrIn">${split(l.tag || '')}</span>`));
  const stamp = (txt, col, bg, top, rot) => { const d = el('stamp', `<span style="color:${col};background:${bg};border-color:${col};transform:rotate(${rot}deg)">${txt}</span>`); d.style.top = top + 'px'; return d; };
  const slam = (node, at, out) => { tl.fromTo(node, { opacity: 0, scale: 2.4 }, { opacity: 1, scale: 1, duration: 0.25, ease: 'power4.out', immediateRender: false }, at); F({ shake: 0.7 }, { shake: 0, duration: 0.4 }, at); cue(at, 'slam', { gain: 0.6 }); if (out) outFly(node, out, { y: -120 }); };
  const POS = { bl: { x: 0, y: 0, scale: 1 }, br: { x: 690, y: 0, scale: 1 }, big: { x: 311, y: -60, scale: 1.25 } };
  const camTo = (k, at, dur = 0.5) => tl.to('#camwrap', { ...POS[k], duration: dur, ease: 'power3.inOut' }, at);
  // a scene cut: register the shader transition, snap the camera + scene switches at `at`
  const cut = (at, kind, cam, vars = {}, d = 0.42) => { TRANS.push({ at, d, kind }); tl.set(state, { ...cam, roll: 0, ...vars }, at); cue(at - 0.05, kind === 'glitch' ? 'zip' : 'whoosh', { gain: 0.5 }); };

  tl.fromTo('#camwrap', { opacity: 0, scale: 0.3, rotation: -8, x: 0, y: 0 }, { opacity: 1, scale: 1, rotation: -2, duration: 0.55, ease: 'back.out(1.8)', immediateRender: false }, 0.35);
  cue(0.0, 'whoosh', { gain: 0.5, dur: 0.6 });

  // ================= L0 hook: student? ₹399/mo AI Plus free for a year, only till 31 Dec =================
  F({ flow: 0 }, { flow: 70, duration: 1.8, ease: 'power2.out' }, 0); F({ flowV: 0.25 }, { flowV: 0, duration: 1.4, ease: 'power2.out' }, 0);
  F({ phoneZ: -28, phoneRY: 7.2, phoneRX: 0.3 }, { phoneZ: 0, phoneRY: 0.3, phoneRX: 0.05, duration: 1.05, ease: 'power3.out' }, 0);
  S({ flow: 110, duration: LS(1), ease: 'none' }, 1.8);
  F({ camZ: 15, camY: 0.4, camX: 2.6 }, { camZ: 8.6, camY: 0.5, camX: 1.2, duration: 1.2, ease: 'power2.out' }, 0);
  inChars(hdr[0], 0.15);
  const tP = wt(0, 6) - 0.1; S({ cardO: 1, duration: 0.5, ease: 'back.out(1.7)' }, tP); cue(tP, 'pop', { gain: 0.5 });
  S({ camX: -0.5, camY: 1.3, camZ: 7.2, tX: -0.6, tY: 1.2, duration: 1.0, ease: 'power2.inOut' }, tP - 0.1);
  const tFr = wt(0, 18) - 0.12; S({ cardFlip: 1, duration: 0.42, ease: 'power2.inOut' }, tFr); cue(tFr + 0.1, 'slam', { gain: 0.7 }); F({ bloom: 1.5 }, { bloom: 0.8, duration: 0.6 }, tFr + 0.2);
  const tOdo = wt(0, 13) - 0.45; ODO.at = Math.min(tOdo, tFr - 0.2); for (let k = 0; k < 5; k++) cue(ODO.at + 0.35 + k * 0.12, 'tock', { gain: 0.25 });
  S({ camX: 0.6, camY: 0.6, camZ: 9.0, tX: 0, tY: 0.5, duration: 1.2, ease: 'power2.inOut' }, tFr + 0.1);
  const tDec = wt(0, 22) - 0.1; ODO.scr = tDec;
  F({ glitch: 0.8, shake: 0.6 }, { glitch: 0, shake: 0, duration: 0.55, ease: 'power2.out' }, tDec); cue(tDec, 'glitch', { gain: 0.45 });
  S({ calO: 1, duration: 0.45, ease: 'back.out(1.6)' }, wt(0, 24) - 0.15); cue(wt(0, 24) - 0.15, 'pop', { gain: 0.45 });
  S({ camX: -0.4, camY: 0.9, camZ: 7.6, tX: -0.6, tY: 0.8, duration: Math.max(0.5, LE(0) - tDec), ease: 'sine.inOut' }, tDec);
  const stDec = stamp('31 DEC TAK!', '#F6E7CF', '#B8322A', 1010, -5); slam(stDec, wt(0, 25) - 0.05, LE(0) - 0.15);

  // ================= L1 who: 18+, college / university -> eligible =================
  const T1 = LS(1) - 0.1; outFly(hdr[0], T1 - 0.3);
  cut(T1, 'glitch', { camX: 300.4, camY: 0.9, camZ: 8.8, tX: 300.1, tY: 0.7, tZ: 0 }, { phoneO: 0, cardO: 0, lineK: 0, calO: 0, idO: 0 });
  camTo('br', T1); inChars(hdr[1], T1 + 0.15, { axis: 'x', dy: 40 });
  S({ idO: 1, duration: 0.6, ease: 'back.out(1.5)' }, T1 + 0.05); cue(T1 + 0.05, 'whoosh', { gain: 0.35 });
  const t18 = wt(1, 2) - 0.08; S({ b18: 1, duration: 0.35, ease: 'back.out(2)' }, t18); cue(t18, 'pop', { gain: 0.45 });
  S({ camX: 299.8, camY: 1.3, camZ: 8.0, tX: 299.8, tY: 1.2, duration: 1.0, ease: 'power2.inOut' }, t18 - 0.15);
  const tUni = wt(1, 9) - 0.08; S({ bUni: 1, duration: 0.35, ease: 'back.out(2)' }, tUni); cue(tUni, 'pop', { gain: 0.45 });
  S({ camX: 300.1, camY: 0.4, camZ: 8.0, tX: 300.0, tY: 0.3, duration: 1.0, ease: 'power2.inOut' }, tUni - 0.15);
  const tScan = wt(1, 15) - 0.15; F({ scanK: 0 }, { scanK: 1, duration: 0.6, ease: 'power1.inOut' }, tScan); cue(tScan, 'zip', { gain: 0.35 });
  const tOk = wt(1, 19) - 0.08; S({ okK: 1, duration: 0.4, ease: 'back.out(2)' }, tOk); cue(tOk, 'ding', { gain: 0.55 });
  S({ camX: 300.1, camY: 0.4, camZ: 8.6, tX: 300, tY: 0.3, duration: Math.max(0.5, LE(1) - tScan), ease: 'sine.inOut' }, tScan);

  // ================= L2 perks: gift box -> 2x limit, 400 GB, Gemini Omni video =================
  const T2 = LS(2) - 0.1; outFly(hdr[1], T2 - 0.3);
  cut(T2, 'whip-pan', { camX: 340.3, camY: 0.1, camZ: 8.4, tX: 340, tY: -0.2, tZ: 0 }, { idO: 0, perkO: 1, giftK: 0 });
  camTo('bl', T2); inChars(hdr[2], T2 + 0.15);
  S({ giftK: 0.3, duration: Math.max(0.3, wt(2, 2) - T2 - 0.2), ease: 'none' }, T2 + 0.05);
  const tLid = wt(2, 2) - 0.05; S({ giftK: 1, duration: 0.45, ease: 'back.out(1.6)' }, tLid); cue(tLid, 'slam', { gain: 0.45 }); F({ bloom: 1.4 }, { bloom: 0.8, duration: 0.5 }, tLid);
  const tP1 = wt(2, 4) - 0.1, tP2 = wt(2, 6) - 0.1, tP3 = wt(2, 10) - 0.1;
  S({ p1: 1, duration: 0.5, ease: 'back.out(1.5)' }, tP1); S({ limK: 1, duration: 0.6, ease: 'power2.out' }, tP1 + 0.3); cue(tP1, 'pop', { gain: 0.45 });
  S({ p2: 1, duration: 0.5, ease: 'back.out(1.5)' }, tP2); S({ gbK: 1, duration: 0.8, ease: 'power2.out' }, tP2 + 0.25); cue(tP2, 'pop', { gain: 0.45 });
  S({ p3: 1, duration: 0.5, ease: 'back.out(1.5)' }, tP3); cue(tP3, 'pop', { gain: 0.45 });
  S({ camX: 339.5, camY: 0.9, camZ: 7.6, tX: 339.4, tY: 0.8, duration: Math.max(0.4, tP2 - tP1), ease: 'power2.inOut' }, tP1);
  S({ camX: 340.0, camY: 0.9, camZ: 7.8, tX: 340.0, tY: 0.8, duration: Math.max(0.4, tP3 - tP2), ease: 'power2.inOut' }, tP2);
  S({ camX: 340.5, camY: 0.8, camZ: 7.6, tX: 340.6, tY: 0.75, duration: 0.8, ease: 'power2.inOut' }, tP3);
  S({ camX: 340.0, camY: 0.5, camZ: 9.6, tX: 340.0, tY: 0.4, duration: Math.max(0.4, LE(2) - tP3 - 0.8), ease: 'sine.inOut' }, tP3 + 0.8);

  // ================= L3 how: student page -> SheerID verify -> payment method =================
  const T3 = LS(3) - 0.1; outFly(hdr[2], T3 - 0.3);
  cut(T3, 'chromatic-split', { camX: 379.5, camY: 1.2, camZ: 7.6, tX: 379.3, tY: 1.0, tZ: 0 }, { perkO: 0, howO: 1, pathK: 0 });
  camTo('br', T3); inChars(hdr[3], T3 + 0.15, { axis: 'x', dy: 40 });
  S({ st1: 1, duration: 0.4, ease: 'back.out(1.8)' }, wt(3, 0) - 0.05); cue(wt(3, 0) - 0.05, 'pop', { gain: 0.4 });
  const tS2 = wt(3, 6) - 0.1, tS3 = wt(3, 15) - 0.1;
  S({ pathK: 0.5, duration: Math.max(0.3, tS2 - T3 - 0.2), ease: 'power1.inOut' }, T3 + 0.3);
  S({ st2: 1, duration: 0.4, ease: 'back.out(1.8)' }, tS2); cue(tS2, 'pop', { gain: 0.4 });
  S({ camX: 380.0, camY: 0.7, camZ: 7.4, tX: 380.0, tY: 0.5, duration: 0.8, ease: 'power2.inOut' }, tS2 - 0.15);
  const tTk = wt(3, 11) - 0.05; S({ tickK: 1, duration: 0.35, ease: 'back.out(2)' }, tTk); cue(tTk, 'ding', { gain: 0.5 });
  S({ pathK: 1, duration: Math.max(0.3, tS3 - tTk), ease: 'power1.inOut' }, tTk);
  S({ st3: 1, duration: 0.4, ease: 'back.out(1.8)' }, tS3); cue(tS3, 'pop', { gain: 0.4 });
  S({ camX: 380.5, camY: 1.1, camZ: 7.6, tX: 380.6, tY: 1.0, duration: 0.8, ease: 'power2.inOut' }, tS3 - 0.15);
  S({ camX: 380.0, camY: 0.7, camZ: 9.4, tX: 380, tY: 0.6, duration: Math.max(0.4, LE(3) - tS3 - 0.7), ease: 'sine.inOut' }, tS3 + 0.7);

  // ================= L4 trap: after month 12, ₹399 every month =================
  const T4 = LS(4) - 0.1; outFly(hdr[3], T4 - 0.3);
  cut(T4, 'glitch', { camX: 420.2, camY: 0.6, camZ: 8.6, tX: 420, tY: 0.4, tZ: 0 }, { howO: 0, trapO: 1, monFlip: 0 });
  camTo('bl', T4); inChars(hdr[4], T4 + 0.15);
  const tPn = wt(4, 2) - 0.05; F({ glitch: 0.6, shake: 0.5 }, { glitch: 0, shake: 0, duration: 0.45 }, tPn); cue(tPn, 'buzz', { gain: 0.4 });
  const tMf = wt(4, 7) - 0.1; S({ monFlip: 1, duration: 0.45, ease: 'power2.inOut' }, tMf); cue(tMf + 0.15, 'slam', { gain: 0.6 });
  S({ camX: 419.7, camY: 1.0, camZ: 7.8, tX: 419.6, tY: 0.9, duration: 0.9, ease: 'power2.inOut' }, tMf - 0.2);
  const tDr = wt(4, 11) - 0.1; S({ drainK: 1, duration: 0.3 }, tDr); for (let k = 0; k < 6; k++) cue(tDr + k * 0.3, 'coin', { gain: 0.25 });
  S({ camX: 420.2, camY: 0.3, camZ: 8.6, tX: 420.2, tY: 0.1, duration: 1.0, ease: 'power2.inOut' }, tDr);
  S({ alarm: 1, duration: 0.3 }, wt(4, 15) - 0.1); cue(wt(4, 15) - 0.1, 'buzz', { gain: 0.4 });
  const stPn = stamp('-₹399 / MAHINA', '#F6E7CF', '#B8322A', 1010, 4); slam(stPn, wt(4, 13) - 0.05, LE(4) - 0.1);

  // ================= L5 fix: calendar reminder, cancel before the year ends =================
  const T5 = LS(5) - 0.1; outFly(hdr[4], T5 - 0.3);
  cut(T5, 'gravitational-lens', { camX: 460.3, camY: 0.6, camZ: 8.6, tX: 460, tY: 0.4, tZ: 0 }, { trapO: 0, drainK: 0, alarm: 0, fixO: 1, remO: 0 }, 0.5);
  camTo('br', T5); inChars(hdr[5], T5 + 0.15, { axis: 'x', dy: 40 });
  const tRm = T5 + 0.12; S({ remO: 1, duration: 0.5, ease: 'back.out(1.6)' }, tRm); cue(tRm, 'pop', { gain: 0.45 });
  S({ camX: 459.8, camY: 1.1, camZ: 7.6, tX: 459.7, tY: 0.9, duration: 1.0, ease: 'power2.inOut' }, tRm - 0.1);
  const tBl = wt(5, 6) - 0.05; F({ bellK: 0.001 }, { bellK: 0.999, duration: 1.0, ease: 'none' }, tBl); cue(tBl, 'ding', { gain: 0.5 }); cue(tBl + 0.35, 'ding', { gain: 0.35 });
  const tTg = wt(5, 21) - 0.1; S({ togK: 1, duration: 0.35, ease: 'back.out(2)' }, tTg); cue(tTg, 'tap', { gain: 0.5 });
  S({ camX: 460.2, camY: 0.2, camZ: 8.2, tX: 460.2, tY: -0.1, duration: 0.9, ease: 'power2.inOut' }, tTg - 0.4);
  const stSafe = stamp('PAISA SAFE ✓', '#17110D', '#8DFF6A', 560, -4); slam(stSafe, wt(5, 22) + 0.05, LE(5) - 0.1);

  // ================= L6 CTA: comment PLUS + what will you make first? =================
  const T6 = LS(6) - 0.1; outFly(hdr[5], T6 - 0.3);
  cut(T6, 'cinematic-zoom', { camX: 160, camY: 0.6, camZ: 10.2, tX: 160, tY: 0.45, tZ: 0 }, { fixO: 0 });
  camTo('big', T6, 0.6); inChars(hdr[6], T6 + 0.15);
  const cbox = el('cbox', '<div class="av">T</div><div class="tx"><b>@tum</b><span class="ty"></span><i class="cur"></i></div>');
  const tCm = wt(6, 3) - 0.1; tl.fromTo(cbox, { opacity: 0, y: 60, scale: 0.8 }, { opacity: 1, y: 0, scale: 1, duration: 0.4, ease: 'back.out(1.8)', immediateRender: false }, tCm); cue(tCm, 'pop', { gain: 0.4 });
  const TY = { i: 0 }, msg = 'PLUS 👇'; tl.fromTo(TY, { i: 0 }, { i: [...msg].length, duration: 0.6, ease: 'none', immediateRender: false, onUpdate: () => { $('.ty', cbox).textContent = [...msg].slice(0, Math.round(TY.i)).join(''); } }, wt(6, 10) - 0.1);
  S({ chA: 1, duration: 0.5, ease: 'back.out(2)' }, T6 + 0.2); cue(T6 + 0.2, 'pop', { gain: 0.5 }); F({ shake: 0.4 }, { shake: 0, duration: 0.35 }, wt(6, 10) - 0.08); cue(wt(6, 10) - 0.08, 'slam', { gain: 0.4 });
  S({ chB: 1, duration: 0.5, ease: 'back.out(2)' }, wt(6, 20) - 0.08); cue(wt(6, 20) - 0.08, 'pop', { gain: 0.5 });
  S({ camZ: 9.6, duration: LE(6) - T6, ease: 'sine.inOut' }, T6);

  // ================= L7 outro: Hood Talk on the record, vote Yung DSA, the drop =================
  const T7 = LS(7) - 0.1; outFly(cbox, T7 - 0.3, { y: 80 }); outFly(hdr[6], T7 - 0.3);
  cut(T7, 'light-leak', { camX: 200.5, camY: 1.3, camZ: 8.6, tX: 200, tY: 1.0, tZ: 0 }, { chA: 0, chB: 0, eqK: 0.3 }, 0.5);
  camTo('bl', T7, 0.6);
  S({ recO: 1, duration: 0.6, ease: 'back.out(1.5)' }, T7 + 0.05); cue(T7 + 0.05, 'whoosh', { gain: 0.4 });
  const tNe = T7 + 0.35; S({ neonO: 1, duration: 0.5 }, tNe); cue(tNe, 'pop', { gain: 0.45 });
  S({ camX: 199.6, camY: 1.4, camZ: 7.4, tX: 199.8, tY: 1.3, duration: Math.max(0.5, wt(7, 16) - tNe), ease: 'sine.inOut' }, tNe);
  const tVo = wt(7, 16) - 0.12; S({ voteO: 1, duration: 0.5, ease: 'back.out(1.7)' }, tVo); cue(tVo, 'slam', { gain: 0.5 });
  S({ camX: 200.9, camY: 1.3, camZ: 7.2, tX: 201.0, tY: 1.2, duration: 0.9, ease: 'power2.inOut' }, tVo - 0.1);
  const tPr = wt(7, 26) - 0.08; S({ votePress: 1, duration: 0.2 }, tPr); cue(tPr, 'tap', { gain: 0.55 }); cue(tPr + 0.1, 'ding', { gain: 0.45 });
  const drop = LE(7); S({ notesK: 1, duration: 0.6 }, drop - 0.2);
  S({ camX: 200.4, camY: 1.2, camZ: 9.6, tX: 200.2, tY: 0.9, tZ: 0, duration: 1.2, ease: 'power3.out' }, drop - 0.3); S({ eqK: 1, duration: 0.3 }, drop);
  for (let k = 0; drop + k * 0.6 < DUR - 0.5; k++) tl.fromTo('#world', { scale: 1.035 }, { scale: 1, duration: 0.6, ease: 'power2.out', immediateRender: false }, drop + k * 0.6);
  S({ camX: 200.35, camY: 1.15, camZ: 11.2, tX: 200.25, tY: 1.0, duration: Math.max(1, DUR - drop - 2.6), ease: 'sine.inOut' }, drop + 1.2);   // long song outro: slow pull-back so record, title and vote card all sit in frame
  tl.fromTo('#world', { scale: 1.0 }, { scale: 1.025, duration: LS(1), ease: 'sine.inOut', immediateRender: false }, 0);
  tl.set({}, {}, DUR);
  return tl;
}
