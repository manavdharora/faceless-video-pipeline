// Tech ki Tapri episode engine. draw(t) renders film time t (pure function of t).
// Layers: tapri set (bg) -> shot content on the menu board (crossfaded) -> avatar + counter -> chrome -> captions -> end card.
// window.OP is the API tools/capture.mjs drives: ready, bootError, duration(), draw(t), frame(t, q), cues(), shots().
import { W, H, setCtx, ctx, clamp } from './core/lib.js';
import { T, loadTiming } from './core/timing.js';
import { buildCaptions, drawCaption, captionList, CAP } from './core/captions.js';
import { buildShots } from './shots.js';
import * as K from './core/tapri.js';
import * as M from './core/media.js';

const cv = document.getElementById('cv');
setCtx(cv.getContext('2d'));
const OP = (window.OP = { ready: false });
const OFF = document.createElement('canvas'); OFF.width = W; OFF.height = H; const OFFX = OFF.getContext('2d');
let MOUTH = null, SCRIPT = null, END = 0;

function mouthAt(t) {                                     // loudness -> mouth shape, with a little variety
  if (!MOUTH) return 0;
  const v = MOUTH.v[Math.min(MOUTH.v.length - 1, Math.max(0, Math.round(t * MOUTH.fps)))] || 0;
  if (v < 0.12) return 0;
  const f = Math.floor(t * 9) % 3;
  return v > 0.55 ? (f === 0 ? 3 : 1) : f === 2 ? 2 : 1;
}
const lineAt = (t) => { let i = 0; for (let k = 0; k < T.lines.length; k++) if (t >= T.lines[k].start - 0.15) i = k; return i; };

function draw(t) {
  t = clamp(t, 0, T.dur - 1e-4);
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1;
  K.tapriSet(ctx, W, H, t);
  const S = OP._shots; let i = S.length - 1; while (i > 0 && S[i].at > t) i--;
  const sh = S[i], end = i < S.length - 1 ? S[i + 1].at : END, d = Math.max(0.01, end - sh.at), lt = t - sh.at;
  const XF = 0.3;
  if (t < END) {
    if (i > 0 && lt < XF) {
      const pv = S[i - 1], pd = sh.at - pv.at; pv.draw(pd + lt, pd, t);
      OFFX.setTransform(1, 0, 0, 1, 0, 0); OFFX.clearRect(0, 0, W, H); const keep = ctx; setCtx(OFFX); sh.draw(lt, d, t); setCtx(keep);
      ctx.globalAlpha = lt / XF; ctx.drawImage(OFF, 0, 0); ctx.globalAlpha = 1;
    } else sh.draw(lt, d, t);
  }
  // full-bleed footage (retention playbook rule 1: the whole frame moves from frame 0). A shot may define
  // fullbleed(t) -> { id, a, credit, head }: footage covers 1080x1920, presenter shrinks to a corner cut-in, header pinned on top.
  const fb = t < END && sh.fullbleed ? sh.fullbleed(t) : null, fa = fb ? clamp(fb.a ?? 1) : 0;
  if (fa > 0) {
    const z = 1 + (fb.push ?? 0.04) * (t - sh.at);                                      // slow push-in: the camera keeps moving
    ctx.save(); ctx.globalAlpha = fa; M.draw(ctx, fb.id, W / 2 - (W * z) / 2, H / 2 - (H * z) / 2, W * z, H * z, { fit: 'cover' });
    const band = ctx.createLinearGradient(0, CAP.y - 190, 0, CAP.y + 190);
    band.addColorStop(0, 'rgba(14,10,8,0)'); band.addColorStop(0.5, 'rgba(14,10,8,.55)'); band.addColorStop(1, 'rgba(14,10,8,0)');
    ctx.fillStyle = band; ctx.fillRect(0, CAP.y - 190, W, 380);
    const top = ctx.createLinearGradient(0, 0, 0, 420); top.addColorStop(0, 'rgba(14,10,8,.75)'); top.addColorStop(1, 'rgba(14,10,8,0)');
    ctx.fillStyle = top; ctx.fillRect(0, 0, W, 420); ctx.restore();
    if (fb.head) K.txt(ctx, fb.head, W / 2, 330, { size: 80, color: K.P.cream, alpha: fa });
    if (fb.credit) K.txt(ctx, fb.credit, W - 40, CAP.y + 230, { size: 20, font: 'JBM', weight: 600, color: 'rgba(246,231,207,.8)', align: 'right', alpha: fa });
  }
  if (t < END && sh.over) sh.over(t, fa);                   // overlays drawn on top of full-bleed footage (stars, checklists, stamps)
  // end card: logo + wordmark + follow ask (over the jingle)
  if (t >= END && SCRIPT.end_card) {
    const k = clamp((t - END) / 0.35);
    ctx.save(); ctx.globalAlpha = k; ctx.fillStyle = 'rgba(14,10,8,0.82)'; ctx.fillRect(0, 0, W, H);
    K.logo(ctx, W / 2, 430, 210 * K.pop(k)); K.wordmark(ctx, W / 2, 770, 104, 'center');
    K.txt(ctx, 'Follow karo, aisi aur tech kahaniyon ke liye', W / 2, 960, { size: 44, color: K.P.chai });
    K.txt(ctx, '@techkitapri.exe', W / 2, 1030, { size: 38, font: 'JBM', weight: 600 });
    ctx.restore();
  }
  // presenter behind the counter
  const li = lineAt(t), ln = SCRIPT.lines[li] || {};
  const pose = t >= END ? 'wave' : ln.pose || 'explain';
  const talking = t < END && t >= T.lines[li].start && t <= T.lines[li].end;
  const ax = W / 2 - 30 + fa * (W - 200 - (W / 2 - 30)), ay = H - 250 + fa * 130, as = 0.86 - fa * 0.42;   // full-bleed: corner cut-in
  K.avatar(ctx, ax, ay, as, { pose, mouth: talking ? mouthAt(t) : t >= END ? 3 : 0, eyes: t >= END ? 'happy' : (Math.floor(t * 10) % 37 === 0 ? 'happy' : 'open'), t });
  if (fa < 1) { ctx.save(); ctx.globalAlpha = 1 - fa; K.counter(ctx, W, H, t); ctx.restore(); }
  // chrome: handle, one progress segment per line, section tag
  if (t < END) {
    const segK = clamp((t - T.lines[li].start) / Math.max(0.1, T.lines[li].end - T.lines[li].start));
    K.chrome(ctx, W, { seg: li, segs: T.lines.length, segK, tag: ln.tag || '' });
    K.logo(ctx, W - 110, H - 110, 70);
  }
  drawCaption(t);
  // fade from / to black
  const fade = clamp((T.dur - t) / 0.4);                  // ep03: no fade-in from black (first frame must be a full picture); fade out only
  if (fade < 1) { ctx.fillStyle = '#000'; ctx.globalAlpha = 1 - fade; ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1; }
}

