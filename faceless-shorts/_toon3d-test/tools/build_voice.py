"""Join one voice's takes tightly (0.12 s gaps), polish to -16 LUFS, word times from Whisper -> data/voice_<V>.wav, data/lines_<V>.json   python3 tools/build_voice.py B"""
import json, sys, difflib, subprocess, re, numpy as np, soundfile as sf
from faster_whisper import WhisperModel
from scipy.signal import resample_poly
v = sys.argv[1]; S = json.load(open('data/script.json'))['lines']; m = WhisperModel('large-v3-turbo', device='cpu', compute_type='int8', cpu_threads=2); out = []; t = 0.12; L = []
GAP = [0.16, 0.14, 0.16, 0.22, 0]
for i, l in enumerate(S):
    x, sr = sf.read(f'takes/{v}{i}.wav', dtype='float32'); x = x.mean(1) if x.ndim > 1 else x; e = np.where(np.abs(x) > 0.012)[0]; x = x[max(0, e[0] - int(.02 * sr)):e[-1] + int(.07 * sr)]
    x = x / np.sqrt(np.mean(x[np.abs(x) > .01] ** 2)) * 0.12; f = int(.012 * sr); x[:f] *= np.linspace(0, 1, f); x[-f:] *= np.linspace(1, 0, f); d = len(x) / sr
    W = [w for s in m.transcribe(resample_poly(x, 16000, sr).astype(np.float32), language='hi', word_timestamps=True, beam_size=5)[0] for w in s.words]; T = l['text'].split(); heard = ''.join(w.word for w in W)
    if len(W) == len(T): ws = [{'w': a, 's': round(t + w.start, 3), 'e': round(t + w.end, 3)} for a, w in zip(T, W)]
    else:   # map by character share between the first and last heard word
        n = np.cumsum([0] + [len(a) for a in T]) / sum(map(len, T)); a0, a1 = W[0].start, W[-1].end; ws = [{'w': a, 's': round(t + a0 + n[k] * (a1 - a0), 3), 'e': round(t + a0 + n[k + 1] * (a1 - a0), 3)} for k, a in enumerate(T)]
    print(v, i, f'{d:.2f}s', 'words', len(W), len(T), '|', l['text'], '||', heard); L.append({**l, 'i': i, 'start': round(t, 3), 'end': round(t + d, 3), 'words': ws}); out += [np.zeros(int((t if i == 0 else GAP[i - 1]) * sr), np.float32), x]; t += d + GAP[i]
y = np.concatenate(out + [np.zeros(int(1.5 * sr), np.float32)]); sf.write(f'data/voice_{v}.wav', y, sr); json.dump({'duration': round(len(y) / sr, 3), 'voice': v, 'lines': L}, open(f'data/lines_{v}.json', 'w'), ensure_ascii=False, indent=1); print('total', len(y) / sr)
