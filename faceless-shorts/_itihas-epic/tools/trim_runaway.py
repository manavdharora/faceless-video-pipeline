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
    best, cut, acc, nxt = 1e9, None, '', None
    for k, wd in enumerate(words):
        acc += wd.word; cer = 1 - SequenceMatcher(None, norm(acc), ref).ratio()
        if cer < best - 1e-9: best, cut, nxt = cer, wd.end, (words[k + 1].start if k + 1 < len(words) else None)
    # 27 Nov 2026: a fixed +0.25 s cut landed inside the next (runaway) word and chopped lines mid-syllable (Day 5 HI L1, L5).
    # Cut at the quietest 60 ms between the last matched word and the next word (max +0.8 s); Whisper word ends run early, so
    # never before cut + 0.08 s.
    if cut is None: end = dur
    else:
        a0, a1 = cut + 0.08, min(dur, cut + 0.8, (nxt - 0.02) if nxt else dur)
        h = int(0.01 * 16000); env = np.array([np.sqrt(np.mean(y[i:i + h] ** 2)) for i in range(0, len(y) - h, h)])
        med = float(np.median(env[env > 0.01])) if (env > 0.01).any() else 0.05
        i0, i1 = int(a0 * 100), min(len(env), max(int(a0 * 100) + 1, int(a1 * 100)))
        seg = env[i0:i1]
        if not len(seg): end = min(dur, cut + 0.25)
        else:
            thr = max(0.08 * med, float(seg.min()) * 1.5); q = np.where(seg < thr)[0]
            if len(q):                                                   # first quiet run after the word: cut in its middle
                r0 = q[0]; r1 = r0
                while r1 + 1 < len(seg) and seg[r1 + 1] < thr: r1 += 1
                end = min(dur, (i0 + (r0 + r1) / 2) / 100)
            else: end = min(dur, (i0 + int(np.argmin(seg))) / 100)
    xc = x[: int(end * sr)].astype(np.float32); fo = min(len(xc) // 4, int(0.03 * sr)); xc[len(xc) - fo:] *= np.linspace(1, 0, fo)   # 30 ms fade at the cut
    out = wave.open(str(OD / f.name), 'wb'); out.setnchannels(1); out.setsampwidth(2); out.setframerate(sr)
    out.writeframes(xc.astype(np.int16).tobytes()); out.close()
    report[f.name] = {'dur': round(dur, 2), 'cut': round(end, 2), 'prefix_cer': round(best, 3), 'heard': ''.join(wd.word for wd in words)[:160]}
    print(f'{f.name}: {dur:.1f}s -> {end:.1f}s  cer {best:.2f}', flush=True)
(OD / '_trim.json').write_text(json.dumps(report, ensure_ascii=False, indent=1), encoding='utf-8')
