// Model sheets for the epic 2D kit: index.html?sheet=cast&p=0 | expr&who=ravan | poses&who=ravan | sets | props
// Render with:  QS="&sheet=cast&p=0" node tools/capture.mjs frames sheets/cast0 "1.3"
import { PW, PH } from './core/puppet.js';
import * as E from './core/epic.js';
import * as S from './core/sets.js';
import * as X from './core/props2d.js';

const bg = (g) => { const gr = g.createLinearGradient(0, 0, 0, PH); gr.addColorStop(0, '#EADBC0'); gr.addColorStop(1, '#C9B08A'); g.fillStyle = gr; g.fillRect(0, 0, PW, PH); };
const label = (g, text, x, y, size = 30) => { g.save(); g.font = `700 ${size}px Cinzel`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#3A2414'; g.fillText(text, x, y); g.restore(); };
const title = (g, text) => { g.save(); g.fillStyle = '#24160F'; g.fillRect(0, 0, PW, 90); g.font = '700 40px Cinzel'; g.fillStyle = '#FFE08A'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, PW / 2, 47); g.restore(); };
const EXPRS = ['neutral', 'smile', 'smirk', 'angry', 'determined', 'sad', 'calm', 'fear', 'shock', 'laugh', 'talk', 'blink'];
let OFF = null;

export function drawSheet(g, kind, q, t) {
  g.setTransform(1, 0, 0, 1, 0, 0); bg(g);
  if (kind === 'cast') {
    const names = Object.keys(E.CAST), p = +(q.get('p') || 0), page = names.slice(p * 9, p * 9 + 9);
    title(g, `ITIHAS UNTOLD · CAST ${p + 1}/${Math.ceil(names.length / 9)}`);
    page.forEach((n, i) => { const cx = 180 + (i % 3) * 360, cy = 90 + Math.floor(i / 3) * 610, D = E.CAST[n];
      g.save(); g.beginPath(); g.rect(cx - 180, cy, 360, 610); g.clip(); g.fillStyle = 'rgba(60,36,20,0.18)'; g.fillRect(cx - 170, cy + 520, 340, 4);
      E.char(g, cx - 10, cy + 520, 0.72 / Math.max(1, (D.h || 1) * 0.9), { who: n, t, pose: E.POSES.stand }); g.restore();
      label(g, D.name, cx, cy + 566, D.name.length > 16 ? 22 : 28); });
  } else if (kind === 'expr') {
    const who = q.get('who') || 'ravan'; title(g, `${E.CAST[who].name.toUpperCase()} · EXPRESSIONS`);
    EXPRS.forEach((ex, i) => { const cx = 180 + (i % 3) * 360, cy = 100 + Math.floor(i / 3) * 450;
      g.save(); g.beginPath(); g.rect(cx - 175, cy, 350, 440); g.clip(); g.fillStyle = 'rgba(255,255,255,0.25)'; g.fillRect(cx - 175, cy, 350, 440);
      const s = 1.55 / (E.CAST[who].h || 1); E.char(g, cx - 70, cy + 250 + 481 * 1.55, s, { who, t, pose: { ...E.POSES.stand, expr: ex === 'talk' || ex === 'blink' ? 'neutral' : ex, blink: ex === 'blink' ? 1 : 0 }, talk: ex === 'talk' ? 1 : 0 }); g.restore();
      label(g, ex.toUpperCase(), cx, cy + 415, 26); });
  } else if (kind === 'poses') {
    const who = q.get('who') || 'ravan', names = Object.keys(E.POSES); title(g, `${E.CAST[who].name.toUpperCase()} · POSES`);
    names.forEach((n, i) => { const cx = 135 + (i % 4) * 270, cy = 100 + Math.floor(i / 4) * 455;
      g.save(); g.beginPath(); g.rect(cx - 135, cy, 270, 455); g.clip(); E.char(g, cx - 10, cy + 400, 0.56 / (E.CAST[who].h || 1), { who, t, pose: E.POSES[n] }); g.restore();
      label(g, n.toUpperCase(), cx, cy + 430, 24); });
  } else if (kind === 'sets') {
    title(g, 'ITIHAS UNTOLD · SETS');
    if (!OFF) { OFF = document.createElement('canvas'); OFF.width = PW; OFF.height = PH; }
    const o = OFF.getContext('2d');
    S.SET_NAMES.forEach((n, i) => { o.setTransform(1, 0, 0, 1, 0, 0); S.back(o, n, t); S.front(o, n, t);
      const x = 20 + (i % 4) * 262, y = 110 + Math.floor(i / 4) * 900; g.drawImage(OFF, x, y, 252, 448); g.strokeStyle = '#24160F'; g.lineWidth = 3; g.strokeRect(x, y, 252, 448); label(g, n.toUpperCase(), x + 126, y + 480, 26); });
  } else if (kind === 'bench') {                                     // a typical busy frame, for timing (and a style sample)
    const set = q.get('set') || 'lanka'; S.back(g, set, t);
    E.char(g, 330, 1330, 1.15, { who: 'ravan', t, pose: E.POSES.talk, talk: 1 }); E.char(g, 780, 1330, 1.12, { who: 'rama', face: -1, t, pose: E.POSES.bless });
    S.front(g, set, t);
  } else if (kind === 'props') {
    title(g, 'ITIHAS UNTOLD · PROPS');
    X.vimana(g, 540, 420, 1.0, t); label(g, 'VIMANA (PUSHPAKA)', 540, 620);
    X.deer(g, 300, 1000, 1.2, t); label(g, 'GOLDEN DEER', 300, 1060);
    X.diya(g, 820, 960, 2, t); label(g, 'DIYA', 820, 1060);
    X.scroll(g, 540, 1300, 1.0, 1, 'An example line\nfrom the text', {}); label(g, 'SCROLL CARD', 540, 1460);
    X.arrow(g, 120, 1640, 960, 1640, 0.7); label(g, 'ARROW', 540, 1720);
    X.book(g, 900, 1600, 0.5, 'VALMIKI', 'RAMAYANA');
  }
}
