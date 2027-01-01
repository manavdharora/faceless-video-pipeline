// Itihas Untold daily Shorts engine (1080x1920). ?lang=hi|en. Data: <lang>/script.json, <lang>/data/lines.json, <lang>/data/words.json.
// One shot list (src/shots.js) serves both languages: shots are placed on line keys and caption-word anchors.
import { PW, PH, clamp, eio } from './core/puppet.js';
import * as M from './core/media.js';
import { buildCaptions, drawCaptions, captionList } from './captions.js';
import { buildShots } from './shots.js';

const cv = document.getElementById('cv'), ctx = cv.getContext('2d');
const OP = (window.OP = { ready: false });
const OFF = document.createElement('canvas'); OFF.width = PW; OFF.height = PH; const octx = OFF.getContext('2d');
const LANG = new URLSearchParams(location.search).get('lang') || 'hi';
const VER = new URLSearchParams(location.search).get('v') || 'clip';   // Day 2: clip (real TV serial clip) | rec (our recreation)

function draw(t) {
  const S = OP._shots, dur = OP._dur; t = clamp(t, 0, dur - 1e-4);
  let i = S.length - 1; while (i > 0 && S[i].at > t) i--;
  const sh = S[i], end = i < S.length - 1 ? S[i + 1].at : dur, d = end - sh.at, lt = t - sh.at;
  const render = (g, s, lt2, d2) => {
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.filter = 'none'; g.letterSpacing = '0px';
    const sk = s.shake ? s.shake(t) : 0;                                   // screen shake (mountain, roar): deterministic for frame-exact capture
    if (s.camK) {
      // bang-motion "kartun panggung" camera: keyframes [t, zoom, x, y] (absolute film time), eased between, zoom 1.08–1.95
      // (never wide); the target point is framed at screen (540, 760) and clamped so the stage edges never show.
      const k = s.camK; let j = 0; while (j < k.length - 1 && t > k[j + 1][0]) j++;
      const a = k[j], b = k[Math.min(j + 1, k.length - 1)], u = b === a ? 0 : eio(clamp((t - a[0]) / Math.max(0.01, b[0] - a[0])));
      const z = a[1] + (b[1] - a[1]) * u, SX = PW / 2, SY = 760;
      const tx = clamp(a[2] + (b[2] - a[2]) * u, SX / z, PW - (PW - SX) / z), ty = clamp(a[3] + (b[3] - a[3]) * u, SY / z, PH - (PH - SY) / z);
      g.save(); g.translate(SX + sk * Math.sin(t * 83.1), SY + sk * Math.cos(t * 71.3)); g.scale(z, z); g.translate(-tx, -ty); s.draw(g, lt2, d2, t); g.restore();
    } else {
      const z = 1 + (s.zoom ?? 0.05) * eio(clamp(lt2 / d2)), [cx, cy] = s.cam || [PW / 2, 900];
      g.save(); g.translate(cx + sk * Math.sin(t * 83.1), cy + sk * Math.cos(t * 71.3)); g.scale(z, z); g.translate(-cx, -cy); s.draw(g, lt2, d2, t); g.restore();
    }
    if (s.over) { g.setTransform(1, 0, 0, 1, 0, 0); s.over(g, lt2, d2, t); }          // unzoomed overlay: boards, cites, pit
  };
  const XF = sh.xf ?? 0.25;
  if (i > 0 && lt < XF) {
    const pv = S[i - 1]; render(ctx, pv, sh.at - pv.at + lt, sh.at - pv.at);
    octx.clearRect(0, 0, PW, PH); render(octx, sh, lt, d);
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = eio(lt / XF); ctx.drawImage(OFF, 0, 0); ctx.globalAlpha = 1;
  } else render(ctx, sh, lt, d);
  ctx.setTransform(1, 0, 0, 1, 0, 0); drawCaptions(ctx, t, OP._cap || undefined);
  const fade = clamp((dur - t) / 0.5);
  if (fade < 1) { ctx.fillStyle = '#000'; ctx.globalAlpha = 1 - fade; ctx.fillRect(0, 0, PW, PH); ctx.globalAlpha = 1; }
}

(async () => {
  try {
    await document.fonts.load('600 40px Cinzel'); await document.fonts.load('700 24px Caladea');
    const Q = new URLSearchParams(location.search);
    if (Q.has('sheet')) {                                              // model sheets (src/sheet.js): no episode data needed
      await document.fonts.load('400 40px "Tiro Devanagari Hindi"');
      const { drawSheet } = await import('./sheet.js'); const kind = Q.get('sheet'), sd = (t) => drawSheet(ctx, kind, Q, t);
      Object.assign(OP, { duration: () => 10, draw: sd, frame: async (t, q = 0.92) => { sd(t); return cv.toDataURL('image/jpeg', q); }, shots: () => [], captions: () => [], cues: () => [], ready: true });
      if (!Q.has('capture')) sd(+(Q.get('t') || 1.3));
      return;
    }
    const get = async (f) => { const r = await fetch(f, { cache: 'no-store' }); if (!r.ok) throw new Error('missing ' + f); return r.json(); };
    const script = await get(`${LANG}/script.json`), lines = await get(`${LANG}/data/lines.json`), words = await get(`${LANG}/data/words.json`);
    lines.lines.forEach((l, i) => (l.key = script.lines[i].key));
    buildCaptions(script, lines, words);
    const { shots, cues, cap } = buildShots({ lines, words, script, lang: LANG, ver: VER }); OP._cap = cap;
    shots.sort((a, b) => a.at - b.at);
    await M.allReady();
    Object.assign(OP, {
      _shots: shots, _dur: lines.duration, duration: () => lines.duration, draw,
      frame: async (t, q = 0.92) => { await M.prepare(t); draw(t); return cv.toDataURL('image/jpeg', q); },
      shots: () => shots.map((s, i) => ({ id: s.id, at: +s.at.toFixed(3), end: +(i < shots.length - 1 ? shots[i + 1].at : lines.duration).toFixed(3), note: s.note || '' })),
      cues: () => cues, captions: captionList, mediaState: M.state, ready: true,
    });
    const q = new URLSearchParams(location.search);
    if (!q.has('capture')) {
      if (q.has('t')) { await M.prepare(+q.get('t')); draw(+q.get('t')); }
      else {
        const audio = new Audio(`${LANG}/data/mix.wav`); let t0 = null;
        const btn = document.getElementById('play'); btn.hidden = false;
        btn.onclick = () => { btn.hidden = true; t0 = performance.now(); audio.currentTime = 0; audio.play().catch(() => {}); };
        const loop = async (now) => { const t = t0 == null ? 0 : (now - t0) / 1000; await M.prepare(t); draw(t); if (t0 != null && t > lines.duration) { t0 = null; btn.hidden = false; } requestAnimationFrame(loop); };
        requestAnimationFrame(loop);
      }
    }
  } catch (e) { OP.bootError = String((e && e.stack) || e); console.error(e); }
})();
