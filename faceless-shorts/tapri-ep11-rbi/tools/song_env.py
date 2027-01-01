"""Outro song envelope for the picture: 8 band levels + overall level per video frame (30 fps) of script "outro_song" file,
on the SONG's own clock (0 = file start). The scene maps film time t to song time drop + (t - end of the outro line), the same
alignment tools/mix.py uses (the drop lands as the voice ends), so the chalk equaliser and the beat pulses follow the real song
and re-time themselves with the voice.   python tools/song_env.py [proj]  -> data/outro_env.json"""
import json, sys
from pathlib import Path
import numpy as np
from scipy.io import wavfile
P = Path(sys.argv[1] if len(sys.argv) > 1 else '.'); S = json.loads((P / 'script.json').read_text(encoding='utf-8')); oc = S['outro_song']
sr, x = wavfile.read(P / oc['file']); x = x.astype(np.float32); x = x.mean(1) if x.ndim > 1 else x
fps = 30; hop = sr // fps; n = len(x) // hop; win = np.hanning(2048)
edges = [30, 90, 180, 350, 700, 1400, 2800, 5600, 12000]; f = np.fft.rfftfreq(2048, 1 / sr)
bands, lev = [], []
for i in range(n):
    c = i * hop + hop // 2; seg = x[max(0, c - 1024):c + 1024]
    if len(seg) < 2048: seg = np.pad(seg, (0, 2048 - len(seg)))
    sp = np.abs(np.fft.rfft(seg * win))
    bands.append([float(np.sqrt(np.mean(sp[(f >= a) & (f < b)] ** 2))) for a, b in zip(edges[:-1], edges[1:])]); lev.append(float(np.sqrt(np.mean(seg ** 2))))
B = np.array(bands); B = np.log10(B + 1e-6); lo, hi = np.percentile(B, 5, axis=0), np.percentile(B, 99, axis=0); B = np.clip((B - lo) / (hi - lo + 1e-9), 0, 1)
L = np.array(lev); L = np.clip(L / (np.percentile(L, 99) + 1e-9), 0, 1)
on = np.maximum(0, np.diff(np.concatenate([[0], B[:, 0] + B[:, 1]]))); on = np.clip(on / (np.percentile(on, 99) + 1e-9), 0, 1)   # low-end onsets = the kick
(P / 'data/outro_env.json').write_text(json.dumps({'fps': fps, 'drop': oc['drop'], 'file': oc['file'], 'bands': [[round(v, 2) for v in r] for r in B],
    'level': [round(float(v), 3) for v in L], 'kick': [round(float(v), 2) for v in on]}), encoding='utf-8')
print(f'data/outro_env.json: {n} frames ({n / fps:.1f} s), drop {oc["drop"]} s')
