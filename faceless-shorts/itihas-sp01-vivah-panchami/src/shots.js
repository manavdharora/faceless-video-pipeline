// Vivah Panchami special (14 Dec 2026) · Valmiki Check: "Did Parashurama come to the bow hall?" (hi/en script.json, 7 lines: hook bow break
// road rama tulsi cta). Research: research/2026-12-13-vivah-panchami-research.md.
// Grammar (as Day 7): the popular version starts on the TV, here a DRAWN serial-style picture (no film footage: there is no cleared clip of
// this scene), sepia, in a 4:3 CRT; Valmiki's version is painted on the patta (src/patta.js); the later telling (Tulsidas) is on the shadow screen.
// Kit rules: Rama, Lakshmana and Parashurama (an avatar) are full Pattachitra figures with a LIGHT-DISC face (src/deity.js: DT.deity), never a
// drawn face. Vishvamitra (rishi), Janaka and the men of Mithila are mortals, drawn in colour. Sita is not shown (no light-form female figure yet).
// Every timed beat is a caption-word prefix W(key, {hi, en}[, nth]) or a line start/end, so the cut re-times itself when the real voice lands.
// Upgrade rules kept: header plaque only ~3 s, ONE stamp (the hook's), colour-only captions, a camera line per shot, SFX by peak (tools/mix.py).
import * as K from './core/puppet.js';
import * as X from './core/props2d.js';
import * as A from './art6.js';
import * as PT from './patta.js';
import * as DT from './deity.js';
const { SH, M } = A;
const { PW, FLOOR, PAL, clamp, eio, lerp } = K;
const GY = PT.GY, TAU = Math.PI * 2, P = DT.POSE;
DT.CHAR.ramaPlain = { ...DT.CHAR.rama, bow: 0 };                                    // Rama without his own bow (he holds Shiva's bow in the hall)

