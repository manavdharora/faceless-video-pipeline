// ep08 "Views ka asli hisaab" choreography. ONE paused GSAP timeline in absolute seconds (bang-motion architecture): it tweens the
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

  // ================= L0 hook: the song + 4.5 lakh views, then "the meaning of a view changed" =================
  F({ flow: 0 }, { flow: 70, duration: 1.8, ease: 'power2.out' }, 0); F({ flowV: 0.25 }, { flowV: 0, duration: 1.4, ease: 'power2.out' }, 0);
  F({ phoneZ: -28, phoneRY: 7.2, phoneRX: 0.3 }, { phoneZ: 0, phoneRY: 0.3, phoneRX: 0.05, duration: 1.05, ease: 'power3.out' }, 0);
  S({ flow: 110, duration: LS(1), ease: 'none' }, 1.8);
  F({ camZ: 15, camY: 0.4, camX: 2.6 }, { camZ: 8.6, camY: 0.5, camX: 1.2, duration: 1.2, ease: 'power2.out' }, 0);
  inChars(hdr[0], 0.15);
  const tOdo = wt(0, 7) - 0.55; ODO.at = tOdo; for (let k = 0; k < 6; k++) cue(tOdo + 0.35 + k * 0.12, 'tock', { gain: 0.25 });
  S({ camX: -0.9, camY: 1.1, camZ: 7.4, tX: -0.3, tY: 0.9, duration: 1.6, ease: 'power2.inOut' }, tOdo);
  const tLek = wt(0, 12) - 0.05, tBad = wt(0, 17) - 0.1; ODO.scr = tBad;
  F({ glitch: 0.9, shake: 0.8 }, { glitch: 0, shake: 0, duration: 0.6, ease: 'power2.out' }, tBad); cue(tBad, 'glitch', { gain: 0.5 });
  S({ screenRed: 1, duration: 0.2 }, tBad);
  const stMat = stamp('VIEW = ?', '#17110D', '#5FE3FF', 1180, -5); slam(stMat, tBad + 0.15, LE(0) - 0.15);
  S({ camX: 0.4, camY: 0.5, camZ: 9.4, tX: 0, tY: 0.4, duration: 1.4, ease: 'sine.inOut' }, tLek);

  // ================= L1 first frame + Spotify 30 s =================
  const T1 = LS(1) - 0.1; outFly(hdr[0], T1 - 0.3);
  cut(T1, 'glitch', { camX: 300.6, camY: 0.7, camZ: 9.4, tX: 300.2, tY: 0.5, tZ: 0 }, { phoneO: 0, b1O: 1, screenRed: 0 });
  camTo('br', T1); inChars(hdr[1], T1 + 0.15, { axis: 'x', dy: 40 });
  S({ augO: 1, duration: 0.45, ease: 'back.out(1.7)' }, T1 + 0.05); cue(T1 + 0.05, 'pop', { gain: 0.4 });
  S({ stripK: 1, duration: 0.9, ease: 'power3.out' }, wt(1, 2) - 0.2);
  const tF1 = wt(1, 4) - 0.05; S({ frame1: 1, duration: 0.35, ease: 'back.out(2)' }, tF1); cue(tF1, 'ding', { gain: 0.55 });
  S({ camX: 299.5, camY: 0.8, camZ: 7.4, tX: 299.4, tY: 0.6, duration: 1.1, ease: 'power2.inOut' }, tF1 - 0.2);
  const tSp = wt(1, 11) - 0.1; S({ barO: 1, duration: 0.4, ease: 'back.out(1.6)' }, tSp); S({ augO: 0, duration: 0.3 }, tSp);
  S({ camX: 300.2, camY: -0.2, camZ: 8.4, tX: 300, tY: -0.5, duration: 0.9, ease: 'power2.inOut' }, tSp);
  S({ barK: 0.66, duration: Math.max(0.3, wt(1, 15) - tSp), ease: 'none' }, tSp + 0.1);
  const tStr = wt(1, 17) - 0.05; S({ barK: 0.8, duration: 0.4, ease: 'power2.out' }, tStr - 0.2); S({ stream: 1, duration: 0.35, ease: 'back.out(2)' }, tStr); cue(tStr, 'ding', { gain: 0.5 });

  // ================= L2 feed + hover vs impression =================
  const T2 = LS(2) - 0.1; outFly(hdr[1], T2 - 0.3);
  cut(T2, 'whip-pan', { camX: 339.0, camY: 0.2, camZ: 6.8, tX: 338.85, tY: 0.0, tZ: 0 }, { b1O: 0, feedO: 1, feedK: 0 });
  camTo('bl', T2); inChars(hdr[2], T2 + 0.15);
  const tHv = wt(2, 3) - 0.1; S({ feedK: 3, duration: Math.max(0.6, tHv - T2 + 0.3), ease: 'power1.inOut' }, T2 + 0.05); [0.45, 0.95, 1.45].forEach((d) => cue(T2 + d, 'swipe', { gain: 0.3 }));
  S({ gridO: 1, duration: 0.45, ease: 'back.out(1.6)' }, tHv); S({ feedO: 0.35, duration: 0.4 }, tHv);
  S({ camX: 341.6, camY: 0.4, camZ: 6.4, tX: 341.2, tY: 0.25, duration: 0.9, ease: 'power2.inOut' }, tHv);
  S({ cursorK: 1, duration: Math.max(0.3, wt(2, 6) - tHv - 0.1), ease: 'power2.inOut' }, tHv + 0.1);
  const tPl = wt(2, 6) - 0.05; S({ hoverK: 1, duration: 0.3, ease: 'back.out(2)' }, tPl); cue(tPl, 'ding', { gain: 0.5 });
  const tImp = wt(2, 11) - 0.1; S({ impO: 1, duration: 0.45, ease: 'back.out(1.6)' }, tImp); cue(tImp, 'pop', { gain: 0.35 });
  S({ camX: 341.2, camY: -0.3, camZ: 7.4, tX: 341.2, tY: -0.4, duration: 1.2, ease: 'sine.inOut' }, tImp);

  // ================= L3 engaged view =================
  const T3 = LS(3) - 0.1; outFly(hdr[2], T3 - 0.3);
  cut(T3, 'chromatic-split', { camX: 380.5, camY: 0.4, camZ: 8.6, tX: 380.1, tY: 0.2, tZ: 0 }, { feedO: 0, gridO: 0, engO: 1 });
  camTo('br', T3); inChars(hdr[3], T3 + 0.15, { axis: 'x', dy: 40 });
  const tEng = wt(3, 3) - 0.05; S({ gold: 1, duration: 0.4, ease: 'back.out(1.8)' }, tEng); cue(tEng, 'sparkle', { gain: 0.35 });
  const tTap = wt(3, 9) - 0.05; F({ tapK: 0.001 }, { tapK: 0.999, duration: 0.5, ease: 'power2.out' }, tTap); cue(tTap, 'tap', { gain: 0.5 });
  S({ camX: 380.3, camY: 0.5, camZ: 7.6, tX: 380.2, tY: 0.3, duration: 1.0, ease: 'power2.inOut' }, tTap - 0.1);
  S({ ringK: 1, duration: Math.max(0.3, wt(3, 16) - wt(3, 12)), ease: 'none' }, wt(3, 12)); cue(wt(3, 16), 'ding', { gain: 0.45 });

  // ================= L4 money + retention, "plus 1000 aura" (same scene, push in) =================
  const T4 = LS(4) - 0.1; outFly(hdr[3], T4 - 0.3); inChars(hdr[4], T4 + 0.1);
  S({ coinK: 1, duration: 1.4, ease: 'power1.in' }, T4); S({ ringO: 0, duration: 0.3 }, T4); for (let k = 0; k < 5; k++) cue(T4 + 0.2 + k * 0.18, 'coin', { gain: 0.25 });
  S({ retK: 1, duration: 1.2, ease: 'power2.out' }, wt(4, 2) - 0.1);
  S({ camX: 380.9, camY: 0.2, camZ: 7.8, tX: 380.8, tY: 0.1, duration: 1.4, ease: 'power2.inOut' }, T4);
  const stAura = stamp('+1000 AURA', '#17110D', '#F7C531', 1130, -6); slam(stAura, wt(4, 12) - 0.05, LE(4) - 0.1);
  F({ bloom: 1.5 }, { bloom: 0.8, duration: 0.6 }, wt(4, 12));

  // ================= L5 TV co-viewing =================
  const T5 = LS(5) - 0.1; outFly(hdr[4], T5 - 0.3);
  cut(T5, 'gravitational-lens', { camX: 420.3, camY: 0.9, camZ: 9.0, tX: 420, tY: 0.6, tZ: 0 }, { engO: 0, tvO: 1, coK: 0.25 }, 0.5);
  camTo('bl', T5); inChars(hdr[5], T5 + 0.15);
  S({ coK: 1, duration: Math.max(0.4, wt(5, 7) - wt(5, 4)), ease: 'power1.inOut' }, wt(5, 4) - 0.1); [0, 1, 2].forEach((k) => cue(wt(5, 4) + k * (wt(5, 7) - wt(5, 4)) / 3, 'pop', { gain: 0.35 }));
  S({ camX: 419.7, camY: 0.7, camZ: 7.9, tX: 420, tY: 0.5, duration: LE(5) - T5 - 0.3, ease: 'sine.inOut' }, T5 + 0.3);   // must end before the L6 cut, or it drags the camera back off the tab wall

  // ================= L6 fake plays: same video in many tabs, X, dropped, frozen =================
  const T6 = LS(6) - 0.1; outFly(hdr[5], T6 - 0.3);
  cut(T6, 'glitch', { camX: 460.4, camY: 0.6, camZ: 9.0, tX: 460, tY: 0.4, tZ: 0 }, { tvO: 0, fakeO: 0 });
  camTo('br', T6); inChars(hdr[6], T6 + 0.15, { axis: 'x', dy: 40 });
  const tWall = T6 + 0.2; S({ fakeO: 1, duration: Math.max(0.5, wt(6, 7) - tWall), ease: 'power1.out' }, tWall); for (let k = 0; k < 6; k++) cue(tWall + k * 0.2, 'plop', { gain: 0.22 });
  const tX = wt(6, 13) - 0.1; S({ xK: 1, duration: 0.5, ease: 'none' }, tX); cue(tX, 'buzz', { gain: 0.45 });
  const tDr = wt(6, 14) - 0.05; S({ dropK: 1, duration: 0.7, ease: 'power2.in' }, tDr); S({ freeze: 1, duration: 0.3 }, tDr + 0.2); ODO.frz = tDr + 0.2;
  F({ glitch: 0.5, shake: 0.6 }, { glitch: 0, shake: 0, duration: 0.5 }, tDr);
  S({ camX: 460.1, camY: -0.2, camZ: 7.2, tX: 460, tY: -0.4, duration: 1.0, ease: 'power2.inOut' }, tDr);
  const stL = stamp('SEEDHA L', '#F6E7CF', '#B8322A', 560, 5); slam(stL, wt(6, 17) - 0.05, LE(6) - 0.1);

  // ================= L7 CTA: VIEW vs ENGAGED =================
  const T7 = LS(7) - 0.1; outFly(hdr[6], T7 - 0.3);
  cut(T7, 'cinematic-zoom', { camX: 160, camY: 0.6, camZ: 10.2, tX: 160, tY: 0.45, tZ: 0 }, { fakeO: 0, freeze: 0 });
  camTo('big', T7, 0.6); inChars(hdr[7], T7 + 0.15);
  const vs = el('vs', 'VS'), cbox = el('cbox', '<div class="av">T</div><div class="tx"><b>@tum</b><span class="ty"></span><i class="cur"></i></div>');
  S({ chA: 1, duration: 0.5, ease: 'back.out(2)' }, wt(7, 4) - 0.08); S({ chB: 1, duration: 0.5, ease: 'back.out(2)' }, wt(7, 9) - 0.08); cue(wt(7, 4) - 0.08, 'pop', { gain: 0.5 }); cue(wt(7, 9) - 0.08, 'pop', { gain: 0.5 });
  tl.fromTo(vs, { opacity: 0, scale: 3 }, { opacity: 1, scale: 1, duration: 0.3, ease: 'power4.out', immediateRender: false }, wt(7, 9) + 0.15);
  S({ camZ: 9.8, duration: LE(7) - T7, ease: 'sine.inOut' }, T7);
  const tCm = wt(7, 0) + 0.1; tl.fromTo(cbox, { opacity: 0, y: 60, scale: 0.8 }, { opacity: 1, y: 0, scale: 1, duration: 0.4, ease: 'back.out(1.8)', immediateRender: false }, tCm); cue(tCm, 'pop', { gain: 0.4 });
  const TY = { i: 0 }, msg = 'ENGAGED 👇'; tl.fromTo(TY, { i: 0 }, { i: msg.length, duration: 0.9, ease: 'none', immediateRender: false, onUpdate: () => { $('.ty', cbox).textContent = [...msg].slice(0, Math.round(TY.i)).join(''); } }, tCm + 0.3);

  // ================= L8 outro: GTA 6 came first, then the new Raftaar song; the record + the drop =================
  const T8 = LS(8) - 0.1; outFly(cbox, T8 - 0.3, { y: 80 }); outFly(vs, T8 - 0.3, { y: -80 }); outFly(hdr[7], T8 - 0.3);
  cut(T8, 'light-leak', { camX: 200.5, camY: 1.3, camZ: 8.6, tX: 200, tY: 1.0, tZ: 0 }, { chA: 0, chB: 0, eqK: 0.3 }, 0.5);
  camTo('bl', T8, 0.6);
  S({ gtaO: 1, duration: 0.45, ease: 'back.out(1.8)' }, T8 + 0.05); cue(T8 + 0.05, 'slam', { gain: 0.5 });
  const tRf = wt(8, 4) - 0.08; S({ rafO: 1, duration: 0.45, ease: 'back.out(1.8)' }, tRf); cue(tRf, 'pop', { gain: 0.5 });
  const tRec = wt(8, 10) - 0.1; S({ gtaO: 0, rafO: 0, duration: 0.3, ease: 'power2.in' }, tRec - 0.1);
  S({ recO: 1, duration: 0.6, ease: 'back.out(1.5)' }, tRec); S({ neonO: 1, duration: 0.5 }, wt(8, 14) - 0.1); cue(wt(8, 14) - 0.1, 'pop', { gain: 0.4 });
  S({ camX: 199.6, camY: 1.1, camZ: 7.6, tX: 200, tY: 0.95, duration: Math.max(0.5, LE(8) - tRec), ease: 'sine.inOut' }, tRec);
  const drop = LE(8); S({ notesK: 1, duration: 0.6 }, drop - 0.2);
  S({ camX: 200.3, camY: 1.2, camZ: 9.4, tX: 200, tY: 0.9, tZ: 0, duration: 1.2, ease: 'power3.out' }, drop - 0.3); S({ eqK: 1, duration: 0.3 }, drop);
  for (let k = 0; k < 7; k++) tl.fromTo('#world', { scale: 1.035 }, { scale: 1, duration: 0.6, ease: 'power2.out', immediateRender: false }, drop + k * 0.6);
  tl.fromTo('#world', { scale: 1.0 }, { scale: 1.025, duration: LS(1), ease: 'sine.inOut', immediateRender: false }, 0);
  tl.set({}, {}, DUR);
  return tl;
}
