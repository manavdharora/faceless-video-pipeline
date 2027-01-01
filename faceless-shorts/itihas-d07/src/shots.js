// Day 7 · Valmiki Check #7: "Sushen: Ravan's doctor? In Valmiki he was a vanara" (hi/en script.json, 7 lines: hook family gate herbs nose tulsi cta).
// Grammar: the popular version starts on the TV (the real Sagar serial in a 4:3 CRT, v=clip); Valmiki's version is painted on the patta
// (src/patta.js, Pattachitra-inspired); the later telling (Tulsidas) is on the shadow screen.
// Kit rules: Rama, Lakshmana and Hanuman are full Pattachitra figures with a designed LIGHT-DISC face (src/deity.js: DT.deity), never a
// drawn face; Varuna is only a water disc (PT.varunaDisc).
// Sushena and Tara (vanara elder, mortal queen) and Ravana (mortal) are drawn in colour. Ravana's spear scene is kept non-graphic.
// Every timed beat is a caption-word prefix W(key, {hi, en}[, nth]) or a line start/end, so the cut re-times itself when the real voice lands.
// Upgrade rules kept: header plaque only ~3 s, ONE stamp (the hook's), colour-only captions, a camera line per shot, SFX by peak (tools/mix.py).
import * as K from './core/puppet.js';
import * as X from './core/props2d.js';
import * as A from './art6.js';
import * as PT from './patta.js';
import * as DT from './deity.js';
const { SH, M } = A;
const { PW, FLOOR, PAL, clamp, eio, lerp } = K;
const GY = PT.GY;

// ---------- the real TV clip (v=clip). ALL clip settings live here. ----------
// media/tv_sushen.mp4 (main session, 2 Dec): Sagar Ramayan Ep 68 via the Internet Archive, 5.9 s, 630x480 (4:3), own audio. Three cuts:
// 0-2.0 s Sushen seated at home in Lanka (mortal) · 2.0-3.6 s Hanuman's giant legs past a Lanka palace (no face) · 3.6-5.9 s Hanuman FROM
// BEHIND carrying Sushen's whole house over Lanka's wall (no face). No Hanuman/Rama face in any frame (deity rule).
// at: film time it starts · from: offset into the file (s) · len: seconds of the file to use · rate: playback speed (the mix cue assumes 1)
// freezeMin: the PAUSE never lands before this file time, so the frozen frame is always the last cut (house over the wall), even if the
// real voice says "Par/But" early. The clip is held on its last shown frame from the PAUSE.
export const CLIP = { file: 'media/tv_sushen.mp4', at: 0, from: 0, len: 5.9, rate: 1, db: -12, freezeMin: 4.3, credit: 'Ramayan (1987) · Ramanand Sagar · Sagar Arts' };

// ---------- every citation text in one place (research/2026-12-02-itihas-d07-research.md, edition always named) ----------
const CITE = {
  family: { hi: 'वाल्मीकि · बाल कांड 1.17.15, किष्किंधा 4.22.13', en: 'Valmiki · Bala 1.17.15, Kishkindha 4.22.13' },
  gate: { hi: 'वाल्मीकि · युद्ध कांड 6.42.26', en: 'Valmiki · Yuddha Kanda 6.42.26' },
  herbs: { hi: 'वाल्मीकि · युद्ध कांड 6.101 (गीता प्रेस 6.102)', en: 'Valmiki · Yuddha Kanda 6.101 (Gita Press 6.102)' },
  nose: { verse: 'लक्ष्मणस्य ददौ नस्तः सुषेणः', ref: { hi: 'वाल्मीकि · युद्ध कांड 6.101 (गीता प्रेस 6.102)', en: 'Valmiki · Yuddha Kanda 6.101 (Gita Press 6.102)' },
          gloss: { hi: 'सुषेण ने लक्ष्मण को नाक से औषधि दी', en: '"Sushena gave it to Lakshmana through the nose"' } },
  tulsi: { verse: 'आनेउ भवन समेत तुरंता', ref: { hi: 'तुलसीदास · रामचरितमानस', en: 'Tulsidas · Ramcharitmanas' },
           gloss: { hi: 'तुरंत भवन समेत ले आए', en: '"brought him at once, house and all"' } },
};

