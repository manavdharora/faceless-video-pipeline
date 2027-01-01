// Long-form engine (1920x1080). draw(t) renders film time t as a pure function of t.
// ?lang=en|hi picks data/lines_<lang>.json (narration clock) and the board/caption language.
// window.OP is the API tools/capture.mjs drives: ready, bootError, duration(), draw(t), frame(t, q), shots(), cues(), captions().
import { PW, PH, clamp, eio } from './core/puppet.js';
import { buildShots } from './shots.js';

const cv = document.getElementById('cv'), ctx = cv.getContext('2d');
const OP = (window.OP = { ready: false });
const OFF = document.createElement('canvas'); OFF.width = PW; OFF.height = PH; const octx = OFF.getContext('2d');
const LANG = new URLSearchParams(location.search).get('lang') || 'en';

function draw(t) {
  const S = OP._shots, dur = OP._dur; t = clamp(t, 0, dur - 1e-4);
  let i = S.length - 1; while (i > 0 && S[i].at > t) i--;
  const sh = S[i], end = i < S.length - 1 ? S[i + 1].at : dur, d = end - sh.at, lt = t - sh.at;
  const render = (g, s, lt2, d2) => {
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.filter = 'none'; g.letterSpacing = '0px';
    const z = 1 + (s.zoom ?? 0.03) * eio(clamp(lt2 / d2)), [cx, cy] = s.cam || [PW / 2, PH / 2];
    g.save(); g.translate(cx, cy); g.scale(z, z); g.translate(-cx, -cy); s.draw(g, lt2, d2, t); g.restore();
  };
  const XF = sh.xf ?? 0.6;
  if (i > 0 && lt < XF) {
    const pv = S[i - 1]; render(ctx, pv, sh.at - pv.at + lt, sh.at - pv.at);
    octx.clearRect(0, 0, PW, PH); render(octx, sh, lt, d);
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = eio(lt / XF); ctx.drawImage(OFF, 0, 0); ctx.globalAlpha = 1;
  } else render(ctx, sh, lt, d);
  const fade = Math.min(clamp(t / 0.8), clamp((dur - t) / 1.5));
  if (fade < 1) { ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = '#000'; ctx.globalAlpha = 1 - fade; ctx.fillRect(0, 0, PW, PH); ctx.globalAlpha = 1; }
}

(async () => {
  try {
    await document.fonts.load('600 40px Cinzel'); await document.fonts.load('700 24px Caladea'); await document.fonts.load('400 40px "Tiro Devanagari Hindi"', 'क');
    const lines = await (await fetch(`data/lines_${LANG}.json`, { cache: 'no-store' })).json();
    const { shots, cues } = buildShots(lines, LANG);
    shots.sort((a, b) => a.at - b.at);
    Object.assign(OP, {
      _shots: shots, _dur: lines.duration, lang: LANG, duration: () => lines.duration, draw,
      frame: (t, q = 0.92) => { draw(t); return cv.toDataURL('image/jpeg', q); },
      shots: () => shots.map((s, i) => ({ id: s.id, at: +s.at.toFixed(3), end: +(i < shots.length - 1 ? shots[i + 1].at : lines.duration).toFixed(3), note: s.note || '' })),
      cues: () => cues.slice().sort((a, b) => a.t - b.t), captions: () => [], ready: true,
    });
    const q = new URLSearchParams(location.search);
    if (!q.has('capture')) {
      if (q.has('t')) draw(+q.get('t'));
      else {
        const audio = new Audio(`renders/audio_${LANG}.wav`); let t0 = null;
        const btn = document.getElementById('play'); btn.hidden = false;
        btn.onclick = () => { btn.hidden = true; t0 = performance.now(); audio.currentTime = 0; audio.play().catch(() => {}); };
        const loop = (now) => { const t = t0 == null ? 0 : (now - t0) / 1000; draw(t); if (t0 != null && t > lines.duration) { t0 = null; btn.hidden = false; } requestAnimationFrame(loop); };
        requestAnimationFrame(loop);
      }
    }
  } catch (e) { OP.bootError = String((e && e.stack) || e); console.error(e); }
})();
