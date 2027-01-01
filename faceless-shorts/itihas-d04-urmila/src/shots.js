// Day 4 · Valmiki Check #4: "Did Lakshman really not sleep for 14 years?" (editor_plan.md section I).
// Frame 0 = the contradiction on screen: Ram (light form) gently waking a sleeping Lakshman at dawn.
// Same grammar as the long-form: Valmiki in colour, later tellings on the amber shadow screen. Header pinned at the top.
import * as K from './core/puppet.js';
import * as E from './core/epic.js';
import * as S from './core/sets.js';
import * as X from './core/props2d.js';
import { POSES as P } from './core/cast.js';
const { PW, FLOOR, PAL, clamp, eio, lerp } = K;

export function buildShots({ lines, words, script, lang }) {
  const hi = lang === 'hi', tx = (o) => (typeof o === 'string' ? o : o[lang]);
  const LI = (key) => { const i = lines.lines.findIndex((l) => l.key === key); if (i < 0) throw new Error('no line ' + key); return i; };
  const L = (key, off = 0) => lines.lines[LI(key)].start + off, Le = (key) => lines.lines[LI(key)].end;
  const W = (key, pre, which = 's') => {
    const i = LI(key), p = tx(pre).toLowerCase(), ws = words.filter((w) => w.line === i);
    const caps = script.lines[i].caps.replace(/\|/g, ' ').split(/\s+/).filter(Boolean).map((c) => c.replace(/[*^]/g, '').toLowerCase().replace(/[^a-z0-9']/g, ''));
    const j = caps.findIndex((c) => c.startsWith(p)); if (j < 0) throw new Error(`word "${p}" not in line ${key}`);
    return ws[Math.min(j, ws.length - 1)][which];
  };
  const kin = (t, a, d = 0.4) => clamp((t - a) / d);
  const shots = [], cues = [], cue = (t, type, o = {}) => cues.push({ t: +Math.max(0, t).toFixed(3), type, ...o });
  const header = (g, t) => K.board(g, PW / 2, script.header, { k: 1, t, size: 54, y: 96, hi });
  const series = script.series;
  const badge = (g) => { g.save(); g.font = '600 22px Cinzel'; g.letterSpacing = '3px'; g.textAlign = 'center'; g.textBaseline = 'middle';
    const w = g.measureText(series).width + 44; g.fillStyle = 'rgba(30,15,6,0.78)'; g.beginPath(); g.roundRect(PW / 2 - w / 2, 1832, w, 40, 20); g.fill(); g.strokeStyle = PAL.goldDk; g.lineWidth = 1.5; g.stroke(); g.fillStyle = PAL.brassHi; g.fillText(series, PW / 2, 1853); g.restore(); };
  const shot = (id, at, draw, o = {}) => { const ov = o.over; shots.push({ id, at, draw, ...o, over: (g, lt, d, t) => { if (ov) ov(g, lt, d, t); header(g, t); badge(g); } }); };
  const lying = (g, who, x, y, s, t, { face = 1, expr = 'calm', sil = null } = {}) => { const so = sil == null ? {} : { sil: true, silCol: sil === 'light' ? '#FFF1CC' : '#1A1210', silRim: sil === 'light' ? '#E8A040' : '#FFD58A' };
    g.save(); g.translate(x, y); g.rotate(-Math.PI / 2 * face * 0.98); E.char(g, 0, 0, s, { who, t: t * 0.3, face, ...so, pose: { ...P.stand, armN: [0.1, 0.2], armF: [-0.05, 0.1], expr, blink: expr === 'calm' ? 1 : 0 } }); g.restore(); };
  const silC = (g, who, x, y, s, t, o = {}) => E.char(g, x, y, s, { who, t, sil: true, silCol: o.light ? '#FFF1CC' : '#1A1210', silRim: o.light ? '#E8A040' : '#FFD58A', ...o });
  const stamp = (g, t, a, text, x, y) => { if (t < a) return; const k = clamp((t - a) / 0.25), s = 1.6 - 0.6 * eio(k); g.save(); g.translate(x, y); g.rotate(-0.14); g.scale(s, s); g.globalAlpha = Math.min(1, k * 2);
    g.font = '400 70px "Rozha One", Caladea, serif'; const w = g.measureText(text).width + 70, h = 110; g.strokeStyle = '#B8322A'; g.lineWidth = 8; g.strokeRect(-w / 2, -h / 2, w, h); g.lineWidth = 3; g.strokeRect(-w / 2 + 12, -h / 2 + 12, w - 24, h - 24);
    g.fillStyle = '#B8322A'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, 0, 6); g.restore(); };
  const chip = (g, t, a, text, x, y, gold = false) => { const k = kin(t, a, 0.35); if (k <= 0) return; g.save(); g.globalAlpha = k; g.font = '600 44px Mukta, Caladea, sans-serif'; const w = g.measureText(text).width + 50;
    g.fillStyle = 'rgba(14,10,20,0.7)'; g.beginPath(); g.roundRect(x - w / 2, y, w, 70, 35); g.fill(); if (gold) { g.strokeStyle = '#F0B83A'; g.lineWidth = 3; g.stroke(); } g.fillStyle = gold ? '#F0B83A' : '#F6E7C8'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, x, y + 37); g.restore(); };
  const screen = (g, t) => { const lk = K.lamp(t); g.fillStyle = '#3A1E0E'; g.fillRect(0, 0, PW, 1920); const rg = g.createRadialGradient(540, 760, 30, 540, 760, 1100 * lk); rg.addColorStop(0, '#EFD29A'); rg.addColorStop(0.3, '#DDB06A'); rg.addColorStop(0.65, '#A8703A'); rg.addColorStop(1, '#4A2812'); g.fillStyle = rg; g.fillRect(0, 0, PW, 1920); g.fillStyle = 'rgba(40,20,8,0.55)'; g.fillRect(0, FLOOR + 40, PW, 1920); };
  const altarFire = (g, x, y, t, s = 1) => { g.fillStyle = '#6E4A2C'; g.fillRect(x - 120 * s, y - 34 * s, 240 * s, 34 * s); g.fillStyle = '#5A3A22'; g.fillRect(x - 90 * s, y - 68 * s, 180 * s, 34 * s); S.flame(g, x, y - 70 * s, 2.2 * s, t); S.embers(g, t, 26, { x0: x - 160, x1: x + 160, y0: y - 80, h: 700 }); };

  // 1. hook: Ram wakes the sleeping Lakshman (frame 0)
  { const b = L('nights');
    shot('s1', 0, (g, lt, d, t) => { S.back(g, 'forest', t); lying(g, 'lakshmana', 160, FLOOR + 30, 1.05, t, { face: -1 }); E.char(g, 860, FLOOR + 20, 1.05, { who: 'rama', face: -1, t, pose: { ...P.kneel, armN: [1.2 + 0.08 * Math.sin(t * 5), 0.4] } }); S.mist(g, t, FLOOR - 200); S.front(g, 'forest', t); },
      { note: 'Ram wakes Lakshman', camK: [[0, 2.3, 300, 1240], [0.9, 2.1, 740, 1230], [1.35, 1.45, 560, 1100], [2.4, 1.5, 580, 1090], [2.75, 1.65, 860, 1000], [4.2, 1.6, 820, 1020], [b, 1.3, 560, 1080]] });
    cue(0, 'swell'); }
  // 2. nights: Tamasa watch, then the Ganga with Guha
  { const a = L('nights'), g2 = W('nights', 'ganga');
    shot('s2', a, (g, lt, d, t) => { S.back(g, 'night', t);
      if (t < g2) { E.char(g, 760, FLOOR, 1.05, { who: 'lakshmana', face: -1, t, pose: P.guard }); lying(g, 'rama', 60, FLOOR + 40, 0.8, t, { face: -1 }); }
      else { S.flame(g, 470, FLOOR - 20, 1.2, t); E.char(g, 250, FLOOR, 1.0, { who: 'guha', t, pose: P.talk, talk: 0.5 }); E.char(g, 780, FLOOR, 1.05, { who: 'lakshmana', face: -1, t, pose: P.stand }); }
      S.fireflies(g, t, 20); S.front(g, 'night', t); },
      { note: 'Tamasa / Ganga', xf: 0.2, camK: [[a, 1.35, 620, 1050], [g2 - 0.1, 1.45, 700, 1000], [g2, 1.25, 540, 1050], [Le('nights'), 1.4, 640, 1000]],
        over: (g, lt, d, t) => { chip(g, t, a + 0.3, hi ? 'तमसा' : 'Tamasa', 540, 300); chip(g, t, g2, hi ? 'गंगा' : 'Ganga', 540, 390); } }); }
  // 3. woke: the verse card at dawn
  { const a = L('woke'), wr = W('woke', 'ram');
    shot('s3', a, (g, lt, d, t) => { S.back(g, 'forest', t); S.rays(g, t, 900, 300, { a: 0.14 }); lying(g, 'lakshmana', 150, FLOOR + 30, 1.0, t, { face: -1 }); E.char(g, 830, FLOOR + 20, 1.0, { who: 'rama', face: -1, t, pose: { ...P.kneel, armN: [1.2, 0.4] } }); S.front(g, 'forest', t); },
      { note: 'verse 2.56.1', xf: 0.2, camK: [[a, 1.2, 560, 1050], [Le('woke'), 1.45, 600, 1150]],
        over: (g, lt, d, t) => X.scroll(g, PW / 2, 520, 1, kin(t, wr - 0.2, 0.5), hi ? 'राम ने लक्ष्मण को धीरे से जगाया' : 'Rama gently woke Lakshmana', { hi, title: hi ? 'वाल्मीकि · 2.56.1' : 'VALMIKI · 2.56.1' }) });
    cue(wr, 'hit'); }
  // 4. tika: the commentary, stamp
  { const a = L('tika'), st = Le('tika') - 1.6;
    shot('s4', a, (g, lt, d, t) => { S.back(g, 'ashram', t); E.char(g, 560, FLOOR, 1.15, { who: 'sage', t, pose: P.think }); X.book(g, 800, FLOOR - 420, 1.0, hi ? 'तिलक टीका' : 'Tilaka', hi ? '18वीं सदी' : '18th c.'); S.front(g, 'ashram', t); },
      { note: 'Tilaka commentary', xf: 0.2, camK: [[a, 1.4, 640, 1000], [Le('tika'), 1.25, 620, 1000]],
        over: (g, lt, d, t) => stamp(g, t, st, hi ? 'वाल्मीकि में नहीं' : 'NOT IN VALMIKI', PW / 2, 560) });
    cue(st, 'slam'); }
  // 5. urmila: shadow screen, Nidra Devi (light) drifts to Urmila asleep
  { const a = L('urmila'), te = W('urmila', 'telugu');
    shot('s5', a, (g, lt, d, t) => { screen(g, t); silC(g, 'lakshmana', 230, FLOOR, 0.95, t, { light: true, pose: P.guard });
      const nx = lerp(300, 700, kin(t, te, 3.5)); silC(g, 'sita', nx, 900, 0.5, t, { light: true, pose: P.bless });
      lying(g, 'urmila', 760, FLOOR + 20, 0.9, t, { sil: 'dark' }); },
      { note: 'Telugu songs: Nidra Devi to Urmila', xf: 0.25, camK: [[a, 1.2, 540, 1050], [Le('urmila'), 1.35, 620, 1020]],
        over: (g, lt, d, t) => chip(g, t, te, hi ? 'तेलुगु लोकगीत' : 'Telugu songs', 540, 300) }); }
  // 6. indrajit: the fire, the real condition, "new video"
  { const a = L('indrajit'), pu = W('indrajit', hi ? 'puraan' : 'purana'), na = W('indrajit', hi ? 'naye' : 'new');
    shot('s6', a, (g, lt, d, t) => { S.back(g, 'night', t); g.fillStyle = 'rgba(8,4,16,0.45)'; g.fillRect(0, 0, PW, 1920); altarFire(g, 420, FLOOR + 10, t); E.char(g, 760, FLOOR + 6, 1.1, { who: 'indrajit', face: -1, t, pose: { ...P.kneel, expr: 'calm', blink: 1 } }); },
      { note: 'Indrajit at the fire', xf: 0.2, camK: [[a, 1.3, 560, 1050], [Le('indrajit'), 1.5, 520, 1000]],
        over: (g, lt, d, t) => { stamp(g, t, pu, hi ? 'पुराण' : 'PURANA', PW / 2 - 120, 420);
          const k = kin(t, na, 0.3); if (k > 0) { g.save(); g.globalAlpha = k; g.fillStyle = '#F2762E'; g.font = '400 70px "Rozha One", serif'; g.textAlign = 'center'; g.fillText(hi ? 'पूरी कहानी ↓' : 'Full story ↓', PW / 2, 1560 + 10 * Math.sin(t * 6)); g.restore(); } } });
    cue(pu, 'slam'); }
  // 7. cta: eyes open, fire flares
  { const a = L('cta');
    shot('s7', a, (g, lt, d, t) => { S.back(g, 'night', t); g.fillStyle = 'rgba(8,4,16,0.45)'; g.fillRect(0, 0, PW, 1920); altarFire(g, 420, FLOOR + 10, t, 1 + 0.3 * kin(t, a + 0.4, 0.6)); E.char(g, 760, FLOOR + 6, 1.1, { who: 'indrajit', face: -1, t, pose: { ...P.kneel, expr: t > a + 0.6 ? 'angry' : 'calm', blink: t > a + 0.5 ? 0 : 1 } }); },
      { note: 'eyes open', xf: 0.15, camK: [[a, 1.6, 720, 900], [Le('cta') + 1, 1.85, 740, 860]] });
    cue(a + 0.4, 'boom'); }
  return { shots, cues, cap: undefined };
}
