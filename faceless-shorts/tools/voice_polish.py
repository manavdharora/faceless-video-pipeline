#!/usr/bin/env python3
"""Polish a TTS narration take (10 Dec 2026, from the owner's A/B notes: "reference is deeper, higher quality, more emotion").
  python3 tools/voice_polish.py <in.wav> <out.wav> [--denoise 0.85] [--warmth] [--expand 1.35] [--sr 48000]
  Tested on VoxCPM2 designed voice C (UTMOS mean): raw 3.29 | denoise 3.32 | +expand 1.35 3.22 | +warmth 3.24 |
  +formant 0.97 2.44 (two rubberband passes smear the voice: don't use).
  --denoise P   spectral-gating noise reduction strength 0-1 (noisereduce, noise profile from the quietest 10% of frames)
  --formant F   scale formants by F with pitch kept (rubberband: pitch*F with formants shifted, then pitch/F with formants
                preserved). 0.95 = vocal tract ~5% longer = deeper, fuller timbre. 1 = off.
  --tone T.json tonal-balance match: 10-band EQ (octave-ish bands, max +-5 dB each, 2 passes) toward T's tone_db_vs_300_3k
                (research/voice-target-calm-epic.json = the crisp reference: chest, little mud, strong 2-3.5 kHz presence)
  --warmth      (superseded by --tone: it boosted mud and cut presence) production EQ for a fuller, deeper read: +2.5 dB at 180 Hz (Q 0.9), -1.5 dB at 3.2 kHz (Q 1.2)
  --expand X    scale pitch movement around each phrase's median by X (Praat PSOLA). 1.3 = 30% more intonation. 1 = off.
Order: denoise -> expand -> formant -> warmth. Generic production moves; no reference voice is used."""
import argparse, os, subprocess, tempfile
import numpy as np, soundfile as sf

def denoise(x, sr, p):
    import noisereduce as nr, librosa
    e = librosa.feature.rms(y=x, frame_length=2048, hop_length=512)[0]
    idx = np.flatnonzero(e <= np.percentile(e, 10))
    noise = np.concatenate([x[i * 512: i * 512 + 2048] for i in idx]) if len(idx) else x[: sr // 4]
    return nr.reduce_noise(y=x, sr=sr, y_noise=noise, prop_decrease=p, stationary=True).astype(np.float32)

def expand(x, sr, k):
    import parselmouth
    from parselmouth.praat import call
    snd = parselmouth.Sound(x.astype(np.float64), sampling_frequency=sr)
    man = call(snd, "To Manipulation", 0.01, 60, 400)
    pt = call(man, "Extract pitch tier")
    n = call(pt, "Get number of points")
    if n < 3: return x
    ts = np.array([call(pt, "Get time from index", i + 1) for i in range(n)]); fs = np.array([call(pt, "Get value at index", i + 1) for i in range(n)])
    st = 12 * np.log2(fs)
    # phrase = points separated by < 0.3 s; expand around each phrase's median
    out = st.copy(); start = 0
    for i in range(1, n + 1):
        if i == n or ts[i] - ts[i - 1] > 0.3:
            seg = st[start:i]; med = np.median(seg); out[start:i] = med + (seg - med) * k; start = i
    call(pt, "Remove points between", 0, snd.duration)
    for t, s in zip(ts, out): call(pt, "Add point", float(t), float(2 ** (s / 12)))
    call([man, pt], "Replace pitch tier")
    y = call(man, "Get resynthesis (overlap-add)")
    return np.asarray(y.values[0], dtype=np.float32)

def rb(x, sr, af):
    with tempfile.TemporaryDirectory() as d:
        a, b = os.path.join(d, 'a.wav'), os.path.join(d, 'b.wav'); sf.write(a, x, sr)
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', a, '-af', af, b], check=True)
        y, _ = sf.read(b, dtype='float32'); return y

def bands_db(x, sr, B):
    import librosa
    S = np.abs(librosa.stft(x, n_fft=2048, hop_length=512)) ** 2; f = librosa.fft_frequencies(sr=sr, n_fft=2048)
    e = S.sum(0); S = S[:, e > np.percentile(e, 45)]; L = 10 * np.log10(S.mean(1) + 1e-20); ref = L[(f > 300) & (f < 3000)].mean()
    return np.array([L[(f >= a) & (f < b)].mean() - ref for a, b in B])

def tone(x, sr, target, cap=5.0):
    import json
    T = json.load(open(target)); B = T['tone_bands_hz']; goal = np.array(T['tone_db_vs_300_3k'])
    B = [(a, b) for a, b in B if b <= sr / 2]; goal = goal[:len(B)]; total = np.zeros(len(B))
    for _ in range(2):
        g = np.clip(goal - bands_db(x, sr, B), -cap, cap) * 0.8
        total = np.clip(total + g, -cap, cap)
        af = ','.join(f'equalizer=f={np.sqrt(a * b):.0f}:t=o:w={np.log2(b / a):.2f}:g={gi:.2f}' for (a, b), gi in zip(B, g) if abs(gi) > 0.3)
        if af: x = rb(x, sr, af)
    print('tone EQ (dB):', ' '.join(f'{np.sqrt(a*b)/1000:.1f}k:{t:+.1f}' if a >= 1000 else f'{np.sqrt(a*b):.0f}:{t:+.1f}' for (a, b), t in zip(B, total)))
    return x

def formant(x, sr, f):
    y = rb(x, sr, f'rubberband=pitch={f}:formant=shifted:pitchq=quality')
    return rb(y, sr, f'rubberband=pitch={1 / f}:formant=preserved:pitchq=quality')

if __name__ == '__main__':
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('inp'); ap.add_argument('out'); ap.add_argument('--denoise', type=float, default=0.0)
    ap.add_argument('--formant', type=float, default=1.0); ap.add_argument('--expand', type=float, default=1.0); ap.add_argument('--sr', type=int, default=0)
    ap.add_argument('--warmth', action='store_true'); ap.add_argument('--tone')
    a = ap.parse_args()
    x, sr = sf.read(a.inp, dtype='float32'); x = x.mean(1) if x.ndim > 1 else x
    if a.denoise > 0: x = denoise(x, sr, a.denoise)
    if a.expand != 1: x = expand(x, sr, a.expand)
    if a.formant != 1: x = formant(x, sr, a.formant)
    if a.tone: x = tone(x, sr, a.tone)
    if a.warmth: x = rb(x, sr, 'equalizer=f=180:t=q:w=0.9:g=2.5,equalizer=f=3200:t=q:w=1.2:g=-1.5')
    peak = np.abs(x).max()
    if peak > 0.99: x = x * (0.99 / peak)
    sf.write(a.out, x, a.sr or sr)
