// EXAMPLE shot list for the epic 2D kit. Copy the template folder for a new episode, then replace the scenes below.
// One shot list serves both languages: shots are placed on line keys (L) and caption-word anchors (W).
// Pattern per scene:  S.back(set) -> characters (E.char) -> S.front(set); a camK camera on every scene (zoom 1.08-1.95,
// close-up >= 1.35 on the beat); board/cite overlays in `over` (max 2 text levels); cues for the mix.
import * as K from './core/puppet.js';
import * as E from './core/epic.js';
import * as S from './core/sets.js';
import * as X from './core/props2d.js';
const { PW, FLOOR, PAL, clamp, eio, lerp } = K;

export function buildShots({ lines, words, script, lang }) {
  const tx = (o) => (typeof o === 'string' ? o : o[lang]);
  const LI = (key) => { const i = lines.lines.findIndex((l) => l.key === key); if (i < 0) throw new Error('no line ' + key); return i; };
  const L = (key, off = 0) => lines.lines[LI(key)].start + off, Le = (key) => lines.lines[LI(key)].end;
  const W = (key, pre, which = 's') => {                             // time of the caption word starting with `pre` in line `key`
    const i = LI(key), p = tx(pre).toLowerCase(), ws = words.filter((w) => w.line === i);
    const caps = script.lines[i].caps.replace(/\|/g, ' ').split(/\s+/).filter(Boolean).map((c) => c.replace(/[*^]/g, '').toLowerCase().replace(/[^a-z0-9']/g, ''));
    const j = caps.findIndex((c) => c.startsWith(p)); if (j < 0) throw new Error(`word "${p}" not in line ${key}`);
    return ws[Math.min(j, ws.length - 1)][which];
  };
  const talking = (key, t) => (t > L(key) && t < Le(key) ? 1 : 0);   // mouth flaps while a line plays (dialogue)
  const kin = (t, a, d = 0.4) => clamp((t - a) / d);
  const B = (g, t, text, a, o = {}) => K.board(g, PW / 2, tx(text), { k: kin(t, a), t, size: 46, ...o });
  const C = (g, t, text, a) => K.cite(g, tx(text), { k: kin(t, a, 0.35), size: 30 });
  const shots = [], cues = [], cue = (t, type, o = {}) => cues.push({ t: +Math.max(0, t).toFixed(3), type, ...o });
  const series = script.series || 'VALMIKI CHECK';
  const badge = (g) => {
    g.save(); g.font = '600 22px Cinzel'; g.letterSpacing = '3px'; g.textAlign = 'center'; g.textBaseline = 'middle';
    const w = g.measureText(series).width + 44; g.fillStyle = 'rgba(30,15,6,0.78)'; g.beginPath(); g.roundRect(PW / 2 - w / 2, 1832, w, 40, 20); g.fill();
    g.strokeStyle = PAL.goldDk; g.lineWidth = 1.5; g.stroke(); g.fillStyle = PAL.brassHi; g.fillText(series, PW / 2, 1853); g.restore();
  };
  const shot = (id, at, draw, o = {}) => { const ov = o.over; shots.push({ id, at, draw, ...o, over: (g, lt, d, t) => { if (ov) ov(g, lt, d, t); badge(g); } }); };

  // ================= example 1: Lanka court, Ravan speaks, Mandodari reacts =================
  {
    const key = script.lines[0].key, a = L(key);
    shot('e1', a, (g, lt, d, t) => {
      S.back(g, 'lanka', t);
      E.char(g, 360, FLOOR, 1.15, { who: 'ravan', t, pose: K.poseAt(t, [[a, E.POSES.stand], [a + 1.2, E.POSES.talk]]), talk: talking(key, t) });
      E.char(g, 780, FLOOR, 1.1, { who: 'mandodari', face: -1, t, pose: K.poseAt(t, [[a, E.POSES.stand], [a + 2.5, E.POSES.sad]]) });
      S.front(g, 'lanka', t);
    }, { note: 'example: Lanka court', over: (g, lt, d, t) => B(g, t, { en: 'LANKA', hi: 'LANKA' }, a + 0.1) });
    shots[shots.length - 1].camK = [[a, 1.15, 540, 900], [a + 1.5, 1.45, 380, 800]];
  }
  // ================= example 2: Panchavati, Rama in light form =================
  if (script.lines[1]) {
    const key = script.lines[1].key, a = L(key);
    shot('e2', a, (g, lt, d, t) => {
      S.back(g, 'forest', t);
      E.char(g, 560, FLOOR, 1.15, { who: 'rama', t, pose: E.POSES.bless });
      S.front(g, 'forest', t);
    }, { xf: 0.01, note: 'example: forest, Rama (light form)' });
    shots[shots.length - 1].camK = [[a, 1.1, 540, 860], [a + 2, 1.4, 560, 760]];
  }
  return { shots, cues, cap: undefined };
}
