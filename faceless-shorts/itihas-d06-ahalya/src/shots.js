// Day 6 · Valmiki Check #6: "Was Ahalya turned to stone?" (hi/en script.json, 7 lines: hook curse unseen arrive feet stone cta).
// Grammar as Day 4-5: Valmiki in colour on the epic sets; the popular / later versions (TV, Tulsidas) on the amber shadow screen.
// Deities (Rama, Lakshmana) are light forms (cast.js divine: no drawn face); on the shadow screen they are cream light silhouettes.
// Every timed beat is a caption-word prefix W(key, {hi, en}[, nth]) or a line start/end, so the cut re-times itself when the real voice lands.
// ?v=clip (default): the hook plays the real TV clip in a CRT on our stage. ?v=rec: our shadow-play recreation of the TV scene.
// Art: src/art6.js. Transitions (tr: whip | leak | zoom | tvoff) and the camera + camLint live in main.js.
import * as K from './core/puppet.js';
import * as X from './core/props2d.js';
import * as A from './art6.js';
const { E, S, SH, P, M } = A;
const { PW, FLOOR, PAL, clamp, eio, lerp } = K;

// ---------- the real TV clip (v=clip). Retune here once the real cut lands (media/tv_stone.mp4: 16:9, ~4-5 s) ----------
// at: film time it starts · from: offset into the file (s) · len: seconds of the file to use · rate: playback speed (the mix cue assumes 1)
// The clip is held on its last shown frame from the "Valmiki" freeze, whichever comes first.
export const CLIP = { file: 'media/tv_stone.mp4', at: 0, from: 0, len: 5.5, rate: 1, db: -12, credit: 'Ramayan (1987) · Ramanand Sagar · Sagar Arts' };

// ---------- every citation / scorecard text in one place ----------
// Verified by the main session (28 Nov) from research/2026-11-28-itihas-d06-ahalya-research.md. Numbers are Gita Press (vulgate); the Critical
// Edition is one sarga lower (1.47/1.48), so the edition is always named on screen.
const CITE = {
  curse: { hi: 'बाल कांड 1.48.29-32 (गीता प्रेस)', en: 'Bala Kanda 1.48.29-32 (Gita Press)' },                   // living on air, lying on ash, unseen
  reveal: { hi: 'बाल कांड 1.49.14', en: 'Bala Kanda 1.49.14' },                                                 // "a blazing flame veiled by smoke"
  feet: { verse: 'राघवौ तु ततस्तस्याः पादौ जगृहतुर्मुदा', ref: { hi: 'वाल्मीकि · बाल कांड 1.49.17', en: 'Valmiki · Bala Kanda 1.49.17' },
          gloss: { hi: 'दोनों राघवों ने प्रसन्न होकर उनके चरण पकड़े', en: '"the two Raghavas gladly took hold of her feet"' } },
  stone: { verse: 'प्रत्यपद्यत चिराय यत्पुनश्चारु गौतमवधूः शिलामयी', ref: { hi: 'कालिदास · रघुवंश 11.34 (लगभग 5वीं सदी)', en: 'Kalidasa · Raghuvamsha 11.34 (c. 5th c.)' },   // the earliest datable stone
           gloss: { hi: 'पत्थर बनी गौतम-पत्नी ने फिर अपना सुंदर रूप पाया', en: '"Gautama\'s wife, made of stone, took back her lovely form"' } },
  hdr: { hi: 'पत्थर किस ग्रंथ में?', en: 'WHICH TEXT HAS THE STONE?' },
  rows: [                                                                                                        // first row = Valmiki (good); the rest = the stone
    { label: { hi: 'वाल्मीकि (बाल कांड)', en: 'Valmiki (Bala Kanda)' }, val: { hi: 'अदृश्य', en: 'UNSEEN' }, good: true },
    { label: { hi: 'कालिदास · रघुवंश (~5वीं सदी)', en: 'Kalidasa · Raghuvamsha (~5th c.)' }, val: { hi: 'पत्थर', en: 'STONE' } },
    { label: { hi: 'अध्यात्म रामायण (~15वीं सदी)', en: 'Adhyatma Ramayana (~15th c.)' }, val: { hi: 'शिला', en: 'STONE' } },
    { label: { hi: 'तुलसीदास · रामचरितमानस (16वीं सदी)', en: 'Tulsidas · Ramcharitmanas (16th c.)' }, val: { hi: 'पत्थर', en: 'STONE' } },
    { label: { hi: 'टीवी रामायण (1987)', en: 'TV Ramayan (1987)' }, val: { hi: 'पत्थर', en: 'STONE' } },
  ],
};

