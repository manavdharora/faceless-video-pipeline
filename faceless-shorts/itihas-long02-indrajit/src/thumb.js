// Thumbnail (editor plan B, concept 1): Indrajit chest-up right, angry, purple shimmer on the bow arm; the fire left of
// centre; night grove; "HIS ONLY / WEAKNESS" top-left (ONLY in fire orange); small gold VALMIKI seal bottom-left.
import * as A from './art.js';
import * as E from './engine.js';
import { POSES } from './core/cast.js';
export function drawThumb(lang, t = 1.3) {
  const g = E.sg; g.setTransform(1, 0, 0, 1, 0, 0);
  A.grove(g, t, { fire: 1 }); g.fillStyle = 'rgba(6,4,14,0.35)'; g.fillRect(0, 0, 1920, 1080);
  A.glow(g, 1500, 700, 900, '242,118,46', 0.35);
  A.altar(g, 820, 1010, 1.45, t);
  A.glow(g, 1450, 420, 520, '150,70,190', 0.45); g.save(); g.translate(1430, 2020); A.ch(g, 'indrajit', 0, 0, 2.9, t, { face: -1, pose: { ...POSES.stand, armN: [0.6, 1.2], expr: 'angry', head: -0.05 } }); g.restore();
   A.embers(g, t, 90);
  Object.assign(E.look, { bloom: 0.7, thr: 0.7, vig: 1.2, chroma: 0.0018 }); E.render(t);
}
export function thumbText(o, lang) {
  const hi = lang === 'hi'; o.save(); o.textBaseline = 'top'; o.shadowColor = 'rgba(0,0,0,0.85)'; o.shadowBlur = 30; o.shadowOffsetY = 6;
  const g1 = o.createLinearGradient(0, 0, 900, 0); g1.addColorStop(0, 'rgba(6,4,12,0.75)'); g1.addColorStop(1, 'rgba(6,4,12,0)'); o.fillStyle = g1; o.fillRect(0, 0, 1100, 560);
  if (hi) { o.font = '400 200px "Rozha One"'; o.fillStyle = '#F2762E'; o.fillText('इकलौती', 70, 40); o.fillStyle = '#F6E7C8'; o.fillText('कमज़ोरी', 70, 270); }
  else { o.font = '400 190px "Rozha One"'; o.fillStyle = '#F6E7C8'; o.fillText('HIS ', 70, 50); const w = o.measureText('HIS ').width; o.fillStyle = '#F2762E'; o.fillText('ONLY', 70 + w, 50); o.fillStyle = '#F6E7C8'; o.fillText('WEAKNESS', 70, 250); }
  o.shadowBlur = 0; o.translate(150, 920); o.strokeStyle = '#F0B83A'; o.lineWidth = 6; o.beginPath(); o.arc(0, 0, 96, 0, Math.PI * 2); o.stroke(); o.lineWidth = 2; o.beginPath(); o.arc(0, 0, 82, 0, Math.PI * 2); o.stroke();
  o.fillStyle = '#F0B83A'; o.font = `600 ${hi ? 40 : 34}px Mukta`; o.textAlign = 'center'; o.textBaseline = 'middle'; o.fillText(hi ? 'वाल्मीकि' : 'VALMIKI', 0, 4); o.restore();
}
