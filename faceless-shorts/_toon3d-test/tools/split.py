"""Cut one ElevenLabs take into the five lines (by its letter timings), pauses capped at 0.2 s.  python3 tools/split.py el_4_vx_ml2_fast C"""
import json, sys, numpy as np, soundfile as sf
n, v = sys.argv[1:3]; x, sr = sf.read(f'takes/{n}.wav', dtype='float32'); d = json.load(open(f'takes/{n}.json')); t = ''.join(d['characters']); a, b = d['character_start_times_seconds'], d['character_end_times_seconds']; p = 0; L = json.load(open('data/script.json'))['lines']; S = []
for l in L: i = t.index(l['text'], p); p = i + len(l['text']); S.append((a[i], b[p - 1]))
env = np.sqrt(np.convolve(x ** 2, np.ones(int(.01 * sr)) / int(.01 * sr), 'same'))
def quiet(t0, t1): i, j = int(max(0, t0) * sr), int(min(len(x) / sr, t1) * sr); return i + int(np.argmin(np.convolve(env[i:j], np.ones(400) / 400, 'same'))) if j > i else i
cuts = [0] + [quiet(S[k][1] - .15, S[k + 1][0] + .1) for k in range(len(S) - 1)] + [len(x)]
for k in range(len(S)):
    y = x[cuts[k]:cuts[k + 1]]; q = env[cuts[k]:cuts[k + 1]] < .008; keep = np.ones(len(y), bool); i = 0
    while i < len(y):
        if q[i]:
            j = i
            while j < len(y) and q[j]: j += 1
            if (j - i) > .22 * sr: h = int(.1 * sr); keep[i + h:j - h] = False
            i = j
        else: i += 1
    sf.write(f'takes/{v}{k}.wav', y[keep], sr); print(v, k, round(len(y) / sr, 2), '->', round(keep.sum() / sr, 2))
