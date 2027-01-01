// Tech ki Tapri captions: Hinglish karaoke in Baloo 2. One chunk at a time (script "caps", "|" splits chunks, "*" = key word).
// The caption words map 1:1, in order, onto the spoken line's words (script "text"), so every word gets its own timing even
// when the caption shows "UPI" and the voice read "यूपीआई". Spoken words: cream. Coming up: dim. Key words: chai once spoken.
// LAB (2026-11-30, #1): the spoken word is marked by COLOUR only (no scale), so every word keeps its measured width and the 0.28em
// gaps can never be swallowed (the old 1.08x pop merged neighbours). Key words take the one accent; the current word is full chalk white.
import { ctx, clamp } from './lib.js';
import { T, lineWords } from './timing.js';

export const CAP = { y: 1010, size: 66, maxW: 960, lang: 'hi', until: 0 };
let caps = [];

export function buildCaptions(script) {
  caps = [];
  script.lines.forEach((ln, i) => {
    const ws = lineWords(i); if (!ws.length) return;
    const chunks = (ln.caps || ln.text).split('|').map((s) => s.trim()).filter(Boolean);
    let n = 0;
    for (const c of chunks) {
      const words = c.split(/\s+/).map((w) => { const t = ws[Math.min(n++, ws.length - 1)]; return { txt: w.replace(/[*^]/g, ''), hi: /[*^]/.test(w), s: t.s, e: t.e }; });
      caps.push({ line: i, s: words[0].s - 0.06, words });
    }
  });
  caps.forEach((c, k) => { const nx = caps[k + 1], lineEnd = T.lines[c.line].end; c.e = nx ? (nx.line !== c.line && nx.s - lineEnd > 0.6 ? lineEnd + 0.3 : nx.s) : T.lines[c.line].end + 0.4; });
  return caps;
}
export const captionList = () => caps;

export function drawCaption(t) {
  if (CAP.until && t > CAP.until) return;
  const c = caps.find((c) => t >= c.s && t < c.e); if (!c) return;
  const sp = CAP.size * 0.28;
  ctx.save(); ctx.font = `800 ${CAP.size}px Baloo`; ctx.textBaseline = 'middle'; ctx.textAlign = 'left';
  c.words.forEach((w) => (w.w = ctx.measureText(w.txt).width));
  const tw = c.words.reduce((a, w) => a + w.w, 0) + sp * (c.words.length - 1), fit = Math.min(1, CAP.maxW / tw);
  ctx.translate(540, CAP.y); ctx.scale(fit, fit);
  ctx.globalAlpha = clamp((t - c.s) / 0.12);
  let x = -tw / 2;
  for (const w of c.words) {
    const said = t >= w.s, now = t >= w.s && t < w.e + 0.04, k = now ? clamp((t - w.s) / 0.08) : 0;
    const col = !said ? 'rgba(246,231,207,0.42)' : w.hi ? '#E08A55' : now ? '#FFFFFF' : '#E9DFCC';
    ctx.save(); ctx.translate(x + w.w / 2, 0);
    ctx.lineJoin = 'round'; ctx.lineWidth = 10; ctx.strokeStyle = 'rgba(14,10,8,0.85)'; ctx.strokeText(w.txt, -w.w / 2, 4);
    ctx.shadowColor = 'rgba(0,0,0,0.6)'; ctx.shadowBlur = 14; ctx.fillStyle = col; ctx.fillText(w.txt, -w.w / 2, 0);
    if (now && w.hi) { ctx.shadowBlur = 0; ctx.fillStyle = 'rgba(224,138,85,0.9)'; ctx.fillRect(-w.w / 2, CAP.size * 0.5, w.w * k, 6); }
    ctx.restore(); x += w.w + sp;
  }
  ctx.restore();
}
