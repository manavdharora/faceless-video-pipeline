"""UTMOS naturalness (predicted 1-5 MOS; UTMOS22 strong, tarepan/SpeechMOS via torch.hub, local, CPU).
   python3 tools/utmos.py takes <takes_dir>      -> <takes_dir>/_utmos.json  {file: score}  (cached by size)
   python3 tools/utmos.py lines <proj>/<lang> [narration_raw.wav] [lines.json]
                                                                              -> per-line scores of the assembled narration (+ mean)
Trained on English listening tests: on Hindi it judges acoustic naturalness (smoothness, artifacts, prosody), not accent."""
import json, sys
from pathlib import Path
import numpy as np, soundfile as sf, torch
from scipy.signal import resample_poly
torch.set_num_threads(8)
_LOCAL = next((d for d in (Path(__import__('os').path.expanduser('~/ai/speechmos')), Path.home() / 'ai/speechmos') if (d / 'hubconf.py').exists()), None)   # cloud: git clone (github archive URLs are blocked)
M = (torch.hub.load(str(_LOCAL), 'utmos22_strong', source='local', trust_repo=True) if _LOCAL else torch.hub.load('tarepan/SpeechMOS:v1.2.0', 'utmos22_strong', trust_repo=True, verbose=False)); M.eval()
def score(x, sr):
    x = x.mean(1) if x.ndim > 1 else x
    y = resample_poly(x.astype(np.float32), 16000, sr).astype(np.float32)
    with torch.no_grad(): return round(float(M(torch.from_numpy(y)[None], 16000)), 3)
mode = sys.argv[1]
if mode == 'takes':
    D = Path(sys.argv[2]); C = D / '_utmos.json'; cache = json.loads(C.read_text()) if C.exists() else {}
    for p in sorted(D.glob('*_L*_t*.wav')):
        k = f'{p.name}:{p.stat().st_size}'
        if k not in cache: x, sr = sf.read(p, dtype='float32'); cache[k] = score(x, sr); print(p.name, cache[k], flush=True)
    C.write_text(json.dumps(cache, indent=0))
else:
    P = Path(sys.argv[2]); wav = P / 'data' / (sys.argv[3] if len(sys.argv) > 3 else 'narration_raw.wav'); lj = P / 'data' / (sys.argv[4] if len(sys.argv) > 4 else 'lines.json')
    x, sr = sf.read(wav, dtype='float32'); L = json.loads(lj.read_text(encoding='utf-8'))['lines']
    sc = [score(x[int(l['start'] * sr):int(l['end'] * sr)], sr) for l in L]
    print(f'{P.name} {wav.name}: ' + ' '.join(f'L{i} {s:.2f}' for i, s in enumerate(sc)) + f'  | mean {np.mean(sc):.2f} min {min(sc):.2f}')
