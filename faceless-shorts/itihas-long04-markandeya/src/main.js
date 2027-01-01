// Long-form #4 runner (1920x1080). Shots draw the 2D stage (E.sg) under a camK camera (bang-motion kartun panggung:
// keyframes [t, zoom, x, y], eased, zoom >= 1, edges clamped), then E.render composites with bloom + grade; the HUD canvas
// (#ov) draws cards/labels/titles on top. ?lang=en|hi. OP API for tools/capture.mjs.
import * as E from './engine.js';
import { buildFilm } from './film.js';
const OP = (window.OP = { ready: false });
const Q = new URLSearchParams(location.search), LANG = Q.get('lang') || 'en';
const ov = document.getElementById('ov').getContext('2d');
const OFF = document.createElement('canvas'); OFF.width = 1920; OFF.height = 1080; const og = OFF.getContext('2d');
const BASE = { ...E.look };
let F = null;
const eio = (k) => (k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2), clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
function camAt(k, t) { let j = 0; while (j < k.length - 1 && t > k[j + 1][0]) j++; const a = k[j], b = k[Math.min(j + 1, k.length - 1)], u = b === a ? 0 : eio(clamp((t - a[0]) / Math.max(0.01, b[0] - a[0])));
  return [a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u, a[3] + (b[3] - a[3]) * u]; }
function renderShot(g, s, t) {
  g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
  const [z0, x0, y0] = s.cam ? camAt(s.cam, t) : [1.1, 960, 540], z = Math.max(1, z0 * (1 + 0.006 * Math.sin(t * 0.7)));
  const SX = 960, SY = 540, tx = clamp(x0, SX / z, 1920 - SX / z), ty = clamp(y0, SY / z, 1080 - SY / z), sk = s.shake ? s.shake(t) : 0;
  g.save(); g.translate(SX + sk * Math.sin(t * 83.1), SY + sk * Math.cos(t * 71.3)); g.scale(z, z); g.translate(-tx, -ty); s.draw(g, t - s.at, t); g.restore();
  if (s.over) { g.setTransform(1, 0, 0, 1, 0, 0); s.over(g, t - s.at, t); }
}
function draw(t) {
  const S = F.shots, dur = F.dur; t = clamp(t, 0, dur - 1e-4);
  let i = S.length - 1; while (i > 0 && S[i].at > t) i--;
  const sh = S[i], lt = t - sh.at, XF = sh.xf ?? 0;
  Object.assign(E.look, BASE, F.lookAt ? F.lookAt(t) : {}, sh.look || {}, sh.lookFn ? sh.lookFn(t - sh.at, t) : {});
  const g = E.sg;
  if (i > 0 && XF > 0 && lt < XF) { renderShot(g, S[i - 1], t); og.clearRect(0, 0, 1920, 1080); renderShot(og, sh, t); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = eio(lt / XF); g.drawImage(OFF, 0, 0); g.globalAlpha = 1; }
  else renderShot(g, sh, t);
  /* no fade-in: frame 0 is lit */ const fade = clamp((dur - t) / 1.2); if (fade < 1) E.look.dark = Math.max(E.look.dark, 1 - fade);
  E.render(t);
  ov.setTransform(1, 0, 0, 1, 0, 0); ov.clearRect(0, 0, 1920, 1080); for (const h of F.hud) h(ov, t);
}
(async () => {
  try {
    for (const f of ['400 60px "Rozha One"', '600 40px Mukta', '500 40px Mukta', '400 40px "Tiro Devanagari Hindi"']) { await document.fonts.load(f); await document.fonts.load(f, 'क'); }
    if (Q.has('thumb')) { E.init(document.getElementById('gl')); const T = await import('./thumb.js');
      const d = () => { T.drawThumb(LANG); ov.setTransform(1, 0, 0, 1, 0, 0); ov.clearRect(0, 0, 1920, 1080); T.thumbText(ov, LANG); };
      Object.assign(OP, { duration: () => 3, seek: async () => d(), draw: d, frame: async () => '', shots: () => [], cues: () => [], captions: () => [], ready: true }); if (!Q.has('capture')) d(); return; }
    const lines = await (await fetch(`data/lines_${LANG}.json`, { cache: 'no-store' })).json();
    E.init(document.getElementById('gl'));
    F = buildFilm(lines, LANG); F.shots.sort((a, b) => a.at - b.at);
    Object.assign(OP, { lang: LANG, duration: () => F.dur, seek: async (t) => draw(t), draw, frame: async (t) => { draw(t); return ''; },
      shots: () => F.shots.map((s, i) => ({ id: s.id, at: +s.at.toFixed(3), end: +(i < F.shots.length - 1 ? F.shots[i + 1].at : F.dur).toFixed(3), note: s.note || '' })),
      cues: () => F.cues.slice().sort((a, b) => a.t - b.t), captions: () => [], ready: true });
    if (!Q.has('capture')) {
      if (Q.has('t')) draw(+Q.get('t'));
      else { const audio = new Audio(`renders/audio_${LANG}.wav`); let t0 = null; document.body.addEventListener('click', () => { t0 = performance.now(); audio.currentTime = 0; audio.play().catch(() => {}); });
        const loop = (now) => { draw(t0 == null ? 0 : (now - t0) / 1000); requestAnimationFrame(loop); }; requestAnimationFrame(loop); }
    }
  } catch (e) { OP.bootError = String((e && e.stack) || e); console.error(e); }
})();