(async () => {
  try {
    await document.fonts.load('800 60px Baloo'); await document.fonts.load('800 60px Baloo', 'टेक'); await document.fonts.load('600 40px JBM');
    const script = await (await fetch('script.json', { cache: 'no-store' })).json(); SCRIPT = script;
    await loadTiming();
    try { MOUTH = await (await fetch('data/mouth.json', { cache: 'no-store' })).json(); } catch { MOUTH = null; }
    END = script.outro_song ? T.dur - 0.02 : T.lines[T.lines.length - 1].end + 0.8;   // song outro runs to the end; else 0.8 s hold, then a short end card
    buildCaptions(script); CAP.until = END;
    const { shots, cues } = buildShots(script);
    shots.sort((a, b) => a.at - b.at);
    OP._shots = shots; OP.script = script;
    OP.duration = () => T.dur;
    OP.draw = draw;
    await M.allReady();
    OP.frame = async (t, q = 0.92) => { await M.prepare(t); draw(t); return cv.toDataURL('image/jpeg', q); };   // seeks on-screen clips first (frame-exact)
    OP.shots = () => shots.map((s, i) => ({ id: s.id, at: +s.at.toFixed(3), end: +(i < shots.length - 1 ? shots[i + 1].at : END).toFixed(3), note: s.note || '' }));
    OP.captions = () => captionList().map((c) => ({ s: +c.s.toFixed(3), e: +c.e.toFixed(3), text: c.words.map((w) => (w.hi ? '*' : '') + w.txt).join(' ') }));
    OP.cues = () => cues.slice().sort((a, b) => a.t - b.t);
    OP.mediaState = M.state;
    OP.ready = true;
    const q = new URLSearchParams(location.search);
    if (!q.has('capture')) {
      if (q.has('t')) M.prepare(+q.get('t')).then(() => draw(+q.get('t')));
      else {
        const audio = new Audio('data/mix.wav'); let t0 = null; const btn = document.getElementById('play'); btn.hidden = false;
        btn.onclick = () => { btn.hidden = true; t0 = performance.now(); audio.currentTime = 0; audio.play().catch(() => {}); };
        const loop = (now) => { const tt = t0 == null ? 0 : (now - t0) / 1000; M.prepare(t0 == null ? 0 : tt); draw(t0 == null ? 0 : tt); if (t0 != null && tt > T.dur) { t0 = null; btn.hidden = false; } requestAnimationFrame(loop); };
        requestAnimationFrame(loop);
      }
    }
  } catch (e) { OP.bootError = String(e && e.stack || e); console.error(e); }
})();
