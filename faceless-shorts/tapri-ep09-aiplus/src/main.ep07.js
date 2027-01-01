// Tech ki Tapri v2 (topic-first style test). OP.seek(t) renders film time t: seek clips -> GSAP timeline -> presenter canvas ->
// Tapri cam (small window) -> topic world (big frame) -> overlay. Capture = seek + screenshot (tools/capture.mjs SHOT).
import { W, H, setCtx, clamp } from './lib.js';
import { T, loadTiming } from './timing.js';
import { buildCaptions, drawCaption, captionList, CAP } from './captions.js';
import * as K from './tapri.js';
import * as M from './media.js';
import * as WD from './world.js';
import * as CAM from './cam.js';
import * as PR from './presenter.js';
import { build, camState, CUES } from './timeline.js';
import * as S2 from './scenes2.js';

const OP = (window.OP = { ready: false });
let DUR = 15.4;
const ov = document.getElementById('ov').getContext('2d');
const VC = document.createElement('canvas'); VC.width = 540; VC.height = 1190; const vx = VC.getContext('2d');   // the phone's screen
let tl = null, SCRIPT = null, GR = null;

function grainSetup() {
  const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'), d = g.createImageData(256, 256);
  for (let i = 0; i < d.data.length; i += 4) { const n = Math.abs((Math.sin(i * 12.9898) * 43758.5453) % 1) * 255; d.data[i] = d.data[i + 1] = d.data[i + 2] = n; d.data[i + 3] = 255; }
  g.putImageData(d, 0, 0); const el = document.getElementById('grain'); el.style.backgroundImage = `url(${c.toDataURL()})`; return el;
}
function reticle(x, y, r, label, sub, col = '#5FE3FF', k = 1) {
  if (k <= 0) return; const g = ov; g.save(); g.globalAlpha = k; g.strokeStyle = col; g.lineWidth = 4; g.shadowColor = col; g.shadowBlur = 12; const L = r * 0.32, rr = r * (1.25 - 0.25 * k);
  for (const [sx, sy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { g.beginPath(); g.moveTo(x + sx * rr, y + sy * (rr - L)); g.lineTo(x + sx * rr, y + sy * rr); g.lineTo(x + sx * (rr - L), y + sy * rr); g.stroke(); }
  g.shadowBlur = 0; g.font = '700 30px JBM'; g.fillStyle = col; g.textAlign = 'left'; g.fillText(label, x - rr, y - rr - 16);
  if (sub) { g.font = '600 24px JBM'; g.fillStyle = 'rgba(246,231,207,0.85)'; g.fillText(sub, x - rr, y + rr + 34); } g.restore();
}
function overlay(t) {
  ov.setTransform(1, 0, 0, 1, 0, 0); ov.clearRect(0, 0, W, H);
  const s = WD.state;
  if (s.phoneO > 0.5 && s.phoneS > 0.9 && t > 1.2) { const [x, y] = WD.project(s.phoneX + 0.2, s.phoneY - 0.4, s.phoneZ); reticle(x, y, 330, 'REDMI A7 PRO 5G', s.screenRed > 0.5 ? 'PRICE ▲ +18.75%' : 'SCANNING PRICE…', s.screenRed > 0.5 ? '#FF5A4A' : '#5FE3FF', clamp((t - 1.2) / 0.3)); }
  if (s.orbO > 0.5 && s.pcbO > 0.5) { const [x, y] = WD.project(s.orbX, s.orbY, s.orbZ); reticle(x, y, 120 + 60 * s.orbS, 'AI SERVER', 'MEMORY: HUNGRY', '#5FE3FF', clamp((s.orbO - 0.5) * 2)); }
  if (s.ramO > 0.5 && s.pcbO > 0.5) { const [x, y] = WD.project(...WD.RAM_POS); reticle(x, y, 170, s.bite > 0 ? 'RAM ▼ ' + Math.round(12 - 9 * s.bite) + ' GB' : 'LPDDR5X · 12 GB', s.bite > 0 ? 'EATEN BY AI' : 'TUMHARI RAM', s.bite > 0 ? '#FF5A4A' : '#8DFF6A', clamp((s.ramO - 0.5) * 2)); }
  const band = ov.createLinearGradient(0, 1480, 0, 1800); band.addColorStop(0, 'rgba(8,6,12,0)'); band.addColorStop(0.45, 'rgba(8,6,12,0.66)'); band.addColorStop(1, 'rgba(8,6,12,0.2)'); ov.fillStyle = band; ov.fillRect(0, 1480, W, 320);
  ov.save(); ov.font = '700 26px JBM'; ov.textAlign = 'left';
  ov.fillStyle = Math.floor(t * 2) % 2 ? '#FF4040' : 'rgba(255,64,64,0.35)'; ov.beginPath(); ov.arc(56, 168, 9, 0, Math.PI * 2); ov.fill();
  ov.fillStyle = 'rgba(246,231,207,0.75)'; ov.fillText('REC · TECH KI TAPRI', 76, 177);
  ov.textAlign = 'right'; const f = Math.floor(t * 30); ov.fillText(`00:00:${String(Math.floor(t)).padStart(2, '0')}:${String(f % 30).padStart(2, '0')}`, W - 50, 177); ov.restore();
  let li = 0; for (let k = 0; k < T.lines.length; k++) if (t >= T.lines[k].start - 0.15) li = k;
  K.chrome(ov, W, { seg: li, segs: T.lines.length, segK: clamp((t - T.lines[li].start) / Math.max(0.1, T.lines[li].end - T.lines[li].start)), tag: SCRIPT.lines[li].tag || '' });
  const cr = s.scrD > 0.5 ? 'FOOTAGE · NVIDIA' : s.scrE > 0.5 || s.scrF > 0.5 ? 'FOOTAGE · MICRON' : s.phoneO > 0.5 && s.phoneS > 0.9 ? 'FOOTAGE · REDMI INDIA' : '';
  if (cr) { ov.save(); ov.font = '600 20px JBM'; ov.fillStyle = 'rgba(246,231,207,0.7)'; ov.textAlign = 'right'; ov.fillText(cr, W - 40, 1150); ov.restore(); }
  if (s.hbmK > 0.95 && s.pkgBack < 0.3) { const [x, y] = WD.project(...S2.GPU_POS); reticle(x, y, 230, 'AI GPU + HBM', '8 LAYERS × 4 STACKS', '#5FE3FF', clamp((s.hbmK - 0.95) * 20)); }
  if (s.shiftK > 0.5 && s.beltO > 0.5) { const [x, y] = WD.project(...S2.GATE_POS); reticle(x, y, 120, 'LINE SWITCH', 'PHONE RAM → AI', '#FF5A4A', clamp((s.shiftK - 0.5) * 2)); }
  drawCaption(t);
  const fade = clamp((DUR - t) / 0.45); if (fade < 1) { ov.fillStyle = `rgba(0,0,0,${1 - fade})`; ov.fillRect(0, 0, W, H); }
}
async function seek(t) {
  t = clamp(t, 0, DUR - 1e-4);
  await M.prepare(t);
  tl.time(t, false);
  vx.fillStyle = '#000'; vx.fillRect(0, 0, VC.width, VC.height); M.draw(vx, 'ph', 0, 0, VC.width, VC.height, { fit: 'cover' });
  PR.draw(t); CAM.render(t, camState); WD.render(t); overlay(t);
  const f = Math.floor(t * 30); GR.style.backgroundPosition = `${(f * 73) % 256}px ${(f * 151) % 256}px`;
}

(async () => {
  try {
    for (const f of ['800 60px Baloo', '600 40px JBM', '400 60px Bungee', '400 60px BungeeInline', '400 60px BungeeShade']) await document.fonts.load(f);
    await document.fonts.load('800 60px Baloo', 'टेक');
    SCRIPT = await (await fetch('script.json', { cache: 'no-store' })).json();
    await loadTiming();
    const mouth = await (await fetch('data/mouth.json', { cache: 'no-store' })).json();
    DUR = T.dur;
    const LS = (i) => T.lines[i].start, wt = (i, n) => T.words.filter((w) => w.line === i)[n].s;
    M.clip('ph', 'media/phone.mp4', { at: 0, len: 6, from: 0, rate: 0.8 });
    M.clip('gp', 'media/gpu.mp4', { at: LS(3) - 0.2, len: 7.6, from: 0, rate: 0.55 });
    M.clip('wf', 'media/wafer.mp4', { at: LS(4) - 0.2, len: 4.4, from: 0, rate: 0.85 });
    M.clip('cv', 'media/conveyor.mp4', { at: wt(4, 15) - 0.1, len: 2.4, from: 0, rate: 0.9 });
    M.clip('md', 'media/modules.mp4', { at: LS(5) - 0.2, len: 4.4, from: 0, rate: 0.85 });
    M.image('cover', SCRIPT.outro_song?.cover || 'media/mehsoos_cover.jpg');
    setCtx(ov); CAP.y = 1640; CAP.until = DUR - 0.02; buildCaptions(SCRIPT);
    const beats = captionList().flatMap((c) => c.words.filter((w) => w.hi).map((w) => w.s));
    const ws2 = T.words.filter((w) => w.line === 2);
    PR.setup({ script: SCRIPT, lines: { lines: T.lines }, mouth, beats, extra: [[ws2[6].s - 0.3, 'pointUp'], [ws2[9].s - 0.1, 'shock']] });
    WD.init(document.getElementById('gl'), VC);
    CAM.init(document.getElementById('cam'), PR.PC);
    S2.init({ tShift: wt(4, 19) - 0.05, tCv: wt(4, 15) - 0.1, drop: T.lines[7].end });
    GR = grainSetup();
    tl = build({ words: T.words, lines: { lines: T.lines }, DUR });
    WD.setSeek((x) => tl.time(x, false));
    await M.allReady();
    Object.assign(OP, { duration: () => DUR, seek, draw: seek, frame: async (t) => { await seek(t); return null; }, shots: () => [], captions: () => [], cues: () => CUES.slice().sort((a, b) => a.t - b.t), ready: true });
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
