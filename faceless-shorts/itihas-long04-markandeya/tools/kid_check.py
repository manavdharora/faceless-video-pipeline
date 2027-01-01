"""Compare the child takes: words read back, length, pitch, pitch match between his two speeches.   python3 tools/kid_check.py <lang>"""
import glob, json, sys, numpy as np, soundfile as sf, pyworld as pw
from pathlib import Path
from scipy.signal import resample_poly
from faster_whisper import WhisperModel
P = Path(__file__).resolve().parents[1]; l = sys.argv[1]; m = WhisperModel('large-v3-turbo', device='cpu', compute_type='int8')
for i, s in enumerate(json.loads((P / f'data/scene_{l}.json').read_text(encoding='utf-8'))['segments']):
    if s['spk'] != 'child': continue
    print(f'\n{l} {i} SCRIPT', s['text'])
    for f in sorted(glob.glob(str(P / f'takes*/{l}/seg_{i:02d}_kid*.wav'))):
        x, sr = sf.read(f); y = resample_poly(x, 16000, sr).astype(np.float32); f0, _ = pw.harvest(y.astype(np.float64), 16000, f0_floor=80, f0_ceil=600); v = f0[f0 > 0]
        print(Path(f).stem[7:], f'{len(x) / sr:.1f}s f0 {np.median(v):.0f} ({np.percentile(v, 10):.0f}-{np.percentile(v, 90):.0f})', ' '.join(t.text.strip() for t in m.transcribe(y, language=l)[0]), flush=True)
