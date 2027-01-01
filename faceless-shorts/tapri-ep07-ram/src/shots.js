// Tech ki Tapri ep07: "Phone mehenga kyun hua? AI ne tumhari RAM kha li". Retention playbook layout (full-bleed footage every line,
// header on top, overlays via shot.over(), no end card) + the coding-soundtrack outro (Mehsoos, Kidjaywest).
// Footage: Redmi India (REDMI A7 Pro 5G launch film), Micron ("A New Chip Off the Block"), NVIDIA (Data Center Tour): 9:16 cuts in media/.
// Word indices follow the caption tokens of each line (script.json caps).
import { ctx } from './core/lib.js';
import { L, Le, lineWords } from './core/timing.js';
import * as K from './core/tapri.js';
import * as M from './core/media.js';
import * as G from './core/gta.js';
const { P } = K, { CX, app, chip, stamp, k01 } = G;
const wt = (i, n) => { const ws = lineWords(i); return (ws[Math.min(n, ws.length - 1)] || { s: L(i) }).s; };

export function buildShots(script) {
  const S = [], CUES = [], N = script.lines.length;
  const cue = (t, type, o = {}) => CUES.push({ t: +Math.max(0, t).toFixed(3), type, ...o });
  const at = (i) => (i === 0 ? 0 : L(i) - 0.15);
  const endOf = (i) => (i < N - 1 ? at(i + 1) : Le(N - 1) + (script.tail || 1.2));
  const seq = (i, head, credit, parts, over) => {       // parts: [clip, startWord, rate]
    const segs = parts.map(([f, w, rate = 1], k) => ({ id: `L${i}_${k}_${f}`, f, a: k === 0 ? at(i) : wt(i, w) - 0.08, rate }));
    segs.forEach((s, k) => { const e = k < segs.length - 1 ? segs[k + 1].a : endOf(i); M.clip(s.id, `media/${s.f}.mp4`, { at: s.a, len: e - s.a + 0.4, from: 0, rate: s.rate }); });
    S.push({ id: `S${i}`, at: at(i), note: head, draw() {},
      fullbleed: (t) => { let s = segs[0]; for (const x of segs) if (t >= x.a) s = x; return { id: s.id, head, credit: typeof credit === 'function' ? credit(s.f) : credit, push: 0.035 }; },
      over: over || null });
    if (i) cue(at(i), 'whoosh', { gain: 0.35 });
    segs.slice(1).forEach((s) => cue(s.a, 'whoosh', { gain: 0.18 }));
  };
  const SRC = (f) => (/^phone/.test(f) ? 'REDMI A7 PRO 5G · REDMI INDIA' : /^(gpu|dc|streams)$/.test(f) ? 'NVIDIA · DATA CENTER TOUR' : 'MICRON · HOW MEMORY CHIPS ARE MADE');
  const tag = (x, y, text, col, s, size = 76) => {      // a price tag
    if (s <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.rotate(-0.04); ctx.font = `800 ${size}px Baloo`;
    const w = ctx.measureText(text).width + 90; ctx.fillStyle = P.cream; ctx.beginPath(); ctx.roundRect(-w / 2, -size * 0.75, w, size * 1.5, 18); ctx.fill();
    ctx.fillStyle = P.roast; ctx.beginPath(); ctx.arc(-w / 2 + 34, 0, 12, 0, K.TAU); ctx.fill(); K.txt(ctx, text, 18, 4, { size, color: col }); ctx.restore();
  };

  // 0 Redmi 0 ka 1 ye 2 phone 3 ₹15,999 4 ka 5 tha, 6 ab 7 ₹18,999 8 ka 9 hai. 10
  seq(0, 'PHONE MEHENGA KYUN?', SRC, [['phone', 0, 0.8]], (t) => {
    const flip = t > wt(0, 8) - 0.05;
    if (t > wt(0, 4) - 0.05) tag(CX, 640, flip ? '₹18,999' : '₹15,999', flip ? P.chilli : P.roast, app(t, flip ? wt(0, 8) - 0.05 : wt(0, 4) - 0.05, 0.25), 92);
    if (flip) stamp(t, wt(0, 8) + 0.25, '+₹3,000', CX + 210, 790, P.chilli, 60, 0.08);
  });
  cue(0.02, 'thud', { gain: 0.6 }); cue(wt(0, 4) - 0.05, 'pop', { gain: 0.5 }); cue(wt(0, 8) - 0.05, 'slam', { gain: 0.75 });

  // 1: 15-16 0 November 1 se 2 Samsung 3 aur 4 Xiaomi 5 ne 6 40 7 se 8 zyada 9 variant 10 mehenge 11 kar 12 diye, 13 kuch 14 to 15 18 16 percent 17 se 18 zyada. 19
  seq(1, '15–16 NOVEMBER', SRC, [['phone2', 0, 0.7], ['phone', 7, 0.7]], (t) => {
    if (t > wt(1, 3)) chip(CX, 520, 'SAMSUNG  +3.1% – 9.5%', { col: P.chai, s: app(t, wt(1, 3)), size: 42, dark: true });
    if (t > wt(1, 5)) chip(CX, 630, 'XIAOMI  +4.3% – 18.75%', { col: P.chilli, s: app(t, wt(1, 5)), size: 42, dark: true });
    if (t > wt(1, 7)) chip(CX, 740, '40+ VARIANTS', { col: G.NEON2, s: app(t, wt(1, 7)), size: 42, dark: true });
    if (t > wt(1, 16)) stamp(t, wt(1, 16), '+18.75%', CX, 880, P.chilli, 90, -0.07);
  });
  cue(wt(1, 3), 'pop', { gain: 0.45 }); cue(wt(1, 5), 'pop', { gain: 0.45 }); cue(wt(1, 7), 'pop', { gain: 0.45 }); cue(wt(1, 16), 'slam', { gain: 0.65 });

  // 2: Par 0 aakhir 1 daam 2 kyun 3 badhe? 4 Kyunki 5 AI 6 tumhari 7 RAM 8 kha 9 gaya. 10
  seq(2, 'ASLI WAJAH?', SRC, [['streams', 0, 0.8]], (t) => {
    if (t > wt(2, 6)) stamp(t, wt(2, 6), 'AI', CX, 600, G.NEON2, 140, -0.05);
    if (t > wt(2, 8)) stamp(t, wt(2, 8), 'NE RAM KHA LI', CX, 790, P.chilli, 70, 0.04);
  });
  cue(wt(2, 6), 'slam', { gain: 0.7 }); cue(wt(2, 8), 'thud', { gain: 0.6 });

  // 3: AI 0 chips 1 ko 2 chahiye 3 HBM, 4 yaani 5 ek 6 ke 7 upar 8 ek 9 memory 10 ki 11 partein. 12 Aur 13 isme 14 munafa 15 aam 16 RAM 17 se 18 lagbhag 19 teen 20 guna 21 hai. 22
  seq(3, 'HBM = AI KI MEMORY', SRC, [['gpu', 0, 0.8], ['dies', 14, 0.8]], (t) => {
    if (t > wt(3, 4) && t < wt(3, 14)) {                 // the HBM stack builds layer by layer
      chip(CX, 470, 'HBM', { col: G.NEON2, s: app(t, wt(3, 4)), size: 56, dark: true });
      const n = Math.min(8, Math.floor((t - wt(3, 6)) / 0.16) + 1);
      for (let k = 0; k < n && t > wt(3, 6); k++) { const y = 860 - k * 34; ctx.save(); ctx.fillStyle = k % 2 ? '#3FE0FF' : '#2BB5D8'; ctx.globalAlpha = 0.95; ctx.beginPath(); ctx.roundRect(CX - 170, y, 340, 26, 6); ctx.fill(); ctx.strokeStyle = 'rgba(14,10,8,.8)'; ctx.lineWidth = 4; ctx.stroke(); ctx.restore(); }
    }
    if (t > wt(3, 16)) {                                  // margins: ordinary DRAM 20–30% vs HBM ~70%+
      const k = app(t, wt(3, 16), 0.5), bars = [['AAM RAM', 0.3, P.chai, '20–30%'], ['HBM', 0.7, G.NEON2, '70%+']];
      bars.forEach(([name, v, col, lab], j) => { const x = CX - 150 + j * 300, h = 420 * v * Math.min(1, k); ctx.save(); ctx.fillStyle = 'rgba(14,10,8,.75)'; ctx.fillRect(x - 80, 460, 160, 470); ctx.fillStyle = col; ctx.fillRect(x - 60, 900 - h, 120, h);
        K.txt(ctx, lab, x, 880 - h - 30, { size: 40, color: col }); K.txt(ctx, name, x, 925, { size: 30, color: P.cream }); ctx.restore(); });
      K.txt(ctx, 'MUNAFA', CX, 430, { size: 40, color: P.cream, alpha: Math.min(1, k) });
    }
    if (t > wt(3, 21)) stamp(t, wt(3, 21), '~3X', CX, 640, G.SUN, 110, -0.08);
  });
  cue(wt(3, 4), 'pop', { gain: 0.5 }); for (let k = 0; k < 8; k++) cue(wt(3, 6) + k * 0.16, 'tock', { gain: 0.22 }); cue(wt(3, 21), 'slam', { gain: 0.6 });

  // 4: Factoriyan 0 to 1 wahi 2 hain, 3 isliye 4 Samsung, 5 SK 6 Hynix 7 aur 8 Micron 9 ne 10 phone 11 waali 12 RAM 13 ki 14 lines 15 AI 16 pe 17 shift 18 kar 19 deen. 20
  seq(4, 'WAHI FACTORIES', SRC, [['clean', 0, 0.8], ['litho', 5, 0.8], ['wafer', 11, 0.8], ['conveyor', 17, 0.8]], (t) => {
    [['SAMSUNG', 5], ['SK HYNIX', 6], ['MICRON', 9]].forEach(([n, w], j) => { if (t > wt(4, w) && t < wt(4, 11)) chip(CX, 520 + j * 105, n, { col: P.chai, s: app(t, wt(4, w)), size: 44, dark: true }); });
    if (t > wt(4, 11)) { const sw = t > wt(4, 19) - 0.05; chip(CX, 600, sw ? 'LINE → AI SERVERS' : 'LINE → PHONE RAM', { col: sw ? G.NEON2 : P.chai, s: app(t, sw ? wt(4, 19) - 0.05 : wt(4, 11), 0.25), size: 48, dark: true }); }
    if (t > wt(4, 19)) stamp(t, wt(4, 19), 'SHIFT', CX, 780, G.NEON2, 84, -0.06);
  });
  cue(wt(4, 5), 'pop', { gain: 0.35 }); cue(wt(4, 6), 'pop', { gain: 0.35 }); cue(wt(4, 9), 'pop', { gain: 0.35 }); cue(wt(4, 19), 'slam', { gain: 0.6 });

  // 5: Isliye 0 phone 1 waali 2 memory 3 ki 4 kami 5 hai 6 aur 7 wo 8 mehengi 9 bhi. 10 Analyst 11 kehte 12 hain 13 ki 14 ye 15 dikkat 16 kam 17 se 18 kam 19 2027 20 tak 21 rahegi. 22
  seq(5, 'KAB TAK?', SRC, [['modules', 0, 0.8], ['dc', 12, 0.7]], (t) => {
    if (t > wt(5, 5) && t < wt(5, 12)) stamp(t, wt(5, 5), 'KAMI + MEHENGI', CX, 640, P.chilli, 70, -0.05);
    if (t > wt(5, 22) - 0.05) {                           // a desk calendar flips to 2027
      const s = app(t, wt(5, 22) - 0.05, 0.3); ctx.save(); ctx.translate(CX, 640); ctx.scale(s, s); ctx.rotate(0.04);
      ctx.fillStyle = P.cream; ctx.beginPath(); ctx.roundRect(-190, -170, 380, 340, 22); ctx.fill(); ctx.fillStyle = P.chilli; ctx.beginPath(); ctx.roundRect(-190, -170, 380, 90, [22, 22, 0, 0]); ctx.fill();
      K.txt(ctx, 'KAM SE KAM', 0, -125, { size: 38, color: P.cream }); K.txt(ctx, '2027', 0, 40, { size: 130, color: P.roast }); ctx.restore();
    }
  });
  cue(wt(5, 5), 'thud', { gain: 0.5 }); cue(wt(5, 22) - 0.05, 'slam', { gain: 0.65 });

  // 6: Kya 0 tum 1 naya 2 phone 3 abhi 4 loge, 5 ya 6 2027 7 tak 8 rukoge? 9 Comment 10 mein 11 batao. 12
  seq(6, 'TUM KYA KAROGE?', SRC, [['phone', 0, 0.6]], (t) => {
    if (t > wt(6, 4)) chip(CX - 170, 620, 'ABHI', { col: P.chai, s: app(t, wt(6, 4)), size: 72, dark: true });
    if (t > wt(6, 7)) chip(CX + 170, 620, '2027', { col: G.NEON2, s: app(t, wt(6, 7)), size: 72, dark: true });
    if (t > wt(6, 10)) G.commentBox(t, wt(6, 10), wt(6, 10) + 0.3, 'ABHI ya 2027', 800);
  });
  cue(wt(6, 4), 'pop', { gain: 0.45 }); cue(wt(6, 7), 'pop', { gain: 0.45 }); cue(wt(6, 10), 'pop', { gain: 0.4 });

  // 7 CODING SOUNDTRACK outro: Aur 0 jaate-jaate, 1 aaj 2 ka 3 coding 4 soundtrack 5 hai 6 Kidjaywest 7 ka 8 Mehsoos, 9 jiski 10 beat 11
  // Stoic 12 aur 13 pilotkid 14 ne 15 banaayi 16 hai. 17 Gaana 18 poochhta 19 hai, 20 ki 21 mehsoos 22 hunda? 23 To 24 raat 25 ke 26 2 27 baje 28 code 29 ... chalaao. 39
  const OS = script.outro_song || {};
  M.image('cover', OS.cover || 'media/mehsoos_cover.jpg');
  seq(7, 'CODING SOUNDTRACK', SRC, [['dc', 0, 0.35], ['streams', 23, 0.45], ['clean', 41, 0.7]], (t) => {
    const a = wt(7, 7), drop = Le(7), beat = t > drop ? 1 + 0.04 * Math.max(0, Math.sin((t - drop) * Math.PI * 2 * 1.35)) : 1;
    ctx.save(); ctx.translate(CX - 40, 600); ctx.scale(beat, beat); G.record(t, a, 'cover', 0, 0, 210); ctx.restore();
    if (t > wt(7, 9)) G.neonText(OS.title || 'MEHSOOS', CX, 875, 84, G.NEON2, app(t, wt(7, 9)));
    if (t > wt(7, 12)) K.txt(ctx, OS.artists || '', CX, 945, { size: 34, font: 'JBM', weight: 700, color: P.cream, alpha: Math.min(1, (t - wt(7, 12)) / 0.3) });
    if (t > wt(7, 23) && t < wt(7, 26) + 0.6) stamp(t, wt(7, 23), 'KI MEHSOOS HUNDA?', CX, 330, G.SUN, 58, -0.04);
    if (t > wt(7, 32)) G.notes(t, CX - 40, 600, 1);
  });
  cue(wt(7, 9), 'pop', { gain: 0.4 });

  return { shots: S, cues: CUES.sort((a, b) => a.t - b.t) };
}
