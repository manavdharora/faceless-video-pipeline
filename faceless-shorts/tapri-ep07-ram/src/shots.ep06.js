// Tech ki Tapri ep06: "GTA 6 aaj raat: story se pehle ye 5 cheezein karo". First reel built on the retention playbook:
// every line is full-bleed official trailer footage (9:16 cuts in media/, muted, credited), presenter as a corner cut-in,
// a header pinned on top, overlays (stars, checklist, stamps) drawn over the footage via shot.over(). No end card.
// Word indices follow the caption tokens of each line (script.json caps).
import { ctx } from './core/lib.js';
import { L, Le, lineWords } from './core/timing.js';
import * as K from './core/tapri.js';
import * as M from './core/media.js';
import * as G from './core/gta.js';
const { P } = K, { CX, app, chip, stamp } = G;
const wt = (i, n) => { const ws = lineWords(i); return (ws[Math.min(n, ws.length - 1)] || { s: L(i) }).s; };
const CREDIT = 'GTA VI TRAILERS · ROCKSTAR GAMES';

export function buildShots(script) {
  const S = [], CUES = [], N = script.lines.length;
  const cue = (t, type, o = {}) => CUES.push({ t: +Math.max(0, t).toFixed(3), type, ...o });
  const at = (i) => (i === 0 ? 0 : L(i) - 0.15);
  const endOf = (i) => (i < N - 1 ? at(i + 1) : Le(N - 1) + (script.tail || 1.2));
  // one line = a sequence of clips [file, startWord, rate]
  const seq = (i, head, parts, over) => {
    const segs = parts.map(([f, w, rate = 1], k) => ({ id: `L${i}_${k}_${f}`, f, a: k === 0 ? at(i) : wt(i, w) - 0.08, rate }));
    segs.forEach((s, k) => { const e = k < segs.length - 1 ? segs[k + 1].a : endOf(i); M.clip(s.id, `media/${s.f}.mp4`, { at: s.a, len: e - s.a + 0.4, from: 0, rate: s.rate }); });
    const sh = { id: `S${i}`, at: at(i), note: head, draw() {},
      fullbleed: (t) => { let s = segs[0]; for (const x of segs) if (t >= x.a) s = x; return { id: s.id, head, credit: CREDIT, push: 0.035 }; },
      over: over || null };
    S.push(sh); if (i) cue(at(i), 'whoosh', { gain: 0.35 });
    segs.slice(1).forEach((s) => cue(s.a, 'whoosh', { gain: 0.18 }));
    return sh;
  };

  // 0 GTA 0 6 1 aaj 2 raat 3 release 4 ho 5 raha 6 hai, 7 par 8 story 9 baad 10 mein 11 khelna. 12 Pehle 13 ye 14 5 15 cheezein 16 karo. 17
  seq(0, 'GTA 6 · AAJ RAAT', [['neon', 0], ['club', 8, 0.8], ['beach', 13]], (t) => {
    if (t > wt(0, 9) && t < wt(0, 13)) chip(CX, 560, 'STORY? BAAD MEIN', { col: P.chai, s: app(t, wt(0, 9)), size: 40, dark: true });
    if (t > wt(0, 15)) stamp(t, wt(0, 15), '5 CHEEZEIN', CX, 720, G.NEON, 92, -0.07);
  });
  cue(0.02, 'thud', { gain: 0.6 }); cue(wt(0, 15), 'slam', { gain: 0.7 });

  // 1: 0 Lucia 1 ke 2 saath 3 koi 4 dukaan 5 loot 6 lo. 7 Mission 8 ka 9 intezaar 10 mat 11 karna, 12 robbery 13 to 14 ghoomte 15 ghoomte 16 bhi 17 shuru 18 ho 19 jaati 20 hai. 21
  seq(1, '#1 · DUKAAN LOOTO', [['rob', 0, 0.7], ['robguns', 4, 0.7], ['vault', 8, 0.9], ['rifle', 13, 0.9]], (t) => {
    if (t > wt(1, 8) && t < wt(1, 13)) chip(CX, 560, 'MISSION KA WAIT? NAHI', { col: P.chai, s: app(t, wt(1, 8)), size: 38, dark: true });
    if (t > wt(1, 15)) stamp(t, wt(1, 15), 'KAHIN BHI!', CX, 640, P.chilli, 84, -0.06);
  });
  cue(wt(1, 15), 'slam', { gain: 0.6 });

  // 2: 0 wanted 1 level 2 6 3 star 4 tak 5 pahunchao. 6 Police 7 ko 8 mask 9 aur 10 gaadi 11 yaad 12 rahegi, 13 to 14 chhupkar 15 dono 16 badal 17 lo. 18
  seq(2, '#2 · WANTED LEVEL', [['police', 0, 0.9], ['chase', 7, 0.9], ['boat', 15, 0.8]], (t) => {
    for (let k = 0; k < 6; k++) {                     // six stars light up one by one on "6 star"
      const a = wt(2, 3) + k * 0.11, s = app(t, a, 0.2), x = CX - 5 * 70 + k * 140, y = 520;
      ctx.save(); ctx.translate(x, y); ctx.scale(0.6 + 0.4 * s, 0.6 + 0.4 * s); ctx.beginPath();
      for (let j = 0; j < 10; j++) { const r = j % 2 ? 24 : 56, an = -Math.PI / 2 + (j * Math.PI) / 5; ctx.lineTo(Math.cos(an) * r, Math.sin(an) * r); }
      ctx.closePath(); ctx.fillStyle = s > 0 ? '#FFFFFF' : 'rgba(14,10,8,.55)'; ctx.strokeStyle = 'rgba(14,10,8,.9)'; ctx.lineWidth = 7; ctx.fill(); ctx.stroke(); ctx.restore();
    }
    const gone = t > wt(2, 17);
    if (t > wt(2, 9)) chip(CX - 170, 680, gone ? 'MASK ✗' : 'MASK', { col: gone ? P.green : P.chilli, s: app(t, wt(2, 9)), size: 44, dark: true });
    if (t > wt(2, 11)) chip(CX + 170, 680, gone ? 'GAADI ✗' : 'GAADI', { col: gone ? P.green : P.chilli, s: app(t, wt(2, 11)), size: 44, dark: true });
    if (gone) stamp(t, wt(2, 17), 'BADLO!', CX, 820, P.green, 80, -0.06);
  });
  for (let k = 0; k < 6; k++) cue(wt(2, 3) + k * 0.11, 'tock', { gain: 0.25 });
  cue(wt(2, 9), 'pop', { gain: 0.45 }); cue(wt(2, 11), 'pop', { gain: 0.45 }); cue(wt(2, 17), 'slam', { gain: 0.6 });

  // 3: 0 Jason 1 gaadi 2 chala 3 raha 4 ho, 5 to 6 bagal 7 mein 8 baithi 9 Lucia 10 pe 11 switch 12 karo 13 aur 14 uski 15 feed 16 scroll 17 karo. 18
  seq(3, '#3 · JASON ⇄ LUCIA', [['drive', 0, 0.6], ['feed', 10, 0.9]], (t) => {
    if (t > wt(3, 12)) stamp(t, wt(3, 12), 'SWITCH!', CX, 640, G.NEON2, 84, 0.06);
  });
  cue(wt(3, 12), 'slam', { gain: 0.6 });

  // 4: 0 Grassrivers 1 ke 2 daldal 3 ki 4 taraf 5 niklo. 6 Game 7 mein 8 RDR 9 2 10 jaisi 11 wildlife 12 checklist 13 hai, 14 flamingo 15 se 16 shuru 17 karo. 18
  seq(4, '#4 · GRASSRIVERS', [['swamp', 0, 0.45], ['iguana', 7, 0.55], ['flamingo', 13, 0.6]], (t) => {
    const s = app(t, wt(4, 12)); if (s <= 0) return;
    ctx.save(); ctx.translate(CX, 640); ctx.scale(s, s); ctx.rotate(-0.03);
    ctx.fillStyle = 'rgba(246,231,207,.95)'; ctx.beginPath(); ctx.roundRect(-300, -150, 600, 300, 22); ctx.fill();
    K.txt(ctx, 'WILDLIFE CHECKLIST', 0, -98, { size: 40, color: P.roast });
    [['FLAMINGO', wt(4, 15)], ['???', 1e9], ['???', 1e9]].forEach(([name, a], r) => {
      const y = -30 + r * 62, on = t >= a; ctx.strokeStyle = P.roast; ctx.lineWidth = 5; ctx.strokeRect(-250, y - 20, 40, 40);
      if (on) { ctx.strokeStyle = P.kulhad; ctx.lineWidth = 9; ctx.beginPath(); ctx.moveTo(-244, y); ctx.lineTo(-232, y + 14); ctx.lineTo(-202, y - 22); ctx.stroke(); }
      K.txt(ctx, name, -180, y + 2, { size: 38, color: on ? P.kulhad : 'rgba(23,17,13,.55)', align: 'left' });
    });
    ctx.restore();
  });
  cue(wt(4, 12), 'pop', { gain: 0.45 }); cue(wt(4, 15), 'tock', { gain: 0.5 });

  // 5: 0 dirt 1 bike 2 uthao 3 aur 4 race 5 mein 6 utro. 7 Wheelie 8 maarte 9 hue 10 poori 11 gang 12 ko 13 peeche 14 chhod 15 do. 16
  seq(5, '#5 · DIRT BIKE RACE', [['bikes', 0, 0.6], ['bike', 8, 0.9]], (t) => {
    if (t > wt(5, 8)) stamp(t, wt(5, 8), 'WHEELIE!', CX, 640, G.SUN, 88, -0.07);
  });
  cue(wt(5, 8), 'slam', { gain: 0.6 });

  // 6 Tum 0 sabse 1 pehle 2 kya 3 karoge? 4 Comment 5 mein 6 number 7 likhkar 8 batao. 9
  seq(6, 'TUM KYA KAROGE?', [['couple', 0, 0.8]], (t) => {
    for (let k = 0; k < 5; k++) { const a = wt(6, 7) + k * 0.1; if (t > a) chip(CX - 2 * 150 + k * 150, 640, String(k + 1), { col: [P.chai, P.chilli, G.NEON2, P.green, G.SUN][k], s: app(t, a), size: 64, dark: true }); }
  });
  for (let k = 0; k < 5; k++) cue(wt(6, 7) + k * 0.1, 'pop', { gain: 0.35 });

  // 7 CODING SOUNDTRACK outro (every reel from 18 Nov): the song's intro under the shoutout, its drop as the voice ends.
  // Aur 0 jaate 1 jaate, 2 aaj 3 ka 4 coding 5 soundtrack: 6 mere 7 favourite 8 vichaar 9 ka 10 NORTHSIDE, 11 saath 12 mein 13
  // Eyepatch 14 aur 15 Abhin 16 Pandita. 17 vichaar 18 ki 19 kalam 20 aur 21 Eyepatch 22 ki 23 jazz 24 waali 25 beat. 26 Loop 27 ... karo. 36
  const OS = script.outro_song || {};
  M.image('cover', 'media/northside_square.jpg');
  seq(7, 'CODING SOUNDTRACK', [['neon', 0, 0.35], ['scuba', 19, 0.45], ['beach', 40, 0.8]], (t) => {
    const a = wt(7, 10), drop = Le(7), beat = t > drop ? 1 + 0.04 * Math.max(0, Math.sin((t - drop) * Math.PI * 2 * 2.4)) : 1;
    ctx.save(); ctx.translate(CX - 40, 600); ctx.scale(beat, beat); G.record(t, a, 'cover', 0, 0, 210); ctx.restore();
    if (t > wt(7, 12)) G.neonText(OS.title || 'NORTHSIDE', CX, 875, 84, G.NEON, app(t, wt(7, 12)));
    if (t > wt(7, 15)) K.txt(ctx, OS.artists || '', CX, 945, { size: 34, font: 'JBM', weight: 700, color: P.cream, alpha: Math.min(1, (t - wt(7, 15)) / 0.3) });
    if (t > wt(7, 25)) G.notes(t, CX - 40, 600, 1);
  });
  cue(wt(7, 12), 'pop', { gain: 0.4 });

  return { shots: S, cues: CUES.sort((a, b) => a.t - b.t) };
}
