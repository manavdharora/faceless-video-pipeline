// GTA week kit (Tech ki Tapri ep04 + ep05): our own drawings only, NO Rockstar logos, art or footage.
// Everything draws inside the menu board (BX, BY, BW, BH) on the shared ctx.
import { ctx, clamp } from './lib.js';
import * as K from './tapri.js';
import * as M from './media.js';
const { P } = K;
export const BX = 70, BY = 320, BW = 940, BH = 600, CX = BX + BW / 2;
export const k01 = (t, a, dur = 0.35) => clamp((t - a) / dur);
export const app = (t, a, dur = 0.3) => K.pop(k01(t, a, dur));
export const NEON = '#FF4FA3', NEON2 = '#3FE0FF', SUN = '#FFB347';

export function chip(x, y, label, { col = P.chai, s = 1, on = true, size = 34, dark = false } = {}) {
  if (s <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.font = `800 ${size}px Baloo`;
  const ww = ctx.measureText(label).width + 56;
  ctx.fillStyle = on ? (dark ? 'rgba(14,10,8,.82)' : K.hexA(col, 0.22)) : 'rgba(20,27,23,.9)'; ctx.beginPath(); ctx.roundRect(-ww / 2, -size * 0.85, ww, size * 1.7, size * 0.85); ctx.fill();
  ctx.strokeStyle = on ? col : 'rgba(246,231,207,.3)'; ctx.lineWidth = on ? 5 : 3; ctx.stroke();
  K.txt(ctx, label, 0, 2, { size, color: on ? col : 'rgba(246,231,207,.6)' }); ctx.restore();
}
export function stamp(t, a, text, x, y, color, size = 70, rot = -0.1) {
  const s = app(t, a, 0.22); if (s <= 0) return; const z = s * (1 + 0.5 * (1 - clamp((t - a) / 0.22)));
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(z, z); ctx.font = `800 ${size}px Baloo`; const w = ctx.measureText(text).width + 60;
  ctx.fillStyle = 'rgba(14,10,8,.85)'; ctx.beginPath(); ctx.roundRect(-w / 2, -size * 0.75, w, size * 1.5, 16); ctx.fill(); ctx.strokeStyle = color; ctx.lineWidth = 8; ctx.stroke();
  K.txt(ctx, text, 0, 4, { size, color }); ctx.restore();
}
export function neonText(text, x, y, size, col = NEON, s = 1, flick = 0) {
  if (s <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.globalAlpha = 1 - flick;
  ctx.shadowColor = col; ctx.shadowBlur = 30; K.txt(ctx, text, 0, 0, { size, color: col }); ctx.shadowBlur = 0; K.txt(ctx, text, 0, 0, { size, color: '#FFF4FA', alpha: 0.85 }); ctx.restore();
}
// a year card that drops onto the timeline rail at the top of the board
export function rail(t, a, items) {      // items: [{ year, at }]
  const y = BY + 70; ctx.save(); ctx.strokeStyle = 'rgba(246,231,207,.35)'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(BX + 50, y); ctx.lineTo(BX + BW - 50, y); ctx.stroke(); ctx.restore();
  items.forEach((it, i) => { const s = app(t, it.at, 0.3); if (s <= 0) return; const x = BX + 110 + i * ((BW - 220) / Math.max(1, items.length - 1));
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.fillStyle = it.hot ? P.chai : '#2A211B'; ctx.beginPath(); ctx.roundRect(-72, -30, 144, 60, 14); ctx.fill(); ctx.strokeStyle = it.hot ? P.cream : P.chai; ctx.lineWidth = 3; ctx.stroke();
    K.txt(ctx, it.year, 0, 2, { size: 34, font: 'JBM', weight: 800, color: it.hot ? P.roast : P.cream }); ctx.restore(); });
}
export function pin(x, y, s, label) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.fillStyle = P.chilli; ctx.beginPath(); ctx.moveTo(0, 0); ctx.bezierCurveTo(-40, -50, -40, -100, 0, -100); ctx.bezierCurveTo(40, -100, 40, -50, 0, 0); ctx.fill();
  ctx.fillStyle = P.cream; ctx.beginPath(); ctx.arc(0, -68, 14, 0, K.TAU); ctx.fill(); ctx.restore();
  if (label) K.txt(ctx, label, x, y + 40, { size: 34, color: P.cream });
}
export function pixelGuy(x, y, s, t, i = 0) {          // a generic pixel walker (not anyone's sprite)
  const step = Math.floor(t * 6 + i) % 2, c = ['#7CD992', '#6BA8FF', '#F6E7CF'];
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); const px = (a, b, w, h, col) => { ctx.fillStyle = col; ctx.fillRect(a * 6, b * 6, w * 6, h * 6); };
  px(1, 0, 2, 1, c[0]); px(1, 1, 2, 2, c[2]); px(0, 3, 4, 3, c[1]); px(step ? 0 : 1, 6, 1, 2, c[1]); px(step ? 3 : 2, 6, 1, 2, c[1]); ctx.restore();
}
export function car(x, y, s, rot, col = P.chilli) {       // top-down toy car
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s); ctx.fillStyle = col; ctx.beginPath(); ctx.roundRect(-26, -14, 52, 28, 7); ctx.fill();
  ctx.fillStyle = 'rgba(20,27,23,.8)'; ctx.fillRect(-8, -11, 18, 22); ctx.restore();
}
export function skyline(x, y, w, h, col = '#1C2430') {
  const bs = [[0, 0.55], [0.08, 0.8], [0.17, 0.45], [0.24, 1], [0.31, 0.7], [0.4, 0.9], [0.5, 0.5], [0.58, 0.75], [0.67, 0.95], [0.76, 0.6], [0.85, 0.82], [0.93, 0.5]];
  ctx.fillStyle = col; bs.forEach(([u, k]) => ctx.fillRect(x + u * w, y + h * (1 - k), w * 0.075, h * k));
  ctx.fillStyle = 'rgba(255,214,120,.55)'; for (let i = 0; i < 40; i++) { const u = (i * 0.137) % 1, k = (i * 0.311) % 1; ctx.fillRect(x + u * w, y + h * (0.45 + k * 0.5), 5, 7); }
}
export function palm(x, y, s, t) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.strokeStyle = '#2A1530'; ctx.lineWidth = 12; ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(14, -90, 4, -180); ctx.stroke();
  ctx.fillStyle = '#2A1530'; for (let i = 0; i < 6; i++) { ctx.save(); ctx.translate(4, -180); ctx.rotate(-2.6 + i * 0.95 + Math.sin(t * 1.5 + i) * 0.05); ctx.beginPath(); ctx.ellipse(55, 0, 60, 13, 0.3, 0, K.TAU); ctx.fill(); ctx.restore(); }
  ctx.restore();
}
export function sunset(t) {                                // the 80s neon sunset inside the board
  ctx.save(); ctx.beginPath(); ctx.roundRect(BX + 14, BY + 14, BW - 28, BH - 28, 18); ctx.clip();
  const gr = ctx.createLinearGradient(0, BY, 0, BY + BH); gr.addColorStop(0, '#2B0F3A'); gr.addColorStop(0.55, '#B8336A'); gr.addColorStop(1, '#FFB347'); ctx.fillStyle = gr; ctx.fillRect(BX, BY, BW, BH);
  ctx.fillStyle = '#FFD86B'; ctx.beginPath(); ctx.arc(CX, BY + BH * 0.62, 150, Math.PI, 0); ctx.fill();
  ctx.fillStyle = '#B8336A'; for (let i = 0; i < 6; i++) ctx.fillRect(CX - 160, BY + BH * 0.62 - 20 - i * 22, 320, 6 - i * 0.6);
  ctx.strokeStyle = 'rgba(63,224,255,.55)'; ctx.lineWidth = 2; for (let i = 0; i < 9; i++) { const yy = BY + BH * 0.62 + i * i * 4.5; ctx.beginPath(); ctx.moveTo(BX, yy); ctx.lineTo(BX + BW, yy); ctx.stroke(); }
  for (let i = -6; i <= 6; i++) { ctx.beginPath(); ctx.moveTo(CX + i * 40, BY + BH * 0.62); ctx.lineTo(CX + i * 200, BY + BH); ctx.stroke(); }
  ctx.restore();
}
export function engine(x, y, s, t, { label = 'RAGE', glow = 0, spin = true } = {}) {   // an engine block with a turning gear
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  if (glow > 0) { ctx.save(); ctx.shadowColor = P.chai; ctx.shadowBlur = 60 * glow; ctx.fillStyle = K.hexA('#E8B07A', 0.25 * glow); ctx.beginPath(); ctx.roundRect(-160, -110, 320, 220, 30); ctx.fill(); ctx.restore(); }
  ctx.fillStyle = '#3A3F46'; ctx.beginPath(); ctx.roundRect(-140, -90, 280, 180, 24); ctx.fill(); ctx.strokeStyle = '#8E959E'; ctx.lineWidth = 5; ctx.stroke();
  for (let i = -2; i <= 2; i++) { ctx.fillStyle = '#545A62'; ctx.fillRect(i * 50 - 14, -128, 28, 40); }
  ctx.save(); ctx.translate(-70, 10); ctx.rotate(spin ? t * 2 : 0); ctx.fillStyle = '#C9A24A'; for (let i = 0; i < 8; i++) { ctx.rotate(K.TAU / 8); ctx.fillRect(-9, -52, 18, 20); } ctx.beginPath(); ctx.arc(0, 0, 38, 0, K.TAU); ctx.fill(); ctx.fillStyle = '#3A3F46'; ctx.beginPath(); ctx.arc(0, 0, 14, 0, K.TAU); ctx.fill(); ctx.restore();
  K.txt(ctx, label, 55, 12, { size: 58, font: 'JBM', weight: 800, color: P.chai }); ctx.restore();
}
export function ttTable(x, y, w, h, t, ballK = -1) {      // ping-pong table (top view) + bouncing ball
  ctx.save(); ctx.fillStyle = '#1F6B4E'; ctx.beginPath(); ctx.roundRect(x, y, w, h, 10); ctx.fill(); ctx.strokeStyle = P.cream; ctx.lineWidth = 5; ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x + w / 2, y); ctx.lineTo(x + w / 2, y + h); ctx.lineWidth = 7; ctx.strokeStyle = 'rgba(246,231,207,.9)'; ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x, y + h / 2); ctx.lineTo(x + w, y + h / 2); ctx.lineWidth = 2; ctx.stroke();
  const ph = ballK >= 0 ? ballK : (t * 0.9) % 1, u = ph < 0.5 ? ph * 2 : 2 - ph * 2, bx = x + 40 + u * (w - 80), by = y + h / 2 + Math.sin(ph * K.TAU * 2) * h * 0.28, lift = Math.abs(Math.sin(ph * K.TAU * 2)) * 22;
  ctx.fillStyle = 'rgba(0,0,0,.25)'; ctx.beginPath(); ctx.ellipse(bx, by + 6, 12, 6, 0, 0, K.TAU); ctx.fill();
  ctx.fillStyle = '#FFFFFF'; ctx.beginPath(); ctx.arc(bx, by - lift, 13, 0, K.TAU); ctx.fill(); ctx.restore();
  for (const [px, c] of [[x - 30, P.chilli], [x + w + 30, NEON2]]) { ctx.save(); ctx.translate(px, y + h / 2 + Math.sin(t * 3 + px) * 30); ctx.fillStyle = c; ctx.beginPath(); ctx.arc(0, 0, 34, 0, K.TAU); ctx.fill(); ctx.fillStyle = '#6B4424'; ctx.fillRect(-7, 30, 14, 40); ctx.restore(); }
}
export function counter(t, a, dur, to, x, y, { size = 120, fmt = (v) => v.toFixed(1), col = P.chai, suffix = '' } = {}) {
  const k = clamp((t - a) / dur); if (t < a) return; const v = to * (1 - Math.pow(1 - k, 3));
  ctx.save(); ctx.shadowColor = col; ctx.shadowBlur = 20 * k; K.txt(ctx, fmt(v) + suffix, x, y, { size, color: col }); ctx.restore();
}
// the spinning record (official single/mixtape cover art, as in ep03) + tonearm
export function record(t, a, coverId, cx, cy, R) {
  const rs = app(t, a, 0.45), spin = t * 2.4; if (rs <= 0) return;
  ctx.save(); ctx.translate(cx, cy); ctx.scale(rs, rs);
  ctx.save(); ctx.shadowColor = 'rgba(0,0,0,.7)'; ctx.shadowBlur = 40; ctx.fillStyle = '#0B0B0D'; ctx.beginPath(); ctx.arc(0, 0, R + 10, 0, K.TAU); ctx.fill(); ctx.restore();
  ctx.save(); ctx.rotate(spin); ctx.beginPath(); ctx.arc(0, 0, R, 0, K.TAU); ctx.clip(); const im = M.img(coverId); if (im) ctx.drawImage(im, -R, -R, R * 2, R * 2);
  ctx.strokeStyle = 'rgba(0,0,0,.28)'; ctx.lineWidth = 2; for (let k = 0.3; k < 1; k += 0.045) { ctx.beginPath(); ctx.arc(0, 0, R * k, 0, K.TAU); ctx.stroke(); } ctx.restore();
  const sh = ctx.createLinearGradient(-R, -R, R, R); sh.addColorStop(0.35, 'rgba(255,255,255,0)'); sh.addColorStop(0.5, 'rgba(255,255,255,.18)'); sh.addColorStop(0.65, 'rgba(255,255,255,0)'); ctx.fillStyle = sh; ctx.beginPath(); ctx.arc(0, 0, R, 0, K.TAU); ctx.fill();
  ctx.fillStyle = '#0B0B0D'; ctx.beginPath(); ctx.arc(0, 0, R * 0.075, 0, K.TAU); ctx.fill(); ctx.strokeStyle = P.cream; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(0, 0, R * 0.075, 0, K.TAU); ctx.stroke(); ctx.restore();
  const arm = K.ease(k01(t, a + 0.2, 0.5)); ctx.save(); ctx.translate(cx + R + 30, cy - R + 10); ctx.rotate(0.15 + 0.35 * arm); ctx.strokeStyle = '#B9BBC0'; ctx.lineWidth = 10; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-10, 200); ctx.lineTo(-60, 260); ctx.stroke(); ctx.fillStyle = '#86888C'; ctx.beginPath(); ctx.arc(0, 0, 18, 0, K.TAU); ctx.fill(); ctx.fillRect(-78, 250, 36, 22); ctx.restore();
}
export function notes(t, x, y, on, cols = [SUN, NEON2, NEON]) {   // floating music notes (jazz / orchestra beats)
  if (on <= 0) return; for (let i = 0; i < 7; i++) { const ph = (t * 0.5 + i * 0.143) % 1, xx = x + Math.sin(i * 2.1 + t) * 120, yy = y - ph * 260;
    ctx.save(); ctx.globalAlpha = on * (1 - ph); ctx.fillStyle = cols[i % 3]; ctx.font = '800 46px Baloo'; ctx.textAlign = 'center'; ctx.fillText(i % 2 ? '♪' : '♫', xx, yy); ctx.restore(); }
}
export function commentBox(t, a, typeAt, word, y = 700) {
  const bs = app(t, a); if (bs <= 0) return; ctx.save(); ctx.translate(CX, y); ctx.scale(bs, bs);
  ctx.fillStyle = P.cream; ctx.beginPath(); ctx.roundRect(-380, -54, 760, 108, 54); ctx.fill();
  const n = Math.floor(clamp((t - typeAt) / 0.4) * word.length + 1e-6), shown = word.slice(0, n), full = n >= word.length;
  K.txt(ctx, shown || 'Add a comment…', -330, 3, { size: shown ? 50 : 36, font: shown ? 'JBM' : 'Baloo', weight: shown ? 800 : 600, color: shown ? P.roast : 'rgba(23,17,13,.45)', align: 'left' });
  const p = full ? 1 + 0.08 * Math.sin(t * 9) : 1; ctx.save(); ctx.translate(310, 0); ctx.scale(p, p); ctx.fillStyle = full ? P.kulhad : 'rgba(23,17,13,.25)'; ctx.beginPath(); ctx.arc(0, 0, 40, 0, K.TAU); ctx.fill();
  ctx.fillStyle = P.cream; ctx.beginPath(); ctx.moveTo(-14, -18); ctx.lineTo(20, 0); ctx.lineTo(-14, 18); ctx.lineTo(-8, 0); ctx.closePath(); ctx.fill(); ctx.restore(); ctx.restore();
}
// real footage inside the board (commentary clips: short, muted, credited)
export function inBoard(id, { alpha = 1, dim = 0, credit = 'FOOTAGE: ROCKSTAR GAMES', x = BX + 14, y = BY + 14, w = BW - 28, h = BH - 28, r = 18 } = {}) {
  if (alpha <= 0) return; ctx.save(); ctx.globalAlpha = alpha; ctx.beginPath(); ctx.roundRect(x, y, w, h, r); ctx.clip(); M.draw(ctx, id, x, y, w, h, { fit: 'cover' });
  if (dim) { ctx.fillStyle = `rgba(14,10,8,${dim})`; ctx.fillRect(x, y, w, h); } ctx.restore();
  if (credit) K.txt(ctx, credit, x + w - 16, y + h - 18, { size: 18, font: 'JBM', weight: 600, color: 'rgba(246,231,207,.75)', align: 'right', alpha });
}
