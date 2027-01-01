// Canvas textures for the Tapri v2 world: street (hand-painted signage, truck-art borders) meets tech (neon tubes, screens, chips).
const TAU = Math.PI * 2;
const hash = (i) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const cv = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };
export const P = { roast: '#17110D', kulhad: '#C8673A', chai: '#E8B07A', cream: '#F6E7CF', green: '#8DBF6A', steel: '#5FA8D3', chilli: '#E2533B', cyan: '#5FE3FF', pink: '#FF4F9A', yellow: '#F7C531' };

export function sky() {
  const [c, g] = cv(512, 512), gr = g.createLinearGradient(0, 0, 0, 512);
  gr.addColorStop(0, '#07060f'); gr.addColorStop(0.45, '#1a1030'); gr.addColorStop(0.75, '#4a1f48'); gr.addColorStop(1, '#a8453a'); g.fillStyle = gr; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 40; i++) { g.fillStyle = `rgba(255,255,255,${0.2 + hash(i) * 0.5})`; g.fillRect(hash(i + 1) * 512, hash(i + 2) * 200, 1.5, 1.5); }
  return c;
}
export function asphalt() {
  const [c, g] = cv(256, 256); g.fillStyle = '#3a3640'; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 2600; i++) { const v = hash(i) * 60 | 0; g.fillStyle = `rgba(${v},${v},${v + 8},0.35)`; g.fillRect(hash(i + 0.3) * 256, hash(i + 0.7) * 256, 2, 2); }
  for (let i = 0; i < 6; i++) { g.fillStyle = 'rgba(10,10,14,0.35)'; g.beginPath(); g.ellipse(hash(i + 50) * 256, hash(i + 60) * 256, 30 + hash(i) * 40, 10 + hash(i + 3) * 18, hash(i) * 3, 0, TAU); g.fill(); }   // puddles (darker = wetter)
  return c;
}
export function windows(k) {
  const [c, g] = cv(256, 512); g.fillStyle = '#0c0a12'; g.fillRect(0, 0, 256, 512);
  const cols = ['#FFD9A0', '#FFC070', '#A8D8FF', '#FF9A7A', '#E8F0FF'];
  for (let y = 14; y < 512; y += 30) for (let x = 12; x < 256; x += 28) { const h = hash(x * 3.1 + y * 7.7 + k * 101); if (h < 0.42) continue;
    g.fillStyle = cols[Math.floor(hash(h * 99) * cols.length)]; g.globalAlpha = 0.35 + h * 0.6; g.fillRect(x, y, 16, 18); g.globalAlpha = 1;
    if (h > 0.9) { g.fillStyle = 'rgba(0,0,0,0.5)'; g.fillRect(x, y + 10, 16, 8); } }
  return c;
}
export function neon(text, col) {                                    // a glowing tube sign: blurred halo + bright core
  const [c, g] = cv(768, 256), dev = /[ऀ-ॿ]/.test(text); let px = dev ? 120 : 118;
  const setF = () => (g.font = dev ? `700 ${px}px Baloo` : `400 ${px}px Bungee`); setF(); while (g.measureText(text).width > 660 && px > 40) { px -= 2; setF(); }
  g.textAlign = 'center'; g.textBaseline = 'middle';
  g.strokeStyle = col; g.lineWidth = 10; g.shadowColor = col; g.shadowBlur = 40; g.globalAlpha = 0.6; g.strokeText(text, 384, 132); g.globalAlpha = 1;
  g.shadowBlur = 18; g.lineWidth = 5; g.strokeText(text, 384, 132); g.shadowBlur = 0; g.strokeStyle = '#ffffff'; g.lineWidth = 2; g.strokeText(text, 384, 132);
  g.strokeStyle = col; g.lineWidth = 4; g.shadowColor = col; g.shadowBlur = 20; g.strokeRect(14, 14, 740, 228);
  return c;
}
function truckBorder(g, w, h, a = '#E2533B', b = '#F7C531', c = '#2E8A5E') {   // painted truck-art border: stripes + dots + petals
  g.fillStyle = a; g.fillRect(0, 0, w, 18); g.fillRect(0, h - 18, w, 18); g.fillStyle = b; g.fillRect(0, 18, w, 8); g.fillRect(0, h - 26, w, 8);
  for (let x = 20; x < w; x += 40) { g.fillStyle = c; g.beginPath(); g.arc(x, 9, 5, 0, TAU); g.fill(); g.beginPath(); g.arc(x, h - 9, 5, 0, TAU); g.fill(); }
  for (let x = 40; x < w; x += 80) { g.fillStyle = b; for (let p = 0; p < 5; p++) { const an = (p / 5) * TAU; g.beginPath(); g.ellipse(x + Math.cos(an) * 10, h / 2 + Math.sin(an) * 10, 7, 4, an, 0, TAU); } }
}
export function signboard() {
  const [c, g] = cv(1024, 288);
  const gr = g.createLinearGradient(0, 0, 0, 288); gr.addColorStop(0, '#F2B531'); gr.addColorStop(1, '#E09A1E'); g.fillStyle = gr; g.fillRect(0, 0, 1024, 288);
  truckBorder(g, 1024, 288, '#B8322A', '#2E8A5E', '#F6E7CF');
  g.textAlign = 'center'; g.textBaseline = 'middle';
  g.font = '400 116px BungeeShade'; g.fillStyle = '#7A1A12'; g.fillText('TECH KI TAPRI', 512, 128);
  g.font = '800 46px Baloo'; g.fillStyle = '#2A160B'; g.fillText('टेक की टपरी · chai pe tech ki baat', 512, 222);
  for (let i = 0; i < 700; i++) { g.fillStyle = `rgba(80,40,10,${hash(i) * 0.12})`; g.fillRect(hash(i + 1) * 1024, hash(i + 2) * 288, 3, 1); }   // weathered paint
  return c;
}
export function signNeon() {                                         // a neon "</>" + kulhad tube on top of the painted board
  const [c, g] = cv(1024, 288); g.textAlign = 'center'; g.textBaseline = 'middle';
  for (const [lw, bl, a] of [[14, 50, 0.5], [6, 20, 0.9], [2.5, 0, 1]]) { g.globalAlpha = a; g.shadowColor = '#5FE3FF'; g.shadowBlur = bl; g.strokeStyle = lw < 3 ? '#ffffff' : '#5FE3FF'; g.lineWidth = lw;
    g.font = '400 92px Bungee'; g.strokeText('</>', 900, 140); g.strokeText('</>', 124, 140); }
  g.globalAlpha = 1; return c;
}
export function counterFront() {
  const [c, g] = cv(1024, 320); g.fillStyle = '#2E5D4A'; g.fillRect(0, 0, 1024, 320);
  truckBorder(g, 1024, 320, '#C8673A', '#F7C531', '#B8322A');
  g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '400 64px Bungee'; g.fillStyle = '#F6E7CF'; g.fillText('CHAI · CODE · GYAAN', 512, 126);
  g.font = '800 44px Baloo'; g.fillStyle = '#F7C531'; g.fillText('horn ok please · bug free please', 512, 210);
  for (let i = 0; i < 400; i++) { g.fillStyle = `rgba(0,0,0,${hash(i) * 0.15})`; g.fillRect(hash(i + 1) * 1024, hash(i + 2) * 320, 4, 1.5); }
  return c;
}
export function backWall() {
  const [c, g] = cv(768, 640); g.fillStyle = '#2a1d16'; g.fillRect(0, 0, 768, 640);
  for (const y of [170, 330]) { g.fillStyle = '#5a3a26'; g.fillRect(30, y, 708, 14); for (let x = 60; x < 720; x += 46) { const h = 40 + hash(x + y) * 50; g.fillStyle = ['#8a5a3a', '#c8823a', '#6a7a8a', '#b8322a'][Math.floor(hash(x * y) * 4)]; g.fillRect(x, y - h, 30, h); g.fillStyle = 'rgba(255,255,255,0.15)'; g.fillRect(x + 4, y - h + 4, 5, h - 8); } }   // jars and tins
  g.fillStyle = '#F6E7CF'; g.fillRect(470, 400, 210, 200); g.fillStyle = '#17110D'; g.font = '800 30px Baloo'; g.textAlign = 'center'; g.fillText('UPI ✓', 575, 440);
  for (let y = 0; y < 7; y++) for (let x = 0; x < 7; x++) if (hash(x * 7 + y + 3) > 0.45) g.fillRect(520 + x * 16, 460 + y * 16, 14, 14);                             // a QR sticker (fake pattern)
  g.fillStyle = '#B8322A'; g.fillRect(80, 410, 300, 150); g.fillStyle = '#F7C531'; g.font = '400 40px Bungee'; g.fillText('WIFI', 230, 470); g.font = '700 26px JBM'; g.fillStyle = '#F6E7CF'; g.fillText('pass: chai123', 230, 520);
  return c;
}
export function tin() { const [c, g] = cv(256, 256); for (let x = 0; x < 256; x += 16) { const gr = g.createLinearGradient(x, 0, x + 16, 0); gr.addColorStop(0, '#5a5f66'); gr.addColorStop(0.5, '#9aa0a8'); gr.addColorStop(1, '#4a4f56'); g.fillStyle = gr; g.fillRect(x, 0, 16, 256); }
  for (let i = 0; i < 30; i++) { g.fillStyle = `rgba(140,70,30,${0.15 + hash(i) * 0.3})`; g.beginPath(); g.arc(hash(i + 1) * 256, hash(i + 2) * 256, 6 + hash(i + 3) * 18, 0, TAU); g.fill(); } return c; }   // rust patches
