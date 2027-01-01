// LAB (2026-11-30 upgrade test, #8 re-skin): the Tapri world. One material logic: a night chai tapri, a chalkboard wall in a wooden
// frame, a tin-sheet stall around it, a steel counter, one warm tube light. ONE accent (Tapri brand kulhad), everything else is
// board green, chalk, tin, steel, wood. Signature: chalk handwriting on the board (Kalam, OFL). Real product screens (a light-theme
// video stats card, a reels UI) instead of glowing slabs / server racks. No neon, no glow, no emoji.
// Direction (ART-DIRECTION.md section 1):
//   Subject   Bigg Boss 20's 20 s teaser got 6.58 crore views; why a 20-year-old show still goes viral (reels).
//   Character warm, street-smart, chalk-dusty.
//   World     the tapri at night: chalkboard green, tin sheet, steel glass, warm tube light, kerosene-orange accent.
//   Moment    per scene one bright thing: the real teaser on the TV, the views card, the reels on phones.
//   Signature chalk handwriting on the board.
export const PAL = {
  board: '#2A3B32', boardHi: '#354A3E', chalk: '#ECE8DD', chalkDim: 'rgba(236,232,221,0.55)',
  tin: '#5E5A53', tinDk: '#2A2724', steel: '#A3A7AB', steelDk: '#3A3D40', wood: '#5A3A26', woodDk: '#3E2819',
  ink: '#17110D', cream: '#F6E7CF', accent: '#C8673A', accentHi: '#E08A55', screen: '#F4F4F2', screenInk: '#0F0F0F', screenDim: '#606060',
};
export const hex = (s) => parseInt(s.slice(1), 16);
const hash = (i) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
export const cv = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };

// ---------- chalk ----------
// Chalk text: drawn with Kalam, then eroded with a deterministic speckle (destination-out) so the strokes break up like chalk on slate.
export function chalkText(lines, { w = 1024, h = 256, size = 120, color = PAL.chalk, align = 'left', lh = 1.05, under = null, seed = 1 } = {}) {
  const [c, g] = cv(w, h); g.textBaseline = 'alphabetic'; g.textAlign = align;
  const x0 = align === 'center' ? w / 2 : 24; let y = size * 0.95;
  for (const ln of lines) {
    const sz = ln.size || size; g.font = `${ln.weight || 700} ${sz}px Kalam`; g.fillStyle = ln.color || color;
    for (const [dx, dy, a] of [[0, 0, 1], [1.5, 1, 0.35], [-1, 1.5, 0.25]]) { g.globalAlpha = a; g.fillText(ln.t, x0 + dx, y + dy); }
    g.globalAlpha = 1;
    if (ln.under) { const tw = g.measureText(ln.t).width, ux = align === 'center' ? x0 - tw / 2 : x0; g.strokeStyle = ln.under; g.lineWidth = sz * 0.07; g.lineCap = 'round';
      g.beginPath(); g.moveTo(ux, y + sz * 0.16); g.quadraticCurveTo(ux + tw * 0.5, y + sz * 0.22, ux + tw, y + sz * 0.12); g.stroke(); }
    y += sz * lh;
  }
  erode(g, w, h, seed); return c;
}
export function erode(g, w, h, seed = 1) {
  g.save(); g.globalCompositeOperation = 'destination-out';
  const n = Math.floor(w * h / 90);
  for (let i = 0; i < n; i++) { const x = hash(i * 1.7 + seed) * w, y = hash(i * 2.3 + seed * 3.1) * h, r = 0.6 + hash(i + seed * 7) * 1.8; g.globalAlpha = 0.25 + 0.6 * hash(i * 0.7 + seed); g.fillRect(x, y, r, r * 0.7); }
  for (let i = 0; i < 40; i++) { const y = hash(i * 9.1 + seed) * h; g.globalAlpha = 0.18; g.fillRect(0, y, w, 1); }   // slate grain: the chalk skips over fine horizontal ridges
  g.restore();
}
// a write-on: reveal a chalk canvas left->right (k 0..1) into a target canvas
export function writeOn(dst, src, k) {
  const g = dst.getContext('2d'); g.clearRect(0, 0, dst.width, dst.height); if (k <= 0) return;
  const wv = Math.min(1, k) * src.width; g.drawImage(src, 0, 0, wv, src.height, 0, 0, wv, src.height);
}

