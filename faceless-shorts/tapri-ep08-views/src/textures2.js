// Textures for ep07 scenes D-H (HBM chip, factory switch, shortage, CTA, soundtrack outro). Same street + tech language.
const TAU = Math.PI * 2;
const hash = (i) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const cv = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };
const glowText = (g, txt, x, y, col, blur = 24) => { g.shadowColor = col; g.shadowBlur = blur; g.fillStyle = col; g.fillText(txt, x, y); g.shadowBlur = 0; };

export function fitFont(g, font, text, maxW) {   // shrink the px size in a CSS font string until text fits maxW (stops words being clipped)
  let px = Number((font.match(/(\d+)px/) || [0, 100])[1]); g.font = font;
  while (g.measureText(text).width > maxW && px > 24) { px -= 2; g.font = font.replace(/\d+px/, px + 'px'); }
}
export function label(text, col, { w = 768, h = 256, font = '400 110px Bungee', sub = '', subCol = '#F6E7CF', bg = 'rgba(10,12,22,0.86)' } = {}) {   // a glass label with a neon rim
  const [c, g] = cv(w, h); g.fillStyle = bg; g.beginPath(); g.roundRect(8, 8, w - 16, h - 16, 34); g.fill();
  g.strokeStyle = col; g.lineWidth = 7; g.shadowColor = col; g.shadowBlur = 22; g.stroke(); g.shadowBlur = 0;
  g.textAlign = 'center'; g.textBaseline = 'middle'; fitFont(g, font, text, w - 90); g.fillStyle = '#F6E7CF'; g.fillText(text, w / 2, sub ? h * 0.42 : h / 2 + 4);
  if (sub) { g.font = '800 54px Baloo'; g.fillStyle = subCol; g.fillText(sub, w / 2, h * 0.76); }
  return c;
}
export function gpuTop() { const [c, g] = cv(512, 512); const gr = g.createLinearGradient(0, 0, 512, 512); gr.addColorStop(0, '#2a2a34'); gr.addColorStop(1, '#101016'); g.fillStyle = gr; g.fillRect(0, 0, 512, 512);
  g.strokeStyle = '#5FE3FF'; g.lineWidth = 6; g.shadowColor = '#5FE3FF'; g.shadowBlur = 18; g.strokeRect(30, 30, 452, 452); g.shadowBlur = 0;
  g.strokeStyle = 'rgba(95,227,255,0.25)'; g.lineWidth = 2; for (let i = 0; i < 12; i++) { g.beginPath(); g.moveTo(60 + i * 34, 60); g.lineTo(60 + i * 34, 452); g.stroke(); g.beginPath(); g.moveTo(60, 60 + i * 34); g.lineTo(452, 60 + i * 34); g.stroke(); }
  g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '400 92px Bungee'; glowText(g, 'AI GPU', 256, 230, '#E8F8FF', 10); g.font = '700 34px JBM'; g.fillStyle = '#8acfe0'; g.fillText('TRAINING · INFERENCE', 256, 320); return c; }
export function wafer() {                                            // a silicon wafer: die grid with thin-film rainbow
  const [c, g] = cv(1024, 1024); g.save(); g.beginPath(); g.arc(512, 512, 504, 0, TAU); g.clip();
  const gr = g.createLinearGradient(0, 0, 1024, 1024); ['#3a2a6a', '#2a6a8a', '#5a8a3a', '#9a6a2a', '#8a2a5a', '#3a2a6a'].forEach((col, i, a) => gr.addColorStop(i / (a.length - 1), col)); g.fillStyle = gr; g.fillRect(0, 0, 1024, 1024);
  for (let y = 20; y < 1024; y += 46) for (let x = 20; x < 1024; x += 46) { g.fillStyle = `rgba(255,255,255,${0.08 + hash(x * 3 + y) * 0.16})`; g.fillRect(x, y, 40, 40); g.strokeStyle = 'rgba(0,0,0,0.35)'; g.lineWidth = 2; g.strokeRect(x, y, 40, 40); }
  const sh = g.createRadialGradient(380, 330, 20, 512, 512, 520); sh.addColorStop(0, 'rgba(255,255,255,0.45)'); sh.addColorStop(0.4, 'rgba(255,255,255,0)'); g.fillStyle = sh; g.fillRect(0, 0, 1024, 1024); g.restore();
  g.fillStyle = '#000'; g.fillRect(470, 1000, 84, 24); return c; }
