// Day 8 (24 Dec 2026) · Valmiki Check: "Did Kaikeyi hold the wheel with her finger?" (hi/en script.json, 7 lines: hook war save boons manthara
// later cta). Research: research/2026-12-24-day8-kaikeyi-and-ep12-sim.md. Valmiki, Ayodhya Kanda 2.9.11-19 (IIT Kanpur; Dutt 1891 cross-check).
// New this episode (src/kit8.js): jointed mortals with planted-foot walk/run cycles, a galloping chariot, full painted settings.
// Grammar: the popular version runs in full colour and is FROZEN and drained of colour on "Valmiki"; Valmiki's version is painted; the later
// telling (Adhyatma Ramayana) is on the shadow screen as leather puppets. Indra is only a light with the vajra (deities in light form only).
// NOT claimed on screen: that she drove the chariot (2.9.16 says she carried him off the field, unconscious, and saved him).
import * as K from './core/puppet.js';
import * as A from './art6.js';
import * as PT from './patta.js';
import * as K8 from './kit8.js';
const { SH } = A;
const { PW, FLOOR, PAL, clamp, eio, lerp } = K;
const GY = PT.GY, TAU = Math.PI * 2, { person, ARMS, mixA, ez, WALK, RUN, phase } = K8, C = PT.PAL, LN = C.line;

const CITE = {
  leaf: { hi: 'वाल्मीकि रामायण · अयोध्या कांड, सर्ग 9', en: 'Valmiki · Ayodhya Kanda 9' },
  war: { hi: 'वाल्मीकि · अयोध्या कांड 2.9.11-13', en: 'Valmiki · Ayodhya Kanda 2.9.11-13' },
  save: { hi: 'वाल्मीकि · अयोध्या कांड 2.9.15-16', en: 'Valmiki · Ayodhya Kanda 2.9.15-16' },
  boon: { hi: 'वाल्मीकि · अयोध्या कांड 2.9.17', en: 'Valmiki · Ayodhya Kanda 2.9.17' },
  told: { hi: 'वाल्मीकि · अयोध्या कांड 2.9.18-19', en: 'Valmiki · Ayodhya Kanda 2.9.18-19' },
  adh: { hi: 'अध्यात्म रामायण · अयोध्या कांड', en: 'Adhyatma Ramayana · Ayodhya Kanda' },
};

