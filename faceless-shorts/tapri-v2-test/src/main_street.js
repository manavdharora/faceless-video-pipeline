// Tech ki Tapri v2 (style test). OP.seek(t) renders film time t: GSAP timeline -> presenter canvas -> 3D world -> overlay.
// Capture = seek + screenshot (tools/capture.mjs "shot" frames), so DOM type, WebGL and canvas layers composite exactly.
import { W, H, setCtx, ctx, clamp } from './lib.js';
import { T, loadTiming } from './timing.js';
import { buildCaptions, drawCaption, captionList, CAP } from './captions.js';
import * as K from './tapri.js';
import * as WD from './world.js';
import * as PR from './presenter.js';
import { build } from './timeline.js';

const OP = (window.OP = { ready: false });
const DUR = 15.4;
const ov = document.getElementById('ov').getContext('2d');
let tl = null, SCRIPT = null;

function grainSetup() {                                              // a film-grain tile; its offset jumps every frame (deterministic)
  const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'), d = g.createImageData(256, 256);
  for (let i = 0; i < d.data.length; i += 4) { const v = (Math.sin(i * 12.9898) * 43758.5453) % 1; const n = Math.abs(v) * 255; d.data[i] = d.data[i + 1] = d.data[i + 2] = n; d.data[i + 3] = 255; }
  g.putImageData(d, 0, 0); const el = document.getElementById('grain'); el.style.backgroundImage = `url(${c.toDataURL()})`; return el;
}
let GR = null;
function reticle(x, y, r, label, sub, col = '#5FE3FF', k = 1) {      // targeting brackets locked onto a 3D object
  if (k <= 0) return; const g = ov; g.save(); g.globalAlpha = k; g.strokeStyle = col; g.lineWidth = 4; g.shadowColor = col; g.shadowBlur = 12; const L = r * 0.32, rr = r * (1.25 - 0.25 * k);
  for (const [sx, sy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { g.beginPath(); g.moveTo(x + sx * rr, y + sy * (rr - L)); g.lineTo(x + sx * rr, y + sy * rr); g.lineTo(x + sx * (rr - L), y + sy * rr); g.stroke(); }
  g.shadowBlur = 0; g.font = '700 30px JBM'; g.fillStyle = col; g.textAlign = 'left'; g.fillText(label, x - rr, y - rr - 16);
  if (sub) { g.font = '600 24px JBM'; g.fillStyle = 'rgba(246,231,207,0.85)'; g.fillText(sub, x - rr, y + rr + 34); } g.restore();
}
function overlay(t) {
  ov.setTransform(1, 0, 0, 1, 0, 0); ov.clearRect(0, 0, W, H);
  const s = WD.state;
  // reticles that track the 3D props
  if (s.phoneO > 0.6 && t < 4.6) { const [x, y] = WD.project(s.phoneX, s.phoneY, s.phoneZ); reticle(x, y, 300, 'REDMI A7 PRO 5G', 'SCAN: PRICE ▲', '#5FE3FF', clamp((t - 1.3) / 0.3) * clamp((4.5 - t) / 0.2)); }
  if (s.orbO > 0.5) { const [x, y] = WD.project(s.orbX, s.orbY, s.orbZ); reticle(x, y, 190, 'AI MODEL', 'MEMORY: HUNGRY', '#5FE3FF', clamp((s.orbO - 0.5) * 2)); }
  if (s.ramO > 0.5) { const [x, y] = WD.project(s.ramX, s.ramY, s.ramZ); reticle(x, y, 170, s.bite > 0 ? 'RAM ▼ ' + Math.round(16 - 12 * s.bite) + ' GB' : 'DDR5 · 16 GB', s.bite > 0 ? 'EATEN BY AI' : 'PHONE RAM', s.bite > 0 ? '#FF5A4A' : '#8DFF6A', clamp((s.ramO - 0.5) * 2)); }
  // street-cam readouts
  ov.save(); ov.font = '700 26px JBM'; ov.fillStyle = 'rgba(246,231,207,0.7)'; ov.textAlign = 'left';
  ov.fillStyle = Math.floor(t * 2) % 2 ? '#FF4040' : 'rgba(255,64,64,0.35)'; ov.beginPath(); ov.arc(56, 168, 9, 0, Math.PI * 2); ov.fill();
  ov.fillStyle = 'rgba(246,231,207,0.75)'; ov.fillText('LIVE · TAPRI CAM 01', 76, 177);
  ov.textAlign = 'right'; const f = Math.floor(t * 30); ov.fillText(`00:00:${String(Math.floor(t)).padStart(2, '0')}:${String(f % 30).padStart(2, '0')}`, W - 50, 177);
  ov.textAlign = 'left'; ov.font = '600 22px JBM'; ov.fillStyle = 'rgba(246,231,207,0.55)'; ov.fillText('19.07°N 72.87°E · MUMBAI · 23°C · RAIN', 50, 1836); ov.restore();
  // chrome (handle + progress) and karaoke captions
  let li = 0; for (let k = 0; k < T.lines.length; k++) if (t >= T.lines[k].start - 0.15) li = k;
  const segK = clamp((t - T.lines[li].start) / Math.max(0.1, T.lines[li].end - T.lines[li].start));
  const band = ov.createLinearGradient(0, 1430, 0, 1800); band.addColorStop(0, 'rgba(8,6,12,0)'); band.addColorStop(0.45, 'rgba(8,6,12,0.66)'); band.addColorStop(1, 'rgba(8,6,12,0.2)'); ov.fillStyle = band; ov.fillRect(0, 1430, W, 370);
  K.chrome(ov, W, { seg: li, segs: T.lines.length, segK, tag: SCRIPT.lines[li].tag || '' });
  drawCaption(t);
}
function seek(t) {
  t = clamp(t, 0, DUR - 1e-4);
  tl.time(t, false); PR.draw(t); WD.render(t); overlay(t);
  const f = Math.floor(t * 30); GR.style.backgroundPosition = `${(f * 73) % 256}px ${(f * 151) % 256}px`;
}

(async () => {
  try {
    for (const f of ['800 60px Baloo', '600 40px JBM', '400 60px Bungee', '400 60px BungeeInline', '400 60px BungeeShade']) await document.fonts.load(f);
    await document.fonts.load('800 60px Baloo', 'टेक');
    SCRIPT = await (await fetch('script.json', { cache: 'no-store' })).json();
    await loadTiming();
    const mouth = await (await fetch('data/mouth.json', { cache: 'no-store' })).json();
    setCtx(ov); CAP.y = 1600; CAP.until = DUR; buildCaptions(SCRIPT);
    const beats = captionList().flatMap((c) => c.words.filter((w) => w.hi).map((w) => w.s));
    const ws2 = T.words.filter((w) => w.line === 2);
    PR.setup({ script: SCRIPT, lines: { lines: T.lines }, mouth, beats, extra: [[ws2[6].s - 0.3, 'pointUp'], [ws2[9].s - 0.1, 'shock']] });
    WD.init(document.getElementById('gl'), PR.PC);
    GR = grainSetup();
    tl = build({ words: T.words, lines: { lines: T.lines }, DUR });
    Object.assign(OP, { duration: () => DUR, seek, draw: seek, frame: async (t) => { seek(t); return null; }, shots: () => [], captions: () => [], cues: () => [], ready: true });
    const q = new URLSearchParams(location.search);
    if (!q.has('capture')) {
      if (q.has('t')) seek(+q.get('t'));
      else {
        const audio = new Audio('data/mix.wav'); let t0 = null; const btn = document.getElementById('play'); btn.hidden = false; seek(0);
        btn.onclick = () => { btn.hidden = true; t0 = performance.now(); audio.currentTime = 0; audio.play().catch(() => {}); };
        const loop = (now) => { if (t0 != null) { const tt = (now - t0) / 1000; seek(tt); if (tt > DUR) { t0 = null; btn.hidden = false; audio.pause(); } } requestAnimationFrame(loop); };
        requestAnimationFrame(loop);
      }
    }
  } catch (e) { OP.bootError = String((e && e.stack) || e); console.error(e); }
})();
