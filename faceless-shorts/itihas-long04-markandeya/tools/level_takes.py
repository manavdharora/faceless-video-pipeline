"""Even out loudness line by line before pace_fix/assemble: picked/<lang>/seg_XX.wav is set to the same speech level (gated RMS -21 dBFS, soft limit at -1 dB).
   python3 tools/level_takes.py <lang>      (idempotent; the designed voices come out 10-15 dB apart)"""
import sys, glob, numpy as np, soundfile as sf
from pathlib import Path
P = Path(__file__).resolve().parents[1]; T = -21.0; g0 = []
for f in sorted(glob.glob(str(P / f'picked/{sys.argv[1]}/seg_*.wav'))):
    x, sr = sf.read(f); x = x.mean(1) if x.ndim > 1 else x; x = x - x.mean(); h = int(sr * 0.05)
    e = np.array([np.sqrt((x[i:i + h] ** 2).mean()) for i in range(0, max(1, len(x) - h), h)]); lv = np.sqrt((e[e > e.max() * 0.12] ** 2).mean())
    g = T - 20 * np.log10(lv + 1e-9); y = x * 10 ** (g / 20); c = 0.7; a = np.abs(y); y = np.where(a > c, np.sign(y) * (c + (0.89 - c) * np.tanh((a - c) / (0.89 - c))), y)
    sf.write(f, y, sr, subtype='PCM_16'); g0.append(g)
print(sys.argv[1], len(g0), 'lines, gain', f'{min(g0):+.1f} .. {max(g0):+.1f} dB')
