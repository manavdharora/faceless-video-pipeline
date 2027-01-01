// Itihas Untold daily Shorts engine (1080x1920). ?lang=hi|en. Data: <lang>/script.json, <lang>/data/lines.json, <lang>/data/words.json.
// One shot list (src/shots.js) serves both languages: shots are placed on line keys and caption-word anchors.
import { PW, PH, clamp, eio } from './core/puppet.js';
import * as M from './core/media.js';
import { buildCaptions, drawCaptions, captionList } from './captions.js';
import { buildShots } from './shots.js';

const cv = document.getElementById('cv'), ctx = cv.getContext('2d');
const OP = (window.OP = { ready: false });
const OFF = document.createElement('canvas'); OFF.width = PW; OFF.height = PH; const octx = OFF.getContext('2d');
const OFF2 = document.createElement('canvas'); OFF2.width = PW; OFF2.height = PH; const octx2 = OFF2.getContext('2d');
const hsh = (i) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
// Scene transitions (Day 5; hyperframes ideas in plain Canvas2D, no ctx.filter). A shot with tr: 'whip'|'leak'|'zoom' blends
// from the previous shot over its xf seconds. a = previous shot's frame, b = this shot's frame, u = 0..1.
const TRANS = {
  whip: (g, a, b, u, t) => {                                          // fast horizontal camera slide + motion streaks
    const e = eio(u), s = Math.sin(Math.PI * u), xa = -e * PW, xb = PW * (1 - e);
    g.fillStyle = '#000'; g.fillRect(0, 0, PW, PH); g.drawImage(a, xa, 0); g.drawImage(b, xb, 0);
    g.globalAlpha = 0.22 * s; for (const k of [1, 2]) { g.drawImage(a, xa + k * 70 * s, 0); g.drawImage(b, xb - k * 70 * s, 0); } g.globalAlpha = 1;
    g.save(); g.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 46; i++) { const y = hsh(i) * PH, L = 260 + hsh(i + 7) * 900, x = ((hsh(i + 3) * 2 - 0.5) * PW - u * 1400 * (0.6 + hsh(i + 9))) % (PW + L);
      const lg = g.createLinearGradient(x, 0, x + L, 0); lg.addColorStop(0, 'rgba(255,230,190,0)'); lg.addColorStop(0.5, `rgba(255,230,190,${0.32 * s})`); lg.addColorStop(1, 'rgba(255,230,190,0)');
      g.fillStyle = lg; g.fillRect(x, y, L, 2 + hsh(i + 5) * 5); }
    g.restore();
  },
  leak: (g, a, b, u, t) => {                                          // crossfade under a warm additive light leak wiping left to right
    g.drawImage(a, 0, 0); g.globalAlpha = eio(clamp(u * 1.15 - 0.05)); g.drawImage(b, 0, 0); g.globalAlpha = 1;
    const s = Math.sin(Math.PI * u), cx = -500 + u * (PW + 1000);
    g.save(); g.globalCompositeOperation = 'lighter'; g.translate(cx, PH / 2); g.rotate(0.32);
    const lg = g.createLinearGradient(-520, 0, 520, 0); lg.addColorStop(0, 'rgba(255,120,40,0)'); lg.addColorStop(0.35, `rgba(255,150,60,${0.2 * s})`);
    lg.addColorStop(0.5, `rgba(255,214,150,${0.3 * s})`); lg.addColorStop(0.65, `rgba(255,150,60,${0.2 * s})`); lg.addColorStop(1, 'rgba(255,120,40,0)');
    g.fillStyle = lg; g.fillRect(-520, -1500, 1040, 3000); g.restore();
    g.save(); g.globalCompositeOperation = 'lighter'; const rg = g.createRadialGradient(cx, 700, 10, cx, 700, 520); rg.addColorStop(0, `rgba(255,226,180,${0.14 * s})`); rg.addColorStop(1, 'rgba(255,180,90,0)');
    g.fillStyle = rg; g.fillRect(cx - 520, 180, 1040, 1040); g.restore();
  },
  zoom: (g, a, b, u, t) => {                                          // cinematic zoom-through: push into the old frame, the new one settles in
    const e = eio(u), s = Math.sin(Math.PI * u), cx = PW / 2, cy = 760;
    const put = (im, z, al) => { g.globalAlpha = al; g.drawImage(im, cx - cx * z, cy - cy * z, PW * z, PH * z); };
    g.fillStyle = '#000'; g.fillRect(0, 0, PW, PH); put(a, 1 + 0.9 * e, 1); put(b, 1.35 - 0.35 * e, clamp(u * 1.6 - 0.25)); g.globalAlpha = 1;
    g.save(); g.globalCompositeOperation = 'lighter'; g.translate(cx, cy);
    for (let i = 0; i < 36; i++) { const ang = hsh(i) * Math.PI * 2, r0 = 160 + hsh(i + 4) * 260 + e * 500, L = 300 + hsh(i + 8) * 500;
      g.strokeStyle = `rgba(255,236,200,${0.3 * s})`; g.lineWidth = 2 + hsh(i + 2) * 4; g.beginPath(); g.moveTo(Math.cos(ang) * r0, Math.sin(ang) * r0); g.lineTo(Math.cos(ang) * (r0 + L), Math.sin(ang) * (r0 + L)); g.stroke(); }
    g.restore();
  },
};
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
  if (i > 0 && lt < XF && sh.tr && TRANS[sh.tr]) {
    const pv = S[i - 1];
    octx2.setTransform(1, 0, 0, 1, 0, 0); octx2.clearRect(0, 0, PW, PH); render(octx2, pv, sh.at - pv.at + lt, sh.at - pv.at);
    octx.setTransform(1, 0, 0, 1, 0, 0); octx.clearRect(0, 0, PW, PH); render(octx, sh, lt, d);
    ctx.setTransform(1, 0, 0, 1, 0, 0); TRANS[sh.tr](ctx, OFF2, OFF, clamp(lt / XF), t);
  } else if (i > 0 && lt < XF) {
    const pv = S[i - 1]; render(ctx, pv, sh.at - pv.at + lt, sh.at - pv.at);
    octx.clearRect(0, 0, PW, PH); render(octx, sh, lt, d);
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = eio(lt / XF); ctx.drawImage(OFF, 0, 0); ctx.globalAlpha = 1;
  } else render(ctx, sh, lt, d);
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
  if (OP._hud) { OP._hud(ctx, t); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; }   // pinned layer (header, series badge): never slides with a transition
  drawCaptions(ctx, t, OP._cap || undefined);
  const fade = OP._loop ? 1 : clamp((dur - t) / 0.5);                 // a looping Short ends on its first frame, not on black
  if (fade < 1) { ctx.fillStyle = '#000'; ctx.globalAlpha = 1 - fade; ctx.fillRect(0, 0, PW, PH); ctx.globalAlpha = 1; }
}

(async () => {
  try {
    await document.fonts.load('600 40px Cinzel'); await document.fonts.load('700 24px Caladea');
    for (const f of ['400 40px "Tiro Devanagari Hindi"', '400 40px "Rozha One"', '600 40px Mukta', '700 40px Mukta']) { await document.fonts.load(f); await document.fonts.load(f, 'रावण'); }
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
    const { shots, cues, cap, hud, loop } = buildShots({ lines, words, script, lang: LANG, ver: VER }); OP._cap = cap; OP._hud = hud; OP._loop = !!loop;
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