// ---------- surfaces ----------
export function boardTex(seed = 1, w = 1024, h = 1536) {
  const [c, g] = cv(w, h); g.fillStyle = PAL.board; g.fillRect(0, 0, w, h);
  const top = g.createLinearGradient(0, 0, 0, h); top.addColorStop(0, 'rgba(255,236,200,0.10)'); top.addColorStop(0.45, 'rgba(255,236,200,0.02)'); top.addColorStop(1, 'rgba(0,0,0,0.25)'); g.fillStyle = top; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 26; i++) {                                     // old eraser swipes: wide, faint, curved
    const x = hash(i + seed) * w, y = hash(i * 3 + seed) * h, rw = 160 + hash(i * 5 + seed) * 360, rh = 40 + hash(i * 7 + seed) * 90;
    g.save(); g.translate(x, y); g.rotate((hash(i * 11 + seed) - 0.5) * 0.6); const gr = g.createRadialGradient(0, 0, 4, 0, 0, rw / 2); gr.addColorStop(0, `rgba(236,232,221,${0.035 + 0.04 * hash(i + 2)})`); gr.addColorStop(1, 'rgba(236,232,221,0)');
    g.fillStyle = gr; g.scale(1, rh / rw); g.beginPath(); g.arc(0, 0, rw / 2, 0, Math.PI * 2); g.fill(); g.restore();
  }
  g.strokeStyle = 'rgba(236,232,221,0.05)'; g.lineWidth = 3;                // ghost strokes of old writing
  for (let i = 0; i < 60; i++) { const x = hash(i * 13 + seed) * w, y = hash(i * 17 + seed) * h, l = 20 + hash(i * 19 + seed) * 70; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + l * 0.5, y - 12 * hash(i), x + l, y + 6 * (hash(i + 4) - 0.5)); g.stroke(); }
  const im = g.getImageData(0, 0, w, h), d = im.data;                     // slate grain
  for (let i = 0; i < d.length; i += 4) { const n = (hash(i * 0.37 + seed) - 0.5) * 10; d[i] += n; d[i + 1] += n; d[i + 2] += n; }
  g.putImageData(im, 0, 0); return c;
}
export function tinTex(w = 1024, h = 1024) {                               // corrugated tin sheet, rust streaks, warm-lit from above
  const [c, g] = cv(w, h); g.fillStyle = PAL.tinDk; g.fillRect(0, 0, w, h);
  for (let x = 0; x < w; x++) { const s = 0.5 + 0.5 * Math.sin(x / w * Math.PI * 2 * 22); g.fillStyle = `rgba(200,190,170,${0.04 + 0.08 * s})`; g.fillRect(x, 0, 1, h); }
  for (let i = 0; i < 40; i++) { const x = hash(i * 3.3) * w, l = 80 + hash(i * 5.1) * 400; const gr = g.createLinearGradient(0, 0, 0, l); gr.addColorStop(0, 'rgba(120,60,30,0.22)'); gr.addColorStop(1, 'rgba(120,60,30,0)'); g.fillStyle = gr; g.fillRect(x, hash(i) * h * 0.3, 3 + hash(i * 7) * 6, l); }
  for (let y = 120; y < h; y += 340) for (let x = 30; x < w; x += 92) { g.fillStyle = 'rgba(30,26,22,0.8)'; g.beginPath(); g.arc(x, y, 5, 0, Math.PI * 2); g.fill(); g.fillStyle = 'rgba(210,200,180,0.25)'; g.beginPath(); g.arc(x - 1.5, y - 1.5, 2, 0, Math.PI * 2); g.fill(); }
  const sh = g.createLinearGradient(0, 0, 0, h); sh.addColorStop(0, 'rgba(255,220,170,0.12)'); sh.addColorStop(1, 'rgba(0,0,0,0.45)'); g.fillStyle = sh; g.fillRect(0, 0, w, h); return c;
}
export function steelTex(w = 1024, h = 256) {                              // brushed steel counter top
  const [c, g] = cv(w, h); g.fillStyle = '#7d8185'; g.fillRect(0, 0, w, h);
  for (let y = 0; y < h; y++) { g.fillStyle = `rgba(${hash(y) > 0.5 ? '255,255,255' : '0,0,0'},${0.03 + 0.05 * hash(y * 3.1)})`; g.fillRect(0, y, w, 1); }
  for (let i = 0; i < 18; i++) { g.strokeStyle = 'rgba(40,36,30,0.18)'; g.lineWidth = 2; g.beginPath(); const x = hash(i * 4.4) * w, y = hash(i * 6.6) * h; g.arc(x, y, 18 + hash(i) * 26, 0, Math.PI * 2); g.stroke(); }   // glass rings: chai was served here
  return c;
}
// painted tin sign (the cam's neighbouring shops): flat enamel paint, no glow
export function paintedSign(text, col, bg = '#E9E1CF') {
  const [c, g] = cv(512, 170); g.fillStyle = bg; g.beginPath(); g.roundRect(6, 6, 500, 158, 12); g.fill(); g.strokeStyle = col; g.lineWidth = 8; g.stroke();
  g.fillStyle = col; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '800 70px Baloo'; g.fillText(text, 256, 92); erode(g, 512, 170, 9); return c;
}

