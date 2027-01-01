"""Join one take's lines -> data/voice.wav + data/lines.json (word times from ElevenLabs' own letter timings, carried through the pause cuts; loudness curve for lip movement).
python3 tools/build_voice.py 7 [--hear]   --hear also transcribes each line and measures pitch"""
import os, json, sys, re, numpy as np, soundfile as sf
seed = sys.argv[1]; LG = os.environ.get('LG', 'hi'); VO = os.environ.get('VOICE', ''); PF = '' if LG == 'hi' else LG + VO[:3] + '_'; SX = '' if LG == 'hi' else '_' + LG; D = json.load(open(LG + '/script.json')); S = D['lines']; J = json.load(open(f'takes/{PF}s{seed}.json')); t = ''.join(J['characters']); a, b = J['character_start_times_seconds'], J['character_end_times_seconds']
x, sr = sf.read(f'takes/{PF}s{seed}.wav', dtype='float32'); say = [l.get('say', l['text']).replace('«', '"').replace('»', '"') for l in S]; p = 0; SP = []
for s in say: i = t.index(s, p); p = i + len(s); SP.append((i, p))
env = np.sqrt(np.convolve(x ** 2, np.ones(int(.01 * sr)) / int(.01 * sr), 'same'))
def quiet(t0, t1): i, j = int(max(0, t0) * sr), int(min(len(x) / sr, t1) * sr); return i + int(np.argmin(np.convolve(env[i:j], np.ones(400) / 400, 'same'))) if j > i else i
cuts = [0] + [quiet(b[SP[k][1] - 1] - .15, a[SP[k + 1][0]] + .1) for k in range(len(S) - 1)] + [len(x)]
GAP = D.get('gaps') or [.2] * len(S); out = []; L = []; T = .1
for k, l in enumerate(S):
    c0 = cuts[k]; y = x[c0:cuts[k + 1]]; q = env[c0:cuts[k + 1]] < .008; keep = np.ones(len(y), bool); i = 0; cap = .36 if l['pace'] == 'slow' else .24
    w = np.where(np.abs(y) > .01)[0]; keep[:max(0, w[0] - int(.03 * sr))] = False; keep[w[-1] + int(.08 * sr):] = False
    while i < len(y):
        if q[i]:
            j = i
            while j < len(y) and q[j]: j += 1
            if j - i > cap * sr: h = int(cap / 2 * sr); keep[i + h:j - h] = False
            i = j
        else: i += 1
    cum = np.concatenate([[0], np.cumsum(keep)]) / sr; y = y[keep]; f = int(.008 * sr); y[:f] *= np.linspace(0, 1, f); y[-f:] *= np.linspace(1, 0, f); y = y / np.sqrt(np.mean(y[np.abs(y) > .01] ** 2)) * .12
    m = lambda s: T + float(cum[min(len(cum) - 1, max(0, int(s * sr) - c0))]); W = []; pos = SP[k][0]
    for ws, wt in zip(say[k].split(), l['text'].split()): i = t.index(ws, pos); pos = i + len(ws); W.append({'w': wt, 's': round(m(a[i]), 3), 'e': round(m(b[pos - 1]), 3)})
    L.append({**{q_: l[q_] for q_ in ('key', 'text', 'pace')}, 'i': k, 'start': round(T, 3), 'end': round(T + len(y) / sr, 3), 'words': W}); out += [np.zeros(int((T if k == 0 else GAP[k - 1]) * sr), np.float32), y]; T += len(y) / sr + GAP[k]
y = np.concatenate(out + [np.zeros(int(1.1 * sr), np.float32)]); sf.write(f'data/voice{SX}.wav', y, sr); n = int(sr / 30); E = [round(float(np.sqrt(np.mean(y[i * n:(i + 1) * n] ** 2)) / .2), 2) for i in range(len(y) // n)]
json.dump({'duration': round(len(y) / sr, 3), 'seed': seed, 'env': E, 'lines': L}, open(f'data/lines{SX}.json', 'w'), ensure_ascii=False, indent=0); print('total', round(len(y) / sr, 2))
if '--hear' in sys.argv:
    from faster_whisper import WhisperModel; from scipy.signal import resample_poly; import pyworld as pw
    M = WhisperModel('large-v3-turbo', device='cpu', compute_type='int8', cpu_threads=3); z = resample_poly(y, 16000, sr).astype(np.float32); N = lambda s: re.sub(r'[^\u0900-\u097fA-Za-z ]', '', s)
    for l in L:
        u = z[int(l['start'] * 16000):int(l['end'] * 16000) + 1600]; h = ''.join(s.text for s in M.transcribe(u, language=LG, beam_size=5)[0]); f, _ = pw.harvest(u.astype(np.float64), 16000, f0_floor=65, f0_ceil=450, frame_period=10); f = f[f > 0]
        miss = [w for w in N(l['text']).split() if w not in N(h).split()]; print(l['key'], f"{l['end'] - l['start']:.1f}s {np.median(f):.0f}Hz", 'DIFF ' + ' '.join(miss) if miss else 'same', '||', h, flush=True)
