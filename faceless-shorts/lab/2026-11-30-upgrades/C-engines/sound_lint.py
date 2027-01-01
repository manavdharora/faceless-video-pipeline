"""Prototype sound lint for our cues.json (ideas from sarpstar/cinecode references/sound.md §2.10 and §5, MIT).
  python3 sound_lint.py <project_dir> [<lang>]
Reports: (1) where each SFX's PEAK lands vs its cue time (mix.py places the file's START on the cue),
(2) designed-sound budget: whooshes per 30 s (cinecode: <= 2), risers per 30 s (<= 1), hard impacts in total (~5 structural),
(3) the same sound twice in a row within 1.5 s. Read-only."""
import json, sys, collections
from pathlib import Path
import numpy as np
from scipy.io import wavfile
P = Path(sys.argv[1]); lang = sys.argv[2] if len(sys.argv) > 2 else None
cj = json.loads(((P / lang / 'data' if lang else P / 'data') / 'cues.json').read_text())
cues, D = cj['cues'], cj['duration']
def peak(t):
    f = next((d / 'audio/sfx' / f'{t}.wav' for d in (P, P.parent) if (d / 'audio/sfx' / f'{t}.wav').exists()), None)
    if not f: return None
    sr, x = wavfile.read(f); x = x.astype(float); x = x.mean(1) if x.ndim > 1 else x
    w = int(sr * 0.02); e = np.sqrt(np.convolve(x ** 2, np.ones(w) / w, 'same')); return np.argmax(e) / sr
pk = {t: peak(t) for t in {c['type'] for c in cues}}
late = [(c['t'], c['type'], pk[c['type']]) for c in cues if pk.get(c['type']) and pk[c['type']] > 0.1]
print(f'# {P.name} {lang or ""}: {len(cues)} cues over {D:.1f} s')
print('peak sync (cinecode: the peak sits on the picture event; whoosh peaks 2-3 frames BEFORE the move lands):')
for t, k, p in late: print(f'  {t:7.2f}s {k:8s} peak lands at {t + p:6.2f}s  (+{p:.2f}s = {p * 30:.0f} frames late)')
n = collections.Counter(c['type'] for c in cues)
per30 = lambda k: sum(n[x] for x in k) / D * 30
print(f"budget: whoosh-like {per30(['whoosh','swoosh','swipe','slide','zip']):.1f}/30s (<= 2) · risers {per30(['riser']):.1f}/30s (<= 1) · impacts {sum(n[x] for x in ['slam','boom','braam','thud'])} (~5 structural, softer elsewhere)")
rep = [(a['t'], a['type']) for a, b in zip(cues, cues[1:]) if a['type'] == b['type'] and b['t'] - a['t'] < 1.5 and a['type'] != 'media']
print(f'repeats within 1.5 s: {len(rep)} {rep[:8]}')
