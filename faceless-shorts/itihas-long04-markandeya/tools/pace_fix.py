"""Even out the narration pace: picked/<lang>/seg_XX.wav -> paced/<lang>/seg_XX.wav
   python tools/pace_fix.py <lang>            (demucs env: numpy, soundfile; ffmpeg)
1. Long pauses INSIDE a line (> 0.34 s) are shortened to 0.28 s (TTS often stalls mid-sentence; reads as dragging).
2. Articulation rate = characters / speaking time (pauses > 0.12 s excluded). Lines more than 8% off the narrator's
   median are time-stretched (ffmpeg atempo, pitch preserved) to within 5% of it; stretch limited to 0.82-1.22.
The Ravana line (spk != narrator) is left as performed. Writes data/pace_<lang>.json."""
import os, json, re, subprocess, sys
from pathlib import Path
import numpy as np, soundfile as sf

FFMPEG = os.environ.get("FFMPEG", "ffmpeg")  # on PATH after setup/cloud-setup.sh
P = Path(__file__).resolve().parents[1]; lang = sys.argv[1]
segs = json.loads((P / f'data/scene_{lang}.json').read_text(encoding='utf-8'))['segments']
src, dst = P / f'picked/{lang}', P / f'paced/{lang}'; dst.mkdir(parents=True, exist_ok=True)
HOP = 0.01

def env(x, sr, thr=0.02):
    h = int(sr * HOP); return np.array([np.abs(x[i:i + h]).max() for i in range(0, len(x), h)]) > thr
def gaps(e, min_s):                                     # (start, end) frame indices of silences inside the voiced span
    on = np.where(e)[0]
    if not len(on): return [], 0, 0
    a, b = on[0], on[-1]; out, k = [], a
    while k <= b:
        if not e[k]:
            j = k
            while j <= b and not e[j]: j += 1
            if (j - k) * HOP >= min_s: out.append((k, j))
            k = j
        else: k += 1
    return out, a, b
def artic(x, sr, text):
    e = env(x, sr); g, a, b = gaps(e, 0.12)
    talk = (b - a) * HOP - sum((j - k) * HOP for k, j in g)
    return len(re.sub(r'[\W_]', '', text)) / max(talk, 0.3)

def shorten_pauses(x, sr, longest=0.34, keep=0.28):
    e = env(x, sr); g, a, b = gaps(e, longest); h = int(sr * HOP); xf = int(sr * 0.02)
    if not g: return x, 0.0
    out, pos, cut = [], 0, 0.0
    for k, j in g:
        s0, s1 = k * h, j * h; half = int(keep * sr / 2)
        a1, b1 = s0 + half, s1 - half                    # keep half of `keep` at each edge, drop the middle (25 Dec 2026: this used to drop only `keep` s and leave the rest)
        out.append(x[pos:a1]); pos = b1; cut += (s1 - s0 - 2 * half) / sr
    out.append(x[pos:])
    y = out[0]
    for seg in out[1:]:                                  # tiny crossfades at the joins (the joins are in silence anyway)
        n = min(xf, len(y), len(seg)); w = np.linspace(0, 1, n)
        y = np.concatenate([y[:-n], y[-n:] * (1 - w) + seg[:n] * w, seg[n:]]) if n else np.concatenate([y, seg])
    return y, cut

def atempo(x, sr, f):
    tmp_in, tmp_out = dst / '_in.wav', dst / '_out.wav'; sf.write(tmp_in, x, sr)
    subprocess.run([FFMPEG, '-v', 'error', '-y', '-i', str(tmp_in), '-af', f'atempo={f:.4f}', str(tmp_out)], check=True)
    y, _ = sf.read(tmp_out, dtype='float32'); tmp_in.unlink(); tmp_out.unlink(); return y

clips = []
for i, s in enumerate(segs):
    x, sr = sf.read(src / f'seg_{i:02d}.wav', dtype='float32'); x = x if x.ndim == 1 else x.mean(1)
    clips.append((x, sr))
narr = [i for i, s in enumerate(segs) if s['spk'] == 'narrator']
y0 = {i: shorten_pauses(clips[i][0], clips[i][1]) for i in narr}
rates = {i: artic(y0[i][0], clips[i][1], segs[i]['text']) for i in narr}
MED = float(np.median(list(rates.values())))
log = []
for i, s in enumerate(segs):
    x, sr = clips[i]
    if s['spk'] != 'narrator':
        sf.write(dst / f'seg_{i:02d}.wav', x, sr); continue
    y, cut = y0[i]; r = rates[i]; dev = r / MED - 1; f = 1.0
    if abs(dev) > 0.08:
        target = MED * float(np.clip(r / MED, 0.95, 1.05))
        f = float(np.clip(target / r, 0.85, 1.0 if len(s['text'].split()) <= 6 else 1.15)); y = atempo(y, sr, f) if abs(f - 1) > 0.01 else y   # short lines are reveals: never hurried
    sf.write(dst / f'seg_{i:02d}.wav', y, sr)
    log.append({'i': i, 'rate': round(r, 2), 'dev_pct': round(dev * 100), 'pause_cut_s': round(cut, 2), 'tempo': round(f, 3),
                'sec_before': round(len(x) / sr, 2), 'sec_after': round(len(y) / sr, 2)})
    if abs(dev) > 0.08 or cut > 0.1: print(f'{i:3d} {dev * 100:+4.0f}%  pauses -{cut:.2f}s  tempo x{f:.2f}  {len(x) / sr:.1f}s -> {len(y) / sr:.1f}s  {s["text"][:50]}')
(P / f'data/pace_{lang}.json').write_text(json.dumps({'median_chars_per_s': round(MED, 2), 'lines': log}, ensure_ascii=False, indent=1), encoding='utf-8')
after = [artic(sf.read(dst / f'seg_{i:02d}.wav', dtype='float32')[0], sr, segs[i]['text']) / MED - 1 for i in narr]
print(f'{lang}: median {MED:.2f} chars/s; spread before {np.percentile([rates[i] / MED - 1 for i in narr], [5, 95]).round(2)}, after {np.percentile(after, [5, 95]).round(2)}')
