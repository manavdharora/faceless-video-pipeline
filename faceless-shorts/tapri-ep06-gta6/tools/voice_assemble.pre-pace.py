"""Build the real narration from Kaggle takes: pick the best take per line, space lines at Shorts pacing, run the voice
post chain, write data/narration.wav + data/lines.json.
   python tools/voice_assemble.py . <takes_dir>      (faceless venv: faster-whisper, scipy; ffmpeg on PATH)
Picking: Whisper read-back (character error vs the script, Devanagari or mixed caption spelling, whichever is closer)
x2 + a pitch-jump score (sudden jumps / far-off notes). Post chain: high-pass, warmth, de-mud, presence, air, de-ess,
gentle compression (tools/voice_chain.txt overrides it)."""
import json, re, subprocess, sys, glob
from pathlib import Path
import numpy as np
from scipy.io import wavfile
from scipy.signal import resample_poly
from faster_whisper import WhisperModel
import pyworld as pw

P = Path(sys.argv[1]); TD = Path(sys.argv[2]); S = json.loads((P / 'script.json').read_text(encoding='utf-8'))
LEAD, GAP, TAIL = 0.1, 0.12, 4.2          # tight Shorts pacing; ~3.4 s end card (END = last line + 0.8)
CHAIN = (P / 'tools/voice_chain.txt').read_text().strip() if (P / 'tools/voice_chain.txt').exists() else \
    'highpass=f=85,bass=g=1.5:f=120,equalizer=f=260:t=q:w=1.0:g=-3,equalizer=f=3500:t=q:w=1.2:g=3,treble=g=2:f=9000,deesser=i=0.35,acompressor=threshold=-20dB:ratio=3:attack=4:release=60:makeup=3,alimiter=limit=0.9'
norm = lambda s: re.sub(r"[\s\.,!?।'\"\-–:;*|]", '', s.lower())
def cer(a, b):
    a, b = norm(a), norm(b); dp = list(range(len(b) + 1))
    for i in range(1, len(a) + 1):
        prev, dp[0] = dp[0], i
        for j in range(1, len(b) + 1): prev, dp[j] = dp[j], min(dp[j] + 1, dp[j - 1] + 1, prev + (a[i - 1] != b[j - 1]))
    return dp[-1] / max(1, len(b))
def load(p):
    sr, x = wavfile.read(p); x = x.astype(np.float32) / (32768 if x.dtype == np.int16 else 1)
    return (x.mean(1) if x.ndim > 1 else x), sr
def f0_yin(y, sr=16000, fmin=70, fmax=400, hop=160, win=1024):
    out = []
    for s in range(0, len(y) - win, hop):
        f = y[s:s + win]
        if np.sqrt(np.mean(f ** 2)) < 0.01: continue
        d = np.array([np.sum((f[:win - t] - f[t:]) ** 2) for t in range(int(sr / fmax), int(sr / fmin))])
        cm = d / (np.cumsum(d) / np.arange(1, len(d) + 1) + 1e-9); i = np.argmin(cm)
        if cm[i] < 0.25: out.append(sr / (i + int(sr / fmax)))
    return np.array(out)
def pitch_bad(y16):
    f = f0_yin(y16)
    if len(f) < 10: return 1.0
    st = 12 * np.log2(f / np.median(f)); return float(np.mean(np.abs(np.diff(st)) > 4) * 5 + np.mean(np.abs(st) > 9) * 3)
def trim(x, sr, thr=0.012, pad=0.05):                       # cut silence at both ends
    idx = np.where(np.abs(x) > thr)[0]
    if not len(idx): return x
    a, b = max(0, idx[0] - int(pad * sr)), min(len(x), idx[-1] + int(pad * sr)); return x[a:b]

CEIL = float(S.get('pitch_ceiling_st', 5.0))              # semitones above the voice's normal pitch
def f0h(x, sr):
    f0, t = pw.harvest(x.astype(np.float64), sr, f0_floor=70, f0_ceil=500, frame_period=10); return f0
takes = {}
for li in range(len(S['lines'])):
    for p in sorted(glob.glob(str(TD / f'*_L{li}_t*.wav'))):
        x, sr = load(p); y16 = resample_poly(x, 16000, sr).astype(np.float32); takes.setdefault(li, []).append((p, x, sr, y16, f0h(y16, 16000)))
