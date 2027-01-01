// Itihas Untold daily Shorts: Latin karaoke captions in the dark pit under the stage (both languages; Hindi in Latin Hinglish).
// script "caps": same word count as the spoken "text"; "|" splits chunks; *word = gold key word; ^word = red danger word.
// Caption words map 1:1, in order, onto the spoken line's timed words, so "Ravan" gets the time of "रावण".
import { PW, FLOOR, PAL, clamp } from './core/puppet.js';
let CH = [];
export function buildCaptions(script, lines, words) {
  CH = [];
  script.lines.forEach((ln, i) => {
    const ws = words.filter((w) => w.line === i); if (!ws.length) return;
    let n = 0;
    for (const c of (ln.caps || ln.text).split('|').map((s) => s.trim()).filter(Boolean)) {
      const cw = c.split(/\s+/).map((w) => { const t = ws[Math.min(n++, ws.length - 1)]; return { txt: w.replace(/[*^]/g, ''), key: w.includes('*'), red: w.includes('^'), s: t.s, e: t.e }; });
      CH.push({ line: i, s: cw[0].s - 0.06, words: cw });
    }
  });
  CH.forEach((c, k) => { const nx = CH[k + 1], le = lines.lines[c.line].end; c.e = nx ? (nx.line !== c.line && nx.s - le > 0.6 ? le + 0.3 : nx.s) : le + 0.5; });
  return CH;
}
export const captionList = () => CH.map((c) => ({ s: c.s, e: c.e, text: c.words.map((w) => w.txt).join(' ') }));
export function drawCaptions(g, t, { y = FLOOR + 96 + 150, size = 72, maxW = 980 } = {}) {
  const c = CH.find((x) => t >= x.s && t < x.e); if (!c) return;
  g.save(); g.font = `700 ${size}px Caladea`; g.letterSpacing = '0px'; g.textBaseline = 'middle'; g.textAlign = 'left';
  const sp = size * 0.32; c.words.forEach((w) => (w.w = g.measureText(w.txt).width));
  const tw = c.words.reduce((a, w) => a + w.w, 0) + sp * (c.words.length - 1), fit = Math.min(1, maxW / tw);
  g.translate(PW / 2, y); g.scale(fit, fit); g.globalAlpha = clamp((t - c.s) / 0.12);
  let x = -tw / 2;
  // Upgrade #1 (lab 30 Nov 2026): the active word changes COLOUR only (no scale), so a word never grows into its neighbours
  // ("InValmiki", "thehermitage"). The gap is 0.32em and every word keeps exactly its measured width; stroke 9 px (was 11).
  for (const w of c.words) {
    const said = t >= w.s, now = said && t < w.e + 0.04;
    const col = !said ? 'rgba(255,241,210,0.42)' : w.red ? '#FF7A55' : w.key ? PAL.brassHi : now ? '#FFFFFF' : PAL.cream;
    g.save(); g.translate(x, 0);
    g.lineJoin = 'round'; g.lineWidth = 9; g.strokeStyle = 'rgba(14,7,4,0.92)'; g.strokeText(w.txt, 0, 3);
    g.fillStyle = col; g.fillText(w.txt, 0, 0);
    if (now && (w.key || w.red)) { g.fillStyle = col; g.globalAlpha *= 0.85; g.fillRect(0, size * 0.5, w.w, 6); }
    g.restore(); x += w.w + sp;
  }
  g.restore();
}