export function puff() { const [c, g] = cv(128, 128), gr = g.createRadialGradient(64, 64, 4, 64, 64, 62); gr.addColorStop(0, 'rgba(255,255,255,0.9)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); return c; }
export function ring() { const [c, g] = cv(128, 128); g.strokeStyle = 'rgba(255,255,255,0.9)'; g.lineWidth = 4; g.beginPath(); g.arc(64, 64, 52, 0, TAU); g.stroke(); return c; }

export function phoneScreen(flip, red, c = null, t = 0) {            // the phone's lock screen; the price flips with a glitch
  let g; if (!c) { [c, g] = cv(512, 1088); } else g = c.getContext('2d');
  const w = 512, h = 1088, gr = g.createLinearGradient(0, 0, w, h);
  gr.addColorStop(0, red > 0.5 ? '#3a0a10' : '#0a1a3a'); gr.addColorStop(1, red > 0.5 ? '#8a1a1a' : '#3a1a6a'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  g.fillStyle = 'rgba(255,255,255,0.08)'; for (let i = 0; i < 6; i++) { g.beginPath(); g.arc(80 + i * 80, 300 + Math.sin(i) * 120, 120, 0, TAU); g.fill(); }
  g.textAlign = 'center'; g.fillStyle = '#ffffff'; g.font = '600 120px Baloo'; g.fillText('12:00', w / 2, 230); g.font = '600 34px Baloo'; g.fillText('Wed, 19 Nov', w / 2, 290);
  g.fillStyle = 'rgba(0,0,0,0.35)'; g.beginPath(); g.roundRect(40, 560, w - 80, 260, 36); g.fill();
  g.font = '700 30px JBM'; g.fillStyle = 'rgba(255,255,255,0.7)'; g.fillText('PRICE', w / 2, 620);
  const txt = flip < 0.5 ? '₹15,999' : '₹18,999'; g.font = '400 96px Bungee'; g.fillStyle = flip < 0.5 ? '#ffffff' : '#FF5A4A'; g.fillText(txt, w / 2, 740);
  if (flip > 0.05 && flip < 0.95) { for (let i = 0; i < 8; i++) { const y = 560 + hash(i + Math.floor(t * 30)) * 260, dx = (hash(i * 3 + Math.floor(t * 30)) - 0.5) * 80; const img = g.getImageData(40, y, w - 80, 18); g.putImageData(img, 40 + dx, y); } }
  g.fillStyle = 'rgba(255,255,255,0.85)'; g.beginPath(); g.roundRect(w / 2 - 70, h - 40, 140, 8, 4); g.fill();
  return c;
}
export function ram(bites, c = null) {                               // a DDR stick; `bites` chunks bitten out of its right end
  let g; if (!c) { [c, g] = cv(1024, 300); } else { g = c.getContext('2d'); g.clearRect(0, 0, 1024, 300); }
  g.fillStyle = '#1f6b3a'; g.beginPath(); g.roundRect(8, 8, 1008, 284, 14); g.fill();
  g.strokeStyle = '#5FE3FF'; g.lineWidth = 6; g.shadowColor = '#5FE3FF'; g.shadowBlur = 16; g.beginPath(); g.roundRect(8, 8, 1008, 284, 14); g.stroke(); g.shadowBlur = 0;
  g.strokeStyle = 'rgba(180,255,200,0.25)'; g.lineWidth = 2; for (let i = 0; i < 40; i++) { const y = 30 + hash(i) * 180; g.beginPath(); g.moveTo(20, y); g.lineTo(1000, y + (hash(i + 1) - 0.5) * 30); g.stroke(); }
  for (let k = 0; k < 8; k++) { g.fillStyle = '#121214'; g.fillRect(40 + k * 122, 40, 100, 150); g.fillStyle = 'rgba(255,255,255,0.12)'; g.fillRect(46 + k * 122, 46, 88, 8); }
  g.fillStyle = '#F6E7CF'; g.fillRect(380, 196, 260, 40); g.fillStyle = '#17110D'; g.font = '700 28px JBM'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('LPDDR5X · 12 GB', 510, 217);
  for (let x = 24; x < 1000; x += 18) { g.fillStyle = '#E2B04A'; g.fillRect(x, 250, 12, 38); }
  g.globalCompositeOperation = 'destination-out';
  const B = [[1010, 110, 110], [930, 230, 100], [900, 60, 90]];
  for (let i = 0; i < Math.min(bites, 3); i++) { const [x, y, r] = B[i]; g.beginPath(); for (let k = 0; k < 9; k++) { const a = (k / 9) * TAU; g.arc(x + Math.cos(a) * r * 0.75, y + Math.sin(a) * r * 0.75, r * 0.38, 0, TAU); } g.fill(); g.beginPath(); g.arc(x, y, r * 0.8, 0, TAU); g.fill(); }   // scalloped bite marks
  g.globalCompositeOperation = 'source-over';
  return c;
}
export function shopFront(i) {                                       // neighbouring shops: a half-open rolling shutter + painted name board
  const [c, g] = cv(512, 420); g.fillStyle = '#1a1418'; g.fillRect(0, 0, 512, 420);
  const names = { '-3': ['PRINTOUT · XEROX', '#2E5D8A'], '-2': ['CYBER CAFE', '#2E8A5E'], '-1': ['MOBILE ZONE', '#8A2E5D'], '1': ['RECHARGE · SIM', '#B8322A'], '2': ['PAAN · COLD DRINK', '#8A6A1E'], '3': ['LAPTOP REPAIR', '#3A3A8A'] }[i] || ['SHOP', '#555'];
  g.fillStyle = names[1]; g.fillRect(0, 0, 512, 90); g.fillStyle = '#F7C531'; g.fillRect(0, 84, 512, 6);
  g.font = '400 44px Bungee'; g.fillStyle = '#F6E7CF'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(names[0], 256, 46);
  const open = 0.35 + hash(i + 3) * 0.3, sy = 96, sh = (420 - sy) * open;
  for (let y = sy; y < sy + sh; y += 10) { g.fillStyle = y % 20 ? '#6a6e76' : '#565a62'; g.fillRect(16, y, 480, 10); }                     // rolled-down part of the shutter
  const gr = g.createLinearGradient(0, sy + sh, 0, 420); gr.addColorStop(0, '#FFD9A0'); gr.addColorStop(1, '#a86a30'); g.fillStyle = gr; g.fillRect(16, sy + sh, 480, 420 - sy - sh);   // lit interior
  g.fillStyle = 'rgba(30,20,20,0.75)'; for (let k = 0; k < 5; k++) g.fillRect(40 + k * 92, sy + sh + 30, 60, 420 - sy - sh - 40);                   // shelves / counters
  return c;
}

// ---------- topic world (ep07) textures ----------
export function priceTag(price, { red = false, green = false, old = '', top = null } = {}) {   // a hand-painted price board (street) with a neon edge (tech)
  const [c, g] = cv(768, 480); const bg = green ? '#2E8A5E' : red ? '#B8322A' : '#F2B531', dark = red || green; g.fillStyle = bg; g.beginPath(); g.roundRect(8, 8, 752, 464, 36); g.fill();
  truckBorder(g, 768, 480, dark ? '#F7C531' : '#B8322A', dark ? '#17110D' : '#2E8A5E', '#F6E7CF');
  g.strokeStyle = green ? '#8DFF6A' : red ? '#FF6A5A' : '#5FE3FF'; g.lineWidth = 8; g.shadowColor = g.strokeStyle; g.shadowBlur = 24; g.beginPath(); g.roundRect(8, 8, 752, 464, 36); g.stroke(); g.shadowBlur = 0;
  g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '700 46px JBM'; g.fillStyle = dark ? '#F7C531' : '#7A1A12'; g.fillText(top ?? (dark ? 'AB' : 'PEHLE'), 384, 120);
  g.font = '400 150px Bungee'; g.fillStyle = dark ? '#FFF4E0' : '#2A160B'; g.fillText(price, 384, 270);
  if (old) { g.font = '400 54px BungeeInline'; g.fillStyle = dark ? '#F7C531' : '#7A1A12'; g.fillText(old, 384, 395); }
  return c;
}
export function brandCard(name, sub, col) {
  const [c, g] = cv(512, 700), gr = g.createLinearGradient(0, 0, 0, 700); gr.addColorStop(0, '#1a2236'); gr.addColorStop(1, '#0a0c16'); g.fillStyle = gr; g.beginPath(); g.roundRect(6, 6, 500, 688, 40); g.fill();
  g.strokeStyle = col; g.lineWidth = 8; g.shadowColor = col; g.shadowBlur = 26; g.stroke(); g.shadowBlur = 0;
  g.fillStyle = col; g.beginPath(); g.roundRect(40, 60, 432, 300, 26); g.fill();
  g.fillStyle = 'rgba(0,0,0,0.25)'; g.beginPath(); g.roundRect(196, 100, 120, 220, 18); g.fill(); g.strokeStyle = 'rgba(255,255,255,0.7)'; g.lineWidth = 5; g.stroke();   // a phone glyph
  g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '400 64px Bungee'; g.fillStyle = '#F6E7CF'; g.fillText(name, 256, 450);
  g.font = '800 54px Baloo'; g.fillStyle = col; g.fillText(sub, 256, 540); g.font = '700 28px JBM'; g.fillStyle = 'rgba(246,231,207,0.6)'; g.fillText('PRICE ▲ 15–16 NOV', 256, 620);
  return c;
}
export function wallScreen() { const [c, g] = cv(128, 270); const gr = g.createLinearGradient(0, 0, 0, 270); gr.addColorStop(0, '#5a6a9a'); gr.addColorStop(1, '#1a2240'); g.fillStyle = gr; g.fillRect(0, 0, 128, 270);
  g.fillStyle = '#ffffff'; g.font = '400 34px Bungee'; g.textAlign = 'center'; g.fillText('₹', 64, 140); g.fillStyle = 'rgba(255,255,255,0.7)'; g.fillRect(24, 180, 80, 8); g.fillRect(34, 198, 60, 8); return c; }
export function iconTile(glyph, col) { const [c, g] = cv(160, 160); g.fillStyle = 'rgba(14,18,30,0.9)'; g.beginPath(); g.roundRect(6, 6, 148, 148, 30); g.fill(); g.strokeStyle = col; g.lineWidth = 5; g.stroke();
  g.fillStyle = col; g.font = glyph.length > 2 ? '400 46px Bungee' : '400 76px Bungee'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(glyph, 80, 86); return c; }
export function calendar(mon = 'NOV', day = '15–16', foot = 'PRICE HIKE DAY') { const [c, g] = cv(512, 560); g.fillStyle = '#F6E7CF'; g.beginPath(); g.roundRect(6, 6, 500, 548, 34); g.fill(); g.fillStyle = '#B8322A'; g.beginPath(); g.roundRect(6, 6, 500, 150, [34, 34, 0, 0]); g.fill();
  g.fillStyle = '#F7C531'; g.font = '400 84px Bungee'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(mon, 256, 84); g.fillStyle = '#17110D'; g.font = '400 220px Bungee'; g.fillText(day, 256, 330);
  g.font = '700 36px JBM'; g.fillStyle = '#7A1A12'; g.fillText(foot, 256, 470); for (const x of [120, 392]) { g.fillStyle = '#17110D'; g.beginPath(); g.arc(x, 20, 14, 0, TAU); g.fill(); } return c; }
export function pcb() {                                              // a phone board: dark green, copper traces, vias
  const [c, g] = cv(1024, 2048); g.fillStyle = '#0c2a1c'; g.fillRect(0, 0, 1024, 2048);
  g.strokeStyle = '#3fae7a'; g.lineCap = 'round';
  for (let i = 0; i < 90; i++) { g.lineWidth = 3 + hash(i) * 5; g.globalAlpha = 0.55 + hash(i + 1) * 0.45; let x = hash(i + 2) * 1024, y = hash(i + 3) * 2048; g.beginPath(); g.moveTo(x, y);
    for (let k = 0; k < 5; k++) { if (k % 2) x += (hash(i * 7 + k) - 0.5) * 400; else y += (hash(i * 5 + k) - 0.5) * 600; g.lineTo(x, y); } g.stroke(); g.fillStyle = '#c8a050'; g.beginPath(); g.arc(x, y, 7, 0, TAU); g.fill(); }
  g.globalAlpha = 1; return c;
}
export function pulse() { const [c, g] = cv(64, 512); for (let y = 0; y < 512; y += 128) { const gr = g.createLinearGradient(0, y, 0, y + 60); gr.addColorStop(0, 'rgba(95,227,255,0)'); gr.addColorStop(1, 'rgba(95,227,255,1)'); g.fillStyle = gr; g.fillRect(0, y, 64, 60); } return c; }
export function chipTop(label, sub) { const [c, g] = cv(512, 512); g.fillStyle = '#141418'; g.fillRect(0, 0, 512, 512); g.strokeStyle = '#3a3a44'; g.lineWidth = 10; g.strokeRect(20, 20, 472, 472);
  g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '400 92px Bungee'; g.fillStyle = '#E8E8F0'; g.fillText(label, 256, 230); g.font = '700 38px JBM'; g.fillStyle = '#8a8a96'; g.fillText(sub, 256, 330);
  g.fillStyle = '#c8a050'; g.beginPath(); g.arc(60, 60, 12, 0, TAU); g.fill(); return c; }
export function rackFront(k) { const [c, g] = cv(256, 768); g.fillStyle = '#101218'; g.fillRect(0, 0, 256, 768);
  for (let y = 20; y < 760; y += 46) { g.fillStyle = '#1c2030'; g.fillRect(14, y, 228, 38); for (let x = 0; x < 6; x++) { g.fillStyle = hash(x + y * 3 + k) > 0.45 ? '#5FE3FF' : '#2a7a4a'; g.fillRect(30 + x * 12, y + 14, 6, 6); } g.fillStyle = 'rgba(255,255,255,0.08)'; g.fillRect(120, y + 10, 110, 18); }
  return c; }
export function pcbMask() {                                          // the same traces as pcb(), white on black: what glows and pulses
  const [c, g] = cv(1024, 2048); g.fillStyle = '#000'; g.fillRect(0, 0, 1024, 2048); g.strokeStyle = '#fff'; g.lineCap = 'round';
  for (let i = 0; i < 90; i++) { g.lineWidth = 3 + hash(i) * 5; let x = hash(i + 2) * 1024, y = hash(i + 3) * 2048; g.beginPath(); g.moveTo(x, y);
    for (let k = 0; k < 5; k++) { if (k % 2) x += (hash(i * 7 + k) - 0.5) * 400; else y += (hash(i * 5 + k) - 0.5) * 600; g.lineTo(x, y); } g.stroke(); }
  return c;
}