export function buildShots({ lines, words, script, lang, ver = 'clip' }) {
  const hi = lang === 'hi', tx = (o) => (o != null && typeof o === 'object' && !Array.isArray(o) ? o[lang] : o), REC = ver === 'rec';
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
  const headBox = (x, s, face = 1, label = 'head') => [x - 70 * s, GY - 910 * s, x + 70 * s, GY - 700 * s, label];
  const dHead = (x, y, s, o, label) => [...DT.deityHead(x, y, s, o).box, label];         // a deity's halo + crown, world space

  // ================= 1. hook: the TV version (Hanuman brings Lanka's doctor), PAUSE at "Par/But", stamp on "Valmiki" =================
  const vT = Math.max(W('hook', { hi: 'par', en: 'but' }), CLIP.at + (CLIP.freezeMin - CLIP.from) / CLIP.rate);   // the reversal word: the TV pauses (in the house cut)
  const valT = Math.max(vT + 0.25, W('hook', 'valmiki'));                              // the one stamp of the Short
  const tOff = Math.max(valT + 0.75, W('hook', 'sushen', 1) - 0.55);                    // the patta unrolls over the TV as the 2nd "Sushen" is said
  const vanT = W('hook', { hi: 'vanar', en: 'vanara' }), hookEnd = Le('hook');
  const TVY = 900, clipEnd = Math.min(CLIP.at + CLIP.len / CLIP.rate, vT);
  if (!REC) M.clip('tv', CLIP.file, { at: CLIP.at, len: clipEnd - CLIP.at, from: CLIP.from, rate: CLIP.rate });
  const clipDraw = (g, ht, id = 'tv') => {
    SH.screen(g, ht, { hot: [540, 860], dim: 0.38 + 0.25 * kin(ht, vT, 0.6), drift: 30, ledge: null });
    A.folds(g, ht, { a: 0.9 });
    g.fillStyle = 'rgba(30,16,8,0.55)'; g.fillRect(-200, FLOOR - 40, PW + 400, 900);
    g.fillStyle = '#3A2414'; g.fillRect(150, 1222, 780, 26); g.fillStyle = '#2A1A10'; g.fillRect(180, 1248, 26, FLOOR - 1248); g.fillRect(874, 1248, 26, FLOOR - 1248);
    A.tvSet(g, ht, id, { y: TVY, osd: ht >= vT ? 'PAUSE' : 'CH 01' });
    X.diya(g, 205, 1214, 1.5, ht); X.diya(g, 875, 1214, 1.5, ht, 2);
  };
  // camera (#4): open INSIDE the TV picture (the clip's wide shot fills the frame: readable at once), then a continuous pull-out with a slight
  // S-drift over ~3 s that reveals the CRT, the lamps and the audience (retention gate: the clip's first cut is static, so the camera carries
  // the first-3-s motion); hold; on PAUSE a small push; then a fast push INTO the picture,
  // fastest as the cloth unrolls over it, so the push carries into the painting.
  const clipCam = SH.thin([[0, 1.98, 545, TVY - 10], [1.35, 1.46, 510, TVY + 30], [Math.min(2.95, vT - 0.6), 1.14, 565, TVY + 60], [vT - 0.05, 1.2, 540, TVY + 40],
    [vT + 0.4, 1.3, 548, TVY + 10], [tOff - 0.3, 1.36, 548, TVY], [tOff + 0.45, 1.85, 540, TVY - 10]], 0.45);
  { const sh = shot('s1', 0, (g, lt, d, t) => clipDraw(g, t), {
      note: 'the TV version (CLIP: Sagar Ramayan Ep 68, Hanuman brings Sushen from Lanka) in a 4:3 CRT; PAUSE on "Par/But", stamp on "Valmiki"',
      shake: SH.shakeAt([[valT, 6, 0.12]]),
      over: (g, lt, d, t) => {
        audience(g, t);
        SH.freeze(g, t, vT, { x: 548, y: 900 });
        stamp(g, t, valT, tOff + 0.5, hi ? 'वाल्मीकि?' : 'VALMIKI?', PW / 2, 470, 92);
        chip(g, t, 0.2, tOff + 0.2, CLIP.credit, PW / 2, 1290, { size: 30 });
      } });
    sh.camK = clipCam;
    cue(CLIP.at, 'media', { file: CLIP.file, from: CLIP.from, len: +((clipEnd - CLIP.at) * CLIP.rate).toFixed(3), db: CLIP.db });
    cue(vT, 'swell', { prio: 1 });                                                // climax on the PAUSE
    cue(valT, 'slam', { prio: 2 }); }                                              // impact on the stamp's landing frame

  // ---- 1b. Valmiki's Sushena: the patta unrolls over the TV; his ink line writes itself, colour floods on "vanara" ----
  // One painted world for the hook's reveal and line 2 (family): Sushena on the left third facing right, a tree behind him,
  // Varuna's water disc above (on "Varuna"), Tara on the right (on "Tara").
  const varT = W('family', { hi: 'varun', en: 'varun' }), famEnd = Le('family');
  const taraT = Math.max(varT + 1.0, Math.min(W('family', 'tara'), W('family', { hi: 'bali', en: 'father' })));   // Tara is painted in from "Bali/father", so HI holds her > 1.5 s
  const SX = 330, SS = 0.92, TX = 790, TS = 0.86, VD = [300, 560];
  const susArm = (t) => { const a = eio(kin(t, varT - 0.2, 0.4)) * (1 - eio(kin(t, varT + 1.2, 0.4))), b = eio(kin(t, taraT - 0.1, 0.4));
    let v = PT.VARM.rest; v = [lerp(v[0], PT.VARM.point[0], a), lerp(v[1], PT.VARM.point[1], a)]; return [lerp(v[0], PT.VARM.ask[0], b), lerp(v[1], PT.VARM.ask[1], b)]; };
  const familyWorld = (g, t, a) => {
    PT.cloth(g); PT.peak(g, t, 760, GY + 30, 0.62, { herbs: false }); PT.peak(g, t, 990, GY + 30, 0.5, { herbs: false }); PT.cloudP(g, 780 + 25 * Math.sin(t * 0.3), 640, 0.75);   // Kishkindha's hills
    PT.tree(g, t, 120, GY - 20, { parrot: true, s: 0.95 }); PT.earth(g, t);
    PT.varunaDisc(g, t, VD[0], VD[1], kin(t, varT - 0.1, 0.5), { r: 82, to: [SX + 10, GY - 860 * SS] });
    PT.sushena(g, t, SX, GY, SS, { face: 1, line: eio(kin(t, a + 0.1, 1.1)), colour: eio(kin(t, vanT - 0.15, 0.55)), arm: susArm(t) });
    PT.ahalya(g, t, TX, GY, TS, { line: eio(kin(t, taraT - 0.05, 0.9)), colour: eio(kin(t, taraT + 0.6, 0.5)), crown: true,
      dress: { sari: PT.PAL.blouse, sariB: PT.PAL.gold, blouse: PT.PAL.sariB, pallu: PT.PAL.saffron } });
  };
  const famBoxes = (t) => [headBox(SX, SS, 1, 'Sushena'), t > varT ? [VD[0] - 112, VD[1] - 112, VD[0] + 112, VD[1] + 112, 'Varuna disc'] : null, t > taraT ? headBox(TX, TS, -1, 'Tara') : null];
  { const a = tOff;
    const sh = shot('s1b', a, (g, lt, d, t) => familyWorld(g, t, a),
      { note: 'patta unrolls over the paused TV; Sushena\'s ink line writes itself; colour floods on "vanara" (Bala 1.17.15: a vanara)', tr: 'unroll', xf: 0.62,
        over: (g, lt, d, t) => PT.over(g, t), boxes: famBoxes });
    // camera (#4): the cloth lands with the camera close on his head as the ink writes it (left third); ease out down his body,
    // full figure for the colour flood on "vanara", room ahead on the right.
    sh.camK = [[a, 1.5, 420, 800], [a + 1.2, 1.36, 450, 860], [vanT - 0.2, 1.22, 470, 930], [hookEnd + 0.4, 1.2, 480, 940]];
    cue(a + 0.05, 'slide', { prio: 1 });                                         // cloth unrolling
    cue(vanT, 'sparkle', { prio: 1 }); }                                          // the colour lands
  { const a = L('family');
    const sh = shot('s2', a, (g, lt, d, t) => familyWorld(g, t, tOff),
      { note: 'family (Bala 1.17.15; Kishkindha 4.22.13): Varuna as a water disc (no figure), Tara, Vali\'s queen, his daughter', xf: 0,
        over: (g, lt, d, t) => { PT.over(g, t); cite(g, t, taraT + 0.4, famEnd + 0.35, tx(CITE.family)); }, boxes: famBoxes });
    // camera (#4): hard cut on the line to a closer medium on Sushena; tilt up with his pointing arm to the water disc on "Varuna";
    // on "Tara" ease out and right to the two-shot (father left third, daughter right third); drift right into the sideways scroll.
    sh.camK = [[a, 1.32, 400, 900], [varT - 0.1, 1.3, 400, 880], [varT + 0.6, 1.2, 440, 800], [taraT - 0.1, 1.17, 470, 830], [taraT + 0.9, 1.12, 560, 860], [famEnd + 0.4, 1.13, 600, 860]];
    cue(varT, 'pop'); cue(taraT + 0.6, 'tock'); }

  // ================= 3. gate: Lanka's western gate, Rama's vanara army; Sushena already there, guarding (6.42.26) =================
  { const a = L('gate'), pT = W('gate', { hi: 'pehle', en: 'already' }), rT = W('gate', { hi: ['shriram', 'sena'], en: ['ram', 'army'] }), wT = W('gate', { hi: 'pashchimi', en: 'western' }), e = Le('gate');
    const OX = (t) => -420 * eio(kin(t, a + 0.3, Math.max(1.5, wT + 0.3 - a - 0.3)));              // the panel scrolls (world drift, 6-8 px/frame)
    const SXG = 900, SSG = 0.88, RX3 = 770, RS3 = 0.32;
    const rows = [];
    for (let r = 0; r < 3; r++) for (let i = 0; i < 6 + (r === 0 ? 0 : 1); i++) rows.push({ x: 40 + i * 120 + (r % 2) * 60, y: 1420 + r * 60, s: 0.62 + r * 0.1, seed: r * 10 + i, r });
    rows.sort((p, q) => p.y - q.y);
    const sh = shot('s3', a, (g, lt, d, t) => {
        PT.cloth(g); const ox = OX(t); g.save(); g.translate(ox, 0);
        g.fillStyle = PT.PAL.paper; g.strokeStyle = PT.PAL.line; g.lineWidth = 4;
        // the low western sun (the gate faces west), fully inside the panel
        g.save(); g.translate(720, 700); g.fillStyle = PT.PAL.saffron; for (let i = 0; i < 12; i++) { const an = i / 12 * Math.PI * 2; g.beginPath(); g.moveTo(Math.cos(an - 0.2) * 44, Math.sin(an - 0.2) * 44); g.lineTo(Math.cos(an) * 68, Math.sin(an) * 68); g.lineTo(Math.cos(an + 0.2) * 44, Math.sin(an + 0.2) * 44); g.fill(); }
        g.fillStyle = PT.PAL.gold; g.beginPath(); g.arc(0, 0, 46, 0, Math.PI * 2); g.fill(); g.stroke(); g.restore();
        PT.cloudP(g, 330 + 20 * Math.sin(t * 0.3), 640, 0.8);
        PT.lankaWall(g, t, 1060, 2000, GY, { gateX: 1340, h: 420 });
        g.fillStyle = PT.PAL.earth; g.fillRect(-300, 1380, 2400, 700); g.strokeStyle = PT.PAL.line; g.lineWidth = 4; g.beginPath(); g.moveTo(-300, 1380); g.lineTo(1060, 1380); g.stroke();
        g.restore(); PT.earth(g, t); g.save(); g.translate(ox, 0);
        // Rama's army: rows of vanaras facing the gate; Rama himself small among them, painted in on "Shriram/Ram's army" (ink writes, colour floods)
        if (t > rT - 0.25) DT.deity(g, t, RX3, 1400, RS3, { who: 'rama', line: eio(kin(t, rT - 0.25, 0.9)), colour: eio(kin(t, rT + 0.35, 0.45)) });
        for (const p of rows) PT.troop(g, t, p.x, p.y, p.s, { seed: p.seed, k: kin(t, a - 0.2 + p.r * 0.15 + (p.x / 2000), 0.35) });
        PT.sushena(g, t, SXG, GY, SSG, { face: 1, arm: PT.VARM.guard, lean: -0.02 * eio(kin(t, wT, 0.4)) });
        g.restore(); },
      { note: 'Lanka\'s western gate (Yuddha 6.42.26): the vanara army in rows, Rama only as light; Sushena at the gate, guarding; the panel scrolls right', tr: 'scrollx', xf: 0.5,
        over: (g, lt, d, t) => { PT.over(g, t); cite(g, t, wT + 0.3, e + 0.35, tx(CITE.gate)); },
        boxes: (t) => { const ox = OX(t); return [headBox(SXG + ox, SSG, 1, 'Sushena'), [720 + ox - 70, 630, 720 + ox + 70, 770, 'sun'], t > rT ? dHead(RX3 + ox, 1400, RS3, { who: 'rama' }, 'Rama halo+crown') : null]; } });
    // camera (#4): the scroll lands mid-move (the cloth already travelling left), wide on the army; the world drifts so the eye walks
    // along the rows to the gate; on "already" a slow push; on "western" settle on Sushena in front of the gate (left third, gate right).
    sh.camK = [[a, 1.15, 560, 860], [pT, 1.16, 560, 870], [wT, 1.22, 520, 900], [e + 0.4, 1.26, 500, 910]];
    cue(a + 0.12, 'whoosh', { prio: 2 }); cue(wT + 0.1, 'thud'); }

  // ================= 4. herbs (Yuddha 6.100-101): Ravana's spear, Lakshmana falls, Sushena sends Hanuman, the peak =================
  const rvT = W('herbs', 'ravan'), spT = Math.max(rvT + 0.7, W('herbs', { hi: 'shakti', en: 'spear' })), dnT = Math.max(spT + 0.8, W('herbs', { hi: 'gire', en: 'down' }));
  const suT = W('herbs', 'sushen'), fourT = W('herbs', { hi: 'chaar', en: 'four' }), h2T = W('herbs', 'hanuman', 1), wholeT = W('herbs', { hi: 'poora', en: 'whole' }), mtT = W('herbs', { hi: 'parvat', en: 'mountain' }), hEnd = Le('herbs');
  const hitT = spT + 0.45;                                                        // the spear's flight time
  // 4a. Ravana (drawn, mortal) on the right, facing left; winds up on "Ravan", throws on "spear/shakti"
  { const a = L('herbs'), RX = 720, RS = 0.86;
    const rArm = (t) => { const w = eio(kin(t, rvT, 0.4)), th = eio(kin(t, spT - 0.05, 0.12)); const b = [lerp(PT.RARM.rest[0], PT.RARM.back[0], w), lerp(PT.RARM.rest[1], PT.RARM.back[1], w)]; return [lerp(b[0], PT.RARM.throw[0], th), lerp(b[1], PT.RARM.throw[1], th)]; };
    const sh = shot('s4a', a, (g, lt, d, t) => {
        PT.cloth(g); PT.lankaWall(g, t, 560, 1300, GY - 40, { h: 300 }); g.fillStyle = PT.PAL.earth; g.fillRect(-300, GY - 40, 1700, 400); PT.earth(g, t);
        const hand = PT.ravana(g, t, RX, GY, RS, { face: -1, arm: rArm(t), lean: 0.06 * eio(kin(t, rvT, 0.4)) - 0.12 * eio(kin(t, spT - 0.05, 0.15)) });
        if (t < spT) PT.spear(g, hand[0] + 10, hand[1] + 30, Math.PI + 0.25 - 0.35 * eio(kin(t, rvT, 0.4)), 0.9);
        else { const u = kin(t, spT, 0.45); PT.spear(g, lerp(hand[0] - 60, -300, u), lerp(hand[1], hand[1] + 120, u), Math.PI + 0.12, 0.9); } },
      { note: 'Ravana (drawn, mortal) throws his spear (Yuddha 6.100), non-graphic', tr: 'zoom', xf: 0.4, over: (g, lt, d, t) => PT.over(g, t),
        boxes: () => [[RX - 240, GY - 1000 * RS, RX + 240, GY - 690 * RS, 'Ravana heads']] });
    // camera (#4): land on Ravana mid-figure; push to his heads on "Ravan"; on the throw a fast pan LEFT with the spear, cut on its fastest frame.
    sh.camK = [[a, 1.2, 620, 900], [rvT + 0.3, 1.32, 640, 840], [spT - 0.1, 1.3, 630, 860], [spT + 0.35, 1.25, 460, 900]];
    cue(rvT + 0.05, 'riser', { dur: Math.max(0.5, spT - rvT) }); cue(spT, 'whoosh', { prio: 2 }); }
  // 4b. the spear reaches Lakshmana (full figure, facing right, bow in hand); struck, he falls back and lies with his bow beside him
  // (no wound shown); then Sushena steps in on "Sushen" and sends Hanuman for the four herbs; Hanuman, hand on his heart, crouches and
  // leaps up-left towards the far peak.
  const LXF = 712, LS = 0.56, LY = GY - 20;                                       // Lakshmana's feet; he falls back about them (head to the left)
  const lakFall = (t, hitT, dnT) => { const rc = eio(kin(t, hitT, 0.16)), fall = eio(kin(t, hitT, Math.max(0.4, dnT - hitT)));
    const p0 = DT.mixPose(DT.POSE.stand, DT.POSE.struck, rc * (1 - fall * 0.6));
    return DT.mixPose(DT.rotPose(p0, -fall * Math.PI / 2, 50 * fall), { ...DT.POSE.lie, hip: [DT.HIPY, -50] }, eio(clamp((fall - 0.6) / 0.4))); };
  { const a = spT + 0.3, SXH = 840, SSH = 0.86, HX = 470, HS = 0.58, HY = GY - 200, leapT = Math.max(fourT + 1.2, h2T - 0.5);
    const sArm = (t) => { const k = eio(kin(t, fourT - 0.6, 0.35)); return [lerp(PT.VARM.ask[0], PT.VARM.point[0], k), lerp(PT.VARM.ask[1], PT.VARM.point[1], k)]; };
    const chest = [LXF + 70 * LS, LY - 664 * LS];                                  // where the spear arrives (front of the chest)
    const hanO = (t) => { const cr = eio(kin(t, leapT - 0.4, 0.3)), lp = eio(kin(t, leapT, 0.5));
      return { pose: lp > 0 ? DT.mixPose(DT.POSE.hCrouch, DT.POSE.hLeap, eio(kin(t, leapT, 0.18))) : DT.mixPose(DT.POSE.hOrder, DT.POSE.hCrouch, cr), face: t > leapT - 0.4 ? -1 : 1,
        x: lerp(HX, 260, lp), y: lerp(HY, 900, lp) }; };            // he stands BEHIND Lakshmana, on a rock ledge (never on him)
    const sh = shot('s4b', a, (g, lt, d, t) => {
        PT.cloth(g); PT.earth(g, t);
        PT.peak(g, t, 300, 830, 0.38, { glint: kin(t, fourT, 0.3) });                 // the herb mountain, far off (top left)
        PT.ledge(g, t, HX - 10, HY, 250);                                             // the rock behind the fallen prince: Hanuman's stand
        const sIn = eio(kin(t, suT - 0.5, 0.7));
        if (t > suT - 0.15 && t < leapT + 0.6) { const o = hanO(t);
          DT.deity(g, t, o.x, o.y, HS, { who: 'hanuman', pose: o.pose, face: o.face, line: eio(kin(t, suT - 0.15, 0.8)), colour: eio(kin(t, suT + 0.3, 0.45)), a: 1 - kin(t, leapT + 0.35, 0.2) }); }
        if (t < hitT) PT.spear(g, lerp(1300, chest[0] + 86, kin(t, a - 0.1, hitT - a + 0.1)), chest[1], Math.PI + 0.12, 0.9);
        DT.deity(g, t, LXF, LY, LS, { who: 'lakshmana', pose: lakFall(t, hitT, dnT), clipGround: true });
        if (t > hitT && t < hitT + 0.35) { g.save(); g.strokeStyle = PT.PAL.paper; g.lineWidth = 6; const cx = chest[0] - 10, cy = chest[1], r0 = 30 + 120 * kin(t, hitT, 0.35);   // impact: incised rays, no wound
          for (let i = 0; i < 8; i++) { const an = i / 8 * Math.PI * 2; g.beginPath(); g.moveTo(cx + Math.cos(an) * r0, cy + Math.sin(an) * r0); g.lineTo(cx + Math.cos(an) * (r0 + 40), cy + Math.sin(an) * (r0 + 40)); g.stroke(); } g.restore(); }
        if (sIn > 0) PT.sushena(g, t, lerp(1180, SXH, sIn), GY, SSH, { face: -1, arm: sArm(t), talk: kin(t, suT, 0.2) * (1 - kin(t, leapT, 0.3)) });
        for (let i = 0; i < 4; i++) PT.herbIcon(g, t, 440 + i * 140, 560, i, kin(t, fourT + i * 0.18, 0.35) * (1 - kin(t, leapT, 0.3))); },
      { note: 'the spear fells Lakshmana (non-graphic); Sushena sends Hanuman for four herbs (Yuddha 6.101)', xf: 0,
        over: (g, lt, d, t) => { PT.over(g, t); cite(g, t, fourT + 0.5, h2T + 0.2, tx(CITE.herbs)); },
        boxes: (t) => { const o = hanO(t); return [dHead(LXF, LY, LS, { who: 'lakshmana', pose: lakFall(t, hitT, dnT) }, 'Lakshmana halo+crown'),
          t > suT + 0.3 ? headBox(SXH, SSH, -1, 'Sushena') : null, t > suT && t < leapT ? dHead(o.x, o.y, HS, { who: 'hanuman', pose: o.pose, face: o.face }, 'Hanuman halo+crown') : null,
          t > fourT + 0.8 && t < leapT + 0.2 ? [370, 490, 930, 630, 'herb roundels'] : null]; } });
    // camera (#4): the cut lands still panning LEFT with the spear (same direction as 4a) and stops on Lakshmana for the hit; as he falls,
    // tilt down with him; ease out wide as Sushena walks in from the right; tilt up to the herbs on "four"; follow Hanuman's leap up-left.
    sh.camK = [[a, 1.28, 600, 880], [hitT + 0.1, 1.3, 520, 900], [dnT + 0.2, 1.26, 470, 960], [suT + 0.4, 1.14, 540, 870], [fourT + 0.3, 1.14, 560, 820], [leapT + 0.9, 1.16, 505, 800]];
    cue(hitT, 'thud', { prio: 2 }); cue(fourT + 0.05, 'pop'); }
  // 4c. at the mountain: Hanuman (light) can't tell the herbs apart (all of them blink); on "whole" he breaks the peak off and rises;
  // by "mountain" he flies left across the sky carrying it (this IS in Valmiki: 6.101).
  { const a = h2T - 0.25, MX = 670, MS = 0.92, liftT = Math.max(a + 1.0, wholeT - 0.15), flyT = Math.max(liftT + 0.6, mtT - 0.2);
    const pk = (t) => { const r = eio(kin(t, liftT, 0.6)), f = eio(kin(t, flyT, Math.max(0.9, hEnd + 0.4 - flyT))); return [lerp(MX, 330, f), lerp(1260, 1260 - 300 * r, r) - 260 * f + 30 * Math.sin(t * 2.2) * r]; };
    // Hanuman: waits beside the peak (gada on his shoulder, bouncing on twos) and crouches; on "whole" the peak tears loose and he leaps
    // up to catch it on his palm (it rises on his hand); on "mountain" he turns and flies left with it.
    const HS4 = 0.8, P = DT.POSE, palmL = DT.palmOf(P.hLeap), palmF = DT.palmOf(P.hFly), catchT = liftT + 0.42;
    const han = (t) => { const [px, py] = pk(t), bob = -Math.abs(Math.round(Math.sin(U.stepTime(t, 6) * 3))) * 8;
      if (t < liftT) return { pose: DT.mixPose(P.hStand, P.hCrouch, eio(kin(t, liftT - 0.35, 0.3))), face: 1, x: 330, y: GY + (t < liftT - 0.35 ? bob : 0), origin: null, fly: false };
      if (t < catchT) { const u = eio(U.stepTime(kin(t, liftT, catchT - liftT), 12)), J0 = [330 + HS4 * palmL[0], GY - 60 + HS4 * palmL[1]];   // take-off: hips over his standing spot
        return { pose: P.hLeap, face: 1, x: lerp(J0[0], px - 30, u), y: lerp(J0[1], py + 40, u), origin: palmL, fly: true }; }
      const fk = eio(kin(t, flyT - 0.1, 0.25));
      return { pose: DT.mixPose(P.hLeap, P.hFly, eio(kin(t, catchT, 0.3))), face: fk > 0.5 ? -1 : 1, x: px + 30 * (fk > 0.5 ? 1 : -1), y: py + 40, origin: palmF, fly: true, rot: -0.08 * eio(kin(t, flyT, 0.5)) }; };
    const sh = shot('s4c', a, (g, lt, d, t) => {
        PT.cloth(g); PT.cloudP(g, 260 + 30 * Math.sin(t * 0.4), 560, 0.9); PT.cloudP(g, 860 - 30 * Math.sin(t * 0.35), 470, 0.7);
        g.fillStyle = PT.PAL.stone; g.strokeStyle = PT.PAL.line; g.lineWidth = 5; g.beginPath(); g.moveTo(-200, GY + 30); g.lineTo(-200, 1380); g.quadraticCurveTo(300, 1300, 520, 1300);
        g.lineTo(MX - 250, 1300); g.lineTo(MX - 240, 1286); for (let i = 0; i <= 8; i++) g.lineTo(MX - 240 + i * 60, 1286 + (i % 2 ? 22 : 0)); g.quadraticCurveTo(1100, 1300, 1300, 1380); g.lineTo(1300, GY + 30); g.closePath(); g.fill(); g.stroke();
        PT.earth(g, t);
        const [px, py] = pk(t), o = han(t);
        if (!o.fly) DT.deity(g, t, o.x, o.y, HS4, { who: 'hanuman', pose: o.pose, face: o.face, origin: o.origin });
        PT.peak(g, t, px, py + 40, MS, { glint: 1, broken: t > liftT });
        if (o.fly) DT.deity(g, t, o.x, o.y, HS4, { who: 'hanuman', pose: o.pose, face: o.face, origin: o.origin, rot: o.rot }); },
      { note: 'Hanuman can\'t tell the herbs apart, breaks off the peak and carries it on his palm (Yuddha 6.101)', tr: 'scroll', xf: 0.42,
        over: (g, lt, d, t) => PT.over(g, t),
        boxes: (t) => { const [px, py] = pk(t), o = han(t), hb = dHead(o.x, o.y, HS4, { who: 'hanuman', pose: o.pose, face: o.face, origin: o.origin, rot: o.rot || 0 }, 'Hanuman halo+crown');
          return t < liftT ? [hb, [MX - 260, 1300 - 420 * MS, MX + 260, 1300, 'peak']] : t < catchT ? [[px - 260 * MS, py + 40 - 440 * MS, px + 260 * MS, py + 40 + 30, 'peak (carried)']] : [[px - 260 * MS, py + 40 - 440 * MS, px + 260 * MS, py + 40 + 30, 'peak (carried)'], hb]; } });
    // camera (#4): the scroll lands moving down; wide on Hanuman and the peak (all herbs blinking alike); on "whole" tilt UP with the rising
    // peak; follow it left and up across the sky on "mountain" (camera leads, room ahead on the left).
    sh.camK = [[a - 0.3, 1.18, 545, 930], [liftT, 1.15, 560, 900], [flyT, 1.14, 540, 760], [hEnd + 0.4, 1.16, 470, 700]];
    cue(a + 0.2, 'whoosh', { prio: 1 }); cue(liftT, 'slam', { prio: 1 }); cue(flyT, 'riser', { dur: 1.0 }); }

  // ================= 5. nose: Sushena crushes the herb; its breath reaches Lakshmana; he rises (6.101; Gita Press 6.102.37) =================
  { const a = L('nose'), crT = W('nose', { hi: 'peeskar', en: 'crushed' }), brT = W('nose', { hi: 'sunghaai', en: 'breathed' }), upT = Math.max(brT + 0.9, W('nose', { hi: 'uth', en: 'rose' })), e = Le('nose');
    const SXN = 830, SSN = 0.9, LSN = 0.52, UPX = 530, P = DT.POSE;            // Lakshmana's standing spot; lying, his feet reach UPX + 230
    // lying (bow beside him), breathing the herb (chest lifts on twos), then rising: sits up, kneels on the bow, stands. Hand-operated, on twos.
    const lak = (t) => { const u = U.stepTime(kin(t, upT, 0.3), 10), v = U.stepTime(kin(t, upT + 0.3, 0.45), 10);
      return u < 1 ? DT.mixPose(P.lie, P.sit, eio(u)) : v < 0.5 ? DT.mixPose(P.sit, P.kneel, eio(v * 2)) : DT.mixPose(P.kneel, P.stand, eio(v * 2 - 1)); };
    const sArm = PT.VARM.bowl, lean = (t) => 0.12 * eio(kin(t, crT - 0.3, 0.4)) - 0.08 * eio(kin(t, upT, 0.5));
    const sh = shot('s5', a, (g, lt, d, t) => {
        PT.cloth(g); PT.tree(g, t, 980, GY - 20, { parrot: false, s: 0.8 }); PT.earth(g, t);
        PT.peak(g, t, 140, GY + 10, 0.5, { glint: 0.6, broken: true });                // the carried peak, set down behind them
        const f = PT.sushenaHand(SXN, GY, SSN, -1, sArm, lean(t));
        const nose = DT.deityNose(UPX, LY, LSN, { pose: P.lie });
        if (t < upT + 0.1) DT.deity(g, t, UPX, LY, LSN, { who: 'lakshmana', pose: lak(t), breath: kin(t, brT, 0.3), clipGround: true });
        PT.breathLine(g, t, f, [nose[0] + 6, nose[1] - 4], kin(t, brT - 0.25, 0.7), 1 - kin(t, upT + 0.3, 0.4));
        if (t >= upT + 0.1) DT.deity(g, t, UPX, LY, LSN, { who: 'lakshmana', pose: lak(t), clipGround: true });
        PT.sushena(g, t, SXN, GY, SSN, { face: -1, arm: sArm, bowl: 1, crush: kin(t, crT, 0.2) * (1 - kin(t, brT, 0.3)), lean: lean(t) }); },
      { note: 'Sushena (vanara) crushes the herb, gives it through the nose; Lakshmana rises. Verse 6.101 (GP 6.102)', xf: 0,
        over: (g, lt, d, t) => { PT.over(g, t); plaque(g, t, crT + 0.4, e + 0.7, CITE.nose.verse, tx(CITE.nose.gloss), 330, tx(CITE.nose.ref)); },
        boxes: (t) => [headBox(SXN, SSN, -1, 'Sushena'), dHead(UPX, LY, LSN, { who: 'lakshmana', pose: lak(t) }, 'Lakshmana halo+crown')] });
    // camera (#4): land close on Sushena's hands and the mortar (right third); on "breathed" pan LEFT along the green breath to Lakshmana;
    // on "rose" ease out and up so his halo stays well inside the frame; end on the two-shot, Lakshmana left, Sushena right.
    sh.camK = [[a, 1.32, 610, 900], [crT + 0.4, 1.3, 600, 920], [brT + 0.6, 1.2, 525, 950], [upT + 0.6, 1.15, 530, 880], [e + 0.5, 1.16, 530, 875]];
    cue(crT, 'tock'); cue(upT - 0.05, 'swell', { prio: 1 }); cue(upT + 0.3, 'sparkle', { prio: 1 }); }

  // ================= 6. tulsi (the later telling, on the shadow screen): Hanuman, a cut-leather shadow puppet, flies off with Sushen's whole HOUSE =====
  { const a = L('tulsi'), rcT = W('tulsi', 'ramcharit'), hnT = W('tulsi', 'hanuman'), ghT = W('tulsi', { hi: 'ghar', en: 'house' }), e = Le('tulsi');
    const grabT = Math.max(hnT + 0.6, ghT - 0.5), upT = Math.max(grabT + 0.3, ghT);
    const HPZ = DT.POSE.hFly, HPO = DT.palmOf(HPZ), HPS = 0.85;                    // Hanuman: translucent dyed-leather puppet (Tholu Bommalata), palm up
    const HSX = 760, HSY = FLOOR - 270, HS = 0.72;                                // the house stands on Lanka's wall (right), apart from the skyline
    const housePos = (t) => { const u = eio(kin(t, upT, Math.max(1.2, e + 0.5 - upT))); return [lerp(HSX, 360, u), lerp(HSY, 700, u) - 70 * Math.sin(Math.PI * u)]; };
    // Hanuman's raised hand is the flying figure's origin: before the grab he swoops in from the left to the house's foot; then the house rides on his hand
    const hanPos = (t) => { if (t < grabT) { const u = eio(kin(t, hnT - 0.2, grabT - hnT + 0.2)); return [lerp(-300, HSX - 20, u), lerp(560, HSY + 6, u)]; } const [x, y] = housePos(t); return [x - 20, y + 6]; };
    const ink = SH.SHADOW.ink;
    const house = (g, x, y, s, t) => { g.save(); g.translate(x, y); g.scale(s, s); g.fillStyle = ink; const bob = Math.round(Math.sin(U.stepTime(t, 10) * 5)) * 5;                       // a leather cut-out house: roof, walls, carved windows; the vaidya in the door
      g.beginPath(); g.moveTo(-170, 0); g.lineTo(-170, -170); g.lineTo(-215, -170); g.lineTo(0, -330); g.lineTo(215, -170); g.lineTo(170, -170); g.lineTo(170, 0); g.closePath(); g.fill();
      g.fillRect(-12, -380, 24, 60); g.beginPath(); g.moveTo(12, -380); g.lineTo(70, -366); g.lineTo(12, -350); g.fill();                                // roof finial + pennant
      g.save(); g.globalCompositeOperation = 'destination-out';
      g.beginPath(); g.moveTo(-64, 0); g.lineTo(-64, -120); g.quadraticCurveTo(0, -176, 64, -120); g.lineTo(64, 0); g.closePath(); g.fill();          // door (light shows through)
      for (const cx of [-118, 118]) { g.beginPath(); g.arc(cx, -112, 26, 0, Math.PI * 2); g.fill(); }                                                  // round windows
      for (let i = 0; i < 9; i++) { g.beginPath(); g.arc(-150 + i * 37.5, -196, 7, 0, Math.PI * 2); g.fill(); }                                        // carved dots under the eave
      for (let i = 0; i < 5; i++) { g.beginPath(); g.moveTo(-90 + i * 45, -230); g.lineTo(-78 + i * 45, -262); g.lineTo(-66 + i * 45, -230); g.closePath(); g.fill(); }
      g.restore();
      g.strokeStyle = SH.SHADOW.rim; g.lineWidth = 5; g.beginPath(); g.moveTo(-170, 0); g.lineTo(-170, -170); g.lineTo(-215, -170); g.lineTo(0, -330); g.lineTo(215, -170); g.lineTo(170, -170); g.lineTo(170, 0); g.closePath(); g.stroke();
      g.fillStyle = ink; g.beginPath(); g.arc(0, -100 + bob, 18, 0, Math.PI * 2); g.fill(); g.beginPath(); g.moveTo(-24, -80); g.lineTo(24, -80); g.lineTo(34, 0); g.lineTo(-34, 0); g.closePath(); g.fill();   // Sushen in his door
      g.fillRect(36, -60, 8, 60); g.beginPath(); g.ellipse(40, -66, 14, 10, 0, 0, Math.PI * 2); g.fill();                                              // his medicine pot on a stand
      g.strokeStyle = ink; g.lineWidth = 5; g.lineCap = 'round'; const st = U.stepTime(t, 8); for (let i = 0; i < 2; i++) { g.beginPath(); for (let j = 0; j <= 8; j++) { const q = j / 8; g.lineTo(40 + i * 10 + 9 * Math.sin(q * 6 + st * 5 + i * 2), -78 - q * 70); } g.stroke(); }   // steam (ink curls)
      g.restore(); };
    const skyline = (g) => { g.fillStyle = ink; for (const [x, w, h] of [[130, 110, 170], [260, 130, 230], [400, 110, 190], [520, 90, 150]]) { g.fillRect(x - w / 2, FLOOR - h, w, h);
        g.beginPath(); g.moveTo(x - w / 2 - 8, FLOOR - h); g.quadraticCurveTo(x, FLOOR - h - 110, x + w / 2 + 8, FLOOR - h); g.fill(); g.fillRect(x - 3, FLOOR - h - 150, 6, 50); }
      g.fillRect(60, FLOOR - 110, 1000, 110); for (let xx = 60; xx < 1060; xx += 44) g.fillRect(xx, FLOOR - 136, 28, 28);                            // Lanka's wall + merlons
      g.fillRect(HSX - 150, HSY, 300, FLOOR - HSY); for (let xx = HSX - 150; xx < HSX + 150; xx += 50) g.fillRect(xx + 6, HSY - 20, 34, 22);        // the bastion the house stands on
      g.save(); g.globalCompositeOperation = 'destination-out'; for (let i = 0; i < 22; i++) { g.beginPath(); g.arc(90 + i * 44, FLOOR - 60, 6, 0, Math.PI * 2); g.fill(); }
      for (const [x, h] of [[260, 230], [400, 190]]) { g.beginPath(); g.moveTo(x - 20, FLOOR - h + 120); g.lineTo(x - 20, FLOOR - h + 60); g.quadraticCurveTo(x, FLOOR - h + 30, x + 20, FLOOR - h + 60); g.lineTo(x + 20, FLOOR - h + 120); g.fill(); }
      g.restore(); };
    const sh = shot('s6', a, (g, lt, d, t) => {
        SH.screen(g, t, { hot: [560, 760], drift: 50 }); A.folds(g, t, { a: 0.8 }); skyline(g);
        const [hx, hy] = housePos(t), [fx, fy] = hanPos(t);
        if (t > hnT - 0.2) DT.deity(g, t, fx, fy, HPS, { who: 'hanuman', pose: HPZ, origin: HPO, face: t < grabT ? 1 : -1, style: 'puppet', a: kin(t, hnT - 0.2, 0.2) });
        house(g, hx, hy, HS, t); },
      { note: 'later telling (Tulsidas, Lanka Kand near Doha 55): Hanuman (leather shadow puppet) carries Sushen off from Lanka with his whole house', tr: 'whip', xf: 0.36,
        over: (g, lt, d, t) => { audience(g, t - a + 1); A.tvFX(g, t, { k: 0.4, roll: false });
          plaque(g, t, rcT + 0.1, e + 0.7, CITE.tulsi.verse, tx(CITE.tulsi.gloss), 330, tx(CITE.tulsi.ref), { dark: true }); },
        boxes: (t) => { const [hx, hy] = housePos(t), [fx, fy] = hanPos(t), f = t < grabT ? 1 : -1; return [[hx - 215 * HS, hy - 380 * HS, hx + 215 * HS, hy, 'house'], t > hnT + 0.6 ? dHead(fx, fy, HPS, { who: 'hanuman', pose: HPZ, origin: HPO, face: f }, 'Hanuman halo+crown') : null]; } });
    // camera (#4): land wide on Lanka's skyline; during the question push slowly in on the house (Sushen at work in his door, right third);
    // ease back as Hanuman's light swoops in from the left;
    // on "house" the camera rises and drifts left with the house as it leaves Lanka.
    sh.camK = [[a, 1.12, 560, 880], [hnT - 0.2, 1.36, 676, 930], [grabT, 1.26, 640, 900], [upT + 0.3, 1.18, 560, 820], [e + 0.5, 1.2, 470, 760]];
    cue(a + 0.15, 'whoosh', { prio: 1 }); cue(rcT + 0.1, 'pop'); cue(upT, 'thud', { prio: 1 }); }

  // ================= 7. cta: Sushena close; Lanka's doctor or a vanara? Tomorrow: Valmiki Check #8; loop bridge to frame 0 =================
  { const a = L('cta'), c1 = W('cta', { hi: 'lanka', en: 'lankan' }), c2 = W('cta', { hi: 'vanar', en: 'vanara' }), cmT = W('cta', 'comment'), kT = W('cta', { hi: 'kal', en: 'tomorrow' }), e = Le('cta');
    const SXC = 330, SSC = 1.0;
    const sh = shot('s7', a, (g, lt, d, t) => { PT.cloth(g); PT.tree(g, t, 90, GY - 20, { parrot: true, s: 1.05 }); PT.earth(g, t);
        const ks = [[-1e3, PT.VARM.rest], [c1 - 0.2, PT.VARM.ask], [c2 - 0.2, PT.VARM.point], [cmT - 0.2, PT.VARM.ask], [kT - 0.3, PT.VARM.guard]];
        let arm = ks[0][1]; for (let i = 1; i < ks.length; i++) { const k = eio(kin(t, ks[i][0], 0.4)); if (k > 0) arm = [lerp(arm[0], ks[i][1][0], k), lerp(arm[1], ks[i][1][1], k)]; }
        PT.sushena(g, t, SXC, GY, SSC, { face: 1, arm, talk: 0.6, lean: -0.02 * Math.sin(t * 1.3) }); },
      { note: 'Sushena close: Lanka\'s doctor or a vanara? end card: tomorrow, Valmiki Check #8', tr: 'unroll', xf: 0.55,
        over: (g, lt, d, t) => { PT.over(g, t);
          chip(g, t, c1 - 0.05, kT, hi ? 'लंका वाले?' : "LANKA'S DOCTOR?", 760, 520 + 6 * Math.sin(t * 3), { col: PT.PAL.saffron, ring: PT.PAL.red, size: 54 });
          chip(g, t, c2 - 0.05, kT, hi ? 'वानर वाले?' : 'A VANARA?', 760, 680 + 6 * Math.sin(t * 3 + 1.5), { col: PT.PAL.gold, ring: PT.PAL.leaf, size: 54 });
          A.endCard(g, t, kT + 0.05, hi ? 'कल: वाल्मीकि चेक #8' : 'TOMORROW: VALMIKI CHECK #8', { hi, y: 1400 }); },
        boxes: () => [headBox(SXC, SSC, 1, 'Sushena')] });
    // camera (#4): the cloth unrolls onto a close medium of Sushena on the left third (room ahead for the two questions on the right);
    // a slow push as he asks; ease back a touch for the end card.
    sh.camK = [[a, 1.3, 450, 940], [c1, 1.36, 440, 930], [c2 + 0.4, 1.44, 470, 900], [kT, 1.34, 450, 940], [e + 0.3, 1.38, 440, 930]];
    cue(a + 0.05, 'slide'); cue(c1, 'pop'); cue(c2, 'tock'); cue(kT, 'slam');
    // loop bridge: the cloth rolls back up and the TV shows the clip's first frame again (the Short loops cleanly; no fade to black)
    const lp = Math.min(e + 0.3, dur - 0.8);
    if (!REC) M.clip('tvloop', CLIP.file, { at: lp, len: dur - lp, from: CLIP.from, rate: 0 });
    const sl = shot('loop', lp, (g, lt, d, t) => clipDraw(g, t - dur, 'tvloop'), { note: 'loop bridge to frame 0 (cloth rolls up off the TV)', tr: 'rollup', xf: 0.6,
      over: (g, lt, d, t) => audience(g, t - dur) });
    const C0 = clipCam[0];
    sl.camK = [[lp, 1.34, C0[2], C0[3] + 30], [dur, ...C0.slice(1)]];
    cue(lp, 'slide'); }

  for (const sh of shots) sh.camK = SH.thin(KF(...sh.camK), 0.45);             // time order whatever the voice timing; keys >= 0.45 s apart
  return { shots, cues, cap: { maxW: 900 }, hud, loop: true };                  // captions stay inside the painted panel (border at 74 px)
}
