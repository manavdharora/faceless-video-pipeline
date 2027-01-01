// Tech ki Tapri ep11b "Scam mein paise gaye? RBI 85% wapas". OP.seek(t) renders film time t: GSAP timeline -> presenter canvas -> Tapri cam (small
// window) -> topic world (big frame: the tapri sets of scenes11.js) -> overlay (handle, captions, fade). Capture = seek + screenshot
// (tools/capture.mjs SHOT). Timing comes from data/lines.json + words.json + mouth.json (placeholder from tools/fake_timing_tapri.py
// until the real voice lands; every beat is anchored on a caption word, so the cut re-times itself).
import { W, H, setCtx, clamp } from './lib.js';
import { T, loadTiming } from './timing.js';
import { buildCaptions, drawCaption, captionList, CAP } from './captions.js';
import * as M from './media.js';
import * as WD from './world.js';
import * as CAM from './cam.js';
import * as PR from './presenter.js';
import { build, camState, CUES, SHOTS, CBOX, anchors } from './timeline.js';
import * as S11 from './scenes11.js';

const OP = (window.OP = { ready: false }); window.WD = WD;
let DUR = 15.4, DROP = 1e9;
const ov = document.getElementById('ov').getContext('2d');
const VC = document.createElement('canvas'); VC.width = 64; VC.height = 128;     // the template's phone screen (unused in ep11)
const WORLD = document.getElementById('world');
let tl = null, SCRIPT = null, GR = null; const TM = {};

function grainSetup() {
  const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'), d = g.createImageData(256, 256);
  for (let i = 0; i < d.data.length; i += 4) { const n = Math.abs((Math.sin(i * 12.9898) * 43758.5453) % 1) * 255; d.data[i] = d.data[i + 1] = d.data[i + 2] = n; d.data[i + 3] = 255; }
  g.putImageData(d, 0, 0); const el = document.getElementById('grain'); el.style.backgroundImage = `url(${c.toDataURL()})`; return el;
}
function overlay(t) {
  ov.setTransform(1, 0, 0, 1, 0, 0); ov.clearRect(0, 0, W, H);
  const band = ov.createLinearGradient(0, 1500, 0, 1820); band.addColorStop(0, 'rgba(14,11,8,0)'); band.addColorStop(0.4, 'rgba(14,11,8,0.6)'); band.addColorStop(1, 'rgba(14,11,8,0.15)'); ov.fillStyle = band; ov.fillRect(0, 1500, W, 320);
  // only the series handle, small, sentence case, inside the top safe margin (no REC / timecode / tag pill)
  ov.save(); ov.font = '700 30px Baloo'; ov.textAlign = 'left'; ov.fillStyle = 'rgba(246,231,207,0.62)'; ov.fillText('@techkitapri', 64, 120); ov.restore();
  drawCaption(t);
  const fade = clamp((DUR - t) / 1.2); if (fade < 1) { ov.fillStyle = `rgba(0,0,0,${1 - fade})`; ov.fillRect(0, 0, W, H); }
}
async function seek(t) {
  t = clamp(t, 0, DUR - 1e-4);
  await M.prepare(t);
  tl.time(Math.max(t, 1e-4), false);   // GSAP 3.15 skips zero-time sets on a paused seek to exactly 0
  if (CBOX.el) CBOX.el.textContent = CBOX.msg.slice(0, Math.round(CBOX.TY.i));
  const k = t > DROP ? S11.kickAt(t) : 0; WORLD.style.transform = `scale(${1 + 0.018 * k})`;   // the frame breathes on the song's kicks after the drop
  PR.draw(t); CAM.render(t, camState); WD.render(t); overlay(t);
  const f = Math.floor(t * 30); GR.style.backgroundPosition = `${(f * 73) % 256}px ${(f * 151) % 256}px`;
}

(async () => {
  try {
    for (const f of ['700 60px Kalam', '400 60px Kalam', '800 60px Baloo', '700 60px Baloo', '600 40px JBM', '700 40px JBM', '500 40px JBM']) await document.fonts.load(f);
    await document.fonts.load('800 60px Baloo', 'टेक');
    SCRIPT = await (await fetch('script.json', { cache: 'no-store' })).json();
    await loadTiming();
    const mouth = await (await fetch('data/mouth.json', { cache: 'no-store' })).json();
    const env = await fetch('data/outro_env.json', { cache: 'no-store' }).then((r) => (r.ok ? r.json() : null)).catch(() => null);
    DUR = T.dur; DROP = T.lines[T.lines.length - 1].end;
    M.image('coverwide', 'media/thank_god_art.jpg'); M.image('coversq', 'media/thank_god_sq.jpg');
    await M.allReady();
    setCtx(ov); CAP.y = 1585; CAP.maxW = 900; CAP.until = DUR - 0.02; buildCaptions(SCRIPT);   // captions above the bottom 15 % UI zone
    const A = anchors(SCRIPT, T.words, T.lines);
    const beats = captionList().flatMap((c) => c.words.filter((w) => w.hi).map((w) => w.s));
    PR.setup({ script: SCRIPT, lines: { lines: T.lines }, mouth, beats,
      extra: [[A(0, '40-hazaar') - 0.3, 'pointUp'], [A(1, '85-percent') - 0.25, 'count'], [A(2, '5-din') - 0.25, 'count'], [A(3, '1930') - 0.25, 'pointUp'], [A(6, '1930') - 0.25, 'pointUp']] });
    WD.init(document.getElementById('gl'), VC);
    CAM.init(document.getElementById('cam'), PR.PC);
    GR = grainSetup();
    Object.assign(WD.state, S11.S11);                               // scene keys exist before the timeline tweens them
    tl = build({ words: T.words, lines: { lines: T.lines }, DUR, script: SCRIPT, TM });   // fills TM (dust times, outro end) before the scenes read it
    S11.init(TM); S11.setEnv(env); window.TM_EP11 = TM;
    WD.setSeek((x) => tl.time(x, false));
    Object.assign(OP, { duration: () => DUR, seek, draw: seek, frame: async (t) => { await seek(t); return null; }, shots: () => SHOTS.slice(),
      captions: () => captionList().map((c) => ({ s: c.s, e: c.e, text: c.words.map((w) => w.txt).join(' ') })), cues: () => CUES.slice().sort((a, b) => a.t - b.t), ready: true });
    const q = new URLSearchParams(location.search);
    if (!q.has('capture')) {
      if (q.has('t')) await seek(+q.get('t'));
      else {
        const audio = new Audio('data/mix.wav'); let t0 = null, busy = false; const btn = document.getElementById('play'); btn.hidden = false; await seek(0);
        btn.onclick = () => { btn.hidden = true; t0 = performance.now(); audio.currentTime = 0; audio.play().catch(() => {}); };
        const loop = async (now) => { if (t0 != null && !busy) { busy = true; const tt = (now - t0) / 1000; await seek(tt); busy = false; if (tt > DUR) { t0 = null; btn.hidden = false; audio.pause(); } } requestAnimationFrame(loop); };
        requestAnimationFrame(loop);
      }
    }
  } catch (e) { OP.bootError = String((e && e.stack) || e); console.error(e); }
})();
