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
import { build, camState, CUES, ODO } from './timeline.js';
import * as S10 from './scenes10.js';
import * as S2 from './scenes2.js';

const OP = (window.OP = { ready: false }); window.WD = WD;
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
const ODIG = [4, 7, 8, 8], OFMT = (d) => `₹${d[0]},${d[1]}${d[2]}${d[3]}`;   // ₹4,788 = 399 x 12
function odoPos(u, i) {                                  // strip position in rows for digit i, u = seconds since the roll started
  const SP = 26, s0 = 0.35 + i * 0.12, p0 = SP * s0, d = ODIG[i], T = Math.ceil((p0 + 6 - d) / 10) * 10 + d, eo = (x) => 1 - Math.pow(1 - x, 3);
  if (u < s0) return SP * Math.max(u, 0); if (u < s0 + 0.5) return p0 + (T + 0.5 - p0) * eo((u - s0) / 0.5); if (u < s0 + 0.7) return T + 0.5 - 0.5 * eo((u - s0 - 0.5) / 0.2); return T;
}
function odometer(t) {
  const u = t - ODO.at, end = T.lines[1] ? T.lines[1].start - 0.15 : 1e9; if (u < 0 || t > end) return;
  const g = ov, FS = 150, CW = 96, ROW = 170, X0 = 540, Y0 = 760, k = clamp(u / 0.25) * clamp((end - t) / 0.2), scr = t > ODO.scr;
  g.save(); g.globalAlpha = k; g.fillStyle = 'rgba(8,10,20,0.78)'; g.strokeStyle = scr ? '#FF5A4A' : '#5FE3FF'; g.lineWidth = 5; g.beginPath(); g.roundRect(X0 - 430, Y0 - 120, 860, 290, 34); g.fill(); g.stroke();
  const glyphs = ['#', '#', '', '#', '', '#', '#', '#'], pos = []; let di = 0; const txt = OFMT(ODIG); const W0 = [...txt].reduce((a, c) => a + (c === ',' ? 40 : CW), 0); let x = X0 - W0 / 2;
  g.font = `400 ${FS}px Bungee`; g.textAlign = 'center'; g.textBaseline = 'middle';
  for (const c of txt) {
    if (c === ',') { g.fillStyle = '#F6E7CF'; g.fillText(',', x + 20, Y0 + 40); x += 40; continue; }
    if (c === '₹') { g.fillStyle = scr ? '#FF5A4A' : '#8DFF6A'; g.font = `800 ${FS}px Baloo`; g.fillText('₹', x + CW / 2, Y0 + 10); g.font = `400 ${FS}px Bungee`; x += CW; continue; }
    const i = di++; const p = odoPos(u, i), spin = u < 0.35 + i * 0.12 + 0.45;
    g.save(); g.beginPath(); g.rect(x, Y0 - 70, CW, ROW - 30); g.clip();
    for (const [dy, al] of spin ? [[0, 1], [-0.5, 0.25], [0.5, 0.12]] : [[0, 1]]) {     // ghost copies while spinning = motion blur
      const pp = p + dy, base = Math.floor(pp), fr = pp - base; g.globalAlpha = k * al;
      for (let r = -1; r <= 1; r++) { let dig = ((base + r) % 10 + 10) % 10; g.fillStyle = scr ? '#FF5A4A' : '#F6E7CF'; g.fillText(String(dig), x + CW / 2, Y0 + (r - fr) * (ROW - 30) + 4); }
    }
    g.restore(); x += CW;
  }
  g.globalAlpha = k; g.font = '700 34px JBM'; g.fillStyle = scr ? '#FF5A4A' : '#5FE3FF'; g.fillText(scr ? 'SIRF 31 DEC TAK' : '₹399 × 12 MAHINE = BACHAT', X0, Y0 + 125); g.restore();
}
function overlay(t) {
  ov.setTransform(1, 0, 0, 1, 0, 0); ov.clearRect(0, 0, W, H);
  const s = WD.state;
  if (s.phoneO > 0.5 && t > 1.0) { const [x, y] = WD.project(s.phoneX, s.phoneY + 0.1, s.phoneZ); reticle(x, y, 330, 'GOOGLE AI PLUS · STUDENT', t > ODO.scr ? 'REDEEM: 31 DEC TAK' : '1 SAAL · ₹0', t > ODO.scr ? '#FF5A4A' : '#8DFF6A', clamp((t - 1.0) / 0.3)); }
  odometer(t);
  const band = ov.createLinearGradient(0, 1480, 0, 1800); band.addColorStop(0, 'rgba(8,6,12,0)'); band.addColorStop(0.45, 'rgba(8,6,12,0.66)'); band.addColorStop(1, 'rgba(8,6,12,0.2)'); ov.fillStyle = band; ov.fillRect(0, 1480, W, 320);
  ov.save(); ov.font = '700 26px JBM'; ov.textAlign = 'left';
  ov.fillStyle = Math.floor(t * 2) % 2 ? '#FF4040' : 'rgba(255,64,64,0.35)'; ov.beginPath(); ov.arc(56, 168, 9, 0, Math.PI * 2); ov.fill();
  ov.fillStyle = 'rgba(246,231,207,0.75)'; ov.fillText('REC · TECH KI TAPRI', 76, 177);
  ov.textAlign = 'right'; const f = Math.floor(t * 30); ov.fillText(`00:00:${String(Math.floor(t)).padStart(2, '0')}:${String(f % 30).padStart(2, '0')}`, W - 50, 177); ov.restore();
  let li = 0; for (let k = 0; k < T.lines.length; k++) if (t >= T.lines[k].start - 0.15) li = k;
  K.chrome(ov, W, { seg: li, segs: T.lines.length, segK: clamp((t - T.lines[li].start) / Math.max(0.1, T.lines[li].end - T.lines[li].start)), tag: SCRIPT.lines[li].tag || '' });
  drawCaption(t);
  const fade = clamp((DUR - t) / 0.45); if (fade < 1) { ov.fillStyle = `rgba(0,0,0,${1 - fade})`; ov.fillRect(0, 0, W, H); }
}
function player(t) {                                     // the phone's screen: a generic "AI Plus · student" plan card (no logos)
  const g = vx, w = VC.width, h = VC.height, gr = g.createLinearGradient(0, 0, w, h); gr.addColorStop(0, '#0e1a3a'); gr.addColorStop(0.55, '#1a0e36'); gr.addColorStop(1, '#07060c'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  const pulse = 0.5 + 0.5 * Math.sin(t * 3); g.save(); g.globalAlpha = 0.35 + 0.25 * pulse; const rg = g.createRadialGradient(w / 2, 330, 10, w / 2, 330, 260); rg.addColorStop(0, '#5FE3FF'); rg.addColorStop(1, 'rgba(95,227,255,0)'); g.fillStyle = rg; g.fillRect(0, 60, w, 540); g.restore();
  g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '700 30px JBM'; g.fillStyle = 'rgba(246,231,207,0.75)'; g.fillText('STUDENT PLAN', w / 2, 170);
  g.font = '400 112px Bungee'; g.fillStyle = '#F6E7CF'; g.shadowColor = '#5FE3FF'; g.shadowBlur = 30; g.fillText('AI PLUS', w / 2, 320); g.shadowBlur = 0;
  g.font = '400 64px Bungee'; g.fillStyle = '#8DFF6A'; g.fillText('₹0 × 12', w / 2, 470); g.font = '700 30px JBM'; g.fillStyle = 'rgba(246,231,207,0.7)'; g.fillText('mahine', w / 2, 530);
  [['2×', 'LIMIT', '#5FE3FF'], ['400', 'GB', '#8DFF6A'], ['▶', 'VIDEO', '#FF4F9A']].forEach(([a, b2, c], k) => { const x = 95 + k * 175; g.fillStyle = 'rgba(255,255,255,0.06)'; g.beginPath(); g.roundRect(x - 75, 620, 150, 170, 22); g.fill(); g.strokeStyle = c; g.lineWidth = 3; g.stroke();
    g.font = '400 52px Bungee'; g.fillStyle = c; g.fillText(a, x, 685); g.font = '700 24px JBM'; g.fillStyle = '#F6E7CF'; g.fillText(b2, x, 750); });
  g.fillStyle = '#F7C531'; g.beginPath(); g.roundRect(70, 880, w - 140, 110, 55); g.fill(); g.fillStyle = '#17110D'; g.font = '400 44px Bungee'; g.fillText('CLAIM', w / 2, 938);
  g.font = '700 28px JBM'; g.fillStyle = Math.floor(t * 2) % 2 ? '#FF5A4A' : 'rgba(255,90,74,0.6)'; g.fillText('redeem by 31 DEC 2026', w / 2, 1060);
}
async function seek(t) {
  t = clamp(t, 0, DUR - 1e-4);
  await M.prepare(t);
  tl.time(t, false);
  player(t);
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
    M.image('cover', SCRIPT.outro_song?.cover || 'media/mehsoos_cover.jpg');
    const LE = (i) => T.lines[i].end;
    const CL = (id, src, at, end, dur) => { const len = Math.max(0.5, end - at); M.clip(id, src, { at, len, from: 0, rate: Math.max(0.45, Math.min(1, dur / len)) }); };
    const TM = { eye: wt(0, 15) - 0.1, shirt: wt(2, 10) - 0.1, why: LS(3) - 0.1, floor: wt(5, 8) - 0.1, gap: LS(6) - 0.1, point: wt(7, 12) - 0.1 };
    CL('m_teaser', 'media/m_teaser.mp4', LS(0) - 0.2, TM.eye + 0.3, 3.4); CL('m_eye', 'media/m_eye.mp4', TM.eye, LE(0) + 0.3, 2.0);
    CL('r_shirt', 'media/m_shirt.mp4', LS(1) - 0.2, LE(1) + 0.3, 1.13); CL('r_prank', 'media/m_prank2.mp4', LS(1) - 0.2, LE(1) + 0.3, 4.0); CL('r_proof', 'media/m_proof.mp4', LS(1) - 0.2, LE(1) + 0.3, 2.4);
    CL('m_jacket', 'media/m_jacket.mp4', LS(2) - 0.2, TM.shirt + 0.3, 1.33); CL('m_shirt', 'media/m_shirt.mp4', TM.shirt, TM.why + 0.3, 1.13); CL('m_jacket3', 'media/m_jacket.mp4', TM.why, LE(3) + 0.3, 1.33);
    CL('m_prank', 'media/m_prank.mp4', LS(5) - 0.2, TM.floor + 0.3, 4.5); CL('m_prank2', 'media/m_prank2.mp4', TM.floor, TM.gap + 0.3, 4.0); CL('m_prank3', 'media/m_prank.mp4', TM.gap, LE(6) + 0.3, 4.5);
    CL('m_proof', 'media/m_proof.mp4', LS(7) - 0.2, TM.point + 0.3, 2.4); CL('m_proof2', 'media/m_proof2.mp4', TM.point, LE(7) + 0.3, 4.0); CL('c_day19', 'media/c_day19.mp4', LS(7) - 0.2, LE(7) + 0.3, 3.0);
    CL('c_confront', 'media/c_confront.mp4', LS(8) - 0.2, LE(8) + 0.3, 3.0); CL('c_crowd', 'media/c_crowd.mp4', LS(8) - 0.2, LE(8) + 0.3, 2.6);
    setCtx(ov); CAP.y = 1640; CAP.until = DUR - 0.02; buildCaptions(SCRIPT);
    const beats = captionList().flatMap((c) => c.words.filter((w) => w.hi).map((w) => w.s));
    PR.setup({ script: SCRIPT, lines: { lines: T.lines }, mouth, beats, extra: [[wt(0, 11) - 0.3, 'pointUp'], [wt(5, 10) - 0.1, 'shock'], [wt(12, 19) - 0.1, 'pointUp']] });
    WD.init(document.getElementById('gl'), VC);
    CAM.init(document.getElementById('cam'), PR.PC);
    S2.init({ tShift: 1e9, tCv: 1e9, drop: T.lines[T.lines.length - 1].end });
    S10.init(TM);
    GR = grainSetup();
    tl = build({ words: T.words, lines: { lines: T.lines }, DUR, script: SCRIPT });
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