// ---------- real product screens ----------
const fmtIN = (n) => { const s = String(Math.round(n)); if (s.length <= 3) return s; const last = s.slice(-3), rest = s.slice(0, -3); return rest.replace(/\B(?=(\d{2})+(?!\d))/g, ',') + ',' + last; };
// a light-theme video stats card (the teaser's own numbers from the yt-dlp listing): title, views counter rolling to the real count
export function statsCard(g, w, h, k, { title = 'Bigg Boss 20 | Streaming 6th September | JioHotstar', views = 65802268, note = '20 second ka teaser' } = {}) {
  g.clearRect(0, 0, w, h); g.fillStyle = PAL.screen; g.beginPath(); g.roundRect(0, 0, w, h, 28); g.fill();
  g.fillStyle = '#1c1c1c'; g.beginPath(); g.roundRect(28, 28, 150, 84, 12); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.moveTo(88, 50); g.lineTo(88, 90); g.lineTo(122, 70); g.closePath(); g.fill();
  g.textBaseline = 'alphabetic'; g.textAlign = 'left'; g.fillStyle = PAL.screenInk; g.font = '700 34px Baloo';
  const words = title.split(' '); let line = '', y = 60; const lines = [];
  for (const wd of words) { const t = line ? line + ' ' + wd : wd; if (g.measureText(t).width > w - 230) { lines.push(line); line = wd; } else line = t; } lines.push(line);
  lines.slice(0, 2).forEach((l, i) => g.fillText(l, 200, y + i * 38));
  g.fillStyle = '#3c3c3c'; g.font = '700 34px Baloo'; g.fillText(note, 200, 150);
  const n = views * (1 - Math.pow(1 - Math.min(1, k), 3)); g.fillStyle = PAL.screenInk; g.font = '800 100px Baloo'; g.fillText(fmtIN(n), 28, h - 44);
  const nw = g.measureText(fmtIN(views)).width; g.fillStyle = PAL.screenDim; g.font = '700 44px Baloo'; g.fillText('views', 28 + nw + 18, h - 48);
  g.fillStyle = PAL.accent; g.fillRect(28, h - 14, (w - 56) * Math.min(1, k), 6);
}
// reels UI over a clip: vector heart / comment / share (no emoji), handle line, progress bar
export function reelsUI(g, w, h, liked = 0) {
  g.fillStyle = 'rgba(0,0,0,0.35)'; g.fillRect(0, h - 110, w, 110);
  const ix = w - 34; g.lineWidth = 4; g.strokeStyle = '#fff'; g.fillStyle = liked > 0.5 ? PAL.accentHi : 'rgba(0,0,0,0)';
  g.beginPath(); const hy = h * 0.55; g.moveTo(ix, hy + 12); g.bezierCurveTo(ix - 26, hy - 6, ix - 12, hy - 22, ix, hy - 8); g.bezierCurveTo(ix + 12, hy - 22, ix + 26, hy - 6, ix, hy + 12); g.fill(); g.stroke();
  const cy = h * 0.66; g.beginPath(); g.roundRect(ix - 16, cy - 12, 32, 24, 8); g.stroke(); g.beginPath(); g.moveTo(ix - 6, cy + 12); g.lineTo(ix - 10, cy + 20); g.lineTo(ix + 2, cy + 12); g.stroke();
  const sy = h * 0.76; g.beginPath(); g.moveTo(ix - 14, sy + 10); g.lineTo(ix + 14, sy - 10); g.lineTo(ix - 2, sy + 14); g.closePath(); g.stroke();
  g.fillStyle = '#fff'; g.font = '700 20px Baloo'; g.textAlign = 'left'; g.fillText('#BiggBoss20', 14, h - 66); g.fillStyle = 'rgba(255,255,255,0.75)'; g.fillRect(14, h - 46, 150, 6);
}
