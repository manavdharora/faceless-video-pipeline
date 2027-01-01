// HUD layer (canvas #ov above the WebGL frame; not bloomed). Signature motion = BURN: text/cards arrive along an ember
// edge (noise-threshold dissolve with an orange rim) and leave by burning away. All pure functions of t.
export const PAL = { night: '#14101E', fire: '#F2762E', gold: '#F0B83A', purple: '#6B2A6E', leaf: '#EAD9B0', red: '#B8322A', light: '#FFF4D6', cream: '#F6E7C8', ink: '#24160F' };
export const FONT = { disp: '"Rozha One", serif', sup: 'Mukta, sans-serif', verse: '"Tiro Devanagari Hindi", serif' };
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const eo = (k) => 1 - Math.pow(1 - k, 3);
const hash = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };

// ---- noise field (value noise, 2 octaves), built once ----
const NW = 512, NH = 256; let NOISE = null;
function noise() {
  if (NOISE) return NOISE; NOISE = new Float32Array(NW * NH);
  const vn = (x, y, f) => { const X = Math.floor(x / f), Y = Math.floor(y / f), fx = x / f - X, fy = y / f - Y, sx = fx * fx * (3 - 2 * fx), sy = fy * fy * (3 - 2 * fy);
    const a = hash(X, Y), b = hash(X + 1, Y), c = hash(X, Y + 1), d = hash(X + 1, Y + 1); return a + (b - a) * sx + (c - a) * sy + (a - b - c + d) * sx * sy; };
  for (let y = 0; y < NH; y++) for (let x = 0; x < NW; x++) NOISE[y * NW + x] = 0.62 * vn(x, y, 34) + 0.38 * vn(x + 99, y + 7, 9);
  return NOISE;
}
const BUF = document.createElement('canvas'); const bg = BUF.getContext('2d', { willReadFrequently: true });
// draw(c2d) paints the element into a w x h box; k 0..1 = burn in (and out if o.out). Direction: noise + a left-to-right bias.
export function burn(o, x, y, w, h, k, draw, { out = 0, rim = PAL.fire, bias = 0.35 } = {}) {
  if (k <= 0 || out >= 1) return;
  w = Math.ceil(w); h = Math.ceil(h); if (BUF.width < w || BUF.height < h) { BUF.width = Math.max(BUF.width, w); BUF.height = Math.max(BUF.height, h); }
  bg.setTransform(1, 0, 0, 1, 0, 0); bg.clearRect(0, 0, w, h); draw(bg);
  if (k >= 1 && out <= 0) { o.drawImage(BUF, 0, 0, w, h, x, y, w, h); return; }
  const im = bg.getImageData(0, 0, w, h), d = im.data, N = noise();
  const r = parseInt(rim.slice(1, 3), 16), gg = parseInt(rim.slice(3, 5), 16), b = parseInt(rim.slice(5, 7), 16);
  const thrIn = k * (1 + bias + 0.12), thrOut = out * (1 + bias + 0.12), E = 0.06;
  for (let py = 0; py < h; py++) for (let px = 0; px < w; px++) {
    const i = (py * w + px) * 4; if (d[i + 3] === 0) continue;
    const n = N[((py * 2) % NH) * NW + ((px * 2) % NW)] * (1 - bias) + (px / w) * bias;
    let a = 1, e = 0;
    if (n > thrIn) a = 0; else if (n > thrIn - E) e = 1 - (thrIn - n) / E;
    if (out > 0) { if (n < thrOut) a = 0; else if (n < thrOut + E) e = Math.max(e, 1 - (n - thrOut) / E); }
    if (a === 0) { d[i + 3] = 0; continue; }
    if (e > 0) { d[i] = d[i] + (r - d[i]) * e; d[i + 1] = d[i + 1] + (gg - d[i + 1]) * e; d[i + 2] = d[i + 2] + (b - d[i + 2]) * e; d[i + 3] = Math.max(d[i + 3], 255 * e); }
  }
  bg.putImageData(im, 0, 0); o.drawImage(BUF, 0, 0, w, h, x, y, w, h);
}
// in/out envelope: burn in over 0.45 s from a, burn out over 0.4 s ending at b
export const env = (t, a, b, din = 0.45, dout = 0.4) => [clamp((t - a) / din), b == null ? 0 : clamp((t - (b - dout)) / dout)];

function wrapLines(c, text, maxW) { const words = text.split(' '), L = []; let cur = '';
  for (const w of words) { const tr = cur ? cur + ' ' + w : w; if (c.measureText(tr).width > maxW && cur) { L.push(cur); cur = w; } else cur = tr; } if (cur) L.push(cur); return L; }

