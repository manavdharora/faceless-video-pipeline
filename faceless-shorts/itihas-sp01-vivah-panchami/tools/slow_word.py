"""Slow one rushed word inside a take (rushed_words.py FAIL), the Day 6 fix made repeatable (13 Dec 2026).
Finds the word with faster-whisper word timestamps, stretches it with atempo (pitch kept), 8 ms equal-power joins.
   python3 tools/slow_word.py <in.wav> <out.wav> <word-prefix> [factor=1.25]
<word-prefix> matches the start of the Whisper word (e.g. लक्ष्म also catches लक्ष्मन)."""
import subprocess, sys, tempfile
import numpy as np, soundfile as sf
from scipy.signal import resample_poly
from faster_whisper import WhisperModel
src, dst, key = sys.argv[1], sys.argv[2], sys.argv[3]; F = float(sys.argv[4]) if len(sys.argv) > 4 else 1.25
y, sr = sf.read(src, dtype='float32'); y = y if y.ndim == 1 else y.mean(1)
m = WhisperModel('mobiuslabsgmbh/faster-whisper-large-v3-turbo', device='cpu', compute_type='int8')
segs, _ = m.transcribe(resample_poly(y, 16000, sr).astype(np.float32), language='hi', word_timestamps=True, beam_size=5)
W = [w for s in segs for w in s.words]
hit = [w for w in W if w.word.strip().strip('.,!?।').startswith(key)]
if not hit: sys.exit(f'no word starting {key!r}: ' + ' '.join(w.word for w in W))
w = hit[0]; a, b = max(0, int((w.start - 0.02) * sr)), min(len(y), int((w.end + 0.02) * sr))
with tempfile.TemporaryDirectory() as d:
    sf.write(f'{d}/a.wav', y[a:b], sr)
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', f'{d}/a.wav', '-af', f'atempo={1 / F:.4f}', f'{d}/b.wav'], check=True)
    mid, _ = sf.read(f'{d}/b.wav', dtype='float32')
n = int(0.008 * sr); t = np.linspace(0, np.pi / 2, n)
def xf(A, B):                                         # overlap the join by 8 ms with an equal-power crossfade
    return np.concatenate([A[:-n], A[-n:] * np.cos(t) + B[:n] * np.sin(t), B[n:]])
out = xf(xf(y[:a], mid), y[b:])
sf.write(dst, out, sr)
print(f'{w.word.strip()} {w.start:.2f}-{w.end:.2f} s ({w.end - w.start:.2f} s) slowed {F}x -> {len(mid) / sr:.2f} s; {dst}')