export function yearCard(year, red) {
  const [c, g] = cv(640, 720); g.fillStyle = '#F6E7CF'; g.beginPath(); g.roundRect(8, 8, 624, 704, 40); g.fill(); g.fillStyle = red ? '#B8322A' : '#2E5D8A'; g.beginPath(); g.roundRect(8, 8, 624, 180, [40, 40, 0, 0]); g.fill();
  g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '400 64px Bungee'; g.fillStyle = '#F7C531'; g.fillText(red ? 'KAM SE KAM' : 'ABHI', 320, 100);
  g.font = '400 210px Bungee'; g.fillStyle = '#17110D'; g.fillText(String(year), 320, 420); g.font = '700 40px JBM'; g.fillStyle = red ? '#7A1A12' : '#2E5D8A'; g.fillText(red ? 'SHORTAGE TAK' : 'RAM KAMI SHURU', 320, 600);
  for (const x of [170, 470]) { g.fillStyle = '#17110D'; g.beginPath(); g.arc(x, 26, 16, 0, TAU); g.fill(); } return c; }
export function gauge() { const [c, g] = cv(768, 512); g.fillStyle = 'rgba(10,12,22,0.9)'; g.beginPath(); g.roundRect(8, 8, 752, 496, 40); g.fill(); g.strokeStyle = '#FF5A4A'; g.lineWidth = 6; g.stroke();
  const cx = 384, cy = 420; [['#8DFF6A', Math.PI, Math.PI * 1.4], ['#F7C531', Math.PI * 1.4, Math.PI * 1.7], ['#FF5A4A', Math.PI * 1.7, Math.PI * 2]].forEach(([col, a0, a1]) => { g.strokeStyle = col; g.lineWidth = 46; g.shadowColor = col; g.shadowBlur = 16; g.beginPath(); g.arc(cx, cy, 280, a0, a1); g.stroke(); });
  g.shadowBlur = 0; g.textAlign = 'center'; g.font = '400 54px Bungee'; g.fillStyle = '#F6E7CF'; g.fillText('RAM SUPPLY', cx, 90); g.font = '700 30px JBM'; g.fillStyle = '#8DFF6A'; g.fillText('FULL', 120, 470); g.fillStyle = '#FF5A4A'; g.fillText('KAMI', 650, 470); return c; }
export function choice(text, sub, col) { const [c, g] = cv(640, 820); const gr = g.createLinearGradient(0, 0, 0, 820); gr.addColorStop(0, '#1c2236'); gr.addColorStop(1, '#0a0c16'); g.fillStyle = gr; g.beginPath(); g.roundRect(8, 8, 624, 804, 50); g.fill();
  g.strokeStyle = col; g.lineWidth = 10; g.shadowColor = col; g.shadowBlur = 30; g.stroke(); g.shadowBlur = 0;
  g.textAlign = 'center'; g.textBaseline = 'middle'; fitFont(g, '400 170px Bungee', text, 540); glowText(g, text, 320, 360, col, 26); g.font = '800 64px Baloo'; g.fillStyle = '#F6E7CF'; g.fillText(sub, 320, 560);
  g.font = '700 36px JBM'; g.fillStyle = 'rgba(246,231,207,0.6)'; g.fillText('COMMENT KARO', 320, 700); return c; }
