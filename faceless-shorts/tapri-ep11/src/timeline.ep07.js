// Choreography, topic-first (ep07 lines 0-2). ONE paused GSAP timeline in absolute seconds (bang-motion architecture):
// it tweens the topic world's `state`, the DOM kinetic type in #hud, the Tapri cam window and the light leaks.
// Every beat is placed on the narration's word timings.
import { state } from './world.js';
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

export function build({ words, lines, DUR }) {
  const tl = gsap.timeline({ paused: true });
  const wt = (i, n) => { const ws = words.filter((w) => w.line === i); return (ws[Math.min(n, ws.length - 1)] || { s: lines.lines[i].start }).s; };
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
  const leak = (id, at, { x0, x1, col }) => { const L = $(id); tl.set(L, { background: `radial-gradient(circle, ${col} 0%, rgba(0,0,0,0) 62%)` }, at - 0.6);
    tl.fromTo(L, { opacity: 0, x: x0 }, { opacity: 0.8, x: (x0 + x1) / 2, duration: 0.45, ease: 'sine.in', immediateRender: false }, at - 0.45);
    tl.to(L, { opacity: 0, x: x1, duration: 0.7, ease: 'sine.out' }, at); };

  const cue = (t, type, o = {}) => CUES.push({ t: +Math.max(0, t).toFixed(3), type, ...o });
  const hdr = ['PHONE MEHENGA KYUN?', '15–16 NOVEMBER', 'ASLI WAJAH?', 'HBM = AI KI MEMORY', 'WAHI FACTORIES', 'KAB TAK?', 'TUM KYA KAROGE?', 'CODING SOUNDTRACK'].map((t) => el('hdr', `<span class="hdrIn">${split(t)}</span>`));
  const stamp = (txt, col, bg, top, rot) => { const d = el('stamp', `<span style="color:${col};background:${bg};border-color:${col};transform:rotate(${rot}deg)">${txt}</span>`); d.style.top = top + 'px'; return d; };
  const st3x = stamp('~3X MUNAFA', '#F7C531', '#B8322A', 470, -6), stShift = stamp('SHIFT → AI', '#17110D', '#5FE3FF', 560, -4), stKami = stamp('KAMI + MEHENGI', '#F7C531', '#B8322A', 520, 5);
  const stHunda = stamp('KI MEHSOOS HUNDA?', '#17110D', '#F7C531', 520, -3), vs = el('vs', 'VS');
  const cbox = el('cbox', '<div class="av">T</div><div class="tx"><b>@tum</b><span class="ty"></span><i class="cur"></i></div>');
  // the Tapri cam moves out of the action: bl / br corners, big when bhaiya talks to camera
  const POS = { bl: { x: 0, y: 0, scale: 1 }, br: { x: 690, y: 0, scale: 1 }, big: { x: 311, y: -60, scale: 1.25 } };
  const camTo = (k, at, dur = 0.5) => tl.to('#camwrap', { ...POS[k], duration: dur, ease: 'power3.inOut' }, at);
  const big = el('big', `<div class="pct">${split('+18.75%')}</div>`);
  const forty = el('forty', `<div class="n">${split('40+')}</div><div class="s">${split('VARIANTS MEHENGE')}</div>`);
  const kyun = el('kyun', split('KYUN?'));
  const kha = el('kha', `<div class="l1">${split('AI NE RAM')}</div><div class="l2">${split('KHA LIYA')}</div>`);

  // Tapri cam window pops in and stays (bhaiya is always there, small)
  tl.fromTo('#camwrap', { opacity: 0, scale: 0.3, rotation: -8, x: 0, y: 0 }, { opacity: 1, scale: 1, rotation: -2, duration: 0.55, ease: 'back.out(1.8)', immediateRender: false }, 0.35);
  cue(0.0, 'whoosh', { gain: 0.5, dur: 0.6 });

  // ================= A: the phone (0 - 5.3) =================
  F({ flow: 0 }, { flow: 70, duration: 1.8, ease: 'power2.out' }, 0); F({ flowV: 0.25 }, { flowV: 0, duration: 1.4, ease: 'power2.out' }, 0);                 // warp in: icons + dust rush past the lens
  F({ phoneZ: -28, phoneRY: 7.2, phoneRX: 0.3 }, { phoneZ: 0, phoneRY: 0.35, phoneRX: 0.05, duration: 1.05, ease: 'power3.out' }, 0);
  S({ flow: 110, duration: lines.lines[1].start, ease: 'none' }, 1.8);
  F({ camZ: 15, camY: 0.4, camX: 2.6 }, { camZ: 8.2, camY: 0.45, camX: 1.4, duration: 1.2, ease: 'power2.out' }, 0);
  inChars(hdr[0], 0.15);
  const tP = wt(0, 4) - 0.05, tN = wt(0, 8) - 0.05;
  S({ lineK: 1, duration: 0.35, ease: 'power2.out' }, tP - 0.1);
  S({ cardO: 1, duration: 0.5, ease: 'back.out(1.7)' }, tP + 0.05);
  S({ camX: -2.2, camY: 0.9, camZ: 9.2, tX: -0.6, tY: 0.45, duration: 1.9, ease: 'power2.inOut' }, tP - 0.1);
  S({ cardFlip: 1, duration: 0.42, ease: 'power2.inOut' }, tN - 0.15); cue(tP + 0.05, 'pop', { gain: 0.5 }); cue(tN - 0.05, 'slam', { gain: 0.7 });
  S({ screenRed: 1, duration: 0.2 }, tN);
  F({ glitch: 1, shake: 1, bloom: 1.4 }, { glitch: 0, shake: 0, bloom: 0.8, duration: 0.5, ease: 'power2.out' }, tN + 0.1);
  S({ arrowK: 1, duration: 0.9, ease: 'power3.out' }, tN + 0.05);
  S({ camX: 0.6, camY: 0.4, camZ: 8.4, tX: -0.4, tY: 0.4, duration: 1.4, ease: 'sine.inOut' }, tN + 0.1);
  // the phone flies back and becomes one phone in a wall of 40
  const T1 = lines.lines[1].start - 0.15;
  S({ phoneX: 0.49, phoneY: -0.51, phoneZ: -8.95, phoneS: 0.42, phoneRY: 0, phoneRX: 0, duration: 0.75, ease: 'power3.inOut' }, T1 - 0.55);
  S({ cardO: 0, lineK: 0, duration: 0.3, ease: 'power2.in' }, T1 - 0.55); S({ arrowK: 2.2, duration: 0.5, ease: 'power2.in' }, T1 - 0.55);
  S({ wallO: 1, duration: 0.5 }, T1 - 0.4);
  S({ camX: 0, camY: 0.5, camZ: 11.5, tX: 0, tY: 0.3, tZ: -6, duration: 0.75, ease: 'power3.inOut' }, T1 - 0.55);
  outFly(hdr[0], T1 - 0.35, { y: -100 });
  leak('#leakA', T1 + 0.15, { x0: -1500, x1: -300, col: 'rgba(255,140,60,0.9)' }); cue(T1 - 0.5, 'whoosh', { gain: 0.45 }); camTo('br', T1);
  tl.set(state, { phoneO: 0 }, T1 + 0.25);

  // ================= B: the market (5.3 - 11.4) =================
  inChars(hdr[1], T1 + 0.2, { axis: 'x', dy: 40 });
  S({ calO: 1, duration: 0.5, ease: 'back.out(1.6)' }, T1 + 0.25); S({ calO: 0, duration: 0.3 }, wt(1, 3) - 0.3);
  S({ camX: -1.6, camY: 0.9, camZ: 6.2, tX: 0, tY: 0.3, tZ: -6, duration: 1.1, ease: 'power2.inOut' }, T1 + 0.25);
  S({ camX: 1.5, camY: 0.6, camZ: 5.4, tX: 0.2, tY: 0.2, tZ: -7, duration: lines.lines[1].end - T1 - 1.2, ease: 'sine.inOut' }, T1 + 1.35);
  const tSam = wt(1, 3) - 0.08, tXia = wt(1, 5) - 0.08, t40 = wt(1, 7) - 0.08, tPct = wt(1, 16) - 0.08;
  F({ ringO: 0, ringRot: -1.2 }, { ringO: 1, ringRot: 0, duration: 0.6, ease: 'power3.out' }, tSam); cue(T1 + 0.25, 'pop', { gain: 0.35 }); cue(tSam, 'pop', { gain: 0.45 }); cue(tXia, 'pop', { gain: 0.45 }); cue(t40, 'zip', { gain: 0.35 }); cue(tPct, 'slam', { gain: 0.65 });
  S({ ringRot: -Math.PI / 3, duration: 0.5, ease: 'power3.inOut' }, tXia);
  S({ ringRot: -Math.PI * 1.6, duration: tPct - tXia - 0.6, ease: 'sine.inOut' }, tXia + 0.55);
  S({ wallRed: 1, duration: 1.7, ease: 'power1.in' }, t40);
  inChars($('.n', forty), t40, { dy: 80, dur: 0.5, st: 0.05 }); inChars($('.s', forty), t40 + 0.25, { axis: 'x', dy: 30, dur: 0.5, st: 0.02 }); tl.set(forty, { opacity: 1 }, t40);
  outFly(forty, tPct - 0.35, { y: -120 });
  S({ ringO: 0, duration: 0.35, ease: 'power2.in' }, tPct - 0.3);
  tl.set(state, { barsO: 1 }, tPct); S({ barsK: 1, duration: 0.9, ease: 'power3.out' }, tPct);
  inChars($('.pct', big), tPct, { dy: 90, dur: 0.55, st: 0.04 }); tl.set(big, { opacity: 1 }, tPct);
  F({ shake: 0.8, glitch: 0.35 }, { shake: 0, glitch: 0, duration: 0.45 }, tPct);
  tl.fromTo('#world', { scale: 1.06 }, { scale: 1, duration: 0.5, ease: 'power3.out', immediateRender: false }, tPct);

  // ================= C: inside the phone, the AI eats the RAM (11.4 - 15.4) =================
  const T2 = lines.lines[2].start - 0.15;
  outFly(big, T2 - 0.45, { y: -140, s: 1.2 }); outFly(hdr[1], T2 - 0.45, { y: -100 });
  S({ camX: 0.49, camY: -0.5, camZ: -7.6, tX: 0.49, tY: -0.5, tZ: -20, duration: 0.55, ease: 'power2.in' }, T2 - 0.5);   // dive into the red phone
  leak('#leakB', T2 + 0.05, { x0: 1500, x1: 300, col: 'rgba(80,200,255,0.85)' }); cue(T2 - 0.5, 'whoosh', { gain: 0.5 }); camTo('bl', T2);
  tl.set(state, { pcbO: 1, wallO: 0, barsO: 0, icons: 0.25, dark: 0.25, camX: 0, camY: -0.55, camZ: -11.3, tX: 0, tY: -1.7, tZ: -19 }, T2 + 0.05);
  S({ camX: 0.25, camY: -0.95, camZ: -14.3, tX: 0.3, tY: -1.8, tZ: -21, duration: 1.3, ease: 'sine.inOut' }, T2 + 0.05);
  inChars(hdr[2], T2 + 0.2);
  inChars(kyun, wt(2, 3) - 0.05, { dy: -120, dur: 0.5, st: 0.06, blur: 40 }); outFly(kyun, wt(2, 5) - 0.15, { y: -160, s: 1.3 });
  const tKy = wt(2, 5) - 0.05, tAI = wt(2, 6) - 0.1, tRam = wt(2, 7) - 0.1, tKha = wt(2, 9) - 0.06;
  F({ orbO: 0, orbY: -1.6, orbX: 0, orbZ: -30, orbS: 0.9 }, { orbO: 1, orbY: 0.5, duration: 0.6, ease: 'back.out(1.5)' }, tKy);
  S({ camX: 0.1, camY: -0.4, camZ: -13.6, tX: 0, tY: -0.2, tZ: -29, duration: 0.7, ease: 'power2.inOut' }, tKy);
  F({ orbPulse: 1.3, bloom: 1.2 }, { orbPulse: 0.2, bloom: 0.9, duration: 0.6 }, tAI);
  S({ ramO: 1, duration: 0.45, ease: 'back.out(2)' }, tRam);
  S({ camX: 1.85, camY: -0.95, camZ: -17.2, tX: 1.75, tY: -1.45, tZ: -20.4, duration: 0.7, ease: 'power2.inOut' }, tRam);
  S({ orbX: 2.3, orbY: -1.2, orbZ: -20.3, orbS: 0.36, duration: 0.55, ease: 'power2.inOut' }, tRam + 0.1);
  [0, 0.12, 0.24].forEach((d, k) => { tl.to(state, { orbX: 1.95, duration: 0.06, ease: 'power2.in' }, tKha + d); tl.to(state, { orbX: 2.3, duration: 0.08, ease: 'power2.out' }, tKha + d + 0.06); tl.set(state, { bite: (k + 1) / 3 }, tKha + d + 0.06); });
  F({ crumbs: 0.001 }, { crumbs: 0.999, duration: 0.9, ease: 'power1.out' }, tKha + 0.06); cue(wt(2, 3) - 0.05, 'thud', { gain: 0.5 }); cue(tKy, 'sparkle', { gain: 0.35 }); cue(tRam, 'pop', { gain: 0.4 }); [0, 0.12, 0.24].forEach((d) => cue(tKha + d + 0.05, 'gulp', { gain: 0.5 })); cue(tKha + 0.3, 'slam', { gain: 0.5 });
  F({ shake: 1, glitch: 0.6 }, { shake: 0, glitch: 0, duration: 0.6 }, tKha + 0.06);
  S({ traceRed: 1, dark: 0.45, duration: 0.6 }, tKha + 0.06);
  outFly(hdr[2], tKha - 0.2, { y: -100 });
  inChars($('.l1', kha), tKha, { dy: 80, dur: 0.4, st: 0.02 }); inChars($('.l2', kha), tKha + 0.16, { dy: 0, dur: 0.4, st: 0.03, axis: 'x', blur: 50 }); tl.set(kha, { opacity: 1 }, tKha);
  tl.to(kha, { x: '+=8', duration: 0.04, yoyo: true, repeat: 7, ease: 'none' }, tKha + 0.2);
  tl.to(camState, { zoom: 0.6, duration: 0.6, ease: 'power2.inOut' }, T2);       // the cam leans in on the shrug
  tl.to(camState, { zoom: 0, duration: 0.8, ease: 'power2.inOut' }, tKy + 0.4);

  const LS = (i) => lines.lines[i].start, LE = (i) => lines.lines[i].end;
  const cut = (at, cam, vars = {}, col = 'rgba(255,140,60,0.9)', left = true) => {   // whip out, cut under a light leak, land oversized
    S({ roll: left ? 0.12 : -0.12, duration: 0.3, ease: 'power2.in' }, at - 0.3); F({ glitch: 0 }, { glitch: 0.5, duration: 0.3, ease: 'power2.in' }, at - 0.3);
    tl.set(state, { ...cam, roll: left ? -0.08 : 0.08, glitch: 0.4, ...vars }, at); S({ roll: 0, glitch: 0, duration: 0.6, ease: 'power3.out' }, at);
    leak(left ? '#leakA' : '#leakB', at, left ? { x0: -1500, x1: -300, col } : { x0: 1500, x1: 300, col }); cue(at - 0.3, 'whoosh', { gain: 0.5 });
  };
  // ================= D: HBM (line 3) =================
  const T3 = LS(3) - 0.15;
  outFly(kha, T3 - 0.35, { y: -140, s: 1.2 });
  cut(T3, { camX: 40.5, camY: 3.4, camZ: 8.4, tX: 40, tY: 0.0, tZ: 0 }, { pcbO: 0, orbO: 0, ramO: 0, icons: 1, dark: 0.05, traceRed: 0 }, 'rgba(80,200,255,0.85)', true);
  camTo('br', T3); inChars(hdr[3], T3 + 0.15);
  S({ pkgO: 1, duration: 0.55, ease: 'back.out(1.6)' }, T3); S({ scrD: 1, duration: 0.5, ease: 'back.out(1.5)' }, T3 + 0.25); cue(T3 + 0.05, 'pop', { gain: 0.45 });
  S({ gpuSpin: 0.9, duration: LE(3) - T3, ease: 'sine.inOut' }, T3);
  S({ camX: 40.8, camY: 2.6, camZ: 6.4, tX: 40, tY: 0.25, duration: 1.4, ease: 'power2.inOut' }, wt(3, 4) - 0.3);
  const tL0 = wt(3, 6) - 0.05, tL1 = wt(3, 10) + 0.1; S({ hbmK: 1, duration: tL1 - tL0, ease: 'none' }, tL0); for (let k = 0; k < 8; k++) cue(tL0 + k * (tL1 - tL0) / 8, 'tock', { gain: 0.22 });
  const tAam = wt(3, 14) - 0.1; S({ scrD: 0, duration: 0.3 }, tAam); S({ pkgBack: 1, duration: 0.8, ease: 'power2.inOut' }, tAam); S({ pkgO: 0, duration: 0.4, ease: 'power2.in' }, tAam + 0.45);
  tl.set(state, { mBarO: 1 }, wt(3, 16) - 0.1); S({ mBarK: 1, duration: 1.1, ease: 'power3.out' }, wt(3, 16) - 0.1);
  S({ camX: 40.1, camY: 0.6, camZ: 10.4, tX: 40, tY: 0.3, duration: 1.0, ease: 'power2.inOut' }, tAam);
  const t3x = wt(3, 20) - 0.05; tl.fromTo(st3x, { opacity: 0, scale: 2.4 }, { opacity: 1, scale: 1, duration: 0.25, ease: 'power4.out', immediateRender: false }, t3x); F({ shake: 0.7 }, { shake: 0, duration: 0.4 }, t3x); cue(t3x, 'slam', { gain: 0.6 });
  // ================= E: factory switch (line 4) =================
  const T4 = LS(4) - 0.15;
  outFly(st3x, T4 - 0.3, { y: -120 }); outFly(hdr[3], T4 - 0.3, { y: -100 });
  cut(T4, { camX: 80.4, camY: 2.1, camZ: 9.8, tX: 80, tY: 1.9, tZ: 0 }, { pkgO: 0, mBarO: 0, scrD: 0 }, 'rgba(255,140,60,0.9)', false);
  camTo('bl', T4); inChars(hdr[4], T4 + 0.15, { axis: 'x', dy: 40 });
  S({ wafO: 1, duration: 0.6, ease: 'back.out(1.5)' }, T4); S({ scrE: 1, duration: 0.5, ease: 'back.out(1.5)' }, T4 + 0.3); S({ wafSpin: 2.5, duration: 6, ease: 'none' }, T4);
  [[5, 'tag1'], [6, 'tag2'], [9, 'tag3']].forEach(([w, k]) => { S({ [k]: 1, duration: 0.45, ease: 'back.out(2)' }, wt(4, w) - 0.08); cue(wt(4, w) - 0.08, 'pop', { gain: 0.35 }); });
  const tLine = wt(4, 11) - 0.2;
  S({ tag1: 0, tag2: 0, tag3: 0, duration: 0.3 }, tLine); tl.set(state, { beltO: 1 }, tLine);
  S({ camX: 81.3, camY: 1.0, camZ: 9.0, tX: 81.4, tY: -1.9, tZ: 1.4, duration: 0.9, ease: 'power2.inOut' }, tLine);
  const tSh = wt(4, 19) - 0.05; S({ shiftK: 1, duration: 0.3, ease: 'back.out(2)' }, tSh); F({ glitch: 0.5, shake: 0.6 }, { glitch: 0, shake: 0, duration: 0.45 }, tSh); cue(tSh, 'slam', { gain: 0.65 });
  tl.fromTo(stShift, { opacity: 0, scale: 2.4 }, { opacity: 1, scale: 1, duration: 0.25, ease: 'power4.out', immediateRender: false }, tSh + 0.05);
  // ================= F: shortage, till 2027 (line 5) =================
  const T5 = LS(5) - 0.15;
  outFly(stShift, T5 - 0.3, { y: -120 }); outFly(hdr[4], T5 - 0.3, { y: -100 });
  cut(T5, { camX: 120.3, camY: 1.4, camZ: 9.4, tX: 120, tY: 1.0, tZ: 0 }, { wafO: 0, beltO: 0, scrE: 0 }, 'rgba(80,200,255,0.85)', true);
  camTo('br', T5); inChars(hdr[5], T5 + 0.15);
  S({ shelfO: 1, duration: 0.55, ease: 'back.out(1.5)' }, T5); S({ scrF: 1, duration: 0.5, ease: 'back.out(1.5)' }, T5 + 0.3);
  const tKami = wt(5, 5) - 0.1; S({ stockK: 1, duration: 1.6, ease: 'power1.in' }, tKami); for (let k = 0; k < 6; k++) cue(tKami + k * 0.25, 'plop', { gain: 0.25 });
  const tMeh = wt(5, 9) - 0.1; S({ gaugeK: 1, duration: 0.8, ease: 'power3.out' }, tMeh); cue(tMeh, 'thud', { gain: 0.5 });
  tl.fromTo(stKami, { opacity: 0, scale: 2.4 }, { opacity: 1, scale: 1, duration: 0.25, ease: 'power4.out', immediateRender: false }, tMeh); outFly(stKami, wt(5, 12) - 0.3, { y: -120 });
  const tAn = wt(5, 12) - 0.2; S({ scrF: 0, duration: 0.3 }, tAn); S({ yearO: 1, duration: 0.5, ease: 'back.out(1.6)' }, tAn);
  S({ camX: 119.7, camY: 3.0, camZ: 5.4, tX: 119.1, tY: 2.9, tZ: 0.9, duration: 1.0, ease: 'power2.inOut' }, tAn);
  const tY = wt(5, 22) - 0.12; S({ yearFlip: 1, duration: 0.45, ease: 'power2.inOut' }, tY); F({ glitch: 0.5, shake: 0.7, bloom: 1.2 }, { glitch: 0, shake: 0, bloom: 0.8, duration: 0.5 }, tY + 0.2); cue(tY + 0.15, 'slam', { gain: 0.65 });
  S({ camZ: 4.6, duration: 1.6, ease: 'sine.inOut' }, tY + 0.3);
  // ================= G: CTA (line 6) =================
  const T6 = LS(6) - 0.15;
  outFly(hdr[5], T6 - 0.3, { y: -100 });
  cut(T6, { camX: 160, camY: 0.6, camZ: 10.2, tX: 160, tY: 0.45, tZ: 0 }, { shelfO: 0, yearO: 0 }, 'rgba(255,140,60,0.9)', false);
  camTo('big', T6, 0.6); inChars(hdr[6], T6 + 0.15, { axis: 'x', dy: 40 });
  S({ chA: 1, duration: 0.5, ease: 'back.out(2)' }, wt(6, 4) - 0.08); S({ chB: 1, duration: 0.5, ease: 'back.out(2)' }, wt(6, 7) - 0.08); cue(wt(6, 4) - 0.08, 'pop', { gain: 0.5 }); cue(wt(6, 7) - 0.08, 'pop', { gain: 0.5 });
  tl.fromTo(vs, { opacity: 0, scale: 3 }, { opacity: 1, scale: 1, duration: 0.3, ease: 'power4.out', immediateRender: false }, wt(6, 7) + 0.15);
  S({ camZ: 9.2, duration: LE(6) - T6, ease: 'sine.inOut' }, T6);
  const tCm = wt(6, 10) - 0.1; tl.fromTo(cbox, { opacity: 0, y: 60, scale: 0.8 }, { opacity: 1, y: 0, scale: 1, duration: 0.4, ease: 'back.out(1.8)', immediateRender: false }, tCm); cue(tCm, 'pop', { gain: 0.4 });
  const TY = { i: 0 }, msg = 'ABHI ya 2027? 👇'; tl.fromTo(TY, { i: 0 }, { i: msg.length, duration: 1.0, ease: 'none', immediateRender: false, onUpdate: () => { $('.ty', cbox).textContent = [...msg].slice(0, Math.round(TY.i)).join(''); } }, tCm + 0.25);
  // ================= H: coding soundtrack outro (line 7 + the song) =================
  const T7 = LS(7) - 0.15;
  outFly(cbox, T7 - 0.3, { y: 80 }); outFly(vs, T7 - 0.3, { y: -80 }); outFly(hdr[6], T7 - 0.3, { y: -100 });
  cut(T7, { camX: 200.5, camY: 1.3, camZ: 8.6, tX: 200, tY: 1.0, tZ: 0 }, { chA: 0, chB: 0, eqK: 0.3 }, 'rgba(255,79,154,0.85)', true);
  camTo('bl', T7, 0.6); inChars(hdr[7], T7 + 0.15); outFly(hdr[7], wt(7, 9) - 0.3, { y: -100 });
  S({ recO: 1, duration: 0.6, ease: 'back.out(1.5)' }, T7); S({ neonO: 1, duration: 0.5 }, wt(7, 9) - 0.1); cue(wt(7, 9) - 0.1, 'pop', { gain: 0.4 });
  S({ camX: 199.6, camY: 1.1, camZ: 7.8, tX: 200, tY: 0.95, duration: wt(7, 23) - T7, ease: 'sine.inOut' }, T7 + 0.4);
  const tH = wt(7, 23) - 0.08; tl.fromTo(stHunda, { opacity: 0, scale: 2.4 }, { opacity: 1, scale: 1, duration: 0.25, ease: 'power4.out', immediateRender: false }, tH); outFly(stHunda, wt(7, 26) - 0.2, { y: -120 }); cue(tH, 'slam', { gain: 0.45 });
  const tEd = wt(7, 26) - 0.1; S({ edO: 1, duration: 0.45, ease: 'back.out(1.6)' }, tEd); S({ edK: 1, duration: wt(7, 37) - tEd, ease: 'none' }, tEd + 0.2);
  S({ camX: 199.5, camY: 1.2, camZ: 6.4, tX: 199.6, tY: 1.0, tZ: -0.4, duration: 0.9, ease: 'power2.inOut' }, tEd);
  S({ clockO: 1, duration: 0.4, ease: 'back.out(2)' }, wt(7, 29) - 0.1); cue(wt(7, 29) - 0.1, 'pop', { gain: 0.35 });
  const drop = LE(7); S({ notesK: 1, duration: 0.6 }, wt(7, 38) - 0.1); cue(wt(7, 38) - 0.1, 'sparkle', { gain: 0.3 });
  S({ camX: 200.3, camY: 1.2, camZ: 9.4, tX: 200, tY: 0.9, tZ: 0, duration: 1.2, ease: 'power3.out' }, drop - 0.3); S({ eqK: 1, duration: 0.3 }, drop);
  for (let k = 0; k < 7; k++) tl.fromTo('#world', { scale: 1.035 }, { scale: 1, duration: 0.6, ease: 'power2.out', immediateRender: false }, drop + k * 0.74);
  tl.fromTo('#world', { scale: 1.0 }, { scale: 1.025, duration: T1, ease: 'sine.inOut', immediateRender: false }, 0);
  tl.set({}, {}, DUR);
  return tl;
}
