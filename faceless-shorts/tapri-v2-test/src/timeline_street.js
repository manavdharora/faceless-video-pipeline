// Choreography for the v2 style test (ep07 lines 0-2). ONE paused GSAP timeline, absolute seconds (bang-motion architecture):
// it tweens the 3D world's `state`, the DOM kinetic type / glass cards in #hud, the camera rig (#world) and the light leaks.
// Times come from the narration's word timings, so the visuals stay locked to the voice.
import { state } from './world.js';
const gsap = window.gsap;
const $ = (s, r = document) => r.querySelector(s);
let NF = 0;
function blurFilter() {                                              // a directional motion-blur filter (feGaussianBlur x/y): bang-motion techniques §2
  const id = 'mb' + NF++, svg = $('#fx'), f = document.createElementNS('http://www.w3.org/2000/svg', 'filter');
  f.setAttribute('id', id); f.setAttribute('x', '-70%'); f.setAttribute('y', '-70%'); f.setAttribute('width', '240%'); f.setAttribute('height', '240%');
  const b = document.createElementNS('http://www.w3.org/2000/svg', 'feGaussianBlur'); b.setAttribute('stdDeviation', '0 0'); f.appendChild(b); svg.appendChild(f); return { id, b };
}
function el(cls, html, parent = $('#hud')) { const d = document.createElement('div'); d.className = cls; d.innerHTML = html; parent.appendChild(d); return d; }
const split = (txt) => [...txt].map((c) => (c === ' ' ? '<span class="sp"> </span>' : `<span class="ch">${c}</span>`)).join('');