export function vinylLabel(img) { const [c, g] = cv(1024, 1024); g.fillStyle = '#0a0a0c'; g.beginPath(); g.arc(512, 512, 510, 0, TAU); g.fill();
  for (let r = 200; r < 505; r += 5) { g.strokeStyle = `rgba(255,255,255,${0.03 + (r % 15 === 0 ? 0.05 : 0)})`; g.lineWidth = 1.5; g.beginPath(); g.arc(512, 512, r, 0, TAU); g.stroke(); }
  const sh = g.createLinearGradient(0, 0, 1024, 1024); sh.addColorStop(0.3, 'rgba(255,255,255,0)'); sh.addColorStop(0.5, 'rgba(255,255,255,0.12)'); sh.addColorStop(0.7, 'rgba(255,255,255,0)'); g.fillStyle = sh; g.beginPath(); g.arc(512, 512, 505, 0, TAU); g.fill();
  g.save(); g.beginPath(); g.arc(512, 512, 190, 0, TAU); g.clip(); if (img && img.width) { const s = 380 / Math.min(img.width, img.height); g.drawImage(img, 512 - img.width * s / 2, 512 - img.height * s / 2, img.width * s, img.height * s); } else { g.fillStyle = '#B8322A'; g.fillRect(322, 322, 380, 380); } g.restore();
  g.fillStyle = '#0a0a0c'; g.beginPath(); g.arc(512, 512, 14, 0, TAU); g.fill(); return c; }
const CODE = ['const raat = "2:00 AM";', 'while (bug.exists()) {', '  chai.sip();', '  code.fix(bug);', '  if (vibe === "mehsoos") {', '    loop(song);', '  }', '}', '// commit -m "finally"', 'git push origin main'];
export function editor(t, k, c = null) {                             // a code editor window that types (k = 0..1 progress)
  let g; if (!c) [c, g] = cv(900, 700); else g = c.getContext('2d');
  g.clearRect(0, 0, 900, 700); g.fillStyle = 'rgba(12,14,24,0.94)'; g.beginPath(); g.roundRect(6, 6, 888, 688, 30); g.fill(); g.strokeStyle = '#5FE3FF'; g.lineWidth = 5; g.stroke();
  g.fillStyle = '#1c2034'; g.beginPath(); g.roundRect(6, 6, 888, 70, [30, 30, 0, 0]); g.fill(); ['#FF5A4A', '#F7C531', '#8DFF6A'].forEach((col, i) => { g.fillStyle = col; g.beginPath(); g.arc(50 + i * 36, 41, 11, 0, TAU); g.fill(); });
  g.font = '700 30px JBM'; g.fillStyle = 'rgba(246,231,207,0.7)'; g.textAlign = 'left'; g.fillText('mehsoos.js — 02:00 AM', 170, 52);
  const total = CODE.join('\n').length, n = Math.floor(total * k); let used = 0; g.font = '600 34px JBM';
  CODE.forEach((ln, i) => { const shown = ln.slice(0, Math.max(0, Math.min(ln.length, n - used))); used += ln.length + 1; const y = 130 + i * 54;
    g.fillStyle = 'rgba(246,231,207,0.3)'; g.fillText(String(i + 1).padStart(2, ' '), 26, y);
    g.fillStyle = ln.startsWith('//') ? '#7a8aa0' : /chai|loop/.test(ln) ? '#F7C531' : /git|commit/.test(ln) ? '#8DFF6A' : '#5FE3FF'; g.fillText(shown, 90, y);
    if (shown.length < ln.length && shown.length > 0 || (i === CODE.length - 1 && k >= 1)) { if (Math.floor(t * 2.5) % 2) { g.fillStyle = '#F6E7CF'; g.fillRect(90 + g.measureText(shown).width + 4, y - 28, 16, 34); } } });
  return c;
}
export function clock(t) { const [c, g] = cv(512, 256); g.fillStyle = 'rgba(10,12,22,0.9)'; g.beginPath(); g.roundRect(8, 8, 496, 240, 30); g.fill(); g.strokeStyle = '#FF4F9A'; g.lineWidth = 6; g.stroke();
  g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '400 120px Bungee'; glowText(g, '2:00', 220, 132, '#FF4F9A', 20); g.font = '400 50px Bungee'; g.fillStyle = '#F6E7CF'; g.fillText('AM', 410, 150); return c; }
