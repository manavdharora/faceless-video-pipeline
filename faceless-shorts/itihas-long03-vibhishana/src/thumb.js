// Thumbnail (packaging.md): the popular kick (Ravan mid-kick, left) vs Vibhishan (right, ochre, calm); Lanka throne room;
// big "NO KICK?" / "लात? कहाँ है?" top-left with a red cross over the kick; small gold VALMIKI seal bottom-left.
import * as A from './art.js';
import * as E from './engine.js';
import { POSES } from './core/cast.js';
import * as ST from './core/sets.js';

export function drawThumb(lang, t = 1.3) {
  const g = E.sg; g.setTransform(1, 0, 0, 1, 0, 0);
  ST.back(g, 'lanka', t);
  g.fillStyle = 'rgba(10,4,8,0.38)'; g.fillRect(0, 0, 1920, 1080);
  A.glow(g, 1450, 560, 700, '242,170,90', 0.35);
  g.save(); g.translate(1060, 1040); A.ch(g, 'ravan', 0, 0, 1.45, t, { pose: { ...POSES.angry, legN: [0.95, 0.15], lean: -0.08 } }); g.restore();
  g.save(); g.translate(1560, 1050); A.ch(g, 'vibhishana', 0, 0, 1.4, t, { face: -1, pose: { ...POSES.namaste, expr: 'calm' } }); g.restore();
  A.embers(g, t, 70);
  Object.assign(E.look, { bloom: 0.55, thr: 0.8, vig: 1.25, chroma: 0.0016 }); E.render(t);
}

const XC = [1270, 840];   // the kicking foot
export function thumbText(o, lang) {
  const hi = lang === 'hi'; o.save(); o.textBaseline = 'top'; o.shadowColor = 'rgba(0,0,0,0.85)'; o.shadowBlur = 30; o.shadowOffsetY = 6;
  const g1 = o.createLinearGradient(0, 0, 1000, 0); g1.addColorStop(0, 'rgba(6,4,12,0.78)'); g1.addColorStop(1, 'rgba(6,4,12,0)'); o.fillStyle = g1; o.fillRect(0, 0, 1150, 600);
  if (hi) { o.font = '400 210px "Rozha One"'; o.fillStyle = '#F6E7C8'; o.fillText('लात?', 70, 30); o.fillStyle = '#F2762E'; o.fillText('कहाँ है?', 70, 280); }
  else { o.font = '400 230px "Rozha One"'; o.fillStyle = '#F6E7C8'; o.fillText('NO', 70, 40); o.fillStyle = '#F2762E'; o.fillText('KICK?', 70, 280); }
  o.shadowBlur = 0;
  // red cross over Ravan's kicking leg
  o.strokeStyle = 'rgba(226,58,46,0.92)'; o.lineWidth = 26; o.lineCap = 'round';
  if (!globalThis.NOX) { o.beginPath(); o.moveTo(XC[0] - 120, XC[1] - 120); o.lineTo(XC[0] + 120, XC[1] + 120); o.moveTo(XC[0] + 120, XC[1] - 120); o.lineTo(XC[0] - 120, XC[1] + 120); o.stroke(); }
  // VALMIKI seal (same as long-form #2)
  o.translate(150, 920); o.strokeStyle = '#F0B83A'; o.lineWidth = 6; o.beginPath(); o.arc(0, 0, 96, 0, Math.PI * 2); o.stroke(); o.lineWidth = 2; o.beginPath(); o.arc(0, 0, 82, 0, Math.PI * 2); o.stroke();
  o.fillStyle = '#F0B83A'; o.font = `600 ${hi ? 40 : 34}px Mukta`; o.textAlign = 'center'; o.textBaseline = 'middle'; o.fillText(hi ? 'वाल्मीकि' : 'VALMIKI', 0, 4); o.restore();
}