export function buildShots({ lines, words, script, lang, ver = 'clip' }) {
  const hi = lang === 'hi', tx = (o) => (o != null && typeof o === 'object' && !Array.isArray(o) ? o[lang] : o), REC = ver === 'rec';
  const LI = (key) => { const i = lines.lines.findIndex((l) => l.key === key); if (i < 0) throw new Error('no line ' + key); return i; };
  const L = (key, off = 0) => lines.lines[LI(key)].start + off, Le = (key, off = 0) => lines.lines[LI(key)].end + off;
  // W(key, prefix, nth = 0, which = 's'): time of the nth caption word in line `key` that starts with the prefix
  // A prefix can be a list of fallbacks ['prakat', 'saamne']: the first one found wins (the scripts were still moving when this was built).
  const W = (key, pre, nth = 0, which = 's') => {
    const i = LI(key), n = tx(nth) || 0, ws = words.filter((w) => w.line === i), alts = [].concat(tx(pre)).map((p) => p.toLowerCase());
    const caps = script.lines[i].caps.replace(/\|/g, ' ').split(/\s+/).filter(Boolean).map((c) => c.replace(/[*^]/g, '').toLowerCase().replace(/[^a-z0-9']/g, ''));
    for (const p of alts) { const js = caps.map((c, j) => (c.startsWith(p) ? j : -1)).filter((j) => j >= 0); if (js.length > n) return ws[Math.min(js[n], ws.length - 1)][which]; }
    throw new Error(`word "${alts.join('|')}" #${n} not in line ${key}`);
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
  const fit = (g, text, maxW, size, fam, w8 = 400) => { let z = size; g.font = `${w8} ${z}px ${fam}`; while (g.measureText(text).width > maxW && z > 30) { z -= 2; g.font = `${w8} ${z}px ${fam}`; } return z; };
  const stamp = (g, t, a, b, text, x, y, size = 80) => SH.stamp(g, t, a, b, text, x, y, { size, font: hi ? '"Rozha One", "Tiro Devanagari Hindi", serif' : '"Rozha One", serif' });
  const chip = (g, t, a, b, text, x, y, { col = '#F6E7C8', ring = null, size = 46 } = {}) => { const k = kin(t, a, 0.3), out = b == null ? 0 : clamp((t - (b - 0.25)) / 0.25); if (k <= 0 || out >= 1) return;
    g.save(); g.globalAlpha = k * (1 - out); g.translate(x, y + (1 - eio(k)) * 30); g.scale(0.8 + 0.2 * eio(k) + 0.06 * Math.sin(Math.PI * k), 0.8 + 0.2 * eio(k) + 0.06 * Math.sin(Math.PI * k));
    fit(g, text, 440, size, 'Mukta, Caladea, sans-serif', 700); const w = g.measureText(text).width + 56, h = size + 30;
    g.fillStyle = 'rgba(14,10,20,0.78)'; g.beginPath(); g.roundRect(-w / 2, -h / 2, w, h, h / 2); g.fill(); if (ring) { g.strokeStyle = ring; g.lineWidth = 3.5; g.stroke(); }
    g.fillStyle = col; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, 0, 3); g.restore(); };
  const cite = (g, t, a, b, text) => { const out = b == null ? 0 : clamp((t - (b - 0.3)) / 0.3); if (out >= 1) return; g.save(); g.globalAlpha = 1 - out; K.cite(g, text, { k: kin(t, a, 0.35), size: 30, hi, x: 60, y: FLOOR + 44 }); g.restore(); };
  const plaque = (g, t, a, b, line, gloss, y, title = '') => { const k = kin(t, a, 0.35), out = clamp((t - (b - 0.3)) / 0.3); if (k <= 0 || out >= 1) return;
    g.save(); g.globalAlpha = k * (1 - out); g.translate(PW / 2, y + (1 - eio(k)) * 40); const w = 980, h = (gloss ? 150 : 110) + (title ? 52 : 0);
    const lg = g.createLinearGradient(0, -h / 2, 0, h / 2); lg.addColorStop(0, '#F1E2BE'); lg.addColorStop(1, '#D9C392'); g.fillStyle = lg; g.beginPath(); g.roundRect(-w / 2, -h / 2, w, h, 20); g.fill(); g.strokeStyle = '#F0B83A'; g.lineWidth = 5; g.stroke();
    g.fillStyle = 'rgba(80,50,20,0.55)'; g.beginPath(); g.arc(-w / 2 + 26, 0, 7, 0, Math.PI * 2); g.arc(w / 2 - 26, 0, 7, 0, Math.PI * 2); g.fill();
    g.textAlign = 'center'; g.textBaseline = 'middle'; const y0 = title ? 26 : 0;
    if (title) { g.fillStyle = '#7A2A22'; if (hi) fit(g, title, w - 90, 34, 'Mukta', 700); else fit(g, title, w - 90, 32, 'Caladea', 700); g.fillText(title, 0, -h / 2 + 34); }
    g.fillStyle = '#24160F'; fit(g, line, w - 100, 54, '"Tiro Devanagari Hindi"'); g.fillText(line, 0, y0 + (gloss ? -22 : 4));
    if (gloss) { g.fillStyle = '#5A2E12'; if (hi) fit(g, gloss, w - 100, 36, 'Mukta', 600); else fit(g, gloss, w - 100, 34, 'Caladea', 700); g.fillText(gloss, 0, y0 + 42); } g.restore(); };

  // the audience row in front of the screen, in SCREEN space (a foreground layer that never leaves the frame while the camera works;
  // Day 5's swaying court row was a big part of its opening motion). Bottom of the frame, under the captions, as in Day 5.
  const audience = (g, t, { x0 = -40, k = 1 } = {}) => { if (k <= 0) return; g.save(); g.globalAlpha = k; g.translate(PW / 2, 1920); g.scale(1.25, 1.25); g.translate(-PW / 2, -1920);
    SH.crowd(g, t, SH.crowdPx(t, { x0, speed: 30, sway: 80, rate: 2.1 }), { y: 1560, bob: 9 }); g.restore(); };

  // ---------- characters / poses ----------
  const touchPose = { ...P.stand, lean: 0.03, head: 0.12, legN: [0.78, 0.22], legF: [-0.12, 0.05], armN: [0.45, 0.5], armF: [-0.25, 0.3], expr: 'calm' };   // foot forward onto the stone
  const liftPose = { ...P.stand, lean: -0.02, head: 0.1, legN: [0.55, 1.0], legF: [-0.1, 0.05], armN: [0.35, 0.5], armF: [-0.2, 0.3], expr: 'calm' };      // anticipation: knee up
  // the feet-touch (Valmiki 1.49.17): a clean kneel on one knee, torso bowed forward, head down, both arms reaching forward-down to her feet
  const pranam = { lean: 0.85, head: 0.3, armN: [1.76, 0.16], armF: [1.66, 0.2], handN: 'open', handF: 'open', legN: [1.45, 1.5], legF: [-0.05, 1.6], drop: 105, expr: 'calm' };
  const halfKneel = { ...P.kneel, lean: 0.3, head: 0.22, armN: [0.5, 2.1], armF: [0.4, 2.1] };            // on the way down: one knee, hands joined
  const rise = { ...P.namaste, lean: -0.06, head: -0.1 };                                                 // anticipation: a small lift before kneeling
  const kneelLow = { ...P.kneel, lean: 0.35, head: 0.3, armN: [0.6, 1.9], armF: [0.5, 1.9] };
  // a walk with an amplitude envelope (no snap when it stops); f = step rate, matched to the ground speed so feet don't skate
  const walkPose = (t, f, amp, base = P.stand) => { const st = Math.sin(t * 8 * f), a = clamp(amp);
    return { ...base, legN: [0.06 + 0.28 * st * a, 0.03 + Math.max(0, -st) * 0.5 * a], legF: [-0.07 - 0.28 * st * a, 0.03 + Math.max(0, st) * 0.5 * a], armN: [0.14 - 0.25 * st * a, 0.3], armF: [-0.1 + 0.25 * st * a, 0.22] }; };
  const stepRate = (speed, s) => Math.max(0.16, speed / (356 * s));
  const ahalyaBox = (x, s) => [x - 170 * s, FLOOR - 560 * s, x + 170 * s, FLOOR + 24];
  const ahalya = (g, x, s, t, pose, o = {}) => { const y = o.y ?? FLOOR, bx = ahalyaBox(x, s); A.fxChar(g, (b) => E.char(b, x, y, s, { who: 'ahalya', face: -1, t, pose, ...o.char }), [bx[0], bx[1] - (FLOOR - y), bx[2], bx[3] - (FLOOR - y)], { t, ...o }); };

  // ---------- the feet-touching staging (Valmiki 1.49.17), shared by the hook's reversal and line 5 ----------
  // Ahalya stands glowing at FX; Rama kneels from the left and Lakshmana from the right ("the two Raghavas", dual) and take hold of her feet.
  // stepT: line 5, the brothers step in from the sides first.
  // She stands on the hermitage's low earthen dais (where she receives them as guests, 1.49.18), so kneeling hands reach her feet.
  const FX = 560, BS = 0.9, DAIS = 112, FY = FLOOR - DAIS, RX = FX - 305, LXR = FX + 305;
  const dais = (g) => { g.save(); g.fillStyle = 'rgba(20,12,6,0.25)'; g.beginPath(); g.ellipse(FX, FLOOR + 6, 250, 26, 0, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#7A5634'; g.beginPath(); g.moveTo(FX - 215, FLOOR); g.lineTo(FX - 190, FY + 8); g.lineTo(FX + 190, FY + 8); g.lineTo(FX + 215, FLOOR); g.closePath(); g.fill();
    g.strokeStyle = '#24160F'; g.lineWidth = 4; g.stroke();
    g.fillStyle = 'rgba(255,220,160,0.12)'; for (let i = 0; i < 4; i++) g.fillRect(FX - 200 + i * 6, FY + 40 + i * 28, 400 - i * 12, 4);   // packed-earth courses
    g.fillStyle = '#A8845A'; g.beginPath(); g.ellipse(FX, FY + 8, 190, 24, 0, 0, Math.PI * 2); g.fill(); g.stroke();
    g.fillStyle = '#E2A93B'; for (let i = 0; i < 9; i++) { const a = Math.PI * (0.08 + 0.84 * i / 8); g.beginPath(); g.arc(FX + Math.cos(a) * 176, FY + 10 + Math.sin(a) * 20, 6, 0, Math.PI * 2); g.fill(); }   // marigolds on the rim
    g.restore(); };
  const feetDraw = (g, t, { bowT, touchT, stepT = null, pet = 1 }) => {
    S.back(g, 'ashram', t);
    A.glow(g, FX, FY - 330, 460, '255,200,120', 0.3); S.rays(g, t, FX, FY - 470, { n: 9, len: 900, col: '255,226,170', a: 0.08, spread: 2.6, dir: -Math.PI / 2 });
    A.smokeVortex(g, FX, FY, t, 0.3, { layer: 'back', fire: 0.6, r: 220 });
    const walk = (x0, x1) => (stepT == null ? x1 : lerp(x0, x1, eio(kin(t, stepT, Math.max(0.6, bowT - stepT - 0.35)))));
    const bro = (who, x0, x1, face, d) => { const b0 = bowT + d, moving = stepT != null && t > stepT && t < b0 - 0.3;
      E.char(g, walk(x0, x1), FLOOR, BS, { who, face, t, hold: t > b0 - 0.3 ? {} : null,                  // the bow is set aside while he kneels (it would jut across the frame)
        pose: moving ? walkPose(t, 0.55, 1 - kin(t, b0 - 0.6, 0.3), P.namaste)
          : K.poseAt(t, [[-1e3, P.namaste], [b0 - 0.3, rise], [b0, halfKneel], [touchT - 0.4 + d * 0.5, pranam]], { dur: 0.42 }) }); };
    dais(g);
    bro('lakshmana', PW + 120, LXR, -1, 0.15);
    ahalya(g, FX, 1.18, t, K.poseAt(t, [[-1e3, P.namaste], [touchT + 0.15, { ...P.bless, head: 0.24, armN: [1.0, 1.3], expr: 'smile' }]], { dur: 0.5 }), { y: FY, rim: { col: '255,190,90', a: 0.55, w: 6 } });
    A.smokeVortex(g, FX, FY, t, 0.2, { layer: 'front', fire: 0.6, r: 220 });
    bro('rama', -120, RX, 1, 0);
    A.petals(g, t, touchT - 0.1, { n: 80, k: pet });
    S.front(g, 'ashram', t);
  };

  // ================= 1. hook: the popular / TV version (stone + Rama's foot), frozen at "Valmiki" =================
  const vT = W('hook', 'valmiki'), hookEnd = Le('hook');
  const tOff = Math.max(vT + 0.9, W('hook', { hi: ['bilkul', 'ulta'], en: ['other', 'way'] }) - 0.3);      // the TV switches off: Valmiki's version
  const tc = W('hook', { hi: 'pair', en: 'foot' }, 0, 'e');                      // Rama's foot meets the stone
  const ts = Math.max(tc + 0.55, W('hook', { hi: 'patthar', en: ['turns', 'stone'] }));   // the stone splits
  const tr = Math.max(ts + 0.3, W('hook', ['ahalya', 'ahilya']) - 0.3);                     // she rises
  const BX = 810, RS = 1.28, AS = 1.22;                                         // boulder x, Rama scale, Ahalya scale (shadow hook)
  const RC = BX - 250 * 1.12 - 190 * RS * 1.04 + 22;                            // Rama's x at the touch (toe on the rock's left foot)
  const tArr = tc - 0.45, rSpeed = clamp((RC - 160) / Math.max(0.5, tArr), 30, 95), rF = stepRate(rSpeed, RS * 1.04);
  const ramaX = (tf) => (tf < tArr ? RC - rSpeed * (tArr - tf) : RC - 34 * eio(kin(tf, tc + 0.35, 0.6)));
  const ramaPose = (tf) => tf < tArr ? walkPose(tf, rF, 1 - kin(tf, tArr - 0.35, 0.35), { ...P.stand, head: 0.06, expr: 'calm' })
    : K.poseAt(tf, [[-1e3, P.stand], [tArr, liftPose], [tc - 0.08, touchPose], [tc + 0.45, { ...P.stand, head: 0.08 }], [tr + 0.15, { ...P.bless, head: 0.04 }]], { dur: 0.28 });
  const ahalyaPose = (tf) => K.poseAt(tf, [[-1e3, kneelLow], [ts + 0.1, { ...P.kneel, lean: 0.05, head: -0.05 }], [tr, { ...P.stand, lean: -0.04, head: -0.12, armN: [0.6, 1.4], armF: [0.5, 1.4], handN: 'open', handF: 'open' }], [tr + 0.55, P.namaste]], { dur: 0.45 });
  const CAM0 = [0, 1.88, 420, 740];                                              // frame 0 (the loop bridge ends on exactly this)
  const recDraw = (g, ht) => {                                                  // the shadow-play recreation of the TV scene
    const tf = Math.min(ht, vT);
    SH.screen(g, ht, { hot: [560 + 70 * Math.sin(ht * 0.6), 720], dim: 0.3 * kin(ht, vT + 0.5, 0.6) });
    A.folds(g, ht);
    if (tf > tc - 0.3) A.glow(g, BX, FLOOR - 230, 380, '255,226,160', 0.12 * kin(tf, tc, 0.4) * (1 - kin(tf, ts + 0.6, 0.8)) * (0.8 + 0.2 * Math.sin(ht * 9)));   // light gathering in the rock
    SH.sil(g, 'ahalya', BX, FLOOR, AS, tf, { face: -1, pose: ahalyaPose(tf) });
    A.boulder(g, BX, FLOOR, 1.12, ht, { crack: kin(tf, tc, Math.max(0.5, ts - tc)), split: kin(tf, ts, 0.75), lit: 0.6 * Math.sin(Math.PI * kin(tf, ts - 0.2, 1.0)), contact: [-250, -70] });
    SH.impact(g, tf, tc, RC + 200 * RS, FLOOR - 70, { r: 300, a: 0.5, d: 0.55 });
    A.shards(g, BX, FLOOR, 1.1, tf - ts); A.dust(g, BX, FLOOR - 20, 1.1, tf - ts);
    SH.sil(g, 'rama', ramaX(tf), FLOOR, RS, tf, { pose: ramaPose(tf) });
    if (tf > tr - 0.1) A.glow(g, BX, FLOOR - 420, 260, '255,236,190', 0.22 * Math.sin(Math.PI * kin(tf, tr - 0.1, 1.2)));
  };
  const recCam = SH.thin([CAM0, [Math.min(1.25, Math.max(0.6, tArr - 0.5)), 1.3, 540, 870], [Math.max(1.75, tArr - 0.05), 1.36, 600, 890], [tc + 0.05, 1.3, 620, 900], [tc + 0.45, 1.48, 640, 970],
    [ts - 0.05, 1.36, 660, 920], [tr + 0.5, 1.36, 600, 870], [vT - 0.1, 1.34, 590, 875], [vT + 0.35, 1.45, 600, 880], [tOff + 0.4, 1.5, 605, 885]], 0.45);
  // v=clip: the real serial on an old TV on our stage; the camera starts on the screen and eases out
  const TVY = 900, clipEnd = Math.min(CLIP.at + CLIP.len / CLIP.rate, vT);
  if (!REC) M.clip('tv', CLIP.file, { at: CLIP.at, len: clipEnd - CLIP.at, from: CLIP.from, rate: CLIP.rate });
  const clipDraw = (g, ht, id = 'tv') => {
    SH.screen(g, ht, { hot: [540, 860], dim: 0.38 + 0.25 * kin(ht, vT, 0.6), drift: 30, ledge: null });
    A.folds(g, ht, { a: 0.9 });
    g.fillStyle = 'rgba(30,16,8,0.55)'; g.fillRect(-200, FLOOR - 40, PW + 400, 900);                       // the floor in front of the cloth
    g.fillStyle = '#3A2414'; g.fillRect(150, 1222, 780, 26); g.fillStyle = '#2A1A10'; g.fillRect(180, 1248, 26, FLOOR - 1248); g.fillRect(874, 1248, 26, FLOOR - 1248);   // low table
    A.tvSet(g, ht, id, { y: TVY, osd: ht >= vT ? 'PAUSE' : 'CH 01' });
    X.diya(g, 205, 1214, 1.5, ht); X.diya(g, 875, 1214, 1.5, ht, 2);
    S.smoke(g, ht, 205, 1170, { n: 6, h: 420, col: '230,210,190', a: 0.12, w: 0.5 });
  };
  const clipCam = SH.thin([[0, 1.9, 540, TVY], [Math.min(1.7, vT * 0.3), 1.26, 540, TVY + 40], [Math.max(3.1, vT - 1.2), 1.16, 540, TVY + 60], [vT - 0.1, 1.2, 540, TVY + 40], [vT + 0.35, 1.32, 560, TVY], [tOff + 0.4, 1.38, 560, TVY]], 0.45);
  const hookDraw = REC ? recDraw : clipDraw;
  { const sh = shot('s1', 0, (g, lt, d, t) => hookDraw(g, t), {
      note: REC ? 'shadow play (popular/TV version): Rama\'s foot touches the stone, it splits, Ahalya rises; freeze at Valmiki' : 'the real TV clip in a CRT on our stage; freeze at Valmiki',
      shake: SH.shakeAt(REC ? [[tc, 10, 0.18], [ts, 8, 0.2], [vT, 7, 0.14]] : [[vT, 7, 0.14]]),
      over: (g, lt, d, t) => {
        audience(g, t);
        if (REC) A.tvFX(g, t, { hum: true });                                    // old-TV feel over the popular version
        SH.freeze(g, t, vT, { x: 600, y: 900 });
        stamp(g, t, vT + 0.05, tOff + 0.6, hi ? 'वाल्मीकि?' : 'VALMIKI?', PW / 2, 470, 92);
        if (!REC) chip(g, t, 0.2, null, CLIP.credit, PW / 2, 1290, { size: 30, col: '#F6E7C8' });
      } });
    sh.camK = REC ? recCam : clipCam;
    cue(0, 'swell');
    if (REC) { cue(tArr - 0.1, 'whoosh'); cue(tc, 'thud'); cue(tc + 0.05, 'riser', { dur: Math.max(0.4, ts - tc) }); cue(ts, 'slam'); cue(tr + 0.1, 'sparkle'); }
    else cue(CLIP.at, 'media', { file: CLIP.file, from: CLIP.from, len: +((clipEnd - CLIP.at) * CLIP.rate).toFixed(3), db: CLIP.db });
    cue(vT + 0.05, 'slam'); }
  // ---- 1b. still the hook: "in Valmiki it's the reverse": the brothers touch HER feet (colour) ----
  { const a = tOff, uT = W('hook', { hi: ['ulta', 'bilkul'], en: ['other', 'way'] }), touchT = W('hook', { hi: ['charan', 'chhoo'], en: ['feet', 'her'] }), bowT = Math.min(W('hook', { hi: ['khud', 'lakshman'], en: ['lakshman', 'and'] }) + tx({ hi: -0.2, en: 0.3 }), touchT - 0.8);
    const sh = shot('s1b', a, (g, lt, d, t) => feetDraw(g, t, { bowT, touchT }), { note: 'the reversal (Valmiki 1.49.17): Rama and Lakshmana touch Ahalya\'s feet', tr: 'tvoff', xf: 0.6,
      over: (g, lt, d, t) => stamp(g, t, uT + 0.05, bowT + 0.2, hi ? 'उल्टा!' : 'REVERSED!', PW / 2, 380, 86) });
    sh.camK = [[a, 1.72, FX, 600], [a + 0.9, 1.6, FX, 650], [bowT - 0.2, 1.3, FX, 800], [touchT + 0.2, 1.24, FX, 930], [hookEnd + 0.4, 1.28, FX, 915]];
    cue(a + 0.02, 'pop'); cue(uT, 'slam'); cue(bowT, 'whoosh'); cue(touchT, 'sparkle'); }

  // ================= 2. curse (Valmiki, colour): Gautama curses; Ahalya fades into air and ash =================
  const AX = 760;                                                               // Ahalya's place in the hermitage (curse, unseen, arrive); the feet scenes re-frame her at FX
  { const a = hookEnd + 0.08, gT = W('curse', 'gautam'), cT = W('curse', { hi: ['shaap', 'shraap'], en: ['curs'] }), hT = W('curse', { hi: 'hawa', en: 'air' }), rT = W('curse', { hi: 'raakh', en: 'ash' }), dT = W('curse', { hi: ['dikh', 'adrishya'], en: ['unseen', 'invisible'] }), e = Le('curse');
    const er = (t) => eio(kin(t, rT - 0.15, Math.max(0.8, dT + 0.35 - rT)));
    const sh = shot('s2', a, (g, lt, d, t) => { S.back(g, 'ashram', t);
        A.wind(g, t, 0.9 * kin(t, hT - 0.2, 0.6));
        A.ashBed(g, AX, FLOOR + 4, 1.05, kin(t, rT, 1.0), t);
        E.char(g, 300, FLOOR, 1.2, { who: 'gautama', t, talk: t > cT - 0.1 && t < e - 0.2 ? 0.75 : 0, pose: K.poseAt(t, [[-1e3, { ...P.angry, armN: [0.4, 0.6], expr: 'angry' }], [gT - 0.2, { ...P.angry, lean: 0.06 }], [cT - 0.1, { ...P.point, lean: 0.14, armN: [1.55, 0.06], expr: 'angry' }], [hT, { ...P.point, lean: 0.1, armN: [1.75, 0.1], expr: 'angry' }], [dT, { ...P.point, lean: 0.16, armN: [1.45, 0.04], expr: 'angry' }]], { dur: 0.35 }) });
        const u = er(t);
        if (u < 1) ahalya(g, AX, 1.18, t, K.poseAt(t, [[-1e3, { ...P.namaste, head: 0.16, expr: 'sad' }], [cT, { ...P.shock, lean: -0.1, expr: 'fear' }], [cT + 0.6, { ...P.sad, head: 0.3, armN: [0.3, 1.9], armF: [0.25, 1.9], expr: 'sad' }], [hT, { ...P.sad, head: 0.2, lean: 0.02, expr: 'calm' }]], { dur: 0.4 }),
          { alpha: 1 - 0.25 * kin(t, hT, 0.8), erode: u, wave: 5 * kin(t, hT - 0.1, 0.6) + 9 * kin(t, rT, 0.8), seed: 3 });
        A.ash(g, t, [AX - 150, FLOOR - 620, AX + 150, FLOOR - 20], 0.25 * kin(t, hT, 0.6) + 0.75 * kin(t, rT - 0.1, 0.6) * (1 - 0.7 * kin(t, dT + 0.8, 1.2)), { n: 90, hot: 0.5 });
        A.gust(g, t, kin(t, hT - 0.2, 0.8));
        S.front(g, 'ashram', t); },
      { note: 'Gautama\'s curse (Valmiki 1.48.29-32): live on air, lie on ash, unseen. She fades: shimmer, ash, wind', tr: 'leak', xf: 0.5,
        over: (g, lt, d, t) => cite(g, t, cT + 0.3, e + 0.3, tx(CITE.curse)) });
    sh.camK = [[a, 1.26, 540, 860], [gT, 1.44, 390, 800], [cT + 0.5, 1.52, 430, 790], [hT, 1.42, 650, 820], [rT + 0.45, 1.6, 740, 830], [dT + 0.4, 1.48, 740, 890], [e + 0.3, 1.4, 720, 910]];
    cue(a + 0.05, 'whoosh'); cue(cT, 'thud'); cue(hT - 0.2, 'waves', { dur: 3.2, gain: 0.6 }); cue(rT, 'riser', { dur: 1.2 }); cue(dT + 0.1, 'sparkle'); }

  // ================= 3. unseen: the empty hermitage; Valmiki says: invisible, not stone =================
  { const a = L('unseen'), pT = W('unseen', { hi: 'patthar', en: 'stone' }), iT = W('unseen', { hi: 'adrishya', en: 'invisible' }), e = Le('unseen');
    const sh = shot('s3', a, (g, lt, d, t) => { S.back(g, 'ashram', t);
        A.wind(g, t, 0.55); A.ashBed(g, AX, FLOOR + 4, 1.05, 1, t);
        // where she sits: nothing but a faint warm haze in the air above the ash (the shape is only a hint)
        const pulse = 0.5 + 0.5 * kin(t, iT, 0.5) * (1 - kin(t, iT + 1.2, 0.8));
        A.fxChar(g, (b) => E.char(b, AX, FLOOR, 1.18, { who: 'ahalya', face: -1, t, pose: { ...P.kneel, lean: 0.12, head: 0.25 } }), ahalyaBox(AX, 1.18), { alpha: 0.05 + 0.07 * pulse, wave: 9, t, tint: 'rgba(255,236,200,1)' });
        A.shimmer(g, [AX - 170, FLOOR - 520, AX + 170, FLOOR - 10], 5 + 5 * pulse, t);
        A.ash(g, t, [AX - 160, FLOOR - 120, AX + 160, FLOOR - 10], 0.45, { n: 50, hot: 0.3 });
        A.gust(g, t, 0.7);
        S.front(g, 'ashram', t); },
      { note: 'empty hermitage, ash and wind, a shimmer where she sits; Valmiki says: invisible, not stone', xf: 0.3,
        over: (g, lt, d, t) => X.scroll(g, PW / 2, 420, 1.12, kin(t, pT - 0.15, 0.55), hi ? 'अदृश्य · पत्थर नहीं' : 'INVISIBLE · NOT STONE', { hi, title: hi ? 'वाल्मीकि कहते हैं' : 'VALMIKI SAYS' }) });
    sh.camK = [[a, 1.32, 600, 880], [pT + 0.3, 1.4, 680, 900], [iT, 1.5, 740, 930], [e + 0.3, 1.58, 750, 940]];
    cue(pT - 0.1, 'slide'); cue(iT, 'sparkle'); }

  // ================= 4. arrive: Vishwamitra leads Rama and Lakshmana in; smoke, fire, and Ahalya blazes into view =================
  const walkers = [['vishwamitra', 110, 340, 1.04], ['rama', -40, 200, 1.04], ['lakshmana', -190, 70, 1.0]];
  { const a = L('arrive'), e = Le('arrive'), stopT = Math.max(W('arrive', { hi: ['aashram', 'pahunch'], en: ['hermitage', 'arrive'] }) + 0.6, a + 1.6);
    const tSm = tx({ hi: W('arrive', ['dhuen', 'ahilya', 'ahalya']) - 0.6, en: W('arrive', ['ahalya', 'ahilya']) - 0.3 }), tIg = Math.max(tSm + 0.6, W('arrive', { hi: ['aag', 'lau'], en: ['appear', 'blaz'] }));
    const tRv = Math.max(tIg + 0.6, W('arrive', { hi: ['nazar', 'saamne', 'prakat', 'lau'], en: ['blaz', 'flame'] }) + tx({ hi: 0, en: 0.1 })), flT = W('arrive', { hi: 'lau', en: 'flame' }), smT = W('arrive', { hi: 'dhuen', en: 'smoke' });
    const sh = shot('s4', a, (g, lt, d, t) => { S.back(g, 'ashram', t);
        const sm = eio(kin(t, tSm, 1.4)) * (1 - 0.3 * kin(t, tRv + 0.6, 1.2)) + 0.3 * Math.sin(Math.PI * kin(t, smT, 1.2)) * kin(t, tRv, 0.1), fire = kin(t, tIg, 0.6);
        const fl = eio(kin(t, tIg, 0.5)) * (1 - 0.78 * kin(t, tRv, 1.1)) + 0.25 * Math.sin(Math.PI * kin(t, flT, 0.8)) * kin(t, tRv, 0.1), av = eio(kin(t, tRv - 0.3, 0.8));
        A.ashBed(g, AX, FLOOR + 4, 1.05, 1 - kin(t, tIg, 0.8), t);
        for (const [who, x0, x1, s] of walkers) { const wk = kin(t, a - 0.3, stopT - a + 0.3), x = lerp(x0, x1, wk), sp = (x1 - x0) / (stopT - a + 0.3);
          const pose = t < stopT ? walkPose(t, stepRate(sp, s * 1.02), 1 - kin(t, stopT - 0.35, 0.35), { ...P.stand, expr: 'calm' })
            : K.poseAt(t, [[-1e3, P.stand], [stopT, { ...P.stand, head: 0.04 }], [tIg + (who === 'rama' ? 0.15 : who === 'lakshmana' ? 0.3 : 0), { ...P.shock, lean: -0.06, expr: 'shock' }], [tRv + 0.4 + (who === 'vishwamitra' ? 0 : 0.2), who === 'vishwamitra' ? { ...P.bless, expr: 'calm' } : P.namaste]], { dur: 0.4 });
          E.char(g, x, FLOOR, s, { who, t, pose }); }
        S.front(g, 'ashram', t);
        // dusk falls as the smoke rises, so the fire and her light carry the frame
        const dk = 0.5 * eio(kin(t, tSm - 0.4, 1.6)) * (1 - 0.35 * kin(t, tRv + 0.8, 1.5));
        if (dk > 0) { g.fillStyle = `rgba(28,12,22,${dk})`; g.fillRect(-200, -200, PW + 400, 2400); }
        A.glow(g, AX, FLOOR - 300, 900, '255,150,70', 0.28 * Math.max(fire * 0.7, av));      // firelight spilling onto the visitors and the huts
        A.smokeVortex(g, AX, FLOOR, t, sm, { layer: 'back', fire });
        A.flameForm(g, AX, FLOOR, 1.12, t, fl);
        if (av > 0) { A.glow(g, AX, FLOOR - 330, 420, '255,200,120', 0.35 * av); S.rays(g, t, AX, FLOOR - 470, { n: 9, len: 900, col: '255,226,170', a: 0.12 * av, spread: 2.6, dir: -Math.PI / 2 });
          ahalya(g, AX, 1.18, t, K.poseAt(t, [[-1e3, { ...P.stand, head: -0.05, armN: [0.5, 1.2], armF: [0.4, 1.2], handN: 'open', handF: 'open', expr: 'calm' }], [tRv + 0.5, { ...P.namaste, head: 0.02 }]], { dur: 0.5 }),
            { alpha: av, rim: { col: '255,180,80', a: 0.95 - 0.35 * kin(t, tRv + 0.4, 1), w: 7 }, wave: 4 * (1 - kin(t, tRv, 1.0)) }); }
        A.smokeVortex(g, AX, FLOOR, t, sm * 0.85, { layer: 'front', fire }); },
      { note: 'Vishwamitra leads Rama and Lakshmana in; smoke swirls, ignites, Ahalya appears: a blazing flame veiled in smoke (1.49.14)', tr: 'zoom', xf: 0.45,
        over: (g, lt, d, t) => cite(g, t, tRv + 0.4, e + 0.3, tx(CITE.reveal)) });
    sh.camK = [[a, 1.18, 400, 860], [stopT, 1.22, 450, 850], [Math.max(stopT + 1.0, tIg + 0.2), 1.38, 700, 810], [tRv + 0.3, 1.6, 750, 770], [e + 0.3, 1.66, 755, 755]];
    cue(a, 'whoosh'); cue(tSm, 'riser', { dur: Math.max(0.6, tIg - tSm) }); cue(tIg, 'whoosh'); cue(tRv, 'swell'); cue(tRv + 0.1, 'sparkle'); }

  // ================= 5. feet: both brothers step forward and touch her feet; "Ram's foot? nowhere in Valmiki" =================
  { const a = L('feet'), e = Le('feet'), stT = W('feet', { hi: ['aage', 'badh'], en: ['step', 'forward'] }), touchT = W('feet', { hi: ['charan', 'chhoo'], en: ['feet', 'touch'] });
    const bowT = Math.max(stT + 0.7, touchT - 0.8), nwT = W('feet', { hi: ['valmiki', 'nahi'], en: ['nowhere', 'valmiki'] });
    const sh = shot('s5', a, (g, lt, d, t) => feetDraw(g, t, { bowT, touchT, stepT: stT - 0.1 }),
      { note: 'Valmiki 1.49.17: both brothers take hold of her feet; flowers fall. Rama\'s foot on her: nowhere in Valmiki', xf: 0.3,
        over: (g, lt, d, t) => { plaque(g, t, touchT + 0.3, e + 0.6, CITE.feet.verse, tx(CITE.feet.gloss), FLOOR + 60, tx(CITE.feet.ref));
          stamp(g, t, nwT, e + 0.6, hi ? 'वाल्मीकि में नहीं' : 'NOT IN VALMIKI', PW / 2, 372, 76); } });
    sh.camK = [[a, 1.5, FX, 660], [stT + 0.4, 1.3, FX, 790], [touchT + 0.2, 1.26, FX, 960], [nwT, 1.3, FX, 920], [e + 0.3, 1.34, FX, 905]];
    cue(stT, 'whoosh'); cue(touchT, 'sparkle'); cue(touchT + 0.05, 'swell'); cue(touchT + 0.35, 'pop'); cue(nwT, 'slam'); }

  // ================= 6. stone (later tellings, shadow screen): the stone story, the scorecard, Kalidasa =================
  { const a = L('stone'), e = Le('stone'), cT = Math.max(a + 1.0, W('stone', { hi: ['kahan', 'aaya'], en: ['stone', 'come'] }));
    const aT = Math.max(cT + 1.3, W('stone', { hi: ['sabse', 'purana', 'iska'], en: ['earliest', 'one'] }) - 0.1), kaT = W('stone', { hi: ['kalidas', 'raghu'], en: ['kalidas', 'raghu'] }), rgT = W('stone', { hi: ['raghu', 'kalidas'], en: ['raghu', 'kalidas'] });
    const abT = W('stone', { hi: ['kareeb', 'pandrah', 'saal'], en: ['about', 'fifteen', 'years'] });
    const sT = cT + 0.55, rT = sT + 0.3, bx = 690, bs = 0.8, rs = 1.0, rc = bx - 250 * bs - 190 * rs * 1.04 + 16, arr = cT - 0.45;
    const sp = clamp((rc - 150) / Math.max(0.6, arr - a), 40, 140), f = stepRate(sp, rs * 1.04);
    const rows = CITE.rows.map((r, i) => ({ label: tx(r.label), val: tx(r.val), good: r.good, at: i === 0 ? aT + 0.45 : i === 1 ? kaT + 0.1 : Math.max(kaT, abT) + 0.1 + 0.4 * (i - 1) }));
    const sh = shot('s6', a, (g, lt, d, t) => {
        SH.screen(g, t, { hot: [560, 760], drift: 50, dim: 0.28 * kin(t, aT, 0.6) });
        A.folds(g, t, { a: 0.8 });
        SH.sil(g, 'ahalya', bx, FLOOR, 0.98, t, { face: -1, pose: K.poseAt(t, [[-1e3, kneelLow], [sT + 0.05, { ...P.kneel, lean: 0.05 }], [rT, { ...P.stand, head: -0.1, armN: [0.6, 1.4], armF: [0.5, 1.4], handN: 'open', handF: 'open' }], [rT + 0.5, P.namaste]], { dur: 0.42 }) });
        A.boulder(g, bx, FLOOR, bs, t, { crack: kin(t, cT, 0.5), split: kin(t, sT, 0.7), lit: 0.6 * Math.sin(Math.PI * kin(t, sT - 0.2, 1.0)) });
        SH.impact(g, t, cT, rc + 170, FLOOR - 55, { r: 240, a: 0.45 });
        A.shards(g, bx, FLOOR, bs, t - sT, { n: 10 }); A.dust(g, bx, FLOOR - 16, bs, t - sT, { n: 9 });
        const x = t < arr ? rc - sp * (arr - t) : rc - 26 * eio(kin(t, cT + 0.3, 0.5));
        SH.sil(g, 'rama', x, FLOOR, rs, t, { pose: t < arr ? walkPose(t, f, 1 - kin(t, arr - 0.3, 0.3), { ...P.stand, head: 0.06 }) : K.poseAt(t, [[-1e3, P.stand], [arr, liftPose], [cT - 0.08, touchPose], [cT + 0.45, P.stand], [rT + 0.1, P.bless]], { dur: 0.26 }) });
      },
      { note: 'later tellings on the shadow screen: Rama\'s foot, the stone splits, she rises; scorecard: which text has the stone? Kalidasa 11.34', tr: 'whip', xf: 0.36,
        shake: SH.shakeAt([[cT, 8, 0.16], [sT, 6, 0.16]]),
        over: (g, lt, d, t) => { audience(g, t, { x0: -110 }); A.tvFX(g, t, { k: 0.55, roll: false });
          A.scorecard(g, t, PW / 2, 286, 960, rows, { a: aT, hi, hdr: tx(CITE.hdr), rh: 80 });
          plaque(g, t, rgT + 0.1, e + 0.6, CITE.stone.verse, tx(CITE.stone.gloss), FLOOR + 60, tx(CITE.stone.ref)); } });
    sh.camK = [[a, 1.3, 470, 900], [cT + 0.05, 1.32, 520, 920], [cT + 0.5, 1.46, 560, 960], [rT + 0.5, 1.26, 560, 880], [aT + 0.6, 1.16, 540, 800], [e + 0.3, 1.2, 540, 810]];
    cue(a, 'whoosh'); cue(cT, 'thud'); cue(sT, 'slam'); rows.forEach((r) => cue(r.at, 'tock')); cue(rows[0].at + 0.5, 'pop'); cue(rgT + 0.1, 'pop'); }

  // ================= 7. cta: Ahalya close, glowing; stone or invisible? Tomorrow: Valmiki Check #7; loop =================
  { const a = L('cta'), c1 = W('cta', { hi: 'kaun', en: 'which' }), c2 = W('cta', { hi: ['kahani', 'suni'], en: ['grow', 'version'] }), kT = W('cta', { hi: ['kal', 'agle'], en: ['tomorrow', 'next'] }), e = Le('cta');
    const sh = shot('s7', a, (g, lt, d, t) => { S.back(g, 'ashram', t);
        A.glow(g, 540, FLOOR - 360, 520, '255,200,120', 0.34); S.rays(g, t, 540, FLOOR - 500, { n: 9, len: 1000, col: '255,226,170', a: 0.09, spread: 2.6, dir: -Math.PI / 2 });
        A.smokeVortex(g, 540, FLOOR, t, 0.3, { layer: 'back', fire: 0.6, r: 280, s: 1.1 });
        A.fxChar(g, (b) => E.char(b, 540, FLOOR, 1.3, { who: 'ahalya', t, pose: K.poseAt(t, [[-1e3, { ...P.namaste, expr: 'calm' }], [c2, { ...P.stand, head: 0.06, armN: [0.6, 1.5], handN: 'open', expr: 'smile' }], [kT, { ...P.bless, expr: 'smile' }]], { dur: 0.5 }) }), [540 - 230, FLOOR - 740, 540 + 230, FLOOR + 24], { t, rim: { col: '255,190,90', a: 0.55, w: 7 } });
        A.smokeVortex(g, 540, FLOOR, t, 0.25, { layer: 'front', fire: 0.6, r: 280, s: 1.1 });
        A.petals(g, t, a - 3, { n: 36, k: 0.6 });
        S.front(g, 'ashram', t); },
      { note: 'Ahalya close: stone or invisible? end card: tomorrow, Valmiki Check #7', tr: 'leak', xf: 0.45,
        over: (g, lt, d, t) => { chip(g, t, c1 - 0.05, null, hi ? 'पत्थर?' : 'STONE?', 290, 330 + 6 * Math.sin(t * 3), { col: '#FF8A5A', ring: '#B8322A', size: 56 });
          chip(g, t, c2 - 0.05, null, hi ? 'अदृश्य?' : 'INVISIBLE?', 790, 330 + 6 * Math.sin(t * 3 + 1.5), { col: '#8FE08A', ring: '#F0B83A', size: 56 });
          A.endCard(g, t, kT - 0.1, hi ? 'कल: वाल्मीकि चेक #7' : 'TOMORROW: VALMIKI CHECK #7', { hi, y: 1210 }); } });
    sh.camK = [[a, 1.55, 540, 760], [c2, 1.72, 540, 700], [kT, 1.68, 540, 740], [e + 0.3, 1.74, 540, 730]];
    cue(c1, 'pop'); cue(c2, 'pop'); cue(kT, 'slam');
    // loop bridge: back into the hook's first frame so the Short loops cleanly (no long hold, no fade to black)
    const lp = Math.min(e + 0.3, dur - 0.8);
    if (!REC) M.clip('tvloop', CLIP.file, { at: lp, len: dur - lp, from: CLIP.from, rate: 0 });             // the TV shows the clip's first frame again
    const sl = shot('loop', lp, (g, lt, d, t) => hookDraw(g, t - dur, 'tvloop'), { note: 'loop bridge to frame 0', tr: 'leak', xf: 0.55,
      over: (g, lt, d, t) => { audience(g, t - dur); if (REC) A.tvFX(g, t - dur, { hum: true }); } });
    const C0 = REC ? CAM0 : clipCam[0];
    sl.camK = [[lp, REC ? 1.45 : 1.4, C0[2] + 40, C0[3] + 40], [dur, ...C0.slice(1)]];
    cue(lp, 'whoosh'); }

  for (const sh of shots) sh.camK = SH.thin(KF(...sh.camK), 0.45);             // time order whatever the voice timing; keys >= 0.45 s apart
  return { shots, cues, cap: undefined, hud, loop: true };
}