export function build({ words, lines, DUR }) {
  const tl = gsap.timeline({ paused: true });
  const wt = (i, n) => { const ws = words.filter((w) => w.line === i); return (ws[Math.min(n, ws.length - 1)] || { s: lines.lines[i].start }).s; };
  const S = (vars, at) => tl.to(state, { ...vars }, at);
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
    tl.fromTo(L, { opacity: 0, x: x0 }, { opacity: 0.85, x: (x0 + x1) / 2, duration: 0.45, ease: 'sine.in', immediateRender: false }, at - 0.45);
    tl.to(L, { opacity: 0, x: x1, duration: 0.7, ease: 'sine.out' }, at); };

  // ---------- HUD elements ----------
  const hdr = ['PHONE MEHENGA KYUN?', '15–16 NOVEMBER', 'ASLI WAJAH?'].map((t) => el('hdr', `<span class="hdrIn">${split(t)}</span>`));
  const price = el('price card', `<div class="lbl">PEHLE</div><div class="old"><span class="pv">₹15,999</span><i class="strike"></i></div><div class="new">${split('₹18,999')}</div><div class="stamp">+₹3,000</div>`);
  const stack = el('stack', '');
  const cards = [['SAMSUNG', '+3.1% – 9.5%', '#5FA8D3'], ['XIAOMI', '+4.3% – 18.75%', '#FF6A2A'], ['40+', 'VARIANTS MEHENGE', '#8DFF6A']].map(([a, b, c], k) => el('scard card', `<i style="background:${c}"></i><div class="a">${a}</div><div class="b">${b}</div>`, stack));
  const big = el('big', `<div class="pct">${split('+18.75%')}</div><div class="bars"><i></i><i></i><i></i><i></i></div>`);
  const kyun = el('kyun', split('KYUN?'));
  const kha = el('kha', `<div class="l1">${split('AI NE RAM')}</div><div class="l2">${split('KHA LIYA')}</div>`);

  // ---------- 0 hook: neon sign flickers on, the phone rises, price flips ----------
  S({ signOn: 1, duration: 0.6, ease: 'none' }, 0.05);
  S({ camX: 0.1, camY: 2.1, camZ: 5.3, tX: 0.05, tY: 1.85, tZ: 1.2, duration: 1.1, ease: 'power2.inOut' }, 0.15);
  S({ phoneO: 1, phoneY: 1.95, phoneRY: 0.25, phoneRX: 0, phoneZ: 1.7, duration: 0.9, ease: 'back.out(1.6)' }, 0.15);
  inChars(hdr[0], 0.12);
  S({ camX: 0.3, camY: 2.05, camZ: 4.6, tX: 0.05, tY: 1.85, tZ: 1.2, duration: 2.1, ease: 'sine.inOut' }, 1.25);
  const tP = wt(0, 4) - 0.05, tN = wt(0, 8) - 0.05;
  tl.fromTo(price, { opacity: 0, rotationY: -70, z: -500, x: -60 }, { opacity: 1, rotationY: 18, z: 0, x: 0, duration: 0.6, ease: 'power3.out', immediateRender: false }, tP);
  tl.fromTo($('.strike', price), { scaleX: 0 }, { scaleX: 1, duration: 0.22, ease: 'power3.out', immediateRender: false }, tN - 0.12);
  tl.to($('.pv', price), { opacity: 0.45, duration: 0.2 }, tN - 0.1);
  inChars($('.new', price), tN, { dy: 0, dur: 0.45, st: 0.02, blur: 40, axis: 'x' });
  tl.fromTo($('.new', price), { scale: 1.9 }, { scale: 1, duration: 0.4, ease: 'power4.out', immediateRender: false }, tN);
  tl.fromTo($('.stamp', price), { opacity: 0, scale: 2.4, rotation: -20 }, { opacity: 1, scale: 1, rotation: -9, duration: 0.25, ease: 'power4.out', immediateRender: false }, tN + 0.38);
  S({ priceFlip: 1, screenRed: 1, duration: 0.2, ease: 'steps(4)' }, tN);
  tl.fromTo(state, { glitch: 1, shake: 1, bloom: 1.5 }, { glitch: 0, shake: 0, bloom: 0.85, duration: 0.5, ease: 'power2.out', immediateRender: false }, tN);
  // transition: the phone flies past the lens, light leak, cut to the street
  const T1 = lines.lines[1].start - 0.1;
  S({ phoneZ: 4.4, phoneS: 1.5, phoneRY: 1.5, phoneY: 2.2, duration: 0.55, ease: 'power2.in' }, T1 - 0.55);
  outFly(price, T1 - 0.5, { x: -260, y: 0, s: 1.4 }); outFly(hdr[0], T1 - 0.4, { y: -100 });
  leak('#leakA', T1, { x0: -1500, x1: -300, col: 'rgba(255,140,60,0.95)' });
  tl.set(state, { phoneO: 0, camX: -1.4, camY: 2.3, camZ: 9.6, tX: 0, tY: 2.1, tZ: 0, roll: 0 }, T1);

  // ---------- 1 hike: wide on the street, glass cards stack in 3D, +18.75% slam ----------
  S({ camX: 1.1, camY: 2.1, camZ: 7.6, tX: 0.2, tY: 2.0, duration: lines.lines[1].end - T1, ease: 'sine.inOut' }, T1);
  inChars(hdr[1], T1 + 0.1, { axis: 'x', dy: 40 });
  [wt(1, 3), wt(1, 5), wt(1, 7)].forEach((at, k) => tl.fromTo(cards[k], { opacity: 0, z: -700, rotationY: -55, y: 80 }, { opacity: 1, z: k * 50, rotationY: 0, y: 0, duration: 0.6, ease: 'power3.out', immediateRender: false }, at - 0.08));
  const tPct = wt(1, 16) - 0.08;
  cards.forEach((c, k) => tl.to(c, { opacity: 0, z: 900, duration: 0.4, ease: 'power2.in' }, tPct - 0.4 + k * 0.05));
  inChars($('.pct', big), tPct, { dy: 90, dur: 0.55, st: 0.04 }); tl.set(big, { opacity: 1 }, tPct);
  tl.fromTo(big.querySelectorAll('.bars i'), { scaleY: 0 }, { scaleY: 1, duration: 0.5, ease: 'back.out(2)', stagger: 0.07, immediateRender: false }, tPct + 0.15);
  tl.fromTo(state, { shake: 0.8, glitch: 0.35 }, { shake: 0, glitch: 0, duration: 0.45, immediateRender: false }, tPct);
  tl.fromTo('#world', { scale: 1.06 }, { scale: 1, duration: 0.5, ease: 'power3.out', immediateRender: false }, tPct);

  // ---------- 2 twist: the street goes dark, KYUN?, the AI orb wakes and eats the RAM ----------
  const T2 = lines.lines[2].start - 0.1;
  outFly(big, T2 - 0.25, { y: -140, s: 1.2 }); outFly(hdr[1], T2 - 0.25, { y: -100 });
  leak('#leakB', T2, { x0: 1500, x1: 300, col: 'rgba(80,200,255,0.9)' });
  S({ dark: 0.75, neonOn: 0.05, signOn: 0.25, lights: 0.3, duration: 0.9, ease: 'power1.inOut' }, T2);
  S({ camX: 0.25, camY: 1.95, camZ: 3.8, tX: 0, tY: 1.78, tZ: 0, duration: 1.3, ease: 'power2.inOut' }, T2);
  inChars(hdr[2], T2 + 0.15);
  const tK = wt(2, 3) - 0.05; inChars(kyun, tK, { dy: -120, dur: 0.5, st: 0.06, blur: 40 }); outFly(kyun, wt(2, 5) - 0.15, { y: -160, s: 1.3 });
  const tAI = wt(2, 6) - 0.1;
  S({ orbO: 1, orbS: 0.55, duration: 0.5, ease: 'back.out(2)' }, wt(2, 5));
  S({ camX: 0.25, camY: 2.25, camZ: 4.9, tX: 0.3, tY: 2.1, tZ: 1.0, duration: 0.8, ease: 'power2.inOut' }, wt(2, 5));
  tl.fromTo(state, { orbPulse: 1.2, bloom: 1.25 }, { orbPulse: 0.2, bloom: 1.0, duration: 0.6, immediateRender: false }, tAI);
  S({ ramO: 1, ramX: 0.95, ramY: 2.0, ramZ: 1.45, ramRY: -0.3, duration: 0.55, ease: 'power3.out' }, wt(2, 7) - 0.1);
  tl.fromTo(state, { orbPulse: 0.9 }, { orbPulse: 0.2, duration: 0.4, immediateRender: false }, wt(2, 8) - 0.05);
  const tKha = wt(2, 9) - 0.06;
  [0, 0.12, 0.24].forEach((d, k) => { tl.to(state, { orbX: 0.32, duration: 0.06, ease: 'power2.in' }, tKha + d); tl.to(state, { orbX: 0, duration: 0.08, ease: 'power2.out' }, tKha + d + 0.06); tl.set(state, { bite: (k + 1) / 3 }, tKha + d + 0.06); });
  tl.fromTo(state, { crumbs: 0.001 }, { crumbs: 0.999, duration: 0.8, ease: 'power1.out', immediateRender: false }, tKha + 0.06);
  tl.fromTo(state, { shake: 1, glitch: 0.6 }, { shake: 0, glitch: 0, duration: 0.6, immediateRender: false }, tKha + 0.06);
  outFly(hdr[2], tKha - 0.2, { y: -100 }); inChars($('.l1', kha), tKha, { dy: 80, dur: 0.4, st: 0.02 }); inChars($('.l2', kha), tKha + 0.16, { dy: 0, dur: 0.4, st: 0.03, axis: 'x', blur: 50 }); tl.set(kha, { opacity: 1 }, tKha);
  tl.to(kha, { x: '+=8', duration: 0.04, yoyo: true, repeat: 7, ease: 'none' }, tKha + 0.2);

  // camera rig breathing (DOM + WebGL together): never still, never jerky
  tl.fromTo('#world', { scale: 1.0 }, { scale: 1.025, duration: T1, ease: 'sine.inOut', immediateRender: false }, 0);
  tl.to(state, { sway: 1, duration: DUR }, 0);
  tl.set({}, {}, DUR);
  return tl;
}