GMED = float(np.median(np.concatenate([f[f > 0] for v in takes.values() for *_, f in v])))
print(f'voice median pitch {GMED:.0f} Hz, ceiling +{CEIL} st = {GMED * 2 ** (CEIL / 12):.0f} Hz')
def pitch_score(f):
    v = f[f > 0]
    if len(v) < 10: return 1.0, 0.0
    st = 12 * np.log2(v / GMED); jumps = np.mean(np.abs(np.diff(st)) > 4); high = np.mean(st > CEIL); p95 = float(np.percentile(st, 95))
    return float(jumps * 5 + high * 8 + max(0.0, p95 - CEIL) * 0.3), p95
def ceiling(x, sr):
    """compress pitch above the ceiling (WORLD vocoder); only used on lines whose best take still goes high"""
    x64 = x.astype(np.float64); f0, t = pw.harvest(x64, sr, f0_floor=70, f0_ceil=500, frame_period=5)
    st = np.where(f0 > 0, 12 * np.log2(np.maximum(f0, 1) / GMED), 0); over = st > CEIL
    if over.mean() < 0.01: return x, 0.0
    st2 = np.where(over, CEIL + (st - CEIL) * 0.35, st); f02 = np.where(f0 > 0, GMED * 2 ** (st2 / 12), 0)
    sp = pw.cheaptrick(x64, f0, t, sr); ap = pw.d4c(x64, f0, t, sr)
    y = pw.synthesize(f02, sp, ap, sr, frame_period=5).astype(np.float32)[:len(x)]
    y = np.pad(y, (0, max(0, len(x) - len(y)))); y *= np.sqrt(np.mean(x ** 2)) / (np.sqrt(np.mean(y ** 2)) + 1e-9)
    # use the corrected audio only around the high spots (dilated 60 ms, 30 ms crossfades); keep the original take elsewhere
    m = np.repeat(over.astype(np.float32), int(sr * 0.005))[:len(x)]; m = np.pad(m, (0, max(0, len(x) - len(m))))
    k = int(sr * 0.06); m = np.convolve(m, np.ones(2 * k + 1), mode='same') > 0
    f = int(sr * 0.03); m = np.convolve(m.astype(np.float32), np.ones(f) / f, mode='same')
    return x * (1 - m) + y * m, float(over.mean())
asr = WhisperModel('large-v3-turbo', device='cpu', compute_type='int8'); picks, parts, sr0 = [], [], None
for li, ln in enumerate(S['lines']):
    best = None
    for p, x, sr, y16, f in takes[li]:
        heard = ' '.join(s_.text for s_ in asr.transcribe(y16, language='hi')[0])
        c = min(cer(heard, ln['text']), cer(heard, ln.get('caps', ln['text']).replace('|', ' ').replace('*', '')))
        ps, p95 = pitch_score(f)
        sc = {'take': Path(p).name, 'cer': round(c, 3), 'pitch': round(ps, 3), 'p95_st': round(p95, 1), 'sec': round(len(x) / sr, 2)}; sc['score'] = round(sc['cer'] * 2 + sc['pitch'], 3)
        print(li, sc, flush=True)
        if best is None or sc['score'] < best[0]['score']: best = (sc, x, sr)
    x = best[1]
    if best[0]['p95_st'] > CEIL - 1:
        x, frac = ceiling(x, best[2]); best[0]['ceiling_fixed'] = round(frac, 3); print(f'  line {li}: pitch ceiling applied to {frac * 100:.0f}% of frames', flush=True)
    picks.append(best[0]); parts.append(trim(x, best[2])); sr0 = best[2]
out, lines, t = [np.zeros(int(LEAD * sr0), np.float32)], [], LEAD
for i, (ln, a) in enumerate(zip(S['lines'], parts)):
    lines.append({'i': i, 'text': ln['text'], 'start': round(t, 3), 'end': round(t + len(a) / sr0, 3)}); out += [a, np.zeros(int(GAP * sr0), np.float32)]; t += len(a) / sr0 + GAP
out.append(np.zeros(int(TAIL * sr0), np.float32)); a = np.concatenate(out)
raw = P / 'data/narration_raw.wav'; wavfile.write(raw, sr0, (np.clip(a, -1, 1) * 32767).astype(np.int16))
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', str(raw), '-af', CHAIN, '-ar', str(sr0), str(P / 'data/narration.wav')], check=True)
dur = len(a) / sr0
(P / 'data/lines.json').write_text(json.dumps({'duration': round(dur, 3), 'voice': 'VoxCPM2 voice D (design_3) + post chain', 'lines': lines, 'picks': picks}, ensure_ascii=False, indent=1), encoding='utf-8')
print(f'narration {dur:.1f} s, mean CER {np.mean([p["cer"] for p in picks]):.3f}')
