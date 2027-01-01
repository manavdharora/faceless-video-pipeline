"""Long-form mix: narration + chained Suno beds (A -> B -> A ..., 4 s equal-power crossfades), ducked under the voice,
hushed on the reveal lines, mastered to -14 LUFS.
   python tools/mix_long.py <lang>      (demucs env: numpy, soundfile, librosa; ffmpeg on PATH or FFMPEG below)
Inputs: data/narration_<lang>.wav, data/lines_<lang>.json (from assemble.py --lines-out), audio/bed_a.mp3, bed_b.mp3.
Output: data/music_<lang>.wav (stem) and renders/audio_<lang>.wav (final)."""
import json, re, subprocess, sys, os
from pathlib import Path
import numpy as np, soundfile as sf, librosa

FFMPEG = os.environ.get("FFMPEG", "ffmpeg")  # on PATH after setup/cloud-setup.sh
P = Path(__file__).resolve().parents[1]; lang = sys.argv[1]
LEVEL_DB = -17.0          # bed RMS relative to voice RMS (FaithvsFact sits ~17 dB under)
DUCK_DB = -4.0            # extra dip while the voice is speaking
XF = 4.0
HUSH = {'en': [r'I alone was left', r'He expects darkness', r'Or perhaps, he doesn', r'It was Krishna'],
        'hi': [r'बस मैं अकेला', r'उन्हें लगा था कि भीतर', r'या शायद, वो भी', r'वो कृष्ण थे']}
OPEN = {'en': r'And one old man', 'hi': r'और उस पानी में एक'}     # the first line (the end of the universe) plays dry

voice, sr = sf.read(P / f'data/narration_{lang}.wav', dtype='float32')
if voice.ndim > 1: voice = voice.mean(1)
lines = json.loads((P / f'data/lines_{lang}.json').read_text(encoding='utf-8'))['lines']
N = len(voice)