// ---- verse card: palm leaf, lower left (above the bottom 12%), ref line + optional quote (<= 3 lines) ----
export function card(o, t, a, b, ref, quote = '', { hero = false, hi = false } = {}) {
  const [ki, ko] = env(t, a, b); if (ki <= 0 || ko >= 1) return;
  const W = hero ? 1240 : 860, x = hero ? (1920 - W) / 2 : 72;
  o.save(); o.font = `500 ${hero ? 48 : 40}px ${hi ? FONT.verse : FONT.verse}`;
  const ql = quote ? wrapLines(o, quote, W - 90) : []; o.restore();
  const H = 96 + ql.length * (hero ? 62 : 52), y = hero ? 540 - H / 2 : 1080 - 130 - H;
  burn(o, x, y, W, H, ki, (c) => {
    const lg = c.createLinearGradient(0, 0, 0, H); lg.addColorStop(0, '#F1E2BE'); lg.addColorStop(1, '#D9C392'); c.fillStyle = lg;
    c.beginPath(); c.roundRect(6, 6, W - 12, H - 12, 18); c.fill(); c.strokeStyle = PAL.gold; c.lineWidth = 5; c.stroke();
    c.strokeStyle = 'rgba(120,84,40,0.35)'; c.lineWidth = 1.5; for (let i = 1; i < 6; i++) { c.beginPath(); c.moveTo(24, (H / 6) * i + Math.sin(i) * 3); c.lineTo(W - 24, (H / 6) * i - Math.sin(i * 2) * 3); c.stroke(); }
    c.fillStyle = 'rgba(80,50,20,0.55)'; c.beginPath(); c.arc(34, H / 2, 7, 0, Math.PI * 2); c.arc(W - 34, H / 2, 7, 0, Math.PI * 2); c.fill();
    c.fillStyle = '#5A2E12'; c.font = `600 ${hero ? 40 : 36}px ${FONT.sup}`; c.textBaseline = 'top'; c.fillText(ref, 56, 26);
    c.fillStyle = PAL.ink; c.font = `500 ${hero ? 48 : 40}px ${FONT.verse}`; ql.forEach((l, i) => c.fillText(l, 56, 78 + i * (hero ? 62 : 52)));
  }, { out: ko });
}
// ---- world label: Mukta 34-38 px, cream on a soft dark pill ----
export function label(o, t, a, b, text, x, y, { size = 38, col = PAL.cream, align = 'left', gold = false } = {}) {
  const [ki, ko] = env(t, a, b, 0.35, 0.3); if (ki <= 0 || ko >= 1) return;
  o.save(); o.font = `600 ${size}px ${FONT.sup}`; const w = o.measureText(text).width + 44, h = size + 26; o.restore();
  const X = align === 'center' ? x - w / 2 : align === 'right' ? x - w : x;
  burn(o, X, y, w, h, ki, (c) => { c.fillStyle = 'rgba(14,10,20,0.62)'; c.beginPath(); c.roundRect(0, 0, w, h, h / 2); c.fill();
    if (gold) { c.strokeStyle = PAL.gold; c.lineWidth = 2.5; c.stroke(); }
    c.fillStyle = gold ? PAL.gold : col; c.font = `600 ${size}px ${FONT.sup}`; c.textBaseline = 'middle'; c.fillText(text, 22, h / 2 + 2); }, { out: ko, bias: 0.6 });
}
// ---- display title / big word (Rozha), burn in; emphasis word(s) in fire orange: mark with *word* ----
export function title(o, t, a, b, text, x, y, { size = 112, align = 'left', col = PAL.cream, sub = '', subSize = 36 } = {}) {
  const [ki, ko] = env(t, a, b, 0.5, 0.4); if (ki <= 0 || ko >= 1) return;
  const parts = text.split(/(\*[^*]+\*)/).filter(Boolean);
  o.save(); o.font = `400 ${size}px ${FONT.disp}`; const w = parts.reduce((s, p) => s + o.measureText(p.replace(/\*/g, '')).width, 0) + 40; o.restore();
  const h = size * 1.45 + (sub ? subSize + 20 : 0), X = align === 'center' ? x - w / 2 : x;
  burn(o, X, y, w + (sub ? 200 : 0), h, ki, (c) => {
    c.font = `400 ${size}px ${FONT.disp}`; c.textBaseline = 'top'; c.shadowColor = 'rgba(0,0,0,0.6)'; c.shadowBlur = 24; c.shadowOffsetY = 4; let cx = 20;
    for (const p of parts) { const em = p.startsWith('*'), s = p.replace(/\*/g, ''); c.fillStyle = em ? PAL.fire : col; c.fillText(s, cx, 10); cx += c.measureText(s).width; }
    if (sub) { c.shadowBlur = 10; c.font = `500 ${subSize}px ${FONT.sup}`; c.fillStyle = PAL.cream; c.fillText(sub, 24, size * 1.3); }
  }, { out: ko });
}
// ---- kinetic word: per-character drop with vertical motion blur (bang-motion split + directional blur) ----
export function kinetic(o, t, a, b, text, x, y, { size = 150, col = PAL.cream, align = 'center' } = {}) {
  if (t < a || (b != null && t > b)) return; const out = b == null ? 0 : clamp((t - (b - 0.3)) / 0.3);
  o.save(); o.font = `400 ${size}px ${FONT.disp}`; o.textBaseline = 'alphabetic'; const chars = /[ऀ-ॿ]/.test(text) ? text.split(/(?<= )/) : [...text], W = o.measureText(text).width; let cx = align === 'center' ? x - W / 2 : x;
  chars.forEach((ch, i) => { const k = clamp((t - a - i * 0.045) / 0.32), e = eo(k), dy = (1 - e) * -90 - out * 60, al = k * (1 - out);
    const cw = o.measureText(ch).width; if (al > 0) { for (let s = 3; s >= 0; s--) { o.globalAlpha = al * (s ? 0.18 * (1 - e) : 1); o.fillStyle = col; o.fillText(ch, cx, y + dy - s * 14 * (1 - e)); } }
    cx += cw; });
  o.restore();
}
// ---- stamp: red seal slams (scale 1.6 -> 1, back.out), ink ring, -8 deg ----
export function stamp(o, t, a, b, text, x, y, { size = 64, rot = -0.14 } = {}) {
  if (t < a || (b != null && t > b)) return; const k = clamp((t - a) / 0.28), out = b == null ? 0 : clamp((t - (b - 0.35)) / 0.35);
  const bo = (u) => { const c1 = 1.9, c3 = c1 + 1; return 1 + c3 * Math.pow(u - 1, 3) + c1 * Math.pow(u - 1, 2); }, s = 1.6 - 0.6 * bo(k);
  o.save(); o.translate(x, y); o.rotate(rot); o.scale(s, s); o.globalAlpha = Math.min(1, k * 2) * (1 - out);
  o.font = `400 ${size}px ${FONT.disp}`; const w = o.measureText(text).width + 70, h = size * 1.5;
  if (k >= 1 && t - a < 0.6) { const rr = (t - a - 0.28) / 0.32; o.save(); o.globalAlpha *= 0.5 * (1 - rr); o.strokeStyle = PAL.red; o.lineWidth = 8; o.beginPath(); o.ellipse(0, 0, w * (0.6 + rr * 0.5), h * (0.8 + rr * 0.6), 0, 0, Math.PI * 2); o.stroke(); o.restore(); }
  o.strokeStyle = PAL.red; o.lineWidth = 7; o.strokeRect(-w / 2, -h / 2, w, h); o.lineWidth = 2.5; o.strokeRect(-w / 2 + 10, -h / 2 + 10, w - 20, h - 20);
  o.fillStyle = PAL.red; o.textAlign = 'center'; o.textBaseline = 'middle'; o.fillText(text, 0, 4);
  o.globalCompositeOperation = 'destination-out'; for (let i = 0; i < 60; i++) { o.globalAlpha = 0.5; o.beginPath(); o.arc((hash(i, 3) - 0.5) * w, (hash(i, 7) - 0.5) * h, 1 + hash(i, 9) * 3, 0, Math.PI * 2); o.fill(); }
  o.restore();
}
// ---- version scoreboard: carved dark board, rows burn in as answered; cols = [Valmiki, other] ----
export function scoreboard(o, t, a, b, rows, { x = 960, y = 540, w = 1240, show = [] } = {}) {
  const [ki, ko] = env(t, a, b, 0.5, 0.4); if (ki <= 0 || ko >= 1) return;
  const rh = 128, H = 110 + rows.length * rh, X = x - w / 2, Y = y - H / 2;
  burn(o, X, Y, w, H, ki, (c) => {
    const lg = c.createLinearGradient(0, 0, 0, H); lg.addColorStop(0, '#2A1C14'); lg.addColorStop(1, '#170F0A'); c.fillStyle = lg; c.beginPath(); c.roundRect(4, 4, w - 8, H - 8, 16); c.fill();
    c.strokeStyle = PAL.gold; c.lineWidth = 3; c.stroke(); c.font = `600 34px ${FONT.sup}`; c.textBaseline = 'middle';
    c.fillStyle = PAL.gold; c.fillText(rows.hdr?.[0] || 'Valmiki', w * 0.4, 56); c.fillStyle = '#E8A060'; c.fillText(rows.hdr?.[1] || 'Later tellings', w * 0.7, 56);
    rows.forEach((r, i) => { const ry = 110 + i * rh; c.strokeStyle = 'rgba(240,184,58,0.25)'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(30, ry); c.lineTo(w - 30, ry); c.stroke();
      c.fillStyle = PAL.cream; let z0 = 34; c.font = `600 ${z0}px ${FONT.sup}`; while (c.measureText(r[0]).width > w * 0.4 - 60 && z0 > 14) { z0 -= 2; c.font = `600 ${z0}px ${FONT.sup}`; } c.fillText(r[0], 36, ry + rh / 2);
      const vis = show[i] ?? 1; if (vis > 0) { c.globalAlpha = vis; const fit = (txt, mw, sz) => { let z = sz; c.font = `400 ${z}px ${FONT.disp}`; while (c.measureText(txt).width > mw && z > 14) { z -= 2; c.font = `400 ${z}px ${FONT.disp}`; } };
        fit(r[1], w * 0.28, 40); c.fillStyle = PAL.gold; c.fillText(r[1], w * 0.4, ry + rh / 2 + 4); fit(r[2], w * 0.27, 40); c.fillStyle = '#E8A060'; c.fillText(r[2], w * 0.7, ry + rh / 2 + 4); c.globalAlpha = 1; } });
  }, { out: ko });
}