export function buildShots({ lines, words, script, lang, ver = 'clip' }) {
  const hi = lang === 'hi', tx = (o) => (o != null && typeof o === 'object' && !Array.isArray(o) ? o[lang] : o);
  const LI = (key) => { const i = lines.lines.findIndex((l) => l.key === key); if (i < 0) throw new Error('no line ' + key); return i; };
  const L = (key, off = 0) => lines.lines[LI(key)].start + off, Le = (key, off = 0) => lines.lines[LI(key)].end + off;
  // W(key, prefix, nth = 0, which = 's'): time of the nth caption word in line `key` that starts with the prefix (a list = fallbacks)
  const W = (key, pre, nth = 0, which = 's') => {
    const i = LI(key), n = tx(nth) || 0, ws = words.filter((w) => w.line === i), alts = [].concat(tx(pre)).map((p) => p.toLowerCase());
    const caps = script.lines[i].caps.replace(/\|/g, ' ').split(/\s+/).filter(Boolean).map((c) => c.replace(/[*^]/g, '').toLowerCase().replace(/[^a-z0-9']/g, ''));
    for (const p of alts) { const js = caps.map((c, j) => (c.startsWith(p) ? j : -1)).filter((j) => j >= 0); if (js.length > n) return ws[Math.min(js[n], ws.length - 1)][which]; }
    throw new Error(`word "${alts.join('|')}" #${n} not in line ${key}`);
  };
  const kin = (t, a, d = 0.4) => clamp((t - a) / d);
  const KF = (...rows) => { const out = []; for (const r of rows) { const p = out[out.length - 1]; out.push(p && r[0] < p[0] + 0.05 ? [p[0] + 0.05, ...r.slice(1)] : r); } return out; };
  const shots = [], cues = [], cue = (t, type, o = {}) => cues.push({ t: +Math.max(0, t).toFixed(3), type, ...o });
  const shot = (id, at, draw, o = {}) => { const sh = { id, at, draw, ...o }; shots.push(sh); return sh; };
  const dur = lines.duration;

  // ---------- pinned HUD: header plaque for the first ~3 s only; small sentence-case series tag ----------
  const series = script.series;
  const seriesTag = /[ऀ-ॿ]/.test(series) ? series : series.toLowerCase().replace(/^./, (c) => c.toUpperCase());
  const hud = (g, t) => {
    const out = clamp((t - 2.6) / 0.45);
    if (out < 1) { g.save(); g.globalAlpha = 1 - out; g.translate(0, -120 * eio(out)); K.board(g, PW / 2, script.header, { k: 1, t, size: 54, y: 96, hi }); g.restore(); }
    g.save(); g.font = hi ? '600 28px Mukta' : '700 26px Caladea'; g.letterSpacing = '0px'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.lineWidth = 5; g.strokeStyle = 'rgba(14,7,4,0.85)'; g.strokeText(seriesTag, PW / 2, 1856); g.fillStyle = PAL.brassHi; g.fillText(seriesTag, PW / 2, 1856); g.restore();
  };
  // ---------- text pieces (max 2 levels per scene: caption + one plaque/cite/chip group) ----------
  const fit = (g, text, maxW, size, fam, w8 = 400) => { let z = size; g.font = `${w8} ${z}px ${fam}`; while (g.measureText(text).width > maxW && z > 30) { z -= 2; g.font = `${w8} ${z}px ${fam}`; } return z; };
  const stamp = (g, t, a, b, text, x, y, size = 80) => SH.stamp(g, t, a, b, text, x, y, { size, font: hi ? '"Rozha One", "Tiro Devanagari Hindi", serif' : '"Rozha One", serif' });
  const chip = (g, t, a, b, text, x, y, { col = PT.PAL.paper, ring = null, size = 46 } = {}) => { const k = kin(t, a, 0.3), out = b == null ? 0 : clamp((t - (b - 0.25)) / 0.25); if (k <= 0 || out >= 1) return;
    g.save(); g.globalAlpha = k * (1 - out); g.translate(x, y + (1 - eio(k)) * 30); const sc = 0.85 + 0.15 * eio(k); g.scale(sc, sc);
    fit(g, text, 440, size, 'Mukta, Caladea, sans-serif', 700); const w = g.measureText(text).width + 56, h = size + 30;
    g.fillStyle = PT.PAL.line; g.beginPath(); g.roundRect(-w / 2, -h / 2, w, h, 14); g.fill(); if (ring) { g.strokeStyle = ring; g.lineWidth = 4; g.stroke(); }
    g.fillStyle = col; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, 0, 3); g.restore(); };
  const cite = (g, t, a, b, text) => { const out = b == null ? 0 : clamp((t - (b - 0.3)) / 0.3); if (out >= 1 || t < a) return; g.save(); g.globalAlpha = 1 - out; K.cite(g, text, { k: kin(t, a, 0.35), size: 30, hi, x: 110, y: 1668 }); g.restore(); };
  // the verse strip (channel signature): a flat palm-leaf strip with incised text, two string holes. No gradient.
  const plaque = (g, t, a, b, line, gloss, y, title = '', { dark = false } = {}) => { const k = kin(t, a, 0.35), out = clamp((t - (b - 0.3)) / 0.3); if (k <= 0 || out >= 1) return;
    g.save(); g.globalAlpha = k * (1 - out); g.translate(PW / 2, y + (1 - eio(k)) * 40); const w = 900, h = (gloss ? 150 : 110) + (title ? 52 : 0);
    g.fillStyle = dark ? '#2A160A' : '#C99A4E'; g.beginPath(); g.roundRect(-w / 2, -h / 2, w, h, 16); g.fill(); g.strokeStyle = PT.PAL.line; g.lineWidth = 5; g.stroke();
    g.fillStyle = dark ? 'rgba(255,213,138,0.5)' : 'rgba(23,17,12,0.6)'; g.beginPath(); g.arc(-w / 2 + 26, 0, 7, 0, Math.PI * 2); g.arc(w / 2 - 26, 0, 7, 0, Math.PI * 2); g.fill();
    g.textAlign = 'center'; g.textBaseline = 'middle'; const y0 = title ? 26 : 0;
    if (title) { g.fillStyle = dark ? '#FFD58A' : '#5A1410'; if (hi) fit(g, title, w - 90, 34, 'Mukta', 700); else fit(g, title, w - 90, 32, 'Caladea', 700); g.fillText(title, 0, -h / 2 + 34); }
    g.fillStyle = dark ? '#FFF1CC' : PT.PAL.line; fit(g, line, w - 100, 56, '"Tiro Devanagari Hindi"'); g.fillText(line, 0, y0 + (gloss ? -22 : 4));
    if (gloss) { g.fillStyle = dark ? '#E8C890' : '#3A1E0E'; if (hi) fit(g, gloss, w - 100, 36, 'Mukta', 600); else fit(g, gloss, w - 100, 34, 'Caladea', 700); g.fillText(gloss, 0, y0 + 42); } g.restore(); };
  // the audience row in front of the TV (screen space; a foreground layer that moves from frame 0)
  const audience = (g, t, { x0 = -40, k = 1 } = {}) => { if (k <= 0) return; g.save(); g.globalAlpha = k; g.translate(PW / 2, 1920); g.scale(1.25, 1.25); g.translate(-PW / 2, -1920);
    SH.crowd(g, t, SH.crowdPx(t, { x0, speed: 30, sway: 80, rate: 2.1 }), { y: 1560, bob: 9 }); g.restore(); };
  // key boxes for the framing lint (main.js OP.boxLint): heads of the drawn figures, the light figures' haloes

  // ---------- staging helpers ----------
  const box = (p, r, label) => (p ? [p[0] - r, p[1] - r, p[0] + r, p[1] + r, label] : null);
  const speed = (g, t, k, y0 = 300, y1 = 1400, dir = -1) => { if (k <= 0) return; g.save(); g.strokeStyle = 'rgba(255,246,220,0.55)'; g.lineCap = 'round'; for (let i = 0; i < 16; i++) { const y = lerp(y0, y1, A.hash(i + 2)), L = 180 + 260 * A.hash(i + 8), x = (((A.hash(i) * 1700 + dir * t * (1500 + 900 * A.hash(i + 4))) % 1700) + 1700) % 1700 - 300; g.globalAlpha = k * (0.35 + 0.5 * A.hash(i + 6)); g.lineWidth = 3 + 5 * A.hash(i + 12); g.beginPath(); g.moveTo(x, y); g.lineTo(x + L, y); g.stroke(); } g.restore(); };
  const flying = (g, t, n, { x0 = 1250, x1 = -250, y0 = 560, y1 = 1150, rate = 1.3, seed = 0, s = 0.8, from = 0 } = {}) => { for (let i = 0; i < n; i++) { const u = (t * rate + A.hash(i + seed)) % 1; if (t * rate + A.hash(i + seed) < 1 && from) continue; const y = lerp(y0, y1, A.hash(i * 3 + seed + 1)), x = lerp(x0, x1, u), arc = -160 * Math.sin(Math.PI * u) * (0.4 + A.hash(i + 30)), da = Math.atan2(-160 * Math.PI * Math.cos(Math.PI * u) * 0.7, x1 - x0); K8.arrowAt(g, x, y + arc, da, s); } };
  const wheelTurn = (d, s) => d / (128 * s);
  const brush = (g, pts, k, w = 26, col = C.red) => { if (k <= 0) return; g.save(); g.lineCap = 'round'; g.lineJoin = 'round'; for (const [ww, cc] of [[w + 10, LN], [w, col]]) { g.strokeStyle = cc; g.lineWidth = ww; g.beginPath(); const n = 24; for (let i = 0; i <= n * clamp(k); i++) { const q = i / n, j = Math.min(pts.length - 2, Math.floor(q * (pts.length - 1))), u = q * (pts.length - 1) - j, p = [lerp(pts[j][0], pts[j + 1][0], u), lerp(pts[j][1], pts[j + 1][1], u)]; i ? g.lineTo(...p) : g.moveTo(...p); } g.stroke(); } g.restore(); };
  const cross = (g, x, y, r, t, a) => { brush(g, [[x - r, y - r], [x + r, y + r]], ez.out(kin(t, a, 0.16))); brush(g, [[x + r, y - r], [x - r, y + r]], ez.out(kin(t, a + 0.14, 0.16))); };
  // the royal chariot at the gallop: d = ground travelled (px)
  const ride = (g, t, x, y, s, d, { kai = 1, dashO = {}, kaiO = {}, wob = 0, pin = 1, mono = null, amp = 1, bump = null, parasol = true } = {}) => {
    const b = bump ?? Math.sin(t * 17) * 5 * amp, hp = d / (620 * s);
    K8.horse(g, t, x + 545 * s, y - 34 * s, 0.98 * s, hp + 0.12, { mono, amp, col: mono ? undefined : '#E4D3AE' }); K8.horse(g, t, x + 500 * s, y, s, hp, { mono, amp });
    let R = {}; K8.chariot(g, t, x, y, s, wheelTurn(d, s), { mono, wob, pin, bump: b, parasol, riders: (c) => { R.d = person(c, t, -78, -176, 0.8, { who: 'dash', flow: amp * 0.9, mono, ...dashO }); if (kai) R.k = person(c, t, 78, -176, 0.76, { who: 'kai', flow: amp * 0.9, mono, ...kaiO }); } });
    if (!mono) K8.dustTrail(g, t, x - 60 * s, y, amp); return R; };
  const shoot = (t, rate = 1.5) => { const u = (t * rate) % 1, pull = u < 0.62 ? ez.out(u / 0.62) : 1 - ez.out((u - 0.62) / 0.08); return { armN: [lerp(1.2, 2.9, clamp(pull)), lerp(0.1, 0.02, pull)], armF: [0.02, -0.03], holdF: K8.bow(185, clamp(pull), u < 0.62), lean: -0.06 * pull }; };
  const V0 = 1250;                                                                                  // chariot ground speed, px/s

  // ================= 1. hook: the popular story, full colour: the charge, the pin flies out, her finger in the hub, he fights on =================
  const h2 = W('hook', { hi: 'pahiye', en: 'by' }) - 0.12, fT = W('hook', { hi: 'ungli', en: 'finger' }), h3 = W('hook', { hi: 'dashrath', en: 'wheel' }, 0, hi ? 's' : 'e') - 0.02;
  const vT = W('hook', 'valmiki'), n1 = W('hook', { hi: 'ungli', en: 'finger' }, 1), n2 = W('hook', { hi: 'toote', en: 'broken' }), hookEnd = Le('hook'), leafT = Math.max(vT + 0.62, n1 - 0.75);
  const chargeA = (g, t) => { const d = t * V0; K8.field(g, t, { off: -d * 0.9, sun: [760, 520] }); flying(g, t, 5, { rate: 1.4, y0: 420, y1: 900 }); speed(g, t, 0.7); ride(g, t, 330, GY, 0.86, d, { dashO: shoot(t), kaiO: { armF: ARMS.hold, lean: 0.12, expr: { brow: 0.6 } } }); K8.grassRow(g, t, 1560, -d * 1.35, '#4B5A26', 34, 2); };
  { const sh = shot('h1', 0, (g, lt, d, t) => chargeA(g, t), { note: 'popular story, full colour: the royal chariot charges through the arrows, Dasharatha shooting, Kaikeyi beside him; frame 0 is already at the gallop',
      shake: () => 3, over: (g, lt, d, t) => { PT.over(g, t); chip(g, t, 0.15, h2 + 0.2, hi ? 'लोकप्रिय कहानी' : 'THE POPULAR STORY', PW / 2, 1300, { size: 34 }); } });
    sh.camK = [[0, 1.75, 400, 940], [Math.max(0.9, h2 * 0.55), 1.3, 470, 1010], [h2 + 0.3, 1.45, 380, 1090]]; cue(0.05, 'whoosh', { prio: 1 }); }
  // the wheel close-up: hub at (620, 1040), radius 330
  const HX = 650, HY = 1120, HR = 300;
  const wheelShot = (g, t, a, inT) => { const d = t * V0, hold = ez.out(kin(t, inT, 0.22)), wob = (1 - hold) * kin(t, a + 0.1, 0.15) * Math.sin(t * 24), bp = Math.sin(t * 19) * (3 + 7 * (1 - hold));
    K8.field(g, t, { off: -d * 1.3, armies: 0, sun: null }); speed(g, t, 1, 260, 1500); K8.dustTrail(g, t, 420, 1420, 1, -1.6, 18);
    const u = kin(t, inT - 0.42, 0.42), anti = Math.sin(Math.PI * clamp(u / 0.4)) * 40 * (u < 0.4 ? 1 : 0), tgt = [HX, HY], px = 150, ps = 1.62, py = 1745 + bp, reach = [lerp(400, tgt[0] - 22, ez.in(u)) - anti, lerp(820, tgt[1] - 6 + bp, ez.in(u)) - anti];
    const lc = [(reach[0] - px) / ps, (reach[1] - py) / ps], O = { who: 'kai', lean: 0.62 + 0.1 * hold, head: 0.22, flow: 0.95, reachN: lc, elbowN: 1, armF: [0.2, 0.9], expr: { brow: hold > 0.5 ? -0.8 : 0.9, eye: hold > 0.5 ? 0.85 : 1.35, mouth: hold > 0.5 ? 0 : 0.6, look: 0.8 } };
    g.save(); g.beginPath(); g.rect(-900, -300, 3000, 1450); g.clip(); person(g, t, px, py, ps, O); g.restore();
    g.save(); g.translate(0, bp); g.strokeStyle = LN; g.lineWidth = 7; g.fillStyle = '#8E2436'; g.beginPath(); g.moveTo(-200, 1010); g.quadraticCurveTo(300, 950, 640, 980); g.quadraticCurveTo(1000, 960, 1300, 780); g.lineTo(1300, 1240); g.lineTo(-200, 1240); g.closePath(); g.fill(); g.stroke(); g.strokeStyle = C.gold; g.lineWidth = 18; g.beginPath(); g.moveTo(-200, 1050); g.quadraticCurveTo(300, 990, 640, 1020); g.quadraticCurveTo(1000, 1000, 1300, 820); g.stroke();
    g.fillStyle = C.goldDk; g.strokeStyle = LN; g.lineWidth = 7; g.fillRect(-200, 1200, 1500, 70); g.strokeRect(-200, 1200, 1500, 70); g.restore();
    K8.wheel(g, HX, HY + bp, HR, wheelTurn(d, 2.6), { wob, pin: 0 });
    const pu = kin(t, a + 0.12, 0.6); if (pu > 0 && pu < 1) { g.save(); g.translate(HX + 460 * pu, HY - 520 * pu + 640 * pu * pu); g.rotate(pu * 11); g.fillStyle = '#E8E2D0'; g.strokeStyle = LN; g.lineWidth = 6; g.beginPath(); g.roundRect(-18, -80, 36, 160, 14); g.fill(); g.stroke(); g.restore(); }
    person(g, t, px, py, ps, { ...O, only: 'armN', holdN: u > 0 ? (c) => { c.rotate(Math.atan2(HY - 850, HX - 420)); c.fillStyle = C.skin; c.strokeStyle = LN; c.lineWidth = 4; c.beginPath(); c.roundRect(12, -8, 54, 16, 8); c.fill(); c.stroke(); } : null });
    if (hold > 0) { const r = kin(t, inT, 0.45); g.save(); g.globalAlpha = 1 - r; g.strokeStyle = '#FFF6D8'; g.lineWidth = 12; for (let i = 0; i < 12; i++) { const an = i / 12 * TAU + 0.2; g.beginPath(); g.moveTo(HX + Math.cos(an) * (80 + 200 * r), HY + Math.sin(an) * (80 + 200 * r)); g.lineTo(HX + Math.cos(an) * (130 + 330 * r), HY + Math.sin(an) * (130 + 330 * r)); g.stroke(); } g.restore(); } };
  { const sh = shot('h2', h2, (g, lt, d, t) => wheelShot(g, t, h2, fT), { note: 'smash to the wheel: the axle pin shoots out, the wheel wobbles; on "ungli/finger" Kaikeyi thrusts her finger into the hub and it steadies', xf: 0,
      shake: (t) => (t < fT ? 9 : t < fT + 0.18 ? 14 : 3), over: (g, lt, d, t) => PT.over(g, t) });
    sh.camK = [[h2, 1.12, 540, 900], [fT - 0.05, 1.2, 560, 930], [fT + 0.25, 1.36, 600, 960], [h3 + 0.2, 1.4, 600, 970]]; cue(h2 + 0.1, 'tock', { prio: 1 }); cue(fT, 'slam', { prio: 2 }); }
  const chargeB = (g, t) => { const d = t * V0; K8.field(g, t, { off: -d * 0.9, sun: [240, 520] }); flying(g, t, 7, { rate: 1.6, y0: 380, y1: 900, seed: 9 }); speed(g, t, 0.8);
    const R = ride(g, t, 400, GY, 0.98, d, { dashO: { ...shoot(t, 2), expr: { brow: -0.7, mouth: 0.5 } }, kaiO: { lean: 0.5, armN: [1.5, 1.7], head: -0.25, expr: { brow: -0.4 } } }); K8.grassRow(g, t, 1560, -d * 1.35, '#4B5A26', 34, 2); return R; };
  { const sh = shot('h3', h3, (g, lt, d, t) => { const q = Math.min(t, vT); chargeB(g, q); const k = kin(t, vT, 0.18); if (k > 0) { g.save(); g.globalCompositeOperation = 'color'; g.globalAlpha = k; g.fillStyle = '#8A7A66'; g.fillRect(-300, -100, 1700, 2200); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 0.28 * k; g.fillStyle = '#2A1A10'; g.fillRect(-300, -100, 1700, 2200); g.restore(); } },
      { note: 'wide: the king fights on, saved; on "Valmiki" the picture freezes and drains of colour, one stamp', xf: 0, shake: (t) => (t < vT ? 3 : t < vT + 0.15 ? 10 : 0),
        over: (g, lt, d, t) => { PT.over(g, t); stamp(g, t, vT + 0.03, leafT + 0.4, hi ? 'वाल्मीकि?' : 'VALMIKI?', PW / 2, 560, 100); } });
    sh.camK = [[h3, 1.45, 520, 930], [vT, 1.16, 540, 980], [leafT + 0.3, 1.24, 540, 960]]; cue(h3 + 0.05, 'whoosh'); cue(vT, 'slam', { prio: 2 }); }
  // the palm-leaf page: no finger, no broken wheel
  { const a = leafT, sh = shot('h4', a, (g, lt, d, t) => { PT.cloth(g); const r0 = lt;
      for (let i = 0; i < 9; i++) for (let j = 0; j < 14; j++) { g.save(); g.translate(60 + i * 130 + (j % 2) * 65, 150 + j * 130); g.rotate(t * 0.12); g.fillStyle = 'rgba(242,193,78,0.16)'; for (let k = 0; k < 8; k++) { g.rotate(TAU / 8); g.beginPath(); g.ellipse(26, 0, 22, 9, 0, 0, TAU); g.fill(); } g.restore(); }
      for (const [k, y, h] of [[2, 1360, 120], [1, 1270, 150]]) { g.fillStyle = k === 2 ? '#8E6A34' : '#B28A48'; g.strokeStyle = LN; g.lineWidth = 6; g.beginPath(); g.roundRect(60 + k * 8, y, 960 - k * 16, h, 22); g.fill(); g.stroke(); }
      g.fillStyle = '#E3BE78'; g.strokeStyle = LN; g.lineWidth = 7; g.beginPath(); g.roundRect(50, 430, 980, 930, 34); g.fill(); g.stroke(); g.strokeStyle = 'rgba(90,50,20,0.25)'; g.lineWidth = 3; for (let i = 0; i < 16; i++) { g.beginPath(); g.moveTo(66, 462 + i * 57); g.quadraticCurveTo(540, 454 + i * 57 + 10 * Math.sin(i), 1014, 462 + i * 57); g.stroke(); }
      g.fillStyle = '#5A1410'; g.textAlign = 'center'; g.textBaseline = 'middle'; fit(g, tx(CITE.leaf), 860, 46, 'Mukta, Caladea', 700); g.fillText(tx(CITE.leaf), 540, 505);
      g.fillStyle = 'rgba(40,20,10,0.75)'; for (let r = 0; r < 5; r++) for (let c = 0; c < 26; c++) { const q = clamp((r0 - 0.1 - r * 0.05) * 60 - c, 0, 1); if (q <= 0) continue; const x = 116 + c * 33, y = [566, 610, 1230, 1274, 1318][r], hh = A.hash(r * 40 + c); if (hh < 0.12) continue; g.fillRect(x, y - 12, 26, 4); g.beginPath(); g.arc(x + 9, y + 2, 7, hh * 4, hh * 4 + 4.2); g.lineWidth = 4; g.strokeStyle = 'rgba(40,20,10,0.75)'; g.stroke(); g.fillRect(x + 19, y - 10, 4, 24); }
      const medal = (x, k) => { const z = ez.back(k); g.save(); g.translate(x, 910); g.scale(z, z); g.fillStyle = '#F6E6C2'; g.strokeStyle = LN; g.lineWidth = 7; g.beginPath(); g.arc(0, 0, 205, 0, TAU); g.fill(); g.stroke(); g.strokeStyle = C.red; g.lineWidth = 9; g.beginPath(); g.arc(0, 0, 186, 0, TAU); g.stroke(); };
      medal(300, clamp(0.3 + kin(t, a + 0.1, 0.35))); { g.rotate(-0.2 + 0.04 * Math.sin(t * 5)); g.strokeStyle = LN; g.lineWidth = 7; g.fillStyle = C.skin; g.beginPath(); g.roundRect(-34, -140, 40, 150, 20); g.fill(); g.stroke(); g.beginPath(); g.roundRect(-52, -12, 128, 110, 34); g.fill(); g.stroke(); for (let i = 0; i < 3; i++) { g.beginPath(); g.roundRect(4 + i * 26, -26 + i * 5, 32, 62, 15); g.fill(); g.stroke(); } g.beginPath(); g.ellipse(-46, 34, 24, 46, -0.5, 0, TAU); g.fill(); g.stroke(); g.fillStyle = C.gold; g.fillRect(-44, 92, 112, 34); g.strokeRect(-44, 92, 112, 34); g.fillStyle = C.red; g.beginPath(); g.ellipse(-14, -124, 13, 17, 0, 0, TAU); g.fill(); g.restore(); }
      medal(780, clamp(0.3 + kin(t, a + 0.22, 0.35))); { K8.wheel(g, 0, 0, 142, 0.2 + 0.05 * Math.sin(t * 4)); g.strokeStyle = LN; g.lineWidth = 20; g.beginPath(); g.moveTo(-150, -66); g.lineTo(-40, -30); g.lineTo(-64, 26); g.lineTo(20, 54); g.lineTo(6, 146); g.stroke(); g.strokeStyle = '#F6E6C2'; g.lineWidth = 11; g.stroke(); g.restore(); }
      cross(g, 300, 910, 150, t, n1 + 0.1); cross(g, 780, 910, 150, t, n2 + 0.12); },
      { note: 'the painted cloth unrolls: a palm-leaf page of Valmiki; a finger and a broken wheel, each struck out in red on its word', tr: 'unroll', xf: 0.5, shake: SH.shakeAt([[n1 + 0.22, 7, 0.14], [n2 + 0.24, 9, 0.16]]), over: (g, lt, d, t) => PT.over(g, t) });
    sh.camK = [[a, 1.1, 540, 900], [n1, 1.24, 430, 890], [n2, 1.24, 660, 890], [hookEnd + 0.3, 1.12, 540, 900]]; cue(a, 'slide'); cue(n1 + 0.1, 'thud', { prio: 1 }); cue(n2 + 0.12, 'slam', { prio: 1 }); }

  // ================= 2. war: to help Indra (a light), Kaikeyi steps up into the car, Shambara and his hundred illusions (2.9.11-13) =================
  const w1 = L('war') - 0.08, inT = W('war', { hi: 'indra', en: 'indra' }), w2 = W('war', { hi: 'kaikeyi', en: 'he' }) - (hi ? 0.25 : 0.05), goT = W('war', { hi: 'saath', en: 'along' }), w3 = W('war', { hi: 'saamne', en: 'their' }) - 0.1, smT = W('war', 'shambar'), hnT = W('war', { hi: 'sau', en: 'hundred' }), wE = Le('war');
  { const sh = shot('w1', w1, (g, lt, d, t) => { const ds = (t - w1) * 700; K8.field(g, t, { off: -ds * 0.8, enemy: false, sun: null });
      const ik = ez.out(kin(t, inT - 0.35, 0.7)); g.save(); g.globalAlpha *= ik; g.fillStyle = 'rgba(255,240,190,0.35)'; g.beginPath(); g.moveTo(700, 540); g.lineTo(160, 1400); g.lineTo(780, 1400); g.closePath(); g.fill(); A.glow(g, 700, 560, 430, '255,226,150', 0.75); g.translate(700, 560 - 60 * (1 - ik)); g.save(); g.rotate(t * 0.25); g.strokeStyle = LN; g.lineWidth = 4; for (let i = 0; i < 16; i++) { g.rotate(TAU / 16); g.fillStyle = i % 2 ? C.gold : '#FFE7A8'; g.beginPath(); g.moveTo(112, -20); g.quadraticCurveTo(160, -22, 196, 0); g.quadraticCurveTo(160, 22, 112, 20); g.closePath(); g.fill(); g.stroke(); } g.restore();
      g.fillStyle = '#FFF6D8'; g.beginPath(); g.arc(0, 0, 112, 0, TAU); g.fill(); g.lineWidth = 5; g.strokeStyle = LN; g.stroke(); g.rotate(-0.6); g.fillStyle = C.goldDk; g.beginPath(); g.roundRect(-20, -13, 40, 26, 6); g.fill(); g.stroke(); for (const sd of [-1, 1]) for (const v of [-24, 0, 24]) { g.beginPath(); g.moveTo(sd * 18, v * 0.3); g.quadraticCurveTo(sd * 46, v * 1.7, sd * 84, v * 0.25); g.quadraticCurveTo(sd * 46, v * 0.7, sd * 18, v * 0.3); g.closePath(); g.fill(); g.stroke(); } g.restore();
      for (const [cx, cy, cs] of [[500, 690, 1.1], [830, 700, 1.2], [680, 740, 1.3]]) PT.cloudP(g, cx + 12 * Math.sin(t + cx), cy, cs * (0.4 + 0.6 * ik));
     for (let i = 0; i < 6; i++) { const v = 0.6 - 0.03 * (i % 2); person(g, t, -60 + i * 230 - ((ds * 0.12) % 230), GY - 70 + (i % 2) * 24, v, { who: 'sol', seed: i, walk: { ph: phase(ds * 0.55, v) + i * 0.27 }, holdF: K8.spearH, armF: [0.9, -0.5] }); }
      ride(g, t, 330, GY, 0.84, ds, { kai: 0, amp: 0.85, dashO: { armN: ARMS.hip, armF: mixA(ARMS.restF, [-0.75, -0.95], ez.back(kin(t, inT - 0.1, 0.4))), head: -0.15 * ik, expr: { brow: -0.3, look: 0.7 } } }); },
      { note: 'Dasharatha rides out with his soldiers; on "Indra" a light with the vajra opens in the clouds (no figure)', tr: 'scrollx', xf: 0.45, over: (g, lt, d, t) => { PT.over(g, t); cite(g, t, w1 + 0.3, w3 + 0.1, tx(CITE.war)); } });
    sh.camK = [[w1, 1.3, 430, 1040], [inT - 0.1, 1.12, 560, 900], [w2 + 0.3, 1.18, 580, 880]]; cue(w1 + 0.05, 'whoosh'); cue(inT, 'swell', { prio: 1 }); }
  { const a = w2, upA = Math.min(a + 0.9, goT - 0.45), px = (t) => { const u = kin(t, a - 0.2, upA - a + 0.2); return lerp(-190, 150, u); };
    const sh = shot('w2', a, (g, lt, d, t) => { const go = Math.max(0, t - goT), anti = -26 * Math.sin(Math.PI * clamp((t - goT + 0.3) / 0.3)) * (t < goT ? 1 : 0), ds = 900 * go * go * 0.9 + anti; K8.field(g, t, { off: -ds * 0.8, enemy: false, sun: [820, 520] });
      const st = eio(kin(t, upA, 0.42)), X = 430, S = 1.02, walkD = px(t) + 190, seat = [X - 88 * S, GY - 176 * S];
      const kx = lerp(px(t), seat[0], st), ky = lerp(GY, seat[1], ez.out(st)) - 60 * Math.sin(Math.PI * st);
      const kai = (c) => person(c, t, kx, ky, lerp(0.9, 0.84, st), { who: 'kai', flow: 0.35 + 0.6 * kin(t, goT, 0.4), walk: { ph: phase(walkD, 0.9), k: 1 - st }, feet: st > 0 && st < 1 ? [[60, -90 * Math.sin(Math.PI * st), 0], [-34, 0, 0]] : null, armF: mixA(ARMS.restF, [-0.15, -0.3], kin(t, upA - 0.3, 0.3) * (1 - st)), expr: { brow: -0.35, smile: 0.7, look: 0.6 }, lean: 0.12 * Math.sin(Math.PI * st) });
      K8.horse(g, t, X + 545 * S, GY - 34, 0.98 * S, ds / 620 + 0.12, { amp: 0.12 + 0.88 * kin(t, goT, 0.5), col: '#E4D3AE' }); K8.horse(g, t, X + 500 * S, GY, S, ds / 620, { amp: 0.12 + 0.88 * kin(t, goT, 0.5) });
      const face = t < upA + 0.16 ? -1 : 1;
      K8.chariot(g, t, X + anti, GY, S, wheelTurn(ds, S), { bump: Math.sin(t * 17) * 5 * kin(t, goT, 0.3), riders: (c) => { person(c, t, 138, -176, 0.82, { who: 'dash', face, flow: 0.7 * kin(t, goT, 0.4), armN: face < 0 ? mixA(ARMS.rest, [0.55, 0.35], ez.out(kin(t, upA - 0.35, 0.3)) * (1 - st)) : ARMS.rest, armF: face > 0 ? ARMS.hold : ARMS.restF, expr: { smile: 0.8 } }); if (st >= 0.55) { c.save(); c.scale(1 / S, 1 / S); c.translate(-X, -GY); kai(c); c.restore(); } } }); if (st < 0.55) kai(g); K8.dustTrail(g, t, X - 80, GY, kin(t, goT, 0.4)); },
      { note: 'Kaikeyi walks up and he hands her into the car; the horses rock back, then the chariot launches', xf: 0, over: (g, lt, d, t) => { PT.over(g, t); cite(g, t, w1 + 0.3, w3 + 0.1, tx(CITE.war)); } });
    sh.camK = [[a, 1.42, 330, 990], [upA + 0.3, 1.36, 440, 930], [goT + 0.1, 1.3, 470, 940], [w3 + 0.3, 1.16, 540, 980]]; cue(upA, 'tock'); cue(goT, 'whoosh'); }
  const illusions = (g, t) => { const u = clamp((t - hnT + 0.05) / 0.75); for (let i = 0; i < 14; i++) { const k = ez.back(clamp(u * 2.2 - i * 0.085)); if (k <= 0) continue; const row = i < 6 ? 0 : 1, c = row ? i - 6 : i, n = row ? 8 : 6, x = 540 + (c - (n - 1) / 2) * (row ? 175 : 215), y = row ? 1235 : 1090, s = (row ? 0.62 : 0.46) * k, j = Math.sin(t * 9 + i * 2) * 8;
      g.save(); g.globalAlpha *= 0.94; person(g, t, x + j, y, s, { who: 'sham', face: x > 540 ? -1 : 1, seed: i, armN: [2.2, 0.8], armF: [-0.75 + 0.2 * Math.sin(t * 8 + i), -1.35], holdF: K8.mace, expr: { mouth: 0.8, brow: -1 } }); g.restore(); } };
  { const a = w3, sh = shot('w3', a, (g, lt, d, t) => { K8.field(g, t, { sky: ['#4A2350', '#8E3A3A', '#D9713A'], sun: null, armies: 0 }); illusions(g, t); K8.army(g, t, 1290, { enemy: true, n: 13, s: 1.0, off: 30 });
      const u = ez.out(kin(t, a - 0.05, 0.75)), stomp = Math.sin(Math.PI * kin(t, smT - 0.1, 0.35)), S = 1.06; A.glow(g, 540, 900, 700, '255,120,50', 0.35 * u);
      const up = ez.back(kin(t, smT - 0.25, 0.45)); person(g, t, 520, GY + 620 * (1 - u) + 14 * stomp, S, { who: 'sham', face: 1, drop: 40 * stomp, feet: [[90, 0, 0], [-80, 0, 0]], armN: mixA([1.9, 0.9], [2.35, 0.75], up), armF: mixA([1.2, 0.6], [-0.6, -1.4], up), holdF: K8.mace, lean: -0.05 + 0.03 * Math.sin(t * 7), expr: { mouth: t > smT ? 0.55 + 0.45 * Math.sin(t * 13) : 0.1, brow: -1, eye: 1.25 }, flow: 0.35 });
      K8.dustTrail(g, t, 420, GY, 0.8 * (1 - kin(t, smT + 0.4, 0.6)), -1, 10); K8.dustTrail(g, t, 640, GY, 0.8 * (1 - kin(t, smT + 0.4, 0.6)), 1, 10); },
      { note: 'smash: Shambara rises over his army and raises the mace; on "sau/hundred" his illusions burst out behind him in rows', tr: 'whip', xf: 0.3, shake: SH.shakeAt([[smT, 12, 0.25], [hnT + 0.2, 8, 0.4]]), over: (g, lt, d, t) => { PT.over(g, t); chip(g, t, hnT, wE + 0.35, hi ? '100 माया' : '100 ILLUSIONS', PW / 2, 1440, { col: C.gold, ring: C.red, size: 60 }); } });
    sh.camK = [[a, 1.42, 560, 1000], [smT + 0.1, 1.24, 560, 940], [hnT + 0.1, 1.2, 540, 940], [wE + 0.3, 1.1, 540, 930]]; cue(smT, 'thud', { prio: 2 }); cue(hnT, 'riser', { dur: 0.7 }); cue(hnT + 0.5, 'pop'); }

  // ================= 3. save: he is wounded and faints; Kaikeyi runs in and carries him off the field; he wakes (2.9.15-16) =================
  const s1 = L('save') - 0.08, wdT = W('save', { hi: 'ghaayal', en: 'wounded' }), fnT = W('save', { hi: 'behosh', en: 'passed' }), s2 = W('save', { hi: 'tab', en: 'kaikeyi' }) - (hi ? 0.05 : 0.2), carT = Math.max(s2 + 0.8, W('save', { hi: 'ranbhoomi', en: 'off' }) - 0.35), svT = W('save', { hi: 'jaan', en: 'saved' }) - 0.3, sE = Le('save');
  const STUCK = [[wdT - 0.35, 10, -205, 3.0], [wdT + 0.02, 34, -150, 3.35], [wdT + 0.24, -8, -245, 2.85]];
  const stuck = (t) => (g, j) => { for (const [at, dx, dy, an] of STUCK) { const k = kin(t, at, 0.09); if (k <= 0) continue; g.save(); g.globalAlpha *= k; K8.arrowAt(g, j.hip[0] + dx + 700 * (1 - k), j.hip[1] + dy, an, 0.62); g.restore(); } };
  { const sh = shot('s1', s1, (g, lt, d, t) => { K8.field(g, t, { sky: ['#C9693A', '#E59A55', '#F0C98A'], hot: 0.35 * kin(t, wdT, 0.2), sun: [840, 560] });
      for (let i = 0; i < 3; i++) { const k = 0.9 - i * 0.06, x = 890 + i * 110 - 30 * Math.sin(t * 2 + i); person(g, t, x, GY - 40 + i * 50, k * 0.86, { who: i === 1 ? 'sham' : 'asura', face: -1, seed: i, ...shoot(t + i * 0.3, 1.3), walk: { ph: t * 0.9 + i * 0.3, k: 0.35 }, expr: { brow: -1, mouth: 0.5 } }); }
      flying(g, t, 9, { rate: 1.7, y0: 620, y1: 1180, s: 0.75 });
      const hit = STUCK.reduce((m, [at]) => m + Math.exp(-Math.max(0, t - at) * 6) * (t > at ? 1 : 0), 0), wk = kin(t, wdT, 0.5), f = kin(t, fnT - 0.1, 0.6), fall = f * f * 1.38 + 0.08 * Math.sin(Math.PI * kin(t, fnT + 0.5, 0.3)) * (f >= 1 ? -1 : 0);
      const sh0 = shoot(t, 2.1), on = wk < 0.4; person(g, t, 420 - 40 * wk + 170 * f, GY + 30, 1.0, { who: 'dash', lying: f > 0.3, drop: 46 * wk * (1 - f) + 20 * hit + 296 * ez.in(f), hipX: -30 * f, lean: -0.16 * hit - 0.12 * wk + 0.1 - 1.42 * ez.in(f) * (1 - 0.06 * Math.sin(Math.PI * kin(t, fnT + 0.5, 0.3))), feet: [[70 + 190 * f, 0, -0.5 * f], [-60 - 30 * wk + 270 * f, 0, -0.4 * f]], ...(on ? sh0 : { armN: mixA([1.6, 1.0], [2.9, 3.0], f), armF: mixA([1.0, 0.3], [2.2, 2.7], f) }), mid: stuck(t), expr: { eye: f > 0.35 ? 0.02 : 1.2 - 0.6 * wk, brow: wk > 0 ? 0.9 : -0.8, mouth: wk > 0 && f < 0.6 ? 0.7 : 0 }, flow: (0.3 + hit * 0.4) * (1 - f), head: 0.25 * wk - 0.3 * f });
      if (!on) { const u = clamp((t - wdT - 0.2) / 0.7); g.save(); g.translate(430 + 150 * u, 1010 - 180 * u + 620 * u * u); g.rotate(-2.6 * u); K8.bow(185, 0, false)(g, 0); g.restore(); }
      if (f >= 0.95) K8.dustTrail(g, t, 300, GY + 30, 1 - kin(t, fnT + 0.6, 0.7), -1, 10); },
      { note: 'Dasharatha shoots on foot; three arrows hit in turn, he staggers, the bow flies out of his hand; on "behosh/passed out" he falls', tr: 'whip', xf: 0.3, shake: SH.shakeAt([[STUCK[0][0], 9, 0.14], [STUCK[1][0], 12, 0.16], [STUCK[2][0], 9, 0.14], [fnT + 0.45, 12, 0.2]]), over: (g, lt, d, t) => { PT.over(g, t); cite(g, t, s1 + 0.4, svT, tx(CITE.save)); } });
    sh.camK = [[s1, 1.2, 540, 980], [wdT - 0.1, 1.42, 470, 960], [fnT, 1.32, 440, 1000], [s2 + 0.2, 1.4, 400, 1130]]; cue(STUCK[0][0], 'tock'); cue(wdT, 'thud', { prio: 1 }); cue(fnT + 0.45, 'slam', { prio: 1 }); }
  { const a = s2, sh = shot('s2', a, (g, lt, d, t) => { const ds = (t - a) * 720; K8.field(g, t, { off: -ds * 0.9, sky: ['#C9693A', '#E59A55', '#F0C98A'], sun: null }); flying(g, t, 6, { rate: 1.5, y0: 500, y1: 1200, seed: 5 }); speed(g, t, 0.6);
      person(g, t, 470 + 40 * Math.sin(lt * 2), GY + 40, 1.16, { who: 'kai', walk: { ph: phase(ds, 1.16, RUN), G: RUN }, flow: 1, armF: [-0.1 + 0.25 * Math.sin(t * 9), -0.5], expr: { brow: 0.9, eye: 1.3, mouth: 0.7, look: 0.9 } }); K8.grassRow(g, t, 1590, -ds * 1.4, '#4B5A26', 30, 2); },
      { note: 'Kaikeyi runs to him through the arrows (tracking shot, sari streaming back)', xf: 0, shake: () => 3, over: (g, lt, d, t) => { PT.over(g, t); cite(g, t, s1 + 0.4, svT, tx(CITE.save)); } });
    sh.camK = [[a, 1.36, 480, 900], [carT + 0.1, 1.24, 520, 930]]; cue(a, 'whoosh', { prio: 1 }); }
  // she has his arm over her shoulder, his feet drag; they leave the field to the left while the arrows fall short behind them
  const carry = (g, t, x, y, s, ds) => { const ph = phase(ds, s) , sag = Math.sin(ph * TAU * 2) * 8;
    person(g, t, x + 235 * s, y + 6, s * 1.0, { who: 'dash', face: -1, lean: 0.3 + 0.03 * Math.sin(ph * TAU * 2), drop: 74 + sag, feet: [[-150 - 26 * Math.sin(ph * TAU), 0, 0.5], [-90 + 34 * Math.sin(ph * TAU), 0, 0.35]], armN: [1.5, 1.8], armF: [0.15, 0.7], head: 0.5, expr: { eye: 0.02, brow: 0.5 }, mid: (c, j) => { for (const [, dx, dy, an] of STUCK.slice(0, 2)) K8.arrowAt(c, j.hip[0] + dx, j.hip[1] + dy, an + 2.6, 0.5); } });
    return person(g, t, x, y, s, { who: 'kai', face: -1, lean: 0.2, walk: { ph }, drop: 10, flow: 0.45, armN: [2.75, 2.2], armF: [2.4, 2.9], expr: { brow: 0.35, eye: 1.05, look: 0.8 }, mid: (c, j) => { const S0 = j.shN; c.save(); c.lineCap = 'round'; for (const [w0, cc] of [[42, LN], [32, C.skin]]) { c.strokeStyle = cc; c.lineWidth = w0; c.beginPath(); c.moveTo(S0[0] - 172, S0[1] + 40); c.quadraticCurveTo(S0[0] - 20, S0[1] - 62, S0[0] + 50, S0[1] + 70); c.stroke(); } c.fillStyle = C.gold; c.strokeStyle = LN; c.lineWidth = 4; c.save(); c.translate(S0[0] + 44, S0[1] + 48); c.rotate(-0.4); c.fillRect(-22, -7, 44, 14); c.strokeRect(-22, -7, 44, 14); c.restore(); c.fillStyle = C.skin; c.beginPath(); c.ellipse(S0[0] + 54, S0[1] + 88, 16, 24, -0.2, 0, TAU); c.fill(); c.stroke(); c.restore(); } }); };
  { const a = carT, sh = shot('s3', a, (g, lt, d, t) => { const ds = (t - a) * 210; K8.field(g, t, { off: ds * 0.85 + 500, sky: ['#7A3450', '#C9573E', '#F0A85A'], sun: [930, 420], hot: 0.1 });
      flying(g, t, 5, { x0: 1300, x1: 640, y0: 700, y1: 1300, rate: 1.1, seed: 3, s: 0.7 }); for (let i = 0; i < 6; i++) { const x = 700 + i * 90 + ds * 0.85 - 60 * A.hash(i); K8.arrowAt(g, x, GY + 10 - 60 * A.hash(i + 3), 2.4 + 0.3 * A.hash(i + 9), 0.62); }
      carry(g, t, 420 - (t - a) * 24, GY + 20, 1.08, ds); K8.grassRow(g, t, 1590, ds * 1.3, '#4B3A20', 30, 1); },
      { note: 'she walks him off the battlefield, his arm over her shoulder, his feet dragging; arrows fall short behind them', tr: 'whip', xf: 0.26, over: (g, lt, d, t) => { PT.over(g, t); cite(g, t, s1 + 0.4, svT, tx(CITE.save)); } });
    sh.camK = [[a, 1.4, 540, 940], [svT, 1.2, 500, 960], [svT + 0.5, 1.2, 490, 960]]; cue(a, 'tock'); }
  // camp: he sits propped on a couch; his eyes open
  const couch = (g, x, y) => { g.save(); g.translate(x, y); g.strokeStyle = LN; g.lineWidth = 6; g.fillStyle = C.goldDk; for (const dx of [-190, 170]) { g.beginPath(); g.roundRect(dx, -70, 34, 72, 8); g.fill(); g.stroke(); } g.fillStyle = '#5B2F5E'; g.beginPath(); g.roundRect(-210, -170, 430, 110, 24); g.fill(); g.stroke(); g.fillStyle = C.gold; g.fillRect(-210, -92, 430, 14); g.strokeRect(-210, -92, 430, 14); g.fillStyle = '#A62A4B'; g.beginPath(); g.ellipse(-168, -290, 62, 136, -0.12, 0, TAU); g.fill(); g.stroke(); g.restore(); };
  const DX = 350, KX = 860;
  const patient = (g, t, o = {}) => { couch(g, DX, GY + 10); return person(g, t, DX - 40, GY + 10, 1.0, { who: 'dash', drop: 236, lean: o.lean ?? -0.14, feet: [[215, 0, 0], [170, 0, 0]], bare: false, ...o, mid: (c, j) => { c.fillStyle = C.paper; c.strokeStyle = LN; c.lineWidth = 4; c.save(); c.translate(j.hip[0] - 22, j.hip[1] - 150); c.rotate(-0.55); c.fillRect(-70, -17, 150, 34); c.strokeRect(-70, -17, 150, 34); c.fillStyle = C.red; c.beginPath(); c.arc(4, 0, 9, 0, TAU); c.fill(); c.restore(); } }); };
  const b1 = L('boons') - 0.08, twT = W('boons', { hi: 'do', en: 'two' }), ntT = W('boons', { hi: 'abhi', en: 'not' }), askT = W('boons', { hi: 'jab', en: "i'll" }), bE = Le('boons');
  { const a = svT, sh = shot('s4', a, (g, lt, d, t) => { K8.camp(g, t); const w = eio(kin(t, a + 0.35, 0.5)), P = patient(g, t, { armN: [1.3, 0.5], armF: [1.1, 0.4], head: lerp(0.55, -0.05, w), lean: lerp(0.05, -0.14, w), expr: { eye: lerp(0.02, 1.1, w), brow: 0.4, smile: 0.7 * w, look: 0.8 } });
      person(g, t, 700, GY + 20, 1.0, { who: 'kai', face: -1, lean: 0.34 - 0.06 * w, head: 0.06, reachN: [700 - (P.hd[0] + 150 + 40 * w), P.hd[1] + 78 + 50 * w - GY - 20], elbowN: 1, armF: [0.9, 0.35], holdN: (c) => { c.fillStyle = C.gold; c.strokeStyle = LN; c.lineWidth = 5; c.beginPath(); c.arc(30, -12, 40, 0, Math.PI); c.closePath(); c.fill(); c.stroke(); c.fillStyle = C.water; c.beginPath(); c.ellipse(30, -13, 36, 9, 0, 0, TAU); c.fill(); c.stroke(); }, expr: { brow: 0.8 - 0.8 * w, smile: w, eye: 1.05 } }); },
      { note: 'camp at dusk: she holds water to him; on "jaan bachaayi / saved" his eyes open', tr: 'scroll', xf: 0.4, over: (g, lt, d, t) => PT.over(g, t) });
    sh.camK = [[a, 1.5, 440, 1010], [sE + 0.2, 1.62, 430, 980]]; cue(a + 0.45, 'sparkle', { prio: 1 }); }

  // ================= 4. boons: two lights leave his palm; "not now"; she lays them away in a casket (2.9.17) =================
  const casketAt = [610, GY + 40];
  { const a = b1, clT = Math.min(askT + 1.05, bE - 0.15), sh = shot('b1', a, (g, lt, d, t) => { K8.camp(g, t); const tw = kin(t, twT - 0.15, 0.4), no = ez.out(kin(t, ntT - 0.12, 0.3)) * (1 - ez.io(kin(t, askT - 0.1, 0.35))), op = ez.back(kin(t, askT - 0.2, 0.4)) * (1 - ez.in(kin(t, clT, 0.22)));
      const P = patient(g, t, { armN: mixA([1.3, 0.5], [0.35, -0.35], ez.out(kin(t, twT - 0.4, 0.4))), armF: mixA([1.1, 0.4], [0.2, -0.45], ez.out(kin(t, twT - 0.3, 0.4))), head: -0.03, expr: { smile: 1, talk: t < ntT - 0.1, look: 0.8, brow: 0.3 * no } });
      const kk = person(g, t, KX + 20 * no, GY + 20, 1.0, { who: 'kai', face: -1, lean: 0.03 - 0.07 * no + 0.1 * op, head: 0.12 * Math.sin((t - ntT) * 13) * no * (t < ntT + 0.7 ? 1 : 0), armN: mixA(mixA([1.5, 1.0], [0.55, -1.25], no), [0.95, 0.75], op), armF: mixA([1.35, 0.9], [0.8, 0.5], op), expr: { smile: 1, talk: t > ntT, look: 0.6, brow: 0.35 } });
      K8.casket(g, casketAt[0], casketAt[1], 0.95, op); for (const n of [0, 1]) { const k = clamp(tw * 1.6 - n * 0.5), go = ez.io(kin(t, askT + 0.12 + n * 0.22, 0.6)), hx = P.handN[0] + 20, hy = P.handN[1] - 20, mx = 510 + (n ? 80 : -80), my = 720 + 26 * Math.sin(t * 2.4 + n * 2) - (n ? 50 : 0), u = ez.out(clamp(tw * 1.5 - n * 0.45)), x0 = lerp(hx, mx, u), y0 = lerp(hy, my, u) - 90 * Math.sin(Math.PI * u), x = lerp(x0, casketAt[0], go), y = lerp(y0, casketAt[1] - 100, go) - 170 * Math.sin(Math.PI * go); if (go < 0.98) K8.boon(g, t, x, y, lerp(46, 24, go), k, n); }
      if (t > clT) { const r = kin(t, clT + 0.1, 0.5); A.glow(g, casketAt[0], casketAt[1] - 90, 320, '255,214,120', 0.7 * (1 - r)); } },
      { note: 'two boons, two lights, rise from his palm; on "abhi nahi / not now" she holds up her hand; then lays both lights in a casket and shuts it', xf: 0, shake: SH.shakeAt([[clT + 0.18, 5, 0.12]]), over: (g, lt, d, t) => { PT.over(g, t); chip(g, t, ntT, askT + 0.1, hi ? 'अभी नहीं!' : 'NOT NOW', 720, 420, { col: C.gold, ring: C.blouse, size: 60 }); cite(g, t, twT, bE + 0.15, tx(CITE.boon)); } });
    sh.camK = [[a, 1.36, 420, 960], [twT + 0.2, 1.24, 530, 900], [ntT + 0.1, 1.34, 640, 880], [askT + 0.3, 1.2, 580, 930], [clT + 0.2, 1.3, 610, 1010], [bE + 0.3, 1.34, 615, 1020]]; cue(twT, 'sparkle', { prio: 1 }); cue(ntT, 'pop'); cue(clT + 0.15, 'thud', { prio: 1 }); }

  // ================= 5. manthara: years pass in the window; she stirs the casket; who told her? Kaikeyi herself (2.9.18-19) =================
  const m1 = L('manthara') - 0.08, mnT = W('manthara', 'manthara'), rmT = W('manthara', { hi: 'vardaan', en: 'reminded' }), m2 = W('manthara', { hi: 'aur', en: 'and' }) - 0.08, m3 = W('manthara', { hi: 'khud', en: 'kaikeyi' }) - 0.12, mE = Le('manthara');
  { const a = m1, sh = shot('m1', a, (g, lt, d, t) => { const fl = Math.min(6, Math.floor((t - a) / 0.17)), night = t > a + 1.05 ? 1 : fl % 2 ? 1 : 0; K8.palace(g, t, { night });
      const walkEnd = rmT - 0.1, u = ez.out(kin(t, mnT - 0.6, walkEnd - mnT + 0.6)), mx = lerp(-160, 240, u), op = ez.back(kin(t, rmT, 0.45)); K8.casket(g, 520, GY - 60 + 100, 1.0, op); for (const n of [0, 1]) K8.boon(g, t, 520 + (n ? 62 : -62) * op, GY - 130 - 190 * op + 14 * Math.sin(t * 3 + n * 2), 36, op, n);
      person(g, t, 850, GY + 10, 1.02, { who: 'kai', face: -1, armN: mixA([1.5, 1.2], [0.45, -1.5], op), armF: ARMS.restF, head: 0.05 * op, expr: { brow: op, eye: 1 + 0.35 * op, smile: 0.4 * (1 - op), look: 0.4 } });
      person(g, t, mx, GY + 20, 1.0, { who: 'manth', walk: { ph: phase(mx + 160, 1.0, { A: 70, st: 0.6 }), G: { A: 70, H: 24, st: 0.6 }, k: 1 - kin(t, walkEnd - 0.2, 0.3) }, holdF: K8.stick, armF: [0.75, 0.6], armN: mixA([1.6, 1.1], [0.15, -0.15], ez.out(kin(t, rmT - 0.15, 0.3))), head: -0.25, expr: { talk: t > rmT - 0.2, brow: -0.6, look: 0.7 } }); },
      { note: 'years pass: day and night flick in the palace window; Manthara hobbles in and points; the casket opens and the two lights rise again', tr: 'scrollx', xf: 0.4, over: (g, lt, d, t) => PT.over(g, t) });
    sh.camK = [[a, 1.4, 620, 860], [mnT, 1.14, 550, 940], [rmT + 0.2, 1.14, 550, 950], [m2 + 0.2, 1.24, 560, 960]]; cue(a + 0.1, 'whoosh'); cue(rmT + 0.1, 'swell', { prio: 1 }); }
  { const a = m2, sh = shot('m2', a, (g, lt, d, t) => { K8.palace(g, t); A.glow(g, 540, 1500, 900, '255,190,90', 0.3); const q = ez.back(kin(t, a + 0.35, 0.4)); person(g, t, 850, GY + 640, 1.85, { who: 'kai', face: -1, head: 0.04, lean: -0.05, armN: [1.3, 0.8], expr: { brow: 0.8, eye: 1.25, look: -0.4 + 0.8 * Math.sin(lt * 2.5) } }); person(g, t, 60, GY + 560, 1.85, { who: 'manth', head: -0.35, armF: [0.8, 0.5], holdF: K8.stick, expr: { smile: 1, brow: -0.8, look: 0.8, eye: 0.8 } });
      if (q > 0) { g.save(); g.translate(560, 560); g.rotate(0.1 * Math.sin(t * 4)); g.scale(q, q); g.font = '400 300px "Rozha One"'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.lineWidth = 34; g.strokeStyle = LN; g.strokeText('?', 0, 0); g.fillStyle = C.gold; g.fillText('?', 0, 0); g.restore(); } },
      { note: 'tight on the two faces: who told Manthara? Kaikeyi\'s eyes slide away', xf: 0, over: (g, lt, d, t) => PT.over(g, t) });
    sh.camK = [[a, 1.12, 540, 900], [m3 + 0.2, 1.3, 600, 880]]; cue(a, 'tock'); cue(a + 0.35, 'pop'); }
  { const a = m3, sh = shot('m3', a, (g, lt, d, t) => { K8.field(g, t, { sky: ['#8FB7A6', '#CFE0C0', '#F6E6C2'], armies: 0, sun: [790, 500] }); PT.tree(g, t, 130, 1380, { s: 1.35 }); PT.tree(g, t, 980, 1390, { s: 1.2, parrot: false });
      person(g, t, 850, GY + 20, 1.06, { who: 'manth', face: -1, head: -0.15, armF: [0.8, 0.6], holdF: K8.stick, armN: [0.4, -1.7], expr: { eye: 1.35, brow: 1, mouth: 0.5, look: 0.6 } }); person(g, t, 280, GY + 20, 1.05, { who: 'kai', lean: 0.2 + 0.02 * Math.sin(t * 6), armN: [0.35, -1.0], armF: [0.9, 0.2], expr: { talk: 1, smile: 1, brow: 0.5, look: 0.9 } });
      const k = ez.back(kin(t, a + 0.15, 0.4)); g.save(); g.translate(560, 520); g.scale(k, k); g.fillStyle = '#FFF6DC'; g.strokeStyle = LN; g.lineWidth = 7; g.beginPath(); g.moveTo(-60, 120); g.quadraticCurveTo(-70, 190, -110, 230); g.quadraticCurveTo(-20, 200, 10, 126); g.bezierCurveTo(330, 130, 330, -150, 0, -150); g.bezierCurveTo(-330, -150, -330, 120, -60, 120); g.closePath(); g.fill(); g.stroke(); K8.boon(g, t, -85, -14, 38, 1, 0); K8.boon(g, t, 85, -14, 38, 1, 1); g.restore(); },
      { note: 'flashback in the garden: Kaikeyi herself whispers the story of the two boons to Manthara', tr: 'whip', xf: 0.28, over: (g, lt, d, t) => { PT.over(g, t); cite(g, t, a + 0.2, mE + 0.3, tx(CITE.told)); } });
    sh.camK = [[a, 1.24, 500, 900], [mE + 0.4, 1.12, 540, 900]]; cue(a + 0.05, 'slam', { prio: 1 }); }

  // ================= 6. later: the hand-in-the-wheel story is the Adhyatma Ramayana's; shadow screen, leather puppets =================
  { const a = L('later') - 0.08, adT = W('later', 'adhyatma'), lgT = W('later', { hi: 'valmiki', en: 'written' }), e = Le('later'), ink = SH.SHADOW.ink, hT = W('later', { hi: 'haath', en: 'hand' });
    const sh = shot('a1', a, (g, lt, d, t) => { SH.screen(g, t, { hot: [560, 820], drift: 60 }); A.folds(g, t, { a: 0.8 }); const ds = t * 420; g.fillStyle = ink; g.beginPath(); g.moveTo(-300, 1500); for (let x = -300; x <= 1400; x += 40) g.lineTo(x, 1300 - 26 * Math.sin((x + ds) * 0.008) - 14 * Math.sin((x + ds) * 0.021)); g.lineTo(1400, 2100); g.lineTo(-300, 2100); g.closePath(); g.fill();
      const S = 1.02, X = 330, Y = 1350, rn = ez.out(kin(t, hT - 0.15, 0.3)); K8.horse(g, t, X + 500 * S, Y, S, ds / 620, { mono: ink }); const hub = [-20, -128];
      g.save(); K8.chariot(g, t, X, Y, S, wheelTurn(ds, S), { mono: ink, noWheel: true, bump: 4 * Math.sin(t * 14), riders: (c) => person(c, t, -84, -176, 0.8, { who: 'dash', mono: ink, flow: 0.7, ...shoot(t, 1.2), holdF: (cc, an) => { cc.save(); cc.rotate(an); cc.strokeStyle = ink; cc.lineWidth = 13; cc.beginPath(); cc.moveTo(-46, -185); cc.quadraticCurveTo(60, -100, 0, 0); cc.quadraticCurveTo(60, 100, -46, 185); cc.stroke(); cc.restore(); } }) }); g.restore();
      g.save(); g.fillStyle = '#F2B45A'; g.beginPath(); g.arc(X + hub[0] * S, Y + hub[1] * S, 131 * S, 0, TAU); g.fill(); g.restore(); K8.wheel(g, X + hub[0] * S, Y + hub[1] * S, 128 * S, wheelTurn(ds, S), { mono: ink });
      const kx = X + 70, ky = Y - 176 * S + 60, ks = 0.8, tg = [lerp(X + 150, X + hub[0] * S, rn), lerp(Y - 380, Y + hub[1] * S, rn)]; person(g, t, kx, ky, ks, { who: 'kai', face: -1, mono: '#9A2E17', perf: '#FFD58A', lean: 0.75, flow: -0.6, reachN: [-(tg[0] - kx) / ks, (tg[1] - ky) / ks], armF: [1.2, 1.5] }); if (rn > 0.5) { A.glow(g, X + hub[0] * S, Y + hub[1] * S, 150, '255,240,190', 0.8 * (0.7 + 0.3 * Math.sin(t * 9))); g.strokeStyle = '#C8352B'; g.lineWidth = 9; g.beginPath(); g.arc(X + hub[0] * S, Y + hub[1] * S, 64 + 4 * Math.sin(t * 6), 0, TAU); g.stroke(); } },
      { note: 'later telling (Adhyatma Ramayana): leather puppets on the lit screen, Kaikeyi\'s hand in the hub; then a time line, Valmiki long before', tr: 'whip', xf: 0.36,
        over: (g, lt, d, t) => { A.tvFX(g, t, { k: 0.25, roll: false }); plaque(g, t, adT - 0.05, e + 0.7, hi ? 'अध्यात्म रामायण' : 'Adhyatma Ramayana', hi ? 'पहिए में हाथ वाली कहानी यहाँ है' : 'the hand-in-the-wheel story is here', 330, '', { dark: true });
          const k = eio(kin(t, lgT - 0.1, 0.9)); if (k > 0) { g.save(); g.globalAlpha = clamp(k * 4); g.lineCap = 'round'; const y = 500, x0 = 190, x1 = 890; g.strokeStyle = '#2A160A'; g.lineWidth = 18; g.beginPath(); g.moveTo(x0, y); g.lineTo(lerp(x0, x1, k), y); g.stroke(); g.strokeStyle = '#FFD58A'; g.lineWidth = 8; g.stroke(); for (const [x, on, txt] of [[x0, 1, hi ? 'वाल्मीकि' : 'Valmiki'], [x1, k > 0.96, hi ? 'अध्यात्म' : 'Adhyatma']]) { if (!on) continue; g.fillStyle = '#C8352B'; g.strokeStyle = '#2A160A'; g.lineWidth = 6; g.beginPath(); g.arc(x, y, 20, 0, TAU); g.fill(); g.stroke(); g.font = '700 42px Mukta, Caladea'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 9; g.strokeStyle = '#2A160A'; g.strokeText(txt, x, y + 58); g.fillStyle = '#FFF1CC'; g.fillText(txt, x, y + 58); } if (k > 0.5) { const s0 = hi ? 'बहुत बाद' : 'long after'; g.font = '700 42px Mukta, Caladea'; g.lineWidth = 9; g.strokeStyle = '#2A160A'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.strokeText(s0, 540, y - 40); g.fillStyle = '#FFD58A'; g.fillText(s0, 540, y - 40); } g.restore(); } } });
    sh.camK = [[a, 1.24, 440, 960], [hT + 0.2, 1.42, 400, 1090], [adT + 0.2, 1.14, 540, 800], [e + 0.4, 1.1, 540, 800]]; cue(a + 0.1, 'whoosh', { prio: 1 }); cue(adT, 'pop'); cue(lgT, 'riser', { dur: 0.8 }); }

  // ================= 7. cta: wheel or battlefield? split panel; loop bridge to frame 0 =================
  { const a = L('cta') - 0.05, c1 = W('cta', { hi: 'pahiye', en: 'wheel' }), c2 = W('cta', { hi: 'ranbhoomi', en: 'battlefield' }), cm = W('cta', 'comment'), e = Le('cta');
    const sh = shot('c1', a, (g, lt, d, t) => { const m = 540; g.save(); g.beginPath(); g.rect(-300, -100, m + 300, 2300); g.clip(); g.translate(-250, 40); g.scale(0.86, 0.86); wheelShot(g, t, -10, -5); g.restore();
        g.save(); g.beginPath(); g.rect(m, -100, 900, 2300); g.clip(); g.translate(330, 0); const ds = (t - a) * 190; K8.field(g, t, { off: ds * 0.85 + 500, sky: ['#7A3450', '#C9573E', '#F0A85A'], sun: null }); carry(g, t, 330, GY - 10, 0.86, ds); g.restore();
        g.strokeStyle = LN; g.lineWidth = 26; g.beginPath(); g.moveTo(m, -100); g.lineTo(m, 2100); g.stroke(); g.strokeStyle = C.gold; g.lineWidth = 12; g.stroke(); },
      { note: 'which story? split: the finger in the wheel | carried off the battlefield', tr: 'unroll', xf: 0.45, over: (g, lt, d, t) => { PT.over(g, t); const b = (at, nx) => (t > at && t < nx ? 1 + 0.12 * Math.sin(Math.PI * kin(t, at, 0.35)) : 1);
          for (const [x, at, nx, s0, r, cy] of [[300, c1, c2, hi ? 'पहिए वाली?' : 'THE WHEEL?', C.red, 1270], [782, c2, cm, hi ? 'रणभूमि वाली?' : 'BATTLEFIELD?', C.leaf, 430]]) { g.save(); g.translate(x, cy); g.scale(b(at, nx), b(at, nx)); g.translate(-x, -cy); chip(g, t, at - 0.05, null, s0, x, cy, { col: C.gold, ring: r, size: 52 }); g.restore(); } } });
    sh.camK = [[a, 1.1, 540, 900], [c1 + 0.1, 1.14, 480, 900], [c2 + 0.1, 1.14, 600, 900], [e + 0.2, 1.1, 540, 900]]; cue(a + 0.05, 'slide'); cue(c1, 'pop'); cue(c2, 'pop'); cue(cm, 'tock');
    const lp = Math.min(e + 0.25, dur - 0.7), sl = shot('loop', lp, (g, lt, d, t) => chargeA(g, Math.max(0, t - dur) + 0.0), { note: 'loop bridge: the cloth rolls up onto frame 0', tr: 'rollup', xf: 0.55, over: (g, lt, d, t) => PT.over(g, 0) });
    sl.camK = [[lp, 1.55, 420, 960], [dur, 1.75, 400, 940]]; cue(lp, 'slide'); }

  for (const sh of shots) sh.camK = SH.thin(KF(...sh.camK), 0.45);             // time order whatever the voice timing; keys >= 0.45 s apart
  return { shots, cues, cap: { maxW: 900 }, hud, loop: true };                  // captions stay inside the painted panel (border at 74 px)
}