SWITCH = {'en': r'^So who made it all', 'hi': r'^तो फिर ये सब बनाया'}   # bed A/B chain -> bed_c for the hymn and the reveal
def load(f):
    y, _ = librosa.load(P / 'audio' / f, sr=sr, mono=False)
    y = np.atleast_2d(y).T
    return np.repeat(y, 2 // y.shape[1], 1) if y.shape[1] == 1 else y
A, B, C = load('bed_a.mp3'), load('bed_b.mp3'), load('bed_c.mp3')
x = int(XF * sr); t = np.linspace(0, np.pi / 2, x)[:, None]; fo, fi = np.cos(t), np.sin(t)
def chain(first, body, n):
    bed, k = first, 0
    while len(bed) < n: p = body[k % len(body)]; bed = np.concatenate([bed[:-x], bed[-x:] * fo + p[:x] * fi, p[x:]]); k += 1
    return bed[:n]
vr = np.sqrt(np.mean(voice[np.abs(voice) > 0.02] ** 2))
def level(b, a, z): return b * (vr / np.sqrt(np.mean(b[int(a * sr):int(z * sr)] ** 2)) * 10 ** (LEVEL_DB / 20))
sw = next(l for l in lines if re.search(SWITCH[lang], l['text']))['start']
T1 = int((sw - 0.25) * sr)                                        # Suno bed gone just before Act 4's first line
bed1 = level(chain(A[:int(128 * sr)], [B[int(12 * sr):int(110 * sr)], A[int(12 * sr):int(128 * sr)]], T1), 60, 120)
f = int(1.6 * sr); bed1[-f:] *= np.linspace(1, 0, f)[:, None] ** 2
T2 = int((sw - 1.0) * sr)                                         # Gemini track enters from its soft opening in the pause
bed2 = level(chain(C[:int(160 * sr)], [C[int(10 * sr):int(160 * sr)]], N - T2), 30, 90)
bed = np.zeros((N, 2), np.float32); bed[:T1] += bed1; bed[T2:] += bed2
f = int(6 * sr); bed[-f:] *= np.linspace(1, 0, f)[:, None] ** 2          # fade out with the tail
op = next(l for l in lines if re.search(OPEN[lang], l['text']))['start']; o0 = int((op - 0.4) * sr); fo_ = int(1.5 * sr)
bed[:o0] = 0; bed[o0:o0 + fo_] *= np.linspace(0, 1, fo_)[:, None] ** 2
print(f'switch to bed_c at {sw:.1f}s')

# gain curve: duck under speech (smoothed), hush on reveals
hop = int(0.01 * sr); env = np.array([np.abs(voice[i:i + hop]).max() for i in range(0, N, hop)])
speak = (env > 0.02).astype(float)
k_ = 25; speak = np.convolve(speak, np.ones(k_) / k_, 'same')            # ~250 ms smoothing
g_db = DUCK_DB * np.clip(speak * 1.5, 0, 1)
for pat in HUSH[lang]:
    hit = [l for l in lines if re.search(pat, l['text'])]
    if not hit: print('hush pattern not found:', pat); continue
    l = hit[0]; m = re.search(pat, l['text']); fr = m.start() / max(1, len(l['text']))     # where the phrase sits in the line
    a = int((l['start'] + fr * (l['end'] - l['start'])) / 0.01) - 40; b = int((l['end'] + 1.2) / 0.01)  # silent from just before the phrase until 1.2 s after the line
    ramp_in, ramp_out = 30, 150
    curve = np.zeros(len(g_db)); curve[max(0, a):b] = 1
    curve = np.convolve(curve, np.ones(ramp_in) / ramp_in, 'same')
    tail = np.zeros(len(g_db)); tail[b:min(len(g_db), b + ramp_out)] = np.linspace(1, 0, min(ramp_out, len(g_db) - b)); curve = np.maximum(curve, tail)
    g_db = g_db * (1 - curve) + (-40) * curve
    print('hush at', round(l['start'], 1), 's:', l['text'][:60])
g = 10 ** (np.repeat(g_db, hop)[:N] / 20); bed = bed * g[:, None]

# SFX cue layer from the timeline (data/cues_<lang>.json, exported by capture.mjs cues); 'hush' cues are handled above
sys.path.insert(0, str(P / 'tools')); import sfx
from scipy.signal import resample_poly
cf = P / f'data/cues_{lang}.json'
GAIN = dict(crackle=-9, boom=-4, braam=-7, slam=-5, whoosh=-7, riser=-9, heartbeat=-3, wind=-9, swell=-12, inhale=-8, hit=-9, zip=-10)
if cf.exists():
    fxl = np.zeros(N, np.float32); n_ = 0
    for c in json.loads(cf.read_text(encoding='utf-8'))['cues']:
        ty = c['type']; fpath = P / 'audio' / 'sfx' / f'{ty}.wav'
        if fpath.exists():                                   # earshot-rendered bank (audio/sfx), level-matched per type
            y, ysr = sf.read(fpath, dtype='float32'); y = y.mean(1) if y.ndim > 1 else y
            if ysr != sr: y = resample_poly(y, sr, ysr).astype(np.float32)
            if ty == 'crackle': n_need = int(c.get('len', 6) * sr); y = np.tile(y, n_need // len(y) + 1)[:n_need]; fd = int(1.5 * sr); y[:fd] *= np.linspace(0, 1, fd); y[-fd:] *= np.linspace(1, 0, fd)
            y = y * 10 ** (GAIN.get(ty, -8) / 20)
        elif ty in sfx.FX:
            y = sfx.FX[ty](d=c['len']) if 'len' in c else sfx.FX[ty]()
            y = np.asarray(y, np.float32); y = y / (np.abs(y).max() + 1e-9) * 10 ** (sfx.LEVEL.get(ty, -16) / 20) * 3.2
            if sr != sfx.SR: y = resample_poly(y, sr, sfx.SR).astype(np.float32)
        else: continue
        y = y * c.get('gain', 1.0); a = int(c['t'] * sr); b = min(N, a + len(y))
        if 0 <= a < N: fxl[a:b] += y[:b - a]; n_ += 1
    # effects sidechain: while the voice speaks, no effect sits closer than FX_UNDER dB below the voice; full strength in the gaps
    FX_UNDER = 11.0; w = 5; K = len(env)
    lvl = lambda y: np.sqrt(np.convolve(np.array([np.mean(y[i:i + hop] ** 2) for i in range(0, N, hop)]), np.ones(w) / w, 'same') + 1e-12)
    over = 20 * np.log10(lvl(fxl) / (vr * 10 ** (-FX_UNDER / 20)))
    near = np.convolve((env > 0.02).astype(float), np.ones(31), 'same') > 0          # speech, held 150 ms either side
    red = np.where(near, np.clip(over, 0, 30), 0.0)
    red = np.array([red[max(0, i - 6):i + 13].max() for i in range(K)]); red = np.convolve(red, np.hanning(17) / np.hanning(17).sum(), 'same')
    fxl *= 10 ** (-np.repeat(red, hop)[:N] / 20).astype(np.float32)
    bed = bed + fxl[:, None]; print('sfx cues mixed:', n_)
sf.write(P / f'data/music_{lang}.wav', bed, sr)
mix = voice[:, None] + bed; mix /= max(1.0, np.abs(mix).max() / 0.95)
(P / 'renders').mkdir(exist_ok=True); tmp = P / f'data/_mix_{lang}.wav'; sf.write(tmp, mix, sr)
out = P / f'renders/audio_{lang}.wav'
subprocess.run([FFMPEG, '-v', 'error', '-y', '-i', str(tmp), '-af', 'loudnorm=I=-14:TP=-1.5:LRA=11', '-ar', '48000', str(out)], check=True)
os.remove(tmp); print('wrote', out, f'{N / sr:.1f}s')
