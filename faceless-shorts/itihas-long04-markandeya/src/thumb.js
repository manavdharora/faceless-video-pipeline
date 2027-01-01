// Thumbnail: the old man in black water, the glowing child on the colossal banyan; three big words; small MAHABHARATA seal.
import * as E from './engine.js';
import * as X from './glx.js';
import * as F from './figures.js';
import * as S from './sets4.js';
export function drawThumb(lang, t = 1.3) {
  const g = E.sg; g.setTransform(1, 0, 0, 1, 0, 0);
  X.ocean(g, t, { top: '#01030a', hor: '#1c2036', sea: '#02070e', light: [0.72, 0.5, 0.12, 1.3], lc: '#ffc478', hz: 0.72, wave: 1, stars: 0.02, mist: 0.3 });
  const s = 1.55; S.treeAndChild(g, 1400 - 430 * s, 640 + 560 * s, s, t, { cs: 1.12, k: { halo: 1.1, fillA: 1, fill: (c) => X.nebula(c, t, { a: '#241c78', b: '#8a58ff', c: '#ffd8a0', dens: 1.9, stars: 0.26, scale: 1.6, swirl: 0.9, core: 0.55 }, { box: [-330, -330, 660, 470] }) } });
  const wl = 1000; g.save(); g.beginPath(); g.rect(-60, -60, 2040, wl + 60); g.clip(); F.person(g, 905, wl + 130, 0.74, t, { pose: F.POSE.look, wind: 0.3 }, { L: [0.9, -0.5], rim: '#ffd398', shade: 0.12, dark: '#05060d', rw: 9 }); g.restore();
  S.motes(g, t, 90, { size: 3.4 }); Object.assign(E.look, { bloom: 0.3, thr: 0.86, vig: 1.1, chroma: 0.0012, grain: 0.02 }); E.render(t);
}
export function thumbText(o, lang) {
  const hi = lang === 'hi', T = hi ? ['प्रलय', 'के बाद भी', 'ज़िंदा?'] : ['HE', 'OUTLIVED', 'THE UNIVERSE'];
  const g1 = o.createLinearGradient(0, 0, 1050, 0); g1.addColorStop(0, 'rgba(3,4,12,0.9)'); g1.addColorStop(0.6, 'rgba(3,4,12,0.6)'); g1.addColorStop(1, 'rgba(3,4,12,0)'); o.fillStyle = g1; o.fillRect(0, 0, 1100, 1080);
  o.save(); o.textBaseline = 'alphabetic'; o.shadowColor = 'rgba(0,0,0,0.9)'; o.shadowBlur = 30; o.shadowOffsetY = 6;
  (hi ? [[250, 300, '#F2762E'], [150, 480, '#F6E7C8'], [250, 730, '#F6E7C8']] : [[190, 250, '#F6E7C8'], [178, 440, '#F2762E'], [118, 590, '#F6E7C8']]).forEach(([sz, y, c], i) => { o.font = `400 ${sz}px "Rozha One"`; o.fillStyle = c; o.fillText(T[i], 64, y); }); o.shadowBlur = 0; o.shadowOffsetY = 0;
  o.translate(170, 930); o.strokeStyle = '#F0B83A'; o.lineWidth = 6; o.beginPath(); o.arc(0, 0, 106, 0, Math.PI * 2); o.stroke(); o.lineWidth = 2; o.beginPath(); o.arc(0, 0, 92, 0, Math.PI * 2); o.stroke();
  o.fillStyle = '#F0B83A'; o.font = `600 ${hi ? 42 : 25}px Mukta`; o.textAlign = 'center'; o.textBaseline = 'middle'; o.fillText(hi ? 'महाभारत' : 'MAHABHARATA', 0, 4); o.restore();
}
