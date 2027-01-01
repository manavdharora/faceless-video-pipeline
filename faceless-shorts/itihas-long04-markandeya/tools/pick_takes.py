"""Pick the best Kaggle take per segment -> picked/<lang>/seg_XX.wav (input for assemble.py).
   python tools/pick_takes.py <lang> <kaggle_out_dir>      (faceless venv: faster-whisper, pyworld, scipy)
Score = read-back character error x2 + runaway penalty + pitch score (jumps / spikes far above the voice's median).
Writes data/picks_<lang>.json; lines with CER > 0.15 on every take are listed for a re-render."""
import json, re, sys, glob, shutil, unicodedata
from pathlib import Path
import numpy as np
from scipy.io import wavfile
from scipy.signal import resample_poly
from faster_whisper import WhisperModel
import pyworld as pw

P = Path(__file__).resolve().parents[1]; lang, srcs = sys.argv[1], [Path(a) for a in sys.argv[2:]]
import os
FORCE = {int(a): f"_{b}.wav" for a, b in (kv.split(":") for kv in os.environ.get("FORCE", "").split(",") if kv)}   # FORCE="1:t0,33:t1" overrides a pick after listening/reading
segs = json.loads((P / f'data/scene_{lang}.json').read_text(encoding='utf-8'))['segments']
dst = P / f'picked/{lang}'; dst.mkdir(parents=True, exist_ok=True)

def norm(s):
    s = unicodedata.normalize('NFC', s.lower()).replace('़', '')
    return re.sub(r"[\W_]+", '', s)
def cer(h, r):
    h, r = norm(h), norm(r); d = list(range(len(r) + 1))
    for i in range(1, len(h) + 1):
        p, d[0] = d[0], i
        for j in range(1, len(r) + 1): p, d[j] = d[j], min(d[j] + 1, d[j - 1] + 1, p + (h[i - 1] != r[j - 1]))
    return d[-1] / max(1, len(r))
def load(p):
    sr, x = wavfile.read(p); x = x.astype(np.float32) / (32768 if x.dtype == np.int16 else 1)
    return (x.mean(1) if x.ndim > 1 else x), sr

def tail_trim(x, sr, thr=0.02, gap=0.22, burst=0.9):
    """drop a short burst of babble after the last real pause at the end of a take"""
    hop = int(sr * 0.01); e = np.array([np.abs(x[i:i + hop]).max() for i in range(0, len(x), hop)]) > thr
    on = np.where(e)[0]
    if not len(on): return x
    end = on[-1]; j = end
    while j > 0 and e[j]: j -= 1                         # start of the last voiced run
    k = j
    while k > 0 and not e[k]: k -= 1                     # end of the run before it
    if (j - k) * 0.01 >= gap and (end - j) * 0.01 <= burst and k > 0: return x[:(k + 8) * hop]
    return x
takes = {}
for i in range(len(segs)):
    for p in sorted(q for src in srcs for q in glob.glob(str(src / f'seg_{i:02d}_t*.wav'))):
        x, sr = load(p); y = resample_poly(x, 16000, sr).astype(np.float32)
        f0, _ = pw.harvest(y.astype(np.float64), 16000, f0_floor=60, f0_ceil=450, frame_period=10)
        takes.setdefault(i, []).append((p, x, sr, y, f0))
med = {}
for spk in {s['spk'] for s in segs}:
    v = [f[f > 0] for i, t in takes.items() if segs[i]["spk"] == spk for *_, f in t]; med[spk] = float(np.median(np.concatenate(v))) if v else 100.0
def speech_sec(x, sr):
    nz = np.where(np.abs(x) > 0.01)[0]; return (nz[-1] - nz[0]) / sr if len(nz) else len(x) / sr
RATE = float(np.median([speech_sec(x, sr) / len(segs[i]['text'].split()) for i, t in takes.items() for _, x, sr, _, _ in t]))
print('median pitch', {k: round(v) for k, v in med.items()}, f'median pace {60 / RATE:.0f} wpm')

picks, redo = [], []
class _Lazy:
    m = None
    def transcribe(self, *a, **k):
        if _Lazy.m is None: _Lazy.m = WhisperModel('large-v3-turbo', device=os.environ.get('WHISPER_DEVICE', 'cpu'), compute_type='int8_float16' if os.environ.get('WHISPER_DEVICE') == 'cuda' else 'int8')
        return _Lazy.m.transcribe(*a, **k)
asr = _Lazy()
CF = P / f'data/asr_cache_{lang}.json'; cache = json.loads(CF.read_text(encoding='utf-8')) if CF.exists() else {}
KG = P / f'data/asr_kaggle_{lang}.json'; kag = json.loads(KG.read_text(encoding='utf-8')) if KG.exists() else {}   # GPU read-back by filename (Kaggle itihas-asr)
for i, s in enumerate(segs):
    best = None
    for p, x, sr, y, f0 in takes.get(i, []):
        key = f'{Path(p).parent.parent.parent.name}/{Path(p).name}:{len(x)}'
        if key not in cache and Path(p).name in kag: cache[key] = kag[Path(p).name]
        if key not in cache: cache[key] = ' '.join(t.text for t in asr.transcribe(y, language=lang)[0]); CF.write_text(json.dumps(cache, ensure_ascii=False), encoding='utf-8')
        heard = cache[key]
        c = cer(heard, s['text']); sec = len(x) / sr; words = len(s['text'].split())
        runaway = max(0.0, sec - (words * (0.62 if lang == 'en' else 0.55) + 2.0)) * 0.5
        rate = speech_sec(x, sr) / words; pace = max(0.0, abs(np.log(rate / RATE)) - 0.2) * 1.5
        v = f0[f0 > 0]; st = 12 * np.log2(v / med[s['spk']]) if len(v) > 10 else np.zeros(1)
        pitch = float(np.mean(np.abs(np.diff(st)) > 4) * 5 + np.mean(st > 6) * 6)
        sc = {'i': i, 'take': Path(p).name, 'path': p, 'cer': round(c, 3), 'sec': round(sec, 2), 'pitch': round(pitch, 3),
              'pace': round(pace, 3), 'score': round(c * 6 + runaway + pitch + pace, 3), 'heard': heard.strip()}
        if FORCE.get(i) and FORCE[i] in sc["take"]: sc["forced"] = True; best = sc; continue
        if best is None or (not best.get("forced") and sc["score"] < best["score"]): best = sc
    if best is None: print(i, 'no takes yet'); continue
    picks.append(best)
    x, sr = load(best['path']); x = tail_trim(x, sr) if (best['cer'] > 0.15 and len(norm(best['heard'])) > len(norm(s['text']))) else x; best['trimmed_sec'] = round(len(x) / sr, 2)
    wavfile.write(dst / f'seg_{i:02d}.wav', sr, (np.clip(x, -1, 1) * 32767).astype(np.int16))
    flag = '  <-- REDO' if best['cer'] > 0.15 else ''
    if flag: redo.append(i)
    print(i, best['take'], 'cer', best['cer'], 'pitch', best['pitch'], best['sec'], 's', flag, flush=True)
(P / f'data/picks_{lang}.json').write_text(json.dumps({'picks': picks, 'redo': redo}, ensure_ascii=False, indent=1), encoding='utf-8')
print(f'{lang}: mean CER {np.mean([p["cer"] for p in picks]):.3f}, redo {redo}')
