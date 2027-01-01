// Tapri bhaiya, the presenter: the epic 2D rig drawn into an offscreen canvas that the 3D world shows behind the counter.
// Poses follow the script (line "pose", eased with poseAt), a beat gesture lands on every *key word, the mouth follows the voice.
import * as E from './epic.js';
import { poseAt, clamp } from './puppet.js';
export const PC = document.createElement('canvas'); PC.width = 900; PC.height = 1400;
const g = PC.getContext('2d');
let KEYS = [], BEATS = [], MOUTH = null;
export function setup({ script, lines, mouth, beats, extra = [] }) {
  MOUTH = mouth;
  KEYS = script.lines.map((ln, i) => [i === 0 ? 0 : lines.lines[i].start - 0.2, E.POSES[ln.pose] || E.POSES.explain]);
  for (const [t0, name] of extra) KEYS.push([t0, E.POSES[name]]);
  KEYS.sort((a, b) => a[0] - b[0]);
  BEATS = beats.map((t0) => ({ type: 'beat', t0: t0 - 0.06 }));
}
export function draw(t) {
  g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, PC.width, PC.height);
  const v = MOUTH ? MOUTH.v[Math.min(MOUTH.v.length - 1, Math.max(0, Math.round(t * MOUTH.fps)))] || 0 : 0;
  const near = BEATS.filter((b) => t - b.t0 > 0 && t - b.t0 < 0.5);
  E.char(g, 430, 1110, 1.62, { who: 'bhaiya', t, pose: poseAt(t, KEYS, { dur: 0.42 }), gesture: near, mouth: clamp((v - 0.1) * 1.5) });
}