// ---------- every citation text in one place (Bala Kanda, IIT Kanpur numbering; cross-checked in M.N. Dutt 1891) ----------
const CITE = {
  bow: { hi: 'वाल्मीकि · बाल कांड 1.66.5, 1.67.4', en: 'Valmiki · Bala Kanda 1.66.5, 1.67.4' },
  brk: { verse: 'तद्बभञ्ज धनुर्मध्ये नरश्रेष्ठो महायशाः', ref: { hi: 'वाल्मीकि · बाल कांड 1.67.17', en: 'Valmiki · Bala Kanda 1.67.17' },
         gloss: { hi: 'राम ने धनुष बीच से तोड़ दिया', en: '"he broke the bow in the middle"' } },
  road: { hi: 'वाल्मीकि · बाल कांड 1.74 (विवाह के बाद, अयोध्या के रास्ते में)', en: 'Valmiki · Bala Kanda 1.74 (after the wedding, on the road)' },
  rama: { hi: 'वाल्मीकि · बाल कांड 1.75-1.76', en: 'Valmiki · Bala Kanda 1.75-1.76' },
  tulsi: { line: { hi: 'राम-लक्ष्मण-परशुराम संवाद', en: 'राम-लक्ष्मण-परशुराम संवाद' }, ref: { hi: 'तुलसीदास · रामचरितमानस, बाल कांड', en: 'Tulsidas · Ramcharitmanas, Bal Kand' },
           gloss: { hi: 'NCERT कक्षा 10 · क्षितिज, पाठ 2', en: 'NCERT Class 10 Hindi · Kshitij, ch. 2' } },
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
  const headBox = (x, s, face = 1, label = 'head') => [x - 70 * s, GY - 910 * s, x + 70 * s, GY - 700 * s, label];
  const dHead = (x, y, s, o, label) => [...DT.deityHead(x, y, s, o).box, label];         // a deity's halo + crown, world space

  // ---------- small folk pieces used by several shots ----------
  const C = PT.PAL, LN = C.line;
  // a man of Mithila (mortal, folk style, drawn in colour): turban, short jacket, dhoti. arm = rope-arm angle; fall 0..1 tips him over (fainted)
  const man = (g, t, x, y, s, { seed = 0, face = 1, lean = 0, arm = 0.6, fall = 0, crown = false, sit = false } = {}) => {
    const hs = A.hash(seed), turb = [C.red, C.saffron, C.gold, C.blouse, C.paper][Math.floor(hs * 5)], jac = [C.blouse, C.sariB, C.goldDk, C.water][Math.floor(A.hash(seed + 3) * 4)];
    g.save(); g.translate(x, y); g.scale(face * s, s); g.rotate(lean - fall * Math.PI / 2 * 0.92);
    g.lineWidth = 5; g.strokeStyle = LN; g.lineJoin = 'round'; g.lineCap = 'round';
    const legH = sit ? 60 : 150;
    if (sit) { g.fillStyle = C.paper; g.beginPath(); g.ellipse(0, -30, 70, 32, 0, 0, TAU); g.fill(); g.stroke(); }
    else { g.beginPath(); g.moveTo(-14, -legH); g.lineTo(-30, 0); g.moveTo(14, -legH); g.lineTo(34, 0); g.stroke();
      g.fillStyle = C.paper; g.beginPath(); g.moveTo(-34, -legH - 40); g.lineTo(34, -legH - 40); g.lineTo(40, -legH + 50); g.lineTo(-40, -legH + 50); g.closePath(); g.fill(); g.stroke(); }
    const ty = -legH - 40;
    g.fillStyle = jac; g.beginPath(); g.moveTo(-36, ty); g.lineTo(36, ty); g.lineTo(30, ty - 130); g.lineTo(-30, ty - 130); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = C.gold; g.fillRect(-36, ty - 12, 72, 10);
    const sh = [24, ty - 118], el = [sh[0] + Math.cos(arm) * 70, sh[1] + Math.sin(arm) * 70];                       // the working arm
    g.strokeStyle = LN; g.lineWidth = 16; g.beginPath(); g.moveTo(...sh); g.lineTo(...el); g.lineTo(el[0] + Math.cos(arm + 0.4) * 62, el[1] + Math.sin(arm + 0.4) * 62); g.stroke();
    g.strokeStyle = C.skin; g.lineWidth = 10; g.stroke();
    g.fillStyle = C.skin; g.strokeStyle = LN; g.lineWidth = 5; g.beginPath(); g.arc(0, ty - 168, 34, 0, TAU); g.fill(); g.stroke();   // head
    g.fillStyle = LN; g.beginPath(); g.arc(16, ty - 172, 4, 0, TAU); g.fill();                                                       // eye (side view)
    g.beginPath(); g.moveTo(10, ty - 150); g.quadraticCurveTo(26, ty - 146, 30, ty - 156); g.stroke();                              // moustache
    if (crown) { g.fillStyle = C.gold; g.beginPath(); g.moveTo(-34, ty - 188); g.lineTo(-30, ty - 236); g.lineTo(-12, ty - 214); g.lineTo(0, ty - 250); g.lineTo(12, ty - 214); g.lineTo(30, ty - 236); g.lineTo(34, ty - 188); g.closePath(); g.fill(); g.stroke(); }
    else { g.fillStyle = turb; g.beginPath(); g.ellipse(-2, ty - 196, 40, 22, 0, Math.PI, 0); g.lineTo(38, ty - 186); g.lineTo(-42, ty - 186); g.closePath(); g.fill(); g.stroke(); }
    g.restore(); };
  // Shiva's bow (the Pinaka) lying across the frame: grip at (cx, cy), length len; bend 0..1 (drawn); snap 0..1 (the halves fly apart)
  const pinaka = (g, t, cx, cy, len, { bend = 0, snap = 0, glow = 0, string = 1 } = {}) => {
    const half = (sd) => { g.save(); const u = eio(snap); g.translate(cx + sd * 120 * u, cy + 160 * u * u); g.rotate(sd * (0.55 * u) + sd * 0.0);
      const pts = []; for (let i = 0; i <= 12; i++) { const q = i / 12, x = sd * q * len / 2, y = -(1 - q * q) * 0 + (q * q) * (30 + 150 * bend) * 1; pts.push([x, -y + (30 + 150 * bend)]); }
      g.lineCap = 'round'; g.strokeStyle = LN; g.lineWidth = 34; g.beginPath(); pts.forEach((p, i) => (i ? g.lineTo(...p) : g.moveTo(...p))); g.stroke();
      g.strokeStyle = C.goldDk; g.lineWidth = 24; g.stroke();
      for (let i = 1; i < 12; i += 2) { const [x, y] = pts[i]; g.fillStyle = i % 4 === 1 ? C.red : C.gold; g.beginPath(); g.arc(x, y, 9, 0, TAU); g.fill(); }
      const tip = pts[12]; g.fillStyle = C.gold; g.strokeStyle = LN; g.lineWidth = 4; g.beginPath(); g.moveTo(tip[0], tip[1] - 24); g.lineTo(tip[0] + sd * 30, tip[1]); g.lineTo(tip[0], tip[1] + 24); g.closePath(); g.fill(); g.stroke();
      g.restore(); return pts[12]; };
    if (glow > 0) A.glow(g, cx, cy, len * 0.7, '255,214,140', 0.35 * glow);
    const y0 = 30 + 150 * bend, tipY = cy - (y0 - (30 + 150 * bend)) ;
    if (snap <= 0 && string > 0) { g.save(); g.globalAlpha *= string; g.strokeStyle = LN; g.lineWidth = 4; g.beginPath(); g.moveTo(cx - len / 2, cy); g.lineTo(cx, cy + y0 + 70 * bend); g.lineTo(cx + len / 2, cy); g.stroke(); g.restore(); }
    half(-1); half(1);
    g.fillStyle = C.red; g.strokeStyle = LN; g.lineWidth = 4; if (snap <= 0) { g.beginPath(); g.roundRect(cx - 34, cy + y0 - 22, 68, 44, 10); g.fill(); g.stroke(); } };
  // an iron chest on an eight-wheeled cart (side view: four wheels in front, four behind)
  const cart = (g, t, x, y, s, roll = 0) => { g.save(); g.translate(x, y); g.scale(s, s); g.lineWidth = 5; g.strokeStyle = LN;
    for (const [dx, dy, col, r] of [[30, -18, C.trunk, 46], [0, 0, '#7A4A24', 52]]) for (let i = 0; i < 4; i++) { const wx = -300 + i * 200 + dx, wy = -52 + dy;
      g.fillStyle = col; g.beginPath(); g.arc(wx, wy, r, 0, TAU); g.fill(); g.stroke(); g.save(); g.translate(wx, wy); g.rotate(roll); for (let k = 0; k < 4; k++) { g.rotate(Math.PI / 4); g.beginPath(); g.moveTo(-r + 8, 0); g.lineTo(r - 8, 0); g.stroke(); } g.restore(); }
    g.fillStyle = C.trunk; g.fillRect(-380, -130, 760, 46); g.strokeRect(-380, -130, 760, 46);
    g.fillStyle = '#5C6168'; g.beginPath(); g.rect(-330, -380, 660, 250); g.fill(); g.stroke();                                    // the iron chest
    g.fillStyle = '#7E858C'; g.fillRect(-330, -380, 660, 40); g.strokeRect(-330, -380, 660, 40);
    g.fillStyle = '#3A3E44'; for (const xx of [-250, -80, 80, 250]) g.fillRect(xx - 10, -340, 20, 210);
    g.fillStyle = '#C9C2B0'; for (const xx of [-300, -165, 0, 165, 300]) for (const yy of [-360, -150]) { g.beginPath(); g.arc(xx, yy, 6, 0, TAU); g.fill(); }
    g.fillStyle = C.gold; g.beginPath(); g.roundRect(-30, -290, 60, 70, 8); g.fill(); g.stroke();                                // lock
    g.restore(); };
  // a hall of Mithila: carved pillars and a scalloped arch (patta)
  const hall = (g, t, { x0 = 60, x1 = 1020, top = 520 } = {}) => { g.save(); g.lineWidth = 5; g.strokeStyle = LN;
    g.fillStyle = C.goldDk; g.fillRect(x0 - 40, top - 70, x1 - x0 + 80, 60); g.strokeRect(x0 - 40, top - 70, x1 - x0 + 80, 60);
    for (let x = x0; x <= x1; x += (x1 - x0) / 6) { g.fillStyle = C.paper; g.beginPath(); g.arc(x, top - 40, 10, 0, TAU); g.fill(); }
    for (const x of [x0, x1]) { g.fillStyle = C.stone; g.fillRect(x - 38, top - 10, 76, GY + 20 - top); g.strokeRect(x - 38, top - 10, 76, GY + 20 - top);
      g.fillStyle = C.red; for (let y = top + 60; y < GY; y += 160) { g.fillRect(x - 38, y, 76, 18); g.strokeRect(x - 38, y, 76, 18); } }
    g.strokeStyle = C.gold; g.lineWidth = 8; g.beginPath(); for (let i = 0; i <= 6; i++) { const xa = x0 + 38 + i * (x1 - x0 - 76) / 6, xb = xa + (x1 - x0 - 76) / 6; if (i < 6) { g.moveTo(xa, top); g.quadraticCurveTo((xa + xb) / 2, top + 70, xb, top); } } g.stroke();
    g.restore(); };
  const jag = (g, x, y, k, dir = 1, col = C.red) => { if (k <= 0) return; g.save(); g.globalAlpha *= k; g.strokeStyle = col; g.lineWidth = 9; g.lineCap = 'round'; g.lineJoin = 'miter';   // an angry speech jag
    g.beginPath(); for (let i = 0; i < 6; i++) g.lineTo(x + dir * i * 26 * k, y + (i % 2 ? -22 : 22)); g.stroke(); g.restore(); };

  // ================= 1. hook: the TV version (sepia, drawn): the bow breaks, Parashurama storms into the hall, argues with Lakshmana =================
  // PAUSE on "Par/But", stamp on "Valmiki", the patta unrolls over the TV on "nahi/never".
  const brkT = W('hook', { hi: 'toot', en: 'breaks' }), parT = W('hook', { hi: 'parshuram', en: 'parashuram' }), argT = W('hook', { hi: 'bahas', en: 'argues' });
  const vT = Math.max(argT + 0.9, W('hook', { hi: 'par', en: 'but' }, { hi: 1, en: 0 }));
  const valT = Math.max(vT + 0.25, W('hook', 'valmiki')), tOff = Math.max(valT + 0.75, W('hook', { hi: 'nahi', en: 'never' }) - 0.2), hookEnd = Le('hook');
  const TVY = 900;
  // the TV picture, drawn in 1080 x 810 local units (4:3), sepia like an old print; frozen at the PAUSE
  const tvPic = (ht) => (g, sx, sy, w, h) => { const tt = Math.min(ht, vT), k = w / 1080; g.save(); g.translate(sx, sy); g.scale(k, k);
    g.fillStyle = '#6A4A2C'; g.fillRect(0, 0, 1080, 810);
    g.fillStyle = '#8A6A44'; g.fillRect(0, 560, 1080, 250);
    for (const x of [90, 330, 750, 990]) { g.fillStyle = '#4A3220'; g.fillRect(x - 34, 60, 68, 520); g.fillStyle = '#B08A5A'; for (let y = 120; y < 560; y += 120) g.fillRect(x - 34, y, 68, 14); }
    for (let i = 0; i < 14; i++) { g.fillStyle = '#3A2414'; g.beginPath(); g.arc(30 + i * 80, 640 + (i % 2) * 14, 30, 0, TAU); g.fill(); g.fillRect(i * 80, 650 + (i % 2) * 14, 60, 200); }   // the seated court
    const u = eio(kin(tt, brkT, 0.4));
    pinaka(g, tt, 540, 560, 600, { bend: 0.2, snap: u, string: 1 - u });
    if (tt > brkT && tt < brkT + 0.3) A.glow(g, 540, 520, 320, '255,240,200', 0.7 * (1 - kin(tt, brkT, 0.3)));
    const pin = eio(kin(tt, parT - 0.1, 0.7));
    if (pin > 0) DT.deity(g, tt, lerp(-200, 300, pin), 690, 0.5, { who: 'parashurama', pose: DT.mixPose(P.stand, { ...P.stand, armF: [-1.15, -1.5], gada: -Math.PI / 2 }, eio(kin(tt, argT - 0.3, 0.3))), face: 1 });
    DT.deity(g, tt, 800, 690, 0.48, { who: 'lakshmana', face: -1, pose: DT.mixPose(P.stand, { ...P.stand, armN: [0.3, -0.4] }, eio(kin(tt, argT, 0.3))) });
    const sp = PT.step(tt, 6) * 6 % 2 < 1;
    if (tt > argT) { jag(g, 400, 220, kin(tt, argT, 0.25) * (sp ? 1 : 0.6), 1); jag(g, 690, 270, kin(tt, argT + 0.2, 0.25) * (sp ? 0.6 : 1), -1, '#F2E6CC'); }
    g.globalCompositeOperation = 'color'; g.fillStyle = '#9A7A50'; g.fillRect(0, 0, 1080, 810);                            // sepia: keep the light, tint the colour
    g.globalCompositeOperation = 'source-over'; g.fillStyle = 'rgba(40,24,10,0.12)'; g.fillRect(0, 0, 1080, 810);
    g.restore(); };
  const tvDraw = (g, ht) => {
    SH.screen(g, ht, { hot: [540, 860], dim: 0.38 + 0.25 * kin(ht, vT, 0.6), drift: 30, ledge: null });
    A.folds(g, ht, { a: 0.9 });
    g.fillStyle = 'rgba(30,16,8,0.55)'; g.fillRect(-200, FLOOR - 40, PW + 400, 900);
    g.fillStyle = '#3A2414'; g.fillRect(150, 1222, 780, 26); g.fillStyle = '#2A1A10'; g.fillRect(180, 1248, 26, FLOOR - 1248); g.fillRect(874, 1248, 26, FLOOR - 1248);
    A.tvSet(g, ht, 'none', { y: TVY, osd: ht >= vT ? 'PAUSE' : 'CH 01', paint: tvPic(ht) });
    X.diya(g, 205, 1214, 1.5, ht); X.diya(g, 875, 1214, 1.5, ht, 2);
  };
  const tvCam = SH.thin([[0, 1.98, 545, TVY - 10], [1.35, 1.46, 510, TVY + 30], [Math.min(2.95, vT - 0.6), 1.14, 565, TVY + 60], [vT - 0.05, 1.2, 540, TVY + 40],
    [vT + 0.4, 1.3, 548, TVY + 10], [tOff - 0.3, 1.36, 548, TVY], [tOff + 0.45, 1.85, 540, TVY - 10]], 0.45);
  { const sh = shot('s1', 0, (g, lt, d, t) => tvDraw(g, t), {
      note: 'the TV version, DRAWN (no film footage), sepia in a 4:3 CRT: the bow breaks, Parashurama (light figure) storms in, argues with Lakshmana; PAUSE on "Par/But"',
      shake: SH.shakeAt([[valT, 6, 0.12], [brkT, 4, 0.1]]),
      over: (g, lt, d, t) => { audience(g, t); SH.freeze(g, t, vT, { x: 548, y: 900 }); stamp(g, t, valT, tOff + 0.5, hi ? 'वाल्मीकि?' : 'VALMIKI?', PW / 2, 470, 92);
        chip(g, t, 0.2, tOff + 0.2, hi ? 'टीवी वाला दृश्य (चित्रण)' : 'the TV version (illustration)', PW / 2, 1290, { size: 30 }); } });
    sh.camK = tvCam;
    cue(brkT, 'thud', { prio: 1 }); cue(parT, 'whoosh'); cue(vT, 'swell', { prio: 1 }); cue(valT, 'slam', { prio: 2 }); }

  // ---- 1b + 2. Valmiki's Mithila (one painted world for the hook's reveal and line 2): the brothers came only to SEE the bow;
  // the iron chest on its eight-wheeled cart, hauled in by five thousand men (1.66.5, 1.67.4)
  const seeT = W('bow', { hi: 'dhanush', en: 'see' }), ironT = W('bow', { hi: 'lohe', en: 'iron' }), menT = W('bow', { hi: 'paanch', en: 'five' }), bowEnd = Le('bow');
  const haulT = Math.max(menT + 0.6, W('bow', { hi: 'kheench', en: 'hauled' }));
  const RX2 = 370, LX2 = 520, VX2 = 225, S2 = 0.5;
  const cartX = (t) => lerp(1700, 830, eio(kin(t, ironT - 0.6, Math.max(1.2, haulT + 0.8 - ironT)))), roll = (t) => -cartX(t) / 52;
  const mithila = (g, t, a) => {
    PT.cloth(g); hall(g, t, { x0: 30, x1: 1050, top: 430 }); PT.earth(g, t);
    PT.gautama(g, t, VX2, GY, 0.62, { face: 1, line: eio(kin(t, a + 0.1, 0.9)) });                                       // Vishvamitra leads them
    DT.deity(g, t, RX2, GY, S2, { who: 'rama', line: eio(kin(t, a, 1.0)), colour: eio(kin(t, a + 0.6, 0.5)) });
    DT.deity(g, t, LX2, GY, S2 * 0.94, { who: 'lakshmana', line: eio(kin(t, a + 0.2, 1.0)), colour: eio(kin(t, a + 0.8, 0.5)) });
    const cx = cartX(t);
    if (t > ironT - 0.7) { cart(g, t, cx, GY, 0.62, roll(t));
      const n = 8, moving = 1 - kin(t, haulT + 0.8, 0.3);                                                                 // the haulers, roped to the cart, in front (foreground)
      g.strokeStyle = C.trunk; g.lineWidth = 7; g.beginPath(); g.moveTo(cx - 236, GY - 100); g.lineTo(cx - 420 - n * 95, GY - 30); g.stroke();
      for (let i = 0; i < n; i++) { const mx = cx - 430 - i * 95; man(g, t, mx, GY + 150, 0.66, { seed: i + 2, face: -1, lean: (-0.3 + 0.05 * Math.sin(t * 7 + i)) * (0.4 + 0.6 * moving), arm: -0.25 }); } }
  };
  { const a = tOff;
    const sh = shot('s1b', a, (g, lt, d, t) => mithila(g, t, a), { note: 'patta unrolls over the paused TV: Mithila\'s hall; Rama and Lakshmana (light) with Vishvamitra; no Parashurama here',
      tr: 'unroll', xf: 0.62, over: (g, lt, d, t) => PT.over(g, t), boxes: () => [dHead(RX2, GY, S2, { who: 'rama' }, 'Rama'), dHead(LX2, GY, S2 * 0.94, { who: 'lakshmana' }, 'Lakshmana')] });
    sh.camK = [[a, 1.42, 330, 1000], [hookEnd + 0.4, 1.3, 360, 1020]];
    cue(a + 0.05, 'slide', { prio: 1 }); }
  { const a = L('bow');
    const sh = shot('s2', a, (g, lt, d, t) => mithila(g, t, tOff), { note: 'Rama came only to SEE the bow (1.66.5); the iron chest on an eight-wheeled cart, 5,000 men haul it in (1.67.4)', xf: 0,
      over: (g, lt, d, t) => { PT.over(g, t); chip(g, t, menT + 0.1, bowEnd + 0.3, hi ? '5,000 लोग' : '5,000 MEN', 780, 560, { col: C.saffron, ring: C.red, size: 54 }); cite(g, t, haulT, bowEnd + 0.35, tx(CITE.bow)); },
      boxes: () => [dHead(RX2, GY, S2, { who: 'rama' }, 'Rama')] });
    // camera: close on the brothers (left third) as "just to see" is said; ease right with the cart rolling in; wide for the haulers
    sh.camK = [[a, 1.36, 330, 1010], [seeT + 0.3, 1.3, 360, 1000], [ironT, 1.2, 560, 1000], [menT + 0.3, 1.12, 640, 960], [bowEnd + 0.4, 1.14, 600, 960]];
    cue(ironT, 'thud'); cue(menT, 'pop'); cue(haulT, 'riser', { dur: 0.8 }); }

  // ================= 3. break: Rama strings and draws the bow; it snaps in the middle; thunder; all faint but four (1.67.17-19) =================
  { const a = L('break'), drawT = W('break', { hi: 'dhanush', en: 'drew' }), snapT = Math.max(drawT + 0.6, W('break', { hi: 'beech', en: 'snapped' })),
      boomT = W('break', { hi: 'aawaaz', en: 'so' }), fourT = W('break', { hi: 'chaar', en: 'four' }), faintT = Math.max(fourT + 0.4, W('break', { hi: 'behosh', en: 'fainted' })), e = Le('break');
    const RX = 540, RS = 0.6, BY = GY - 470;
    const court = Array.from({ length: 9 }, (_, i) => ({ x: 70 + i * 118 + (i > 3 ? 40 : 0), y: GY + 150 + (i % 2) * 40, seed: 20 + i }));
    const sh = shot('s3', a, (g, lt, d, t) => {
        PT.cloth(g); hall(g, t, { x0: 30, x1: 1050, top: 430 }); PT.earth(g, t);
        const four = kin(t, fourT - 0.2, 0.5);
        PT.gautama(g, t, 150, GY, 0.58, { face: 1 });                                                                      // Vishvamitra (stands)
        man(g, t, 930, GY, 0.95, { seed: 9, face: -1, crown: true, arm: 1.2 });                                            // Janaka (stands)
        DT.deity(g, t, 300, GY, 0.46, { who: 'lakshmana' });
        DT.deity(g, t, RX, GY, RS, { who: 'ramaPlain', pose: { ...P.stand, armN: [-0.25, -0.1], armF: [0.2, 0.05] } });
        const bend = eio(kin(t, a + 0.3, Math.max(0.6, drawT + 0.4 - a - 0.3))), sn = kin(t, snapT, 0.45);
        pinaka(g, t, RX + 20, BY, 900, { bend, snap: sn, glow: kin(t, drawT, 0.4) * (1 - kin(t, snapT + 0.3, 0.4)) });
        if (t > snapT && t < snapT + 0.4) { const r0 = 40 + 260 * kin(t, snapT, 0.4); g.save(); g.strokeStyle = C.paper; g.lineWidth = 8;
          for (let i = 0; i < 10; i++) { const an = i / 10 * TAU; g.beginPath(); g.moveTo(RX + 20 + Math.cos(an) * r0, BY + 100 + Math.sin(an) * r0); g.lineTo(RX + 20 + Math.cos(an) * (r0 + 60), BY + 100 + Math.sin(an) * (r0 + 60)); g.stroke(); } g.restore(); }
        if (t > boomT) { const u = kin(t, boomT, 0.9); g.save(); g.strokeStyle = `rgba(242,230,204,${0.6 * (1 - u)})`; g.lineWidth = 10; for (const k of [0, 0.25]) { g.beginPath(); g.arc(RX, BY + 100, 120 + 900 * clamp(u - k), 0, TAU); g.stroke(); } g.restore(); }
        for (const c of court) man(g, t, c.x, c.y, 0.7, { seed: c.seed, sit: true, face: c.x < 540 ? 1 : -1, fall: eio(kin(t, faintT - 0.2 + A.hash(c.seed) * 0.4, 0.4)) * (c.x < 540 ? 1 : 1) });
        if (four > 0) { g.save(); g.globalAlpha *= four; g.fillStyle = C.gold; g.strokeStyle = LN; g.lineWidth = 4; g.font = '700 46px Mukta'; g.textAlign = 'center';
          [[150, GY - 520], [300, GY - 560], [RX, GY - 730], [930, GY - 520]].forEach(([x, y], i) => { g.beginPath(); g.arc(x, y - 70, 30, 0, TAU); g.fill(); g.stroke(); g.fillStyle = LN; g.fillText(String(i + 1), x, y - 54); g.fillStyle = C.gold; }); g.restore(); } },
      { note: 'Rama strings and draws Shiva\'s bow; it breaks in the middle (1.67.17); thunder; all faint but Janaka, Vishvamitra and the brothers (1.67.18-19)', tr: 'scroll', xf: 0.45,
        shake: SH.shakeAt([[snapT, 14, 0.25], [boomT, 6, 0.3]]),
        over: (g, lt, d, t) => { PT.over(g, t); plaque(g, t, snapT + 0.5, e + 0.6, CITE.brk.verse, tx(CITE.brk.gloss), 330, tx(CITE.brk.ref)); },
        boxes: () => [dHead(RX, GY, RS, { who: 'rama' }, 'Rama halo+crown')] });
    // camera: close on Rama and the bow as he draws (push), a jolt out on the snap, wide for the fainting court
    sh.camK = [[a, 1.3, 540, 900], [drawT, 1.42, 545, 880], [snapT - 0.05, 1.5, 545, 900], [snapT + 0.3, 1.2, 540, 960], [fourT, 1.12, 540, 1000], [e + 0.4, 1.14, 540, 1000]];
    cue(drawT, 'riser', { dur: Math.max(0.4, snapT - drawT) }); cue(snapT, 'slam', { prio: 2 }); cue(boomT, 'thud', { prio: 1 }); cue(faintT, 'tock'); }

  // ================= 4. road: the wedding, the dowry, the party sets off; Parashurama appears ON THE ROAD (1.74) =================
  const rd = { a: L('road'), dowT: W('road', { hi: 'dahej', en: 'dowry' }), barT: W('road', { hi: 'baaraat', en: 'party' }), pT: W('road', { hi: 'parshuram', en: 'parashuram' }),
    rT: W('road', { hi: 'raaste', en: 'road' }), e: Le('road') };
  { const a = rd.a;
    const sh = shot('s4a', a, (g, lt, d, t) => {
        PT.cloth(g); PT.earth(g, t);
        g.save(); g.lineWidth = 5; g.strokeStyle = LN;                                                                     // the wedding mandap
        g.fillStyle = C.red; g.beginPath(); g.moveTo(240, 640); g.lineTo(540, 470); g.lineTo(840, 640); g.closePath(); g.fill(); g.stroke();
        for (const x of [280, 800]) { g.fillStyle = C.gold; g.fillRect(x - 16, 640, 32, GY - 620); g.strokeRect(x - 16, 640, 32, GY - 620); }
        for (let i = 0; i < 9; i++) { const x = 290 + i * 62; g.fillStyle = i % 2 ? C.saffron : C.gold; g.beginPath(); g.arc(x, 660 + 18 * Math.sin(i), 16, 0, TAU); g.fill(); g.stroke(); }
        g.restore();
        PT.fireAltar(g, t, 600, GY, 1.3); DT.deity(g, t, 400, GY, 0.5, { who: 'rama', face: 1 });
        A.petals(g, t, a, { n: 40, k: 1 - kin(t, rd.barT, 0.6) });
        const dk = eio(kin(t, rd.dowT - 0.1, 0.5));
        for (let i = 0; i < 3; i++) { const x = lerp(1250, 620 + i * 140, dk), y = GY - 10; g.save(); g.translate(x, y); g.lineWidth = 4; g.strokeStyle = LN;
          g.fillStyle = C.trunk; g.fillRect(-60, -80, 120, 80); g.strokeRect(-60, -80, 120, 80); g.fillStyle = C.gold; g.fillRect(-60, -80, 120, 16); g.beginPath(); g.arc(0, -40, 10, 0, TAU); g.fill(); g.stroke();
          for (let k = 0; k < 5; k++) { g.beginPath(); g.ellipse(-36 + k * 18, -86 - (k % 2) * 8, 12, 6, 0, 0, TAU); g.fill(); g.stroke(); } g.restore(); }
        man(g, t, 980, GY, 0.95, { seed: 9, face: -1, crown: true, arm: lerp(1.2, 0.2, dk) });                               // Janaka gives
        man(g, t, 110, GY, 0.95, { seed: 31, face: 1, crown: true, arm: 1.1 }); },                                       // Dasharatha
      { note: 'the wedding (mandap, fire), Janaka gives the dowry (1.74.1-4)', tr: 'whip', xf: 0.36, over: (g, lt, d, t) => PT.over(g, t), boxes: () => [] });
    sh.camK = [[a, 1.3, 540, 960], [rd.dowT, 1.22, 700, 1050], [rd.barT, 1.18, 620, 1000]];
    cue(a + 0.1, 'whoosh', { prio: 1 }); cue(rd.dowT, 'pop'); }
  // 4b. the procession on the road home (scrolls right to left); the sky darkens and Parashurama stands in the road, blazing (1.74.17-18)
  const PX = 330, PS = 0.62, RXR = 800, RSR = 0.55;
  const road = (g, t, { dark = 0, rama = 1 } = {}) => {
    PT.cloth(g);
    if (dark > 0) { g.fillStyle = `rgba(23,17,12,${0.55 * dark})`; g.fillRect(-200, 0, PW + 400, GY + 20); }
    g.fillStyle = C.stone; g.strokeStyle = LN; g.lineWidth = 5; g.beginPath(); g.moveTo(-200, GY + 20); g.lineTo(420, 1020); g.lineTo(660, 1020); g.lineTo(1300, GY + 20); g.closePath(); g.fill(); g.stroke();   // the road, receding
    PT.tree(g, t, 90, 1160, { s: 0.6, parrot: false }); PT.tree(g, t, 1000, 1180, { s: 0.55, parrot: false }); PT.earth(g, t);
    if (rama > 0) DT.deity(g, t, RXR, GY, RSR, { who: 'rama', face: -1, a: rama }); };
  { const a = Math.max(rd.barT + 0.5, rd.pT - 0.9);
    const proc = (t) => -((t - a) * 180);
    const sh = shot('s4b', a, (g, lt, d, t) => {
        const dark = eio(kin(t, rd.pT - 0.3, 0.5)), pin = eio(kin(t, rd.pT, 0.6));
        road(g, t, { dark, rama: 1 });
        const ox = proc(t); for (let i = 0; i < 6; i++) man(g, t, 1100 + ox + i * 150, GY + 60, 0.7, { seed: 40 + i, face: -1, lean: 0.04 * Math.sin(t * 8 + i), arm: 1.3 });
        if (pin > 0) { A.glow(g, PX, GY - 380, 520, '255,150,60', 0.5 * pin); A.ash(g, t, [0, 300, PW, GY], dark, { n: 50 });
          DT.deity(g, t, PX, GY, PS, { who: 'parashurama', face: 1, a: pin, line: pin, colour: eio(kin(t, rd.pT + 0.3, 0.5)) }); } },
      { note: 'the wedding party on the road home; the sky darkens, Parashurama (light figure, matted hair, axe) stands in the road (1.74.17-18)', tr: 'scrollx', xf: 0.5,
        over: (g, lt, d, t) => { PT.over(g, t); cite(g, t, rd.rT, rd.e + 0.4, tx(CITE.road)); },
        boxes: (t) => [t > rd.pT + 0.4 ? dHead(PX, GY, PS, { who: 'parashurama' }, 'Parashurama') : null, dHead(RXR, GY, RSR, { who: 'rama', face: -1 }, 'Rama')] });
    sh.camK = [[a, 1.16, 640, 980], [rd.pT, 1.16, 560, 960], [rd.pT + 0.8, 1.3, 420, 940], [rd.rT, 1.22, 470, 980], [rd.e + 0.4, 1.2, 520, 980]];
    cue(rd.pT, 'swell', { prio: 1 }); cue(rd.rT, 'tock'); }

  // ================= 5. rama: Parashurama challenges Rama; Rama strings Vishnu's bow too; Lakshmana is not named in sargas 74-76 =================
  { const a = L('rama'), chT = W('rama', { hi: 'ram', en: 'challenged' }), viT = W('rama', { hi: 'vishnu', en: 'and' }), stT = Math.max(viT + 0.6, W('rama', { hi: 'dori', en: 'bow' })),
      lkT = W('rama', { hi: 'lakshman', en: 'lakshman' }), e = Le('rama');
    const raise = (t) => DT.mixPose(P.stand, { ...P.stand, armF: [-1.15, -1.5], gada: -Math.PI / 2 }, eio(kin(t, chT, 0.35)) * (1 - eio(kin(t, viT, 0.4))));
    const vbow = (t) => { const u = eio(kin(t, viT, 0.8)); return [lerp(PX + 120, RXR - 90, u), GY - 420 - 120 * Math.sin(Math.PI * u)]; };
    const sh = shot('s5', a, (g, lt, d, t) => {
        road(g, t, { dark: 1 - 0.7 * eio(kin(t, stT + 0.3, 0.6)), rama: 1 });
        A.glow(g, PX, GY - 380, 520, '255,150,60', 0.45);
        DT.deity(g, t, PX, GY, PS, { who: 'parashurama', face: 1, pose: raise(t) });
        if (t > viT - 0.2) { const [bx, by] = vbow(t), k = kin(t, viT - 0.2, 0.3), st = kin(t, stT, 0.35);
          A.glow(g, bx, by, 300, '120,170,255', (0.4 + 0.4 * st) * k);
          g.save(); g.globalAlpha *= k; g.translate(bx, by); g.lineCap = 'round';
          g.strokeStyle = LN; g.lineWidth = 26; g.beginPath(); g.moveTo(0, -260); g.quadraticCurveTo(90, 0, 0, 260); g.stroke(); g.strokeStyle = C.water; g.lineWidth = 16; g.stroke();
          g.strokeStyle = C.gold; g.lineWidth = 6; for (const yy of [-180, -60, 60, 180]) { g.beginPath(); g.moveTo(18 + Math.abs(yy) * -0.1, yy - 10); g.lineTo(38 - Math.abs(yy) * 0.12, yy + 10); g.stroke(); }
          if (st > 0) { g.strokeStyle = C.paper; g.lineWidth = 4; g.beginPath(); g.moveTo(0, -260); g.lineTo(-30 * st, 0); g.lineTo(0, 260); g.stroke(); }
          g.restore(); } },
      { note: 'Parashurama (light) challenges; the bow of Vishnu passes to Rama, who strings it (1.75-1.76); Lakshmana not named in sargas 74-76', xf: 0,
        over: (g, lt, d, t) => { PT.over(g, t); cite(g, t, stT + 0.3, lkT - 0.1, tx(CITE.rama));
          chip(g, t, lkT, e + 0.5, hi ? 'सर्ग 74-76 · लक्ष्मण: 0 बार' : 'Sargas 74-76 · Lakshman: 0 mentions', PW / 2, 470, { col: C.paper, ring: C.red, size: 48 }); },
        boxes: () => [dHead(PX, GY, PS, { who: 'parashurama' }, 'Parashurama'), dHead(RXR, GY, RSR, { who: 'rama', face: -1 }, 'Rama')] });
    // camera: two-shot; push on Parashurama on the challenge; travel right with the bow to Rama; ease out wide for "Lakshman: 0"
    sh.camK = [[a, 1.2, 540, 980], [chT, 1.34, 400, 940], [viT + 0.3, 1.26, 560, 930], [stT + 0.2, 1.36, 700, 940], [lkT, 1.14, 560, 980], [e + 0.4, 1.16, 560, 980]];
    cue(chT, 'thud'); cue(viT, 'whoosh'); cue(stT, 'sparkle', { prio: 1 }); cue(lkT, 'pop'); }

  // ================= 6. tulsi (the later telling, on the shadow screen): the hall argument, Lakshmana vs Parashurama, leather puppets =================
  { const a = L('tulsi'), rcT = W('tulsi', { hi: 'ramcharit', en: 'ramcharit' }), scT = W('tulsi', { hi: 'school', en: 'taught' }), e = Le('tulsi');
    const ink = SH.SHADOW.ink;
    const sh = shot('s6', a, (g, lt, d, t) => {
        SH.screen(g, t, { hot: [560, 760], drift: 50 }); A.folds(g, t, { a: 0.8 });
        g.fillStyle = ink; for (const x of [110, 970]) { g.fillRect(x - 40, 420, 80, FLOOR - 420); } g.fillRect(40, 380, 1000, 60);
        for (let x = 90; x < 1000; x += 70) { g.beginPath(); g.arc(x, 440, 22, 0, Math.PI); g.fill(); }
        g.save(); g.translate(540, FLOOR - 30); g.fillStyle = ink; g.rotate(-0.15); g.fillRect(-300, -14, 250, 28); g.rotate(0.3); g.fillRect(50, -40, 250, 28); g.restore();   // the broken bow on the floor
        const sp = Math.floor(PT.step(t, 4) * 4) % 2;
        DT.deity(g, t, 300, FLOOR, 0.5, { who: 'parashurama', face: 1, style: 'puppet', pose: sp ? { ...P.stand, armF: [-1.15, -1.5], gada: -Math.PI / 2 } : P.stand });
        DT.deity(g, t, 780, FLOOR, 0.46, { who: 'lakshmana', face: -1, style: 'puppet', pose: sp ? P.stand : { ...P.stand, armN: [0.3, -0.4] } });
        jag(g, sp ? 420 : 640, 640, 1, sp ? 1 : -1, sp ? '#FFE7B0' : '#E8A040'); },
      { note: 'later telling (Tulsidas, Ramcharitmanas Bal Kand): the hall argument, Lakshmana and Parashurama as leather shadow puppets; taught in NCERT Class 10', tr: 'whip', xf: 0.36,
        over: (g, lt, d, t) => { audience(g, t - a + 1); A.tvFX(g, t, { k: 0.4, roll: false });
          plaque(g, t, rcT + 0.1, e + 0.7, tx(CITE.tulsi.line), tx(CITE.tulsi.gloss), 330, tx(CITE.tulsi.ref), { dark: true }); },
        boxes: () => [] });
    sh.camK = [[a, 1.12, 540, 880], [rcT, 1.24, 540, 900], [scT, 1.3, 520, 900], [e + 0.5, 1.2, 540, 880]];
    cue(a + 0.15, 'whoosh', { prio: 1 }); cue(rcT + 0.1, 'pop'); }

  // ================= 7. cta: hall or road? split panel; petals and the Vivah Panchami card; loop bridge to frame 0 =================
  { const a = L('cta'), c1 = W('cta', { hi: 'sabha', en: 'hall' }), c2 = W('cta', { hi: 'raaste', en: 'road' }), vpT = W('cta', { hi: 'vivah', en: 'vivah' }), e = Le('cta');
    const sh = shot('s7', a, (g, lt, d, t) => {
        PT.cloth(g);
        g.save(); g.beginPath(); g.rect(-200, 0, 740, 2000); g.clip(); hall(g, t, { x0: 140, x1: 460, top: 700 }); PT.earth(g, t);
        pinaka(g, t, 300, GY - 150, 420, { snap: 1 }); DT.deity(g, t, 300, GY, 0.42, { who: 'lakshmana', face: 1 }); jag(g, 380, 900, 0.8 + 0.2 * Math.sin(t * 6), 1); g.restore();
        g.save(); g.beginPath(); g.rect(540, 0, 900, 2000); g.clip(); g.fillStyle = C.stone; g.strokeStyle = LN; g.lineWidth = 5; g.beginPath(); g.moveTo(560, GY + 20); g.lineTo(760, 1050); g.lineTo(860, 1050); g.lineTo(1200, GY + 20); g.closePath(); g.fill(); g.stroke();
        PT.earth(g, t); A.glow(g, 810, GY - 300, 300, '255,150,60', 0.4); DT.deity(g, t, 810, GY, 0.42, { who: 'parashurama', face: -1 }); g.restore();
        g.strokeStyle = LN; g.lineWidth = 10; g.beginPath(); g.moveTo(540, 196); g.lineTo(540, 1724); g.stroke();
        A.petals(g, t, vpT - 0.2, { n: 70, k: kin(t, vpT - 0.2, 0.5) }); },
      { note: 'hall or road? (split: the hall with the broken bow | the road with Parashurama); Vivah Panchami greeting', tr: 'unroll', xf: 0.55,
        over: (g, lt, d, t) => { PT.over(g, t);
          chip(g, t, c1 - 0.05, vpT, hi ? 'सभा वाला?' : 'THE HALL?', 290, 520 + 6 * Math.sin(t * 3), { col: C.saffron, ring: C.red, size: 54 });
          chip(g, t, c2 - 0.05, vpT, hi ? 'रास्ते वाला?' : 'THE ROAD?', 800, 520 + 6 * Math.sin(t * 3 + 1.5), { col: C.gold, ring: C.leaf, size: 54 });
          A.endCard(g, t, vpT + 0.05, hi ? 'विवाह पंचमी की शुभकामनाएँ' : 'HAPPY VIVAH PANCHAMI', { hi, y: 1400 }); },
        boxes: () => [] });
    sh.camK = [[a, 1.14, 540, 960], [c1, 1.2, 400, 960], [c2, 1.2, 680, 960], [vpT, 1.12, 540, 940], [e + 0.3, 1.14, 540, 940]];
    cue(a + 0.05, 'slide'); cue(c1, 'pop'); cue(c2, 'tock'); cue(vpT, 'sparkle', { prio: 1 });
    // loop bridge: the cloth rolls back up and the TV shows its first frame again (the Short loops cleanly; no fade to black)
    const lp = Math.min(e + 0.3, dur - 0.8);
    const sl = shot('loop', lp, (g, lt, d, t) => tvDraw(g, 0.01), { note: 'loop bridge to frame 0 (cloth rolls up off the TV)', tr: 'rollup', xf: 0.6, over: (g, lt, d, t) => audience(g, t - dur) });
    const C0 = tvCam[0];
    sl.camK = [[lp, 1.34, C0[2], C0[3] + 30], [dur, ...C0.slice(1)]];
    cue(lp, 'slide'); }

  for (const sh of shots) sh.camK = SH.thin(KF(...sh.camK), 0.45);             // time order whatever the voice timing; keys >= 0.45 s apart
  return { shots, cues, cap: { maxW: 900 }, hud, loop: true };                  // captions stay inside the painted panel (border at 74 px)
}
