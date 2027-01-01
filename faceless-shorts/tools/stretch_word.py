#!/usr/bin/env python3
"""Slow down one rushed word inside a voice take (the rushed_words gate), leaving the rest of the take untouched.

  stretch_word.py <take.wav> <word> <target_seconds> <out.wav> [--lang hi] [--nth 1]

Finds the word with faster-whisper word timestamps (large-v3-turbo), tightens the span to where the word's energy
actually is (Whisper spans often swallow the following comma pause), time-stretches only that span with ffmpeg's
rubberband (formant preserved, quality pitch mode) to target_seconds, and splices it back with 15 ms crossfades.
Lesson (10-11 Dec 2026): stretching a whole take by 0.88-0.97 wrecks VoxCPM2 quality (UTMOS 3.6 -> 1.9), so only the
name is stretched and the cap is 1.7x. Prints the span, the factor and the new length.
"""
import argparse, subprocess, tempfile, os, re, sys
import numpy as np, soundfile as sf

ap = argparse.ArgumentParser()
ap.add_argument('take'); ap.add_argument('word'); ap.add_argument('target', type=float); ap.add_argument('out')
ap.add_argument('--lang', default='hi'); ap.add_argument('--nth', type=int, default=1)
a = ap.parse_args()

x, sr = sf.read(a.take, dtype='float32')
if x.ndim > 1: x = x.mean(1)
from scipy.signal import resample_poly
from faster_whisper import WhisperModel
m = WhisperModel('large-v3-turbo', device='cpu', compute_type='int8')
segs, _ = m.transcribe(resample_poly(x, 16000, sr).astype(np.float32), language=a.lang, beam_size=5, word_timestamps=True,
                       condition_on_previous_text=False)
norm = lambda s: re.sub(r'[^\wऀ-ॿ]', '', s)
import difflib
words = [w for s in segs for w in s.words]
score = lambda w: difflib.SequenceMatcher(None, norm(a.word), norm(w.word)).ratio()
hits = [w for w in words if score(w) >= 0.6]  # Whisper spells names loosely (लक्ष्मन, लक्षमण)
if len(hits) < a.nth: sys.exit(f'word not found: {a.word}; heard: {" ".join(w.word for w in words)}')
w = hits[a.nth - 1]; s0, s1 = int(w.start * sr), int(w.end * sr)
# tighten to the energetic part (10 ms frames above -30 dB of the span's peak)
hop = int(0.01 * sr); fr = np.array([np.sqrt(np.mean(x[i:i + hop] ** 2) + 1e-12) for i in range(s0, s1, hop)])
db = 20 * np.log10(fr / fr.max()); on = np.where(db > -30)[0]
s0, s1 = s0 + on[0] * hop, min(s1, s0 + (on[-1] + 1) * hop)
dur = (s1 - s0) / sr; f = min(1.7, max(1.0, a.target / dur))
if f <= 1.0: print(f'{a.word}: {dur:.2f} s already >= target, copied'); sf.write(a.out, x, sr); sys.exit(0)
with tempfile.TemporaryDirectory() as td:
    pad = int(0.015 * sr); seg = x[s0 - pad:s1 + pad]
    sf.write(f'{td}/a.wav', seg, sr)
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', f'{td}/a.wav', '-af', f'rubberband=tempo={1 / f:.4f}:formant=preserved:pitchq=quality',
                    f'{td}/b.wav'], check=True)
    st, _ = sf.read(f'{td}/b.wav', dtype='float32')
fade = np.linspace(0, 1, pad, dtype=np.float32)
head, tail = x[:s0 - pad].copy(), x[s1 + pad:].copy()
st[:pad] = st[:pad] * fade + x[s0 - pad:s0] * (1 - fade)
st[-pad:] = st[-pad:] * fade[::-1] + x[s1:s1 + pad] * (1 - fade[::-1])
y = np.concatenate([head, st, tail])
sf.write(a.out, y, sr)
print(f'{a.word}: {w.start:.2f}-{w.end:.2f} s -> tightened {s0 / sr:.2f}-{s1 / sr:.2f} ({dur:.2f} s) x{f:.2f} -> {dur * f:.2f} s; take {len(x) / sr:.2f} -> {len(y) / sr:.2f} s')
