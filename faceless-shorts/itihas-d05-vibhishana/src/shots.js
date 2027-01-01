// Day 5 · Valmiki Check #5: "Did Ravan really kick Vibhishan?" (hi/en script.json, 7 lines).
// Grammar as Day 4: Valmiki in colour on the epic sets; later tellings (Tulsidas, the popular kick) on the amber shadow screen.
// The kick appears ONLY on the amber screen. Rama and Lakshmana are divine (light form, no drawn face) via cast.js.
// Every timed beat is a caption-word prefix W(key, {hi, en}[, nth]) so the cut re-times itself when the real voice lands.
// Art ported from long-form #3 lives in src/art5.js; transitions (tr: whip | leak | zoom) live in main.js.
import * as K from './core/puppet.js';
import * as X from './core/props2d.js';
import * as A from './art5.js';
const { E, S, P, M } = A;
const { PW, FLOOR, PAL, clamp, eio, lerp } = K;

export function buildShots({ lines, words, script, lang }) {
  const hi = lang === 'hi', tx = (o) => (o != null && typeof o === 'object' ? o[lang] : o);
  const LI = (key) => { const i = lines.lines.findIndex((l) => l.key === key); if (i < 0) throw new Error('no line ' + key); return i; };
  const L = (key, off = 0) => lines.lines[LI(key)].start + off, Le = (key, off = 0) => lines.lines[LI(key)].end + off;
  // W(key, prefix, nth = 0, which = 's'): time of the nth caption word in line `key` that starts with the prefix
  const W = (key, pre, nth = 0, which = 's') => {
    const i = LI(key), p = tx(pre).toLowerCase(), n = tx(nth) || 0, ws = words.filter((w) => w.line === i);
    const caps = script.lines[i].caps.replace(/\|/g, ' ').split(/\s+/).filter(Boolean).map((c) => c.replace(/[*^]/g, '').toLowerCase().replace(/[^a-z0-9']/g, ''));
    const js = caps.map((c, j) => (c.startsWith(p) ? j : -1)).filter((j) => j >= 0); if (js.length <= n) throw new Error(`word "${p}" #${n} not in line ${key}`);
    return ws[Math.min(js[n], ws.length - 1)][which];
  };
  const kin = (t, a, d = 0.4) => clamp((t - a) / d);
  const KF = (...rows) => { const out = []; for (const r of rows) { const p = out[out.length - 1]; out.push(p && r[0] < p[0] + 0.05 ? [p[0] + 0.05, ...r.slice(1)] : r); } return out; };   // camK rows kept in time order
  const shots = [], cues = [], cue = (t, type, o = {}) => cues.push({ t: +Math.max(0, t).toFixed(3), type, ...o });
  const shot = (id, at, draw, o = {}) => { const sh = { id, at, draw, ...o }; shots.push(sh); return sh; };
  const dur = lines.duration;

  // ---------- pinned HUD (main.js draws it after the transition composite) ----------
  const series = script.series;
  const hud = (g, t) => {
    K.board(g, PW / 2, script.header, { k: 1, t, size: 54, y: 96, hi });
    g.save(); g.font = '600 22px Cinzel'; g.letterSpacing = '3px'; g.textAlign = 'center'; g.textBaseline = 'middle';
    const w = g.measureText(series).width + 44; g.fillStyle = 'rgba(30,15,6,0.78)'; g.beginPath(); g.roundRect(PW / 2 - w / 2, 1832, w, 40, 20); g.fill(); g.strokeStyle = PAL.goldDk; g.lineWidth = 1.5; g.stroke(); g.fillStyle = PAL.brassHi; g.fillText(series, PW / 2, 1853); g.restore();
  };
  // ---------- text pieces (max 2 levels per scene besides the pinned header) ----------
  const stamp = (g, t, a, b, text, x, y, size = 76) => { if (t < a || t > b) return; const k = clamp((t - a) / 0.25), out = clamp((t - (b - 0.3)) / 0.3), s = 1.6 - 0.6 * eio(k);
    g.save(); g.translate(x, y); g.rotate(-0.12); g.scale(s, s); g.globalAlpha = Math.min(1, k * 2) * (1 - out);
    g.font = `400 ${size}px "Rozha One", serif`; const w = g.measureText(text).width + 70, h = size * 1.45;
    g.fillStyle = 'rgba(255,244,220,0.82)'; g.fillRect(-w / 2, -h / 2, w, h);
    g.strokeStyle = '#B8322A'; g.lineWidth = 8; g.strokeRect(-w / 2, -h / 2, w, h); g.lineWidth = 3; g.strokeRect(-w / 2 + 12, -h / 2 + 12, w - 24, h - 24);
    g.fillStyle = '#B8322A'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, 0, size * 0.08); g.restore(); };
  const chip = (g, t, a, b, text, x, y, { col = '#F6E7C8', ring = null, size = 46 } = {}) => { const k = kin(t, a, 0.3), out = b == null ? 0 : clamp((t - (b - 0.25)) / 0.25); if (k <= 0 || out >= 1) return;
    g.save(); g.globalAlpha = k * (1 - out); g.translate(x, y + (1 - eio(k)) * 30); g.font = `700 ${size}px Mukta, Caladea, sans-serif`; const w = g.measureText(text).width + 56, h = size + 30;
    g.fillStyle = 'rgba(14,10,20,0.74)'; g.beginPath(); g.roundRect(-w / 2, -h / 2, w, h, h / 2); g.fill(); if (ring) { g.strokeStyle = ring; g.lineWidth = 3.5; g.stroke(); }
    g.fillStyle = col; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, 0, 3); g.restore(); };
  const speech = (g, t, a, b, text, x, y, tailX) => { const k = kin(t, a, 0.22), out = clamp((t - (b - 0.25)) / 0.25); if (k <= 0 || out >= 1) return;
    const s = 0.6 + 0.4 * (k < 1 ? 1 + 0.25 * Math.sin(k * Math.PI) : 1); g.save(); g.globalAlpha = Math.min(1, k * 2) * (1 - out); g.translate(x, y); g.scale(s, s);
    g.font = `400 ${hi ? 76 : 66}px "Rozha One", serif`; const w = g.measureText(text).width + 80, h = hi ? 124 : 112;
    g.fillStyle = '#FFF4D6'; g.beginPath(); g.roundRect(-w / 2, -h / 2, w, h, 40); g.moveTo(tailX - 30, h / 2 - 4); g.lineTo(tailX - 70, h / 2 + 70); g.lineTo(tailX + 20, h / 2 - 4); g.fill();
    g.strokeStyle = '#24160F'; g.lineWidth = 5; g.beginPath(); g.roundRect(-w / 2, -h / 2, w, h, 40); g.stroke();
    g.fillStyle = '#B8322A'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, 0, hi ? 8 : 6); g.restore(); };
  const cite = (g, t, a, b, text) => { const out = b == null ? 0 : clamp((t - (b - 0.3)) / 0.3); if (out >= 1) return; g.save(); g.globalAlpha = 1 - out; K.cite(g, text, { k: kin(t, a, 0.35), size: 30, hi, x: 60, y: FLOOR + 44 }); g.restore(); };
  const plaque = (g, t, a, b, line, gloss, y, title = '') => { const k = kin(t, a, 0.35), out = clamp((t - (b - 0.3)) / 0.3); if (k <= 0 || out >= 1) return;
    g.save(); g.globalAlpha = k * (1 - out); g.translate(PW / 2, y + (1 - eio(k)) * 40); const w = 940, h = (gloss ? 150 : 110) + (title ? 52 : 0);
    if (title) g.translate(0, 0);
    const lg = g.createLinearGradient(0, -h / 2, 0, h / 2); lg.addColorStop(0, '#F1E2BE'); lg.addColorStop(1, '#D9C392'); g.fillStyle = lg; g.beginPath(); g.roundRect(-w / 2, -h / 2, w, h, 20); g.fill(); g.strokeStyle = '#F0B83A'; g.lineWidth = 5; g.stroke();
    g.fillStyle = 'rgba(80,50,20,0.55)'; g.beginPath(); g.arc(-w / 2 + 32, 0, 7, 0, Math.PI * 2); g.arc(w / 2 - 32, 0, 7, 0, Math.PI * 2); g.fill();
    g.textAlign = 'center'; g.textBaseline = 'middle'; const y0 = title ? 26 : 0;
    if (title) { g.fillStyle = '#7A2A22'; g.font = hi ? '700 34px Mukta' : '700 32px Caladea'; g.fillText(title, 0, -h / 2 + 34); }
    g.fillStyle = '#24160F'; g.font = '400 54px "Tiro Devanagari Hindi"'; g.fillText(line, 0, y0 + (gloss ? -22 : 4));
    if (gloss) { g.fillStyle = '#5A2E12'; g.font = '700 34px Caladea'; g.fillText(gloss, 0, y0 + 42); } g.restore(); };

  // ---------- characters / poses ----------
  const kickPose = { ...P.angry, lean: -0.12, legN: [1.25, 0.1], legF: [-0.15, 0.05], expr: 'angry' };
  const windup = { ...P.angry, lean: 0.06, legN: [-0.35, 0.75], expr: 'angry' };
  const ravanKick = (kT, pre = []) => [[-1e3, P.angry], ...pre.filter((k) => k[0] < kT - 0.55), [kT - 0.4, windup], [kT - 0.06, kickPose], [kT + 0.6, P.angry]];
  const threat = [[0.6, { ...P.point, lean: 0.12, expr: 'angry' }], [1.3, { ...P.angry, lean: 0.08 }], [2.0, { ...P.point, lean: 0.14, armN: [1.6, 0.1], expr: 'angry' }], [2.7, P.angry]];   // Ravan menaces before the kick
  const stagger = { lean: -0.3, head: -0.25, armN: [1.7, 0.3], armF: [1.4, 0.4], handN: 'open', handF: 'open', legN: [0.35, 0.1], legF: [-0.25, 0.1], expr: 'shock' };
  const knocked = { lean: -0.4, head: -0.1, armN: [1.1, 0.4], armF: [-0.7, 0.2], handN: 'open', handF: 'open', legN: [1.45, 0.15], legF: [1.2, 0.55], drop: 190, expr: 'shock' };   // sitting on the floor, thrown back

  // ================= 1. hook: the popular image, the kick as a shadow play (frame 0 moving) =================
  const kT = W('hook', { hi: 'laat', en: 'kick' }), vT = W('hook', 'valmiki'), nT = W('hook', { hi: 'zikr', en: 'nowhere' });
  const CAM0 = [0, 1.75, 480, 740];                                            // frame 0 (the loop bridge ends on exactly this)
  const hookDraw = (g, ht) => {
    const tf = Math.min(ht, vT);                                              // the shadow play freezes at "Valmiki"
    A.screen(g, ht, { hot: [520 + 70 * Math.sin(ht * 0.6), 700], dim: 0.3 * kin(ht, nT, 0.8) });
    if (tf > kT - 0.05 && tf < kT + 0.5) A.glow(g, 640, FLOOR - 420, 340, '255,236,190', 0.32 * (1 - kin(tf, kT, 0.5)));   // impact flash on the cloth
    A.sil(g, 'ravan', 370, FLOOR, 1.32, tf, { pose: K.poseAt(tf, ravanKick(kT, threat), { dur: 0.3 }) });
    A.sil(g, 'vibhishana', lerp(720, 830, eio(kin(tf, kT, 0.45))), FLOOR, 1.24, tf, { face: -1, pose: K.poseAt(tf, [[-1e3, { ...P.namaste, lean: 0.12 + 0.3 * Math.abs(Math.sin(tf * 3.1)), head: 0.1 + 0.18 * Math.abs(Math.sin(tf * 3.1)) }], [kT, stagger], [kT + 0.28, knocked]], { dur: 0.24 }) });
    A.crowd(g, ht, -60 - ht * 34 + 70 * Math.sin(ht * 1.9));                     // the court audience sways
  };
  { const sh = shot('s1', 0, (g, lt, d, t) => hookDraw(g, t), { note: 'shadow play: Ravan kicks Vibhishan (popular image), freezes at Valmiki',
      shake: (t) => (Math.abs(t - kT - 0.05) < 0.18 ? 10 : Math.abs(t - vT - 0.05) < 0.14 ? 7 : 0),
      over: (g, lt, d, t) => { if (t >= vT) { g.fillStyle = `rgba(255,250,235,${0.35 * (1 - kin(t, vT, 0.25))})`; g.fillRect(0, 0, PW, 1920); A.cracks(g, 600, 900, kin(t, vT, 0.3)); }
        stamp(g, t, vT + 0.05, Le('hook') + 1, hi ? 'वाल्मीकि?' : 'VALMIKI?', PW / 2, 470, 92); } });
    sh.camK = [CAM0, [Math.min(1.1, kT - 0.7), 1.36, 660, 900], [Math.min(1.9, kT - 0.5), 1.2, 430, 870], [Math.min(2.7, kT - 0.35), 1.3, 600, 900], [kT + 0.05, 1.28, 560, 900], [kT + 0.4, 1.5, 660, 960], [vT - 0.1, 1.4, 600, 930], [vT + 0.35, 1.52, 580, 940], [Le('hook') + 0.2, 1.58, 580, 950]];
    cue(0, 'swell'); cue(kT - 0.3, 'whoosh'); cue(kT, 'thud'); cue(vT + 0.05, 'slam'); }

  // ================= 2. court (Valmiki, colour): Vibhishan urges, Ravan answers with WORDS =================
  { const a = L('court'), sT = W('court', { hi: 'sita', en: 'return' }), rT = W('court', 'ravan', { hi: 1, en: 0 }), dT = W('court', { hi: 'dhikk', en: 'shame' }), kaT = W('court', { hi: 'kalank', en: 'disgrace' });
    const sh = shot('s2', a, (g, lt, d, t) => { S.back(g, 'lanka', t);
        E.char(g, 330, FLOOR, 1.22, { who: 'ravan', t, talk: t > rT && t < Le('court') ? 0.8 : 0, pose: K.poseAt(t, [[a - 1, P.think], [rT - 0.1, P.angry], [dT - 0.05, { ...P.angry, lean: 0.14 }], [kaT, { ...P.angry, lean: 0.04, armN: [2.4, 1.0] }]]) });
        E.char(g, 790, FLOOR, 1.18, { who: 'vibhishana', face: -1, t, talk: t > a + 0.2 && t < rT - 0.2 ? 0.6 : 0, pose: K.poseAt(t, [[a - 1, P.namaste], [sT - 0.15, { ...P.talk, expr: 'determined' }], [rT + 0.2, P.stand], [dT + 0.15, { ...P.stand, lean: -0.08, head: -0.08, armN: [0.3, 1.2], armF: [0.1, 0.6], expr: 'shock' }], [kaT + 0.2, P.sad]]) });
        S.front(g, 'lanka', t); },
      { note: 'Lanka court: return Sita / dhikkaar (words only)', tr: 'whip', xf: 0.36, shake: (t) => (Math.abs(t - dT - 0.05) < 0.15 ? 6 : 0),
        over: (g, lt, d, t) => { speech(g, t, dT - 0.05, Le('court') + 0.4, hi ? 'धिक्कार!' : 'Shame on you!', 660, 340, -170); cite(g, t, a + 0.5, null, hi ? 'युद्ध कांड 6.16.16' : 'Yuddha Kanda 6.16.16'); } });
    sh.camK = [[a, 1.3, 600, 900], [sT, 1.42, 700, 880], [rT - 0.1, 1.38, 640, 890], [rT + 0.35, 1.45, 420, 880], [dT, 1.7, 400, 820], [kaT + 0.3, 1.5, 470, 870], [Le('court'), 1.4, 540, 890]];
    cue(a, 'whoosh'); cue(dT, 'thud'); cue(kaT, 'tock'); }

  // ================= 3. words: Valmiki says "words only, no kick"; Vibhishan rises with mace + four companions =================
  { const a = L('words'), vaT = W('words', 'valmiki'), viT = W('words', 'vibhishan'), gT = W('words', { hi: 'gada', en: 'mace' }), fT = Math.min(W('words', { hi: 'chaar', en: 'four' }), W('words', 'vibhishan') + 1.2), skT = W('words', { hi: 'aakaash', en: 'rises' });
    const sh = shot('s3', a, (g, lt, d, t) => { S.back(g, 'lanka', t);
        E.char(g, 370, FLOOR, 1.22, { who: 'ravan', t, face: K.poseAt(t, [[a - 1, { f: 1 }], [a + 0.6, { f: -1 }]], { dur: 0.3 }).f > 0 ? 1 : -1, pose: K.poseAt(t, [[a - 1, P.angry], [a + 0.6, { ...P.stand, expr: 'angry' }]]) });
        E.char(g, 740, FLOOR, 1.18, { who: 'vibhishana', face: -1, t, pose: K.poseAt(t, [[a - 1, P.sad], [vaT + 0.8, { ...P.think, expr: 'determined' }]]) });
        S.front(g, 'lanka', t); },
      { note: 'Valmiki says: words only, no kick', xf: 0.22,
        over: (g, lt, d, t) => X.scroll(g, PW / 2, 410, 1.12, kin(t, vaT - 0.15, 0.55), hi ? 'सिर्फ़ वचन · लात नहीं' : 'words only · no kick', { hi, title: hi ? 'वाल्मीकि कहते हैं' : 'VALMIKI SAYS' }) });
    sh.camK = [[a, 1.22, 560, 800], [vaT + 0.4, 1.28, 600, 790], [viT, 1.34, 640, 790]];
    cue(vaT, 'pop');
    const rise = (t) => eio(kin(t, skT - 0.2, 2.6));
    const sh2 = shot('s3b', viT - 0.12, (g, lt, d, t) => { S.back(g, 'night', t); const r = rise(t);
        A.lankaCity(g, t, FLOOR + 80 + r * 900);
        for (let i = 0; i < 4; i++) { const cy = ((i * 420 + r * 900 + t * 30) % 1700) + 200; S.cloud(g, (i * 290 + 120) % PW, cy, 0.9 + 0.3 * (i % 2)); }
        const vy = FLOOR - 120, ck = eio(kin(t, fT - 0.2, 0.7));
        if (ck > 0) { g.save(); g.globalAlpha = ck; A.companions(g, 540 + (1 - ck) * 0, vy + (1 - ck) * 260, 1.15, t); g.restore(); }
        A.vibhFly(g, 540, vy, 1.2, t);
        if (t > gT - 0.1 && t < gT + 0.9) A.glow(g, 700, vy - 470, 110, '255,240,200', 0.8 * Math.sin(Math.PI * kin(t, gT - 0.1, 1.0)));   // the mace glints
        for (let i = 0; i < 3; i++) { const cy = ((i * 600 + r * 1500 + t * 60) % 2100) - 100; S.cloud(g, [-40, 1030, 90][i], cy, 1.4); } },   // near clouds rush past at the edges (never over his face)
      { note: 'rises into the sky, mace in hand, four companions (6.16.17)', xf: 0.2,
        over: (g, lt, d, t) => cite(g, t, viT + 0.4, null, hi ? 'युद्ध कांड 6.16.17' : 'Yuddha Kanda 6.16.17') });
    sh2.camK = [[viT - 0.12, 1.36, 540, 900], [skT - 0.1, 1.28, 560, 880], [skT + 1.6, 1.22, 540, 860], [Le('words') + 0.2, 1.36, 540, 840]];
    cue(skT - 0.2, 'riser'); cue(gT, 'sparkle'); cue(fT, 'whoosh'); }

  // ================= 4. tulsi: the kick comes from the Ramcharitmanas (amber screen) =================
  { const a = L('tulsi'), rcT = W('tulsi', 'ramcharit'), tkT = W('tulsi', { hi: 'laat', en: 'kick' }, 1), bbT = W('tulsi', { hi: 'baar', en: 'clasps' }), e = Le('tulsi');
    const sh = shot('s4', a, (g, lt, d, t) => { A.screen(g, t, { hot: [560, 720] });
        A.sil(g, 'ravan', 380, FLOOR, 1.08, t, { pose: K.poseAt(t, ravanKick(tkT), { dur: 0.22 }) });
        if (t < bbT - 0.5) { const back = eio(kin(t, tkT + 1.0, Math.max(0.4, bbT - 0.5 - tkT - 1.0)));       // knocked down, then back to Ravan's feet
          A.sil(g, 'vibhishana', lerp(lerp(690, 790, eio(kin(t, tkT, 0.45))), 605, back), FLOOR, 1.02, t, { face: -1, talk: t < tkT ? 0.5 : 0, pose: K.poseAt(t, [[-1e3, { ...P.talk, lean: 0.1 }], [tkT, stagger], [tkT + 0.28, knocked], [tkT + 1.0, P.kneel]], { dur: 0.3 }) }); }
        else { const bow = Math.abs(Math.sin((t - bbT) * 4.2)); A.sil(g, 'vibhishana', 605, FLOOR, 1.02, t, { face: -1, pose: K.poseAt(t, [[bbT - 0.5, P.kneel], [bbT, { ...P.kneel, lean: 0.25 + 0.35 * bow, head: 0.3, armN: [1.0, 0.4], armF: [0.9, 0.5] }]], { dur: 0.35 }) }); }
        A.crowd(g, t, -200 + (t - a) * 30); },
      { note: 'Tulsidas: the kick; Vibhishan clasps his feet again and again', tr: 'zoom', xf: 0.45, shake: (t) => (Math.abs(t - tkT - 0.05) < 0.16 ? 9 : 0),
        over: (g, lt, d, t) => { const TT = hi ? 'तुलसीदास · रामचरितमानस (16वीं सदी)' : 'Tulsidas · Ramcharitmanas (16th c.)';
          chip(g, t, rcT, tkT + 0.25, TT, PW / 2, FLOOR + 70, { col: '#F0B83A', ring: '#F0B83A', size: 42 });          // the label, then the plaque takes its place
          plaque(g, t, tkT + 0.1, e + 1, 'अस कहि कीन्हेसि चरन प्रहारा', hi ? '' : '"saying this, he kicked him"', FLOOR + 70, TT); } });
    sh.camK = [[a, 1.22, 560, 960], [rcT, 1.3, 560, 975], [tkT - 0.15, 1.34, 560, 975], [tkT + 0.35, 1.5, 630, 965], [bbT - 0.2, 1.4, 520, 980], [e, 1.45, 505, 985]];
    cue(a, 'whoosh'); cue(rcT, 'pop'); cue(tkT - 0.25, 'whoosh'); cue(tkT, 'thud'); for (let i = 0; i < 3; i++) cue(bbT + 0.37 + i * 0.75, 'tock'); }

  // ================= 5. bengal: Griffith's footnote + the scorecard; then he leaves by choice =================
  { const a = L('bengal'), grT = W('bengal', 'griffith'), beT = W('bengal', { hi: 'bangla', en: 'bengali' }), v5 = W('bengal', { hi: 'ramayan', en: 'standard' }, { hi: 1, en: 0 }), wv = W('bengal', 'vibhishan') - 0.05;
    const rows = hi ? [{ label: 'वाल्मीकि (प्रचलित)', val: 'लात नहीं', good: true, at: v5 }, { label: 'बांग्ला संस्करण', val: 'लात', at: beT + 0.6 }, { label: 'तुलसीदास', val: 'लात', at: beT + 1.2 }]
                    : [{ label: 'Valmiki (standard)', val: 'NO KICK', good: true, at: v5 }, { label: 'Bengal recension', val: 'kick', at: beT + 0.6 }, { label: 'Tulsidas', val: 'kick', at: beT + 1.2 }];
    const sh = shot('s5', a, (g, lt, d, t) => { A.desk(g, t); X.diya(g, 880, 1240, 1.6, t); X.diya(g, 170, 1270, 1.2, t, 2);
        S.embers(g, t, 22, { x0: 700, x1: 1040, y0: 1240, h: 800, col: '255,200,120' });
        A.griffithBook(g, 540, 640, 0.78, t, { hi, hl: kin(t, beT, 0.6) }); },
      { note: 'Griffith (1870s): Bengal recension; scorecard', xf: 0.3,
        over: (g, lt, d, t) => { A.scorecard(g, t, PW / 2, 880, 940, rows, { a: beT + 0.2, hi, hdr: hi ? 'लात किस ग्रंथ में है?' : 'WHICH TEXT HAS THE KICK?' }); } });
    sh.camK = [[a, 1.18, 540, 800], [grT, 1.42, 540, 700], [beT + 0.1, 1.36, 600, 720], [beT + 0.5, 1.16, 540, 800], [wv, 1.2, 540, 800]];
    cue(grT, 'slide'); rows.forEach((r) => cue(r.at, 'tock')); cue(v5 + 0.5, 'pop');
    const sh2 = shot('s5b', wv, (g, lt, d, t) => { S.back(g, 'lanka', t);
        E.char(g, 330, FLOOR - 10, 1.05, { who: 'ravan', t, pose: { ...P.angry, expr: 'angry' } });
        const wx = lerp(610, 1000, eio(kin(t, wv + 0.1, 2.4)));
        E.char(g, wx, FLOOR, 1.2, { who: 'vibhishana', t, pose: { ...P.stand, walk: 0.75, lean: -0.02, head: -0.06, expr: 'determined' } });
        S.front(g, 'lanka', t); },
      { note: 'he leaves by choice', xf: 0.25 });
    sh2.camK = [[wv, 1.36, 520, 900], [Le('bengal') + 0.2, 1.45, 780, 890]];
    cue(wv, 'whoosh'); }

  // ================= 6. crown: the seashore, before the war; promo for the long-form =================
  { const a = L('crown'), shT = W('crown', { hi: 'shriram', en: 'ram' }), ytT = W('crown', { hi: 'yuddh', en: 'before' }), lkT = W('crown', { hi: 'lanka', en: 'king' }), ksT = hi ? Le('crown') - 1.2 : W('crown', { en: 'story' }) - 0.25, nvT = hi ? Le('crown') - 0.7 : W('crown', { en: 'new' }), e = L('cta');   // HI: the 'new video' sentence was cut for length (27 Nov); promo plays over the line end + its 0.8 s hold
    M.clip('lf', `media/lf_crown_${lang}.mp4`, { at: ksT, len: e - ksT + 0.1, from: 0, rate: Math.min(1, 2.9 / Math.max(0.1, e - ksT + 0.1)) });   // our long-form #3 (crowning), slowed a touch to fill the slot
    const crT = lkT - 0.2, CR0 = [520, FLOOR - 600], CR1 = [612, FLOOR - 470];   // Rama's hand -> Vibhishan's head                                                                         // the crown leaves Rama's hand
    const sh = shot('s6', a, (g, lt, d, t) => { S.back(g, 'shore', t);
        E.char(g, 300, FLOOR, 1.22, { who: 'rama', t, pose: K.poseAt(t, [[a - 1, P.stand], [shT - 0.3, { ...P.bless, armN: [1.6, 0.5] }]]) });
        E.char(g, 610, FLOOR + 6, 1.16, { who: 'vibhishana', face: -1, t, pose: P.kneel });
        E.char(g, 900, FLOOR, 1.12, { who: 'lakshmana', face: -1, t, pose: K.poseAt(t, [[a - 1, P.stand], [a + 0.3, { ...P.stand, armN: [2.3, 0.5], armF: [2.1, 0.6], handN: 'open', handF: 'open' }]]) });
        A.seaWater(g, 790, FLOOR - 640, 640, FLOOR - 520, kin(t, a + 0.5, 1.0) * (1 - kin(t, lkT + 1.4, 0.6)), t);
        const u = eio(kin(t, crT, 0.8)); if (t > shT - 0.3) A.crown(g, lerp(CR0[0], CR1[0], u), lerp(CR0[1], CR1[1], u) - Math.sin(u * Math.PI) * 60, 0.42, t);
        if (t > crT + 0.8 && t < crT + 1.8) for (let i = 0; i < 9; i++) { const k = kin(t, crT + 0.8, 1.0), ang = i * 0.7; A.glow(g, CR1[0] + Math.cos(ang) * 120 * k, CR1[1] - 30 + Math.sin(ang) * 80 * k, 30, '255,236,170', 0.8 * (1 - k)); }
        if (t > ksT) { g.fillStyle = `rgba(10,6,4,${0.55 * kin(t, ksT, 0.35)})`; g.fillRect(-200, -200, PW + 400, 2400); } },
      { note: 'seashore: sea water, Rama crowns Vibhishan before the war; promo of the long-form', tr: 'leak', xf: 0.55,
        over: (g, lt, d, t) => { stamp(g, t, ytT, ksT, hi ? 'युद्ध से पहले' : 'BEFORE THE WAR', PW / 2, 420, 80); cite(g, t, a + 0.4, ksT, hi ? 'युद्ध कांड 6.19.24-26' : 'Yuddha Kanda 6.19.24-26');
          A.crt(g, t, ksT, e + 0.4, 'lf', hi ? 'पूरी कहानी' : 'FULL STORY', { cy: 760, w: 900 }); chip(g, t, Math.min(nvT - 0.1, ksT + 0.8), e + 0.4, hi ? 'नया वीडियो ▶' : 'NEW VIDEO ▶', PW / 2, 1110, { col: '#FFF4D6', ring: '#B8322A', size: 50 }); } });
    sh.camK = [[a, 1.2, 600, 900], [shT, 1.32, 540, 890], [crT, 1.45, 570, 860], [crT + 1.2, 1.55, 600, 850], [ksT, 1.36, 560, 890], [e, 1.3, 540, 900]];
    cue(a, 'swell'); cue(a + 0.5, 'waves', { dur: 3 }); cue(crT + 0.8, 'sparkle'); cue(ytT, 'slam'); cue(ksT, 'whoosh'); cue(nvT, 'pop'); }

  // ================= 7. cta: Vibhishan close (colour, with face): traitor or righteous? =================
  { const a = L('cta'), gT = W('cta', { hi: 'gadd', en: 'traitor' }), dT = W('cta', { hi: 'dharm', en: 'righteous' }), e = Le('cta');
    const sh = shot('s7', a, (g, lt, d, t) => { S.back(g, 'shore', t, { lanka: true });
        E.char(g, 540, FLOOR, 1.25, { who: 'vibhishana', t, pose: K.poseAt(t, [[a - 1, { ...P.stand, expr: 'neutral' }], [gT, { ...P.sad, head: 0.16 }], [dT, { ...P.namaste, head: -0.06, expr: 'calm' }]]) });
        S.front(g, 'shore', t); },
      { note: 'traitor or righteous? (loops back to the hook)', xf: 0.18,
        over: (g, lt, d, t) => { chip(g, t, gT - 0.05, null, hi ? 'GADDAAR?' : 'TRAITOR?', 285, 330 + 6 * Math.sin(t * 3), { col: '#FF8A5A', ring: '#B8322A', size: 54 });
          chip(g, t, dT - 0.05, null, hi ? 'DHARMATMA?' : 'RIGHTEOUS?', 795, 330 + 6 * Math.sin(t * 3 + 1.5), { col: '#F0B83A', ring: '#F0B83A', size: 54 }); } });
    sh.camK = [[a, 1.55, 560, 760], [gT, 1.75, 530, 680], [dT, 1.85, 560, 650], [e + 0.3, 1.92, 545, 640]];
    cue(gT, 'pop'); cue(dT, 'pop');
    // loop bridge: back into the hook's first frame so the Short loops cleanly (no long hold, no fade to black)
    const lp = Math.min(e + 0.3, dur - 0.8);
    const sl = shot('loop', lp, (g, lt, d, t) => hookDraw(g, t - dur), { note: 'loop bridge to frame 0', tr: 'leak', xf: 0.55 });
    sl.camK = [[lp, 1.5, 520, 880], [dur, ...CAM0.slice(1)]];
    cue(lp, 'whoosh'); }

  for (const sh of shots) sh.camK = KF(...sh.camK);                           // keep camera keys in time order whatever the voice timing
  return { shots, cues, cap: undefined, hud, loop: true };
}
