"""Mouth levels for lip flap: narration loudness per video frame (30 fps), 0..1 -> data/mouth.json
   python tools/mouth.py ."""
import json, sys
from pathlib import Path
import numpy as np
from scipy.io import wavfile
P = Path(sys.argv[1] if len(sys.argv) > 1 else '.'); sr, x = wavfile.read(P / 'data/narration.wav')
x = x.astype(np.float32) / (32768 if x.dtype == np.int16 else 1); x = x.mean(1) if x.ndim > 1 else x
fps = 30; hop = sr // fps; n = len(x) // hop
r = np.array([np.sqrt(np.mean(x[i * hop:(i + 1) * hop] ** 2)) for i in range(n)])
r = r / (np.percentile(r[r > 0], 95) + 1e-9); r = np.clip(r, 0, 1)
r = np.convolve(r, [0.25, 0.5, 0.25], mode='same')                           # soften frame-to-frame jitter
(P / 'data/mouth.json').write_text(json.dumps({'fps': fps, 'v': [round(float(v), 3) for v in r]}), encoding='utf-8'); print(n, 'frames')
