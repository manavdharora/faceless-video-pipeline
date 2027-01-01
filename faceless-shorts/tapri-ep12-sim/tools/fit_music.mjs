// Copied from lab C-engines/fit_music.mjs (huashu-motion arranger, MIT); path points at the lab copy of huashu-motion.
// Prototype: re-cut a music bed to a film's shape with huashu-motion's arranger (MIT), instead of mix.py's
// "cut from 0, loop by concatenation, fade at END". Usage:
//   node fit_music.mjs <track> <duration_s> <out.wav> [burst_s] [peak_s] [landing_s]
import { writeFileSync } from 'node:fs';
const HM = new URL('../../engines/huashu-motion/cli/lib/', import.meta.url);
const { analyzeFile, decode } = await import(new URL('beats.js', HM));
const { planTrack, renderTrack } = await import(new URL('track.js', HM));
const { arrangeLines } = await import(new URL('arrange.js', HM));
const [track, dur, out, burst, peak, landing] = process.argv.slice(2);
const D = +dur, music = {};
if (burst) music.burst = +burst; if (peak) music.peak = +peak; if (landing) music.landing = +landing;
const t0 = Date.now();
const an = analyzeFile(track), pcm = decode(track);
const plan = planTrack(an, { duration: D, film: { labels: {}, music }, pcm, arrange: 'auto' });
console.log(arrangeLines(an, plan).join('\n'));
const r = renderTrack(pcm, plan), L = r.L || r[0], R = r.R || r[1], n = L.length;
const b = Buffer.alloc(44 + n * 4); b.write('RIFF', 0); b.writeUInt32LE(36 + n * 4, 4); b.write('WAVEfmt ', 8); b.writeUInt32LE(16, 16);
b.writeUInt16LE(1, 20); b.writeUInt16LE(2, 22); b.writeUInt32LE(48000, 24); b.writeUInt32LE(192000, 28); b.writeUInt16LE(4, 32); b.writeUInt16LE(16, 34); b.write('data', 36); b.writeUInt32LE(n * 4, 40);
for (let i = 0; i < n; i++) { b.writeInt16LE(Math.max(-32767, Math.min(32767, Math.round(L[i] * 32767))), 44 + 4 * i); b.writeInt16LE(Math.max(-32767, Math.min(32767, Math.round(R[i] * 32767))), 46 + 4 * i); }
writeFileSync(out, b); console.log(`${out}  ${(n / 48000).toFixed(2)} s  (${((Date.now() - t0) / 1000).toFixed(1)} s to analyse + arrange + render)`);
