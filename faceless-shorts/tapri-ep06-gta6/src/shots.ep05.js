// Tech ki Tapri ep05: "GTA ka engine ek Table Tennis game se aaya" (RAGE: Rockstar Advanced Game Engine). Part 2 of GTA launch day.
// Our own drawings only (src/core/gta.js): no Rockstar logos, art or footage. Song cover = official release thumbnail (as ep03).
// Word indices follow the caption tokens of each line (script.json caps).
import { ctx, clamp } from './core/lib.js';
import { L, Le, lineWords } from './core/timing.js';
import * as K from './core/tapri.js';
import * as M from './core/media.js';
import * as G from './core/gta.js';
const { P } = K, { BX, BY, BW, BH, CX, k01, app, chip, stamp } = G;
const wt = (i, n) => { const ws = lineWords(i); return (ws[Math.min(n, ws.length - 1)] || { s: L(i) }).s; };

export function buildShots(script) {
  const S = [], CUES = [];
  const add = (o) => (S.push(o), o), cue = (t, type, o = {}) => CUES.push({ t: +Math.max(0, t).toFixed(3), type, ...o });
  const at = (i) => (i === 0 ? 0 : L(i) - 0.15);
  const scene = (i, note, fn, { board = true } = {}) => { add({ id: `S${i}`, at: at(i), note, draw(lt, d, t) { if (board) K.board(ctx, BX, BY, BW, BH); fn(t, lt, d); } }); if (i) cue(at(i), 'whoosh', { gain: 0.35 }); };

  // 0 THE TWIST: an ENGINE? card; a ping-pong table; the ball bounces off and lands in the engine
  // 0 Jis 1 engine 2 par 3 GTA 4 5 5 chalta .. 8 uski 9 shuruaat 10 ek 11 Table 12 Tennis 13 game
  M.clip('tt0', 'media/tt.mp4', { at: wt(0, 10) - 0.1, len: L(1) - wt(0, 10) + 0.8, from: 0 });
  scene(0, 'engine block glowing (GTA 5 ka engine?) -> ping-pong table slides in, ball bounces; ?! stamp', (t) => {
    const tt = K.ease(k01(t, wt(0, 10) - 0.1, 0.4));
    G.engine(CX, BY + 230 - tt * 60, 1.0 - tt * 0.25, t, { label: '?', glow: app(t, wt(0, 1)) });
    if (t < wt(0, 10)) chip(CX, BY + 430, 'GTA 5 ka ENGINE', { col: P.chai, s: app(t, wt(0, 3)), size: 36 });
    if (tt > 0) G.inBoard('tt0', { alpha: tt, dim: 0.15, credit: 'TABLE TENNIS (2006) · ROCKSTAR GAMES' });
    if (t > wt(0, 11)) stamp(t, wt(0, 11), 'TABLE TENNIS?!', CX, BY + 120, P.chilli, 56, -0.06);
  });
  // full-bleed opening (retention playbook): GTA V footage over the whole frame from frame 0, the Table Tennis rally on "Table Tennis",
  // and it stays full-bleed into line 1 until the 2006 game box is named.
  M.clip('g5open', 'media/gta5.mp4', { at: 0, len: Math.min(3, wt(0, 10)), from: 0 });
  S[S.length - 1].fullbleed = (t) => t < wt(0, 10) - 0.1
    ? { id: 'g5open', push: 0.08, head: 'GTA KA ENGINE', credit: 'GTA V · ROCKSTAR GAMES' }
    : { id: 'tt0', head: 'TABLE TENNIS?!', credit: 'TABLE TENNIS (2006) · ROCKSTAR GAMES' };
  cue(0.02, 'thud', { gain: 0.6 }); cue(wt(0, 11), 'slam', { gain: 0.7 }); for (let k = 0; k < 4; k++) cue(wt(0, 11) + 0.3 + k * 0.55, 'tock', { gain: 0.3 });

  // 1 TABLE TENNIS 2006: rail APRIL 2006; a generic game box "TABLE TENNIS · 2006"; table + rally
  // 0 Sach 1 mein 2 April 3 2006 .. 7 Rockstar 8 Games 9 Presents 10 Table 11 Tennis
  M.clip('tt1', 'media/tt.mp4', { at: at(1), len: at(2) - at(1) + 0.6, from: 2.5 });
  scene(1, 'Table Tennis trailer rally full board; rail APRIL 2006; our drawn game box "TABLE TENNIS (2006)"; rally on the table', (t) => {
    G.inBoard('tt1', { dim: 0.2, credit: 'TABLE TENNIS (2006) · ROCKSTAR GAMES' });
    G.rail(t, 0, [{ year: 'APR 2006', at: wt(1, 2), hot: true }]);
    const s = app(t, wt(1, 7)); if (s > 0) { ctx.save(); ctx.translate(BX + 230, BY + 330); ctx.scale(s, s); ctx.rotate(-0.06);
      ctx.fillStyle = '#1F6B4E'; ctx.beginPath(); ctx.roundRect(-130, -170, 260, 340, 16); ctx.fill(); ctx.strokeStyle = P.cream; ctx.lineWidth = 5; ctx.stroke();
      ctx.fillStyle = '#FFFFFF'; ctx.beginPath(); ctx.arc(0, -40, 34, 0, K.TAU); ctx.fill(); K.txt(ctx, 'TABLE', 0, 50, { size: 44, color: P.cream }); K.txt(ctx, 'TENNIS', 0, 100, { size: 44, color: P.cream }); K.txt(ctx, '2006', 0, 145, { size: 26, font: 'JBM', weight: 800, color: P.chai }); ctx.restore(); }
    if (t > wt(1, 7) + 0.5) K.txt(ctx, '"Rockstar Games Presents Table Tennis"', CX + 100, BY + 500, { size: 28, font: 'JBM', weight: 600, color: 'rgba(246,231,207,.85)', alpha: k01(t, wt(1, 7), 0.4) });
  });
  cue(wt(1, 2), 'pop', { gain: 0.5 }); cue(wt(1, 7), 'pop', { gain: 0.5 });
  S[S.length - 1].fullbleed = (t) => ({ id: 'tt1', a: 1 - k01(t, wt(1, 7) - 0.2, 0.45), head: 'APRIL 2006', credit: 'TABLE TENNIS (2006) · ROCKSTAR GAMES' });

  // 2 FIRST RAGE GAME: GAADI ✗ POLICE ✗ PING-PONG ✓; then the RAGE engine lights up: "1st GAME"
  // 0 Na 1 koi 2 gaadi 3 na 4 police 5 bas 6 ping-pong 7 lekin .. 12 engine 13 RAGE .. 16 pehla 17 game
  scene(2, 'chips GAADI x, POLICE x, PING-PONG check; RAGE engine block glows, 1st GAME stamp', (t) => {
    const rg = K.ease(k01(t, wt(2, 7) - 0.1, 0.4));
    if (rg < 1) { ctx.save(); ctx.globalAlpha = 1 - rg; [['GAADI', 2, false], ['POLICE', 4, false], ['PING-PONG', 6, true]].forEach(([lab, n, ok], j) => { const x = CX - 300 + j * 300, s = app(t, wt(2, n) - 0.05);
        chip(x, BY + 300, lab, { col: ok ? P.green : P.chilli, s, size: 40, dark: true }); if (s > 0.9) { if (ok) K.tick(ctx, x, BY + 400, 1, 1); else K.cross(ctx, x, BY + 400, 0.7); } }); ctx.restore(); }
    if (rg > 0) { ctx.save(); ctx.globalAlpha = rg; G.engine(CX, BY + 300, 1.15, t, { label: 'RAGE', glow: k01(t, wt(2, 13), 0.4) }); ctx.restore();
      if (t > wt(2, 16) - 0.1) stamp(t, wt(2, 16) - 0.1, 'PEHLA GAME', CX, BY + 500, P.chai, 52, -0.05); }
  });
  cue(wt(2, 2), 'pop', { gain: 0.4 }); cue(wt(2, 4), 'pop', { gain: 0.4 }); cue(wt(2, 6), 'tock', { gain: 0.5 }); cue(wt(2, 13), 'braam', { gain: 0.5 }); cue(wt(2, 16), 'thud', { gain: 0.6 });

  // 3 WHAT IS RAGE: the acronym expands letter by letter
  // 0 RAGE 1 yaani 2 Rockstar 3 Advanced 4 Game 5 Engine
  scene(3, 'R-A-G-E letters expand into Rockstar / Advanced / Game / Engine', (t) => {
    const words = ['ROCKSTAR', 'ADVANCED', 'GAME', 'ENGINE'];
    words.forEach((w, j) => { const y = BY + 130 + j * 110, s = app(t, wt(3, 0) + j * 0.05), e = K.ease(k01(t, wt(3, 2 + j) - 0.1, 0.3));
      if (s <= 0) return; ctx.save(); ctx.translate(BX + 200, y); ctx.scale(s, s); ctx.shadowColor = P.chai; ctx.shadowBlur = 18; K.txt(ctx, w[0], 0, 0, { size: 96, color: P.chai }); ctx.restore();
      if (e > 0) K.txt(ctx, w.slice(1), BX + 245, y + 4, { size: 70, color: P.cream, align: 'left', alpha: e }); });
  });
  for (let j = 0; j < 4; j++) cue(wt(3, 2 + j), 'tock', { gain: 0.45 });

  // 4 ONE ENGINE: RAGE in the middle, cards fan out on the words: GTA IV 2008, RDR 2010, GTA V 2013, RDR2 2018
  // 0 Phir 1 isi 2 engine 3 par 4 GTA 5 4 6 Red 7 Dead 8 Redemption 9 GTA 10 5 11 aur 12 Red 13 Dead 14 Redemption 15 2 16 bane
  [['gta4', 4], ['rdr', 6], ['gta5', 9], ['rdr2', 12]].forEach(([id, n]) => M.clip(id, `media/${id}.mp4`, { at: wt(4, n) - 0.1, len: at(5) - wt(4, n) + 0.6, from: 0 }));
  scene(4, 'RAGE engine centre; footage tiles (GTA IV, RDR, GTA V, RDR2) pop out; cards GTA IV 2008, RED DEAD 2010, GTA V 2013, RED DEAD 2 2018 pop out with connector lines', (t) => {
    const cards = [['GTA IV', '2008', 4, -235, -145], ['RED DEAD', '2010', 6, 235, -145], ['GTA V', '2013', 9, -235, 145], ['RED DEAD 2', '2018', 12, 235, 145]];
    cards.forEach(([a, y, n, dx, dy]) => { const s = app(t, wt(4, n) - 0.05); if (s <= 0) return; const x = CX + dx, yy = BY + 300 + dy;
      ctx.save(); ctx.strokeStyle = 'rgba(232,176,122,.6)'; ctx.lineWidth = 4; ctx.setLineDash([10, 8]); ctx.beginPath(); ctx.moveTo(CX, BY + 300); ctx.lineTo(CX + dx * s, BY + 300 + dy * s); ctx.stroke(); ctx.restore();
      const id = { 'GTA IV': 'gta4', 'RED DEAD': 'rdr', 'GTA V': 'gta5', 'RED DEAD 2': 'rdr2' }[a], tw = 380 * s, th = 214 * s;
      G.inBoard(id, { x: x - tw / 2, y: yy - th / 2, w: tw, h: th, r: 14, credit: '' }); ctx.save(); ctx.strokeStyle = P.chai; ctx.lineWidth = 4; ctx.beginPath(); ctx.roundRect(x - tw / 2, yy - th / 2, tw, th, 14); ctx.stroke(); ctx.restore();
      chip(x, yy + th / 2 - 4, a + ' · ' + y, { col: P.chai, s, size: 24, dark: true }); });
    G.engine(CX, BY + 300, 0.55, t, { label: 'RAGE', glow: 0.7 });
    K.txt(ctx, 'FOOTAGE: ROCKSTAR GAMES', BX + BW - 30, BY + BH - 22, { size: 18, font: 'JBM', weight: 600, color: 'rgba(246,231,207,.7)', align: 'right' });
  });
  [4, 6, 9, 12].forEach((n) => cue(wt(4, n), 'pop', { gain: 0.45 }));

  // 5 ~235M COPIES: counter rolls to 23.5 CRORE; GTA V card
  // 0 Akele 1 GTA 2 5 3 ki 4 lagbhag 5 23.5 6 crore 7 copies
  scene(5, 'GTA V card; counter rolls to 23.5 CRORE COPIES; source line', (t) => {
    chip(CX, BY + 110, 'AKELE GTA V', { col: P.cream, s: app(t, wt(5, 1)), size: 38 });
    G.counter(t, wt(5, 4), 1.1, 23.5, CX, BY + 300, { size: 150, fmt: (v) => v.toFixed(1), col: P.chai });
    if (t > wt(5, 6)) K.txt(ctx, 'CRORE COPIES', CX, BY + 420, { size: 54, color: P.cream, alpha: k01(t, wt(5, 6), 0.3) });
    K.txt(ctx, 'Take-Two · 30 Sep 2026 · ~235 million', CX, BY + BH - 30, { size: 22, font: 'JBM', weight: 500, color: 'rgba(246,231,207,.55)', alpha: k01(t, L(5) + 0.4, 0.4) });
  });
  cue(wt(5, 4), 'riser', { dur: 1.1, gain: 0.4 }); cue(wt(5, 6), 'slam', { gain: 0.6 });

  // 6 GTA 6 TONIGHT: RAGE 2006 -> 2026 bar; GTA 6 card glowing, plugged into the engine
  // 0 Aur 1 aaj 2 raat 3 aane 4 wala 5 GTA 6 6 7 Wo .. 10 engine .. 12 naya 13 roop
  M.clip('g6', 'media/g6.mp4', { at: at(6), len: at(7) - at(6) + 0.6, from: 0 });
  scene(6, 'GTA 6 trailer behind; neon GTA 6 · AAJ RAAT; RAGE engine; cable to GTA 6; bar 2006 -> 2026 "20 SAAL"', (t) => {
    G.inBoard('g6', { dim: 0.4, credit: 'GTA VI TRAILER 1 · ROCKSTAR GAMES' });
    G.engine(BX + 230, BY + 330, 0.8, t, { label: 'RAGE', glow: 0.5 });
    G.neonText('GTA 6', BX + 700, BY + 300, 110, G.NEON, app(t, wt(6, 5)));
    if (t > wt(6, 1)) K.txt(ctx, 'AAJ RAAT', BX + 700, BY + 390, { size: 40, color: G.NEON2, alpha: k01(t, wt(6, 1), 0.3) });
    const k = K.ease(k01(t, wt(6, 9), 0.5)); if (k > 0) { ctx.save(); ctx.strokeStyle = P.chai; ctx.lineWidth = 8; ctx.shadowColor = P.chai; ctx.shadowBlur = 16; ctx.beginPath(); ctx.moveTo(BX + 345, BY + 330); ctx.lineTo(BX + 345 + 230 * k, BY + 310); ctx.stroke(); ctx.restore(); }
    if (t > wt(6, 12)) { chip(CX, BY + 510, 'RAGE · 2006 → 2026', { col: P.chai, s: app(t, wt(6, 12)), size: 34 }); }
  });
  cue(wt(6, 5), 'braam', { gain: 0.5 }); cue(wt(6, 12), 'sparkle', { gain: 0.6 });

  // 7 SOUNDTRACK PT 2: NORTHSIDE cover spinning; vichaar × EYEPATCH × Abhin Pandita; PART 2; JAZZ + ORCHESTRA; TEZ; LOOP
  // 0 Aur .. 3 soundtrack 4 part 5 2 6 vichaar 7 Eyepatch .. 9 Abhin 10 Pandita .. 12 NORTHSIDE 13 Phir 14 se 15 Eyepatch .. 19 naya 20 rang 21 jazz .. 23 orchestra .. 29 tez 30 Loop
  M.image('cover', 'media/northside_square.jpg');
  scene(7, 'NORTHSIDE cover spinning as a record; CODING SOUNDTRACK · PART 2; vichaar × EYEPATCH × Abhin Pandita; NAYA RANG; JAZZ + ORCHESTRA; TEZ; LOOP', (t) => {
    G.record(t, L(7), 'cover', 300, BY + 300, 200);
    G.notes(t, 300, BY + 300, k01(t, wt(7, 21), 0.4));
    const tx = 760;
    chip(tx, BY + 70, 'SOUNDTRACK · PART 2', { col: P.chai, s: app(t, wt(7, 3)), size: 28 });
    if (t > wt(7, 6)) K.txt(ctx, 'vichaar × EYEPATCH', tx, BY + 150, { size: 42, color: P.cream, alpha: k01(t, wt(7, 6), 0.25) });
    if (t > wt(7, 9)) K.txt(ctx, '× Abhin Pandita', tx, BY + 200, { size: 36, color: P.cream, alpha: k01(t, wt(7, 9), 0.25) });
    if (t > wt(7, 12) - 0.1) { const s = app(t, wt(7, 12) - 0.1); ctx.save(); ctx.translate(tx, BY + 270); ctx.scale(s, s); ctx.shadowColor = G.NEON2; ctx.shadowBlur = 22; K.txt(ctx, 'NORTHSIDE', 0, 0, { size: 60, color: G.NEON2 }); ctx.restore(); }
    if (t > wt(7, 19)) chip(tx, BY + 360, 'NAYA RANG', { col: G.SUN, s: app(t, wt(7, 19)), size: 30, dark: true });
    if (t > wt(7, 21) - 0.1) chip(tx, BY + 435, 'JAZZ + ORCHESTRA', { col: G.NEON2, s: app(t, wt(7, 21) - 0.1), size: 30, dark: true });
    if (t > wt(7, 29) - 0.1) chip(tx, BY + 510, 'TEZ ⚡', { col: G.NEON, s: app(t, wt(7, 29) - 0.1), size: 30, dark: true });
    if (t > wt(7, 30)) { const s4 = app(t, wt(7, 30), 0.25); ctx.save(); ctx.translate(300, BY + 545); ctx.scale(s4, s4); ctx.rotate(t * 3); ctx.strokeStyle = P.green; ctx.lineWidth = 7; ctx.beginPath(); ctx.arc(0, 0, 22, 0.3, K.TAU - 0.5); ctx.stroke(); ctx.restore(); K.txt(ctx, 'LOOP', 370, BY + 547, { size: 30, font: 'JBM', weight: 800, color: P.green }); }
    if (t > wt(7, 12)) K.txt(ctx, 'VVVV Vol. 2 · Mass Appeal', 300, BY + 510, { size: 22, font: 'JBM', weight: 600, color: 'rgba(246,231,207,.7)', alpha: k01(t, wt(7, 12), 0.4) });
  });
  cue(L(7) + 0.05, 'whoosh', { gain: 0.3 }); cue(L(7) + 0.6, 'tock', { gain: 0.5 }); cue(wt(7, 6), 'pop', { gain: 0.5 }); cue(wt(7, 12), 'thud', { gain: 0.6 });
  cue(wt(7, 21), 'sparkle', { gain: 0.5 }); cue(wt(7, 29), 'pop', { gain: 0.5 }); cue(wt(7, 30), 'pop', { gain: 0.4 });

  // 8 COMMENT: "Rockstar ka Table Tennis khela hai?" HAAN / NA chips; comment box types HAAN
  // 0 Kya 1 tumne 2 kabhi 3 Rockstar 4 ka 5 Table 6 Tennis 7 khela 8 hai 9 Comment 10 mein 11 haan 12 ya 13 na 14 likhkar 15 batao
  scene(8, '"Table Tennis khela hai?" headline; HAAN / NA chips; comment box types HAAN; GTA week sign-off', (t) => {
    const hs = app(t, wt(8, 0)); if (hs > 0) { ctx.save(); ctx.translate(CX, BY + 120); ctx.scale(hs, hs); K.txt(ctx, 'TABLE TENNIS khela hai?', 0, 0, { size: 60, color: P.chai }); ctx.restore(); }
    chip(CX - 170, BY + 290, 'HAAN', { col: P.green, s: app(t, wt(8, 11) - 0.05), size: 54, dark: true });
    chip(CX + 170, BY + 290, 'NA', { col: P.chilli, s: app(t, wt(8, 13) - 0.05), size: 54, dark: true });
    G.commentBox(t, wt(8, 9), wt(8, 14), 'HAAN', BY + 470);
  });
  cue(wt(8, 11), 'pop', { gain: 0.5 }); cue(wt(8, 13), 'pop', { gain: 0.5 }); for (let k = 0; k < 4; k++) cue(wt(8, 14) + k * 0.1, 'tock', { gain: 0.3 });

  return { shots: S, cues: CUES };
}
