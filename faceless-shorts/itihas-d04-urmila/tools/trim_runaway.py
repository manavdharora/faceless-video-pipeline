"""Cut runaway tails off TTS takes (models that don't emit end-of-speech keep mumbling or repeating until the token cap).
For each take: Whisper word timestamps, then pick the prefix of words whose text is closest to the script line
(character error on the joined prefix) and cut 0.25 s after that word. Writes trimmed copies to <out_dir>.
   ~/.faceless-shorts/venv/Scripts/python.exe tools/trim_runaway.py <proj>/<lang> <takes_dir> <out_dir> [--only-over SEC]"""
import json, re, sys, wave
from difflib import SequenceMatcher
from pathlib import Path
import numpy as np
from faster_whisper import WhisperModel

P, TD, OD = Path(sys.argv[1]), Path(sys.argv[2]), Path(sys.argv[3]); OD.mkdir(parents=True, exist_ok=True)
OVER = float(sys.argv[sys.argv.index('--only-over') + 1]) if '--only-over' in sys.argv else 0.0
S = json.loads((P / 'script.json').read_text(encoding='utf-8'))
norm = lambda s: re.sub(r'[\s\.,।?!:;"\'…-]+', '', s)
asr = WhisperModel('large-v3-turbo', device='cpu', compute_type='int8')
report = {}
for f in sorted(TD.glob('*_L*_t*.wav')):
    li = int(re.search(r'_L(\d+)_', f.name).group(1)); ref = norm(S['lines'][li]['text'])
    w = wave.open(str(f)); sr = w.getframerate(); x = np.frombuffer(w.readframes(w.getnframes()), np.int16); w.close()
    dur = len(x) / sr
    if dur <= OVER:
        (OD / f.name).write_bytes(f.read_bytes()); report[f.name] = {'dur': round(dur, 2), 'cut': None}; continue
    y = x.astype(np.float32) / 32768
    if sr != 16000:
        from scipy.signal import resample_poly
        y = resample_poly(y, 16000, sr).astype(np.float32)
    segs, _ = asr.transcribe(y, language=S.get('lang', 'hi'), word_timestamps=True, initial_prompt=S['lines'][li]['text'])
    words = [wd for s in segs for wd in s.words]
    best, cut, acc = 1e9, None, ''
    for wd in words:
        acc += wd.word; cer = 1 - SequenceMatcher(None, norm(acc), ref).ratio()
        if cer < best - 1e-9: best, cut = cer, wd.end
    end = min(dur, (cut or dur) + 0.25)
    out = wave.open(str(OD / f.name), 'wb'); out.setnchannels(1); out.setsampwidth(2); out.setframerate(sr)
    out.writeframes(x[: int(end * sr)].tobytes()); out.close()
    report[f.name] = {'dur': round(dur, 2), 'cut': round(end, 2), 'prefix_cer': round(best, 3), 'heard': ''.join(wd.word for wd in words)[:160]}
    print(f'{f.name}: {dur:.1f}s -> {end:.1f}s  cer {best:.2f}', flush=True)
(OD / '_trim.json').write_text(json.dumps(report, ensure_ascii=False, indent=1), encoding='utf-8')
