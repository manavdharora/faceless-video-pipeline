"""Inside Out soundtrack: narration + soft procedural sound effects + a quiet music bed, all made here with numpy.
No samples, no AI audio, no downloads.

  python3 tools/mix.py [project=.]          → data/mix.wav (48 kHz stereo)

Reads data/cues.json (node tools/capture.mjs cues), data/narration.wav if it exists (voice.py or words.py --audio),
and script.json "music": "bed" (the procedural score, default) · "none" · "audio/your-track.mp3" (your own royalty-free
track, any format ffmpeg reads). The music ducks under the voice.

Sound rules (STYLE.md): every effect is soft and rounded, nothing above ~5 kHz, no ticks / hats / glitches / beeps.
Cue types: whoosh slide pop plop gulp boing bubbles sizzle sparkle thud slam tock zip alarm  (+ gain, dur)
"""
import json, subprocess, sys
from pathlib import Path
import numpy as np
from scipy import signal
from scipy.io import wavfile

P = Path(sys.argv[1] if len(sys.argv) > 1 else '.')
SR = 48000
rng = np.random.default_rng(11)
cj = json.loads((P / 'data/cues.json').read_text(encoding='utf-8'))
script = json.loads((P / 'script.json').read_text(encoding='utf-8'))
DUR = float(cj['duration'])
N = int(DUR * SR) + SR // 10


def lp(x, f, o=2): b, a = signal.butter(o, min(f, SR / 2 - 100) / (SR / 2), 'low'); return signal.lfilter(b, a, x)
def hp(x, f, o=2): b, a = signal.butter(o, f / (SR / 2), 'high'); return signal.lfilter(b, a, x)
def bp(x, f0, f1, o=2): b, a = signal.butter(o, [f0 / (SR / 2), f1 / (SR / 2)], 'band'); return signal.lfilter(b, a, x)
def db(x): return 10 ** (x / 20)
def tt(d): return np.arange(int(d * SR)) / SR
def env(n, a=0.005, r=None):
    """attack a seconds then exponential release over the rest"""
    e = np.ones(n); na = max(1, int(a * SR)); e[:na] = np.linspace(0, 1, na)
    rest = n - na; e[na:] = np.exp(-np.linspace(0, r or 5, rest)) if rest > 0 else 1; return e
def sweep(f0, f1, d, shape='exp'):
    t = tt(d); f = f0 * (f1 / f0) ** (t / d) if shape == 'exp' else f0 + (f1 - f0) * t / d
    return np.sin(2 * np.pi * np.cumsum(f) / SR)
def noise(d): return rng.standard_normal(int(d * SR))


# ---------- the effects ----------
def whoosh(d=0.38, **_):
    n = noise(d); lo, hi = lp(n, 500), lp(n, 2200)
    k = np.sin(np.pi * np.linspace(0, 1, len(n))); x = (lo * (1 - k) + hi * k) * k ** 1.5
    return x / (np.abs(x).max() + 1e-9) * 0.5
def slide(d=1.0, **_):
    n = lp(noise(d), 700); e = np.sin(np.pi * np.linspace(0, 1, len(n))) ** 2
    return n / (np.abs(n).max() + 1e-9) * e * 0.35 + sweep(260, 120, d) * e * 0.08
def pop(**_): x = sweep(560, 240, 0.11) * env(int(0.11 * SR), 0.002, 6); return lp(x, 3000) * 0.7
def plop(**_): x = sweep(700, 180, 0.14) * env(int(0.14 * SR), 0.002, 5); return lp(x, 2500) * 0.6
def gulp(**_):
    a = sweep(320, 140, 0.16) * env(int(0.16 * SR), 0.01, 4); b = sweep(240, 90, 0.2) * env(int(0.2 * SR), 0.01, 4)
    x = np.concatenate([a, np.zeros(int(0.04 * SR)), b]); return lp(x, 1800) * 0.8
def boing(**_):
    d = 0.42; t = tt(d); f = 200 * (1 + 0.6 * t / d) * (1 + 0.08 * np.sin(2 * np.pi * 18 * t))
    return lp(np.sin(2 * np.pi * np.cumsum(f) / SR) * env(len(t), 0.004, 4), 2000) * 0.55
def bubbles(d=2.0, **_):
    x = np.zeros(int(d * SR))
    for _ in range(int(d * 7)):
        st = rng.integers(0, max(1, len(x) - int(0.08 * SR))); f = rng.uniform(380, 900); b = sweep(f, f * 1.6, 0.06) * env(int(0.06 * SR), 0.003, 5)
        x[st:st + len(b)] += b * rng.uniform(0.2, 0.5)
    return lp(x, 2500) * 0.5
def sizzle(d=1.0, **_):
    n = bp(noise(d), 1800, 4500); crack = (rng.random(len(n)) < 0.002).astype(float); crack = lp(crack, 300) * 40
    e = np.minimum(1, np.linspace(0, 6, len(n))) * np.linspace(1, 0.2, len(n)); return n * (0.4 + crack) * e * 0.12
def sparkle(d=1.2, **_):
    notes = [784, 880, 1047, 1175, 1319, 1568]; x = np.zeros(int(d * SR) + SR // 2)
    for k, f in enumerate(notes):
        st = int(k * d / len(notes) * SR); n = int(0.4 * SR); t = tt(0.4)
        x[st:st + n] += (np.sin(2 * np.pi * f * t) + 0.3 * np.sin(4 * np.pi * f * t)) * env(n, 0.004, 6) * 0.22
    return lp(x, 4500)
def thud(**_):
    d = 0.35; t = tt(d); x = np.sin(2 * np.pi * (70 + 40 * np.exp(-t * 30)) * t) * env(len(t), 0.002, 7)
    return x * 0.9 + lp(noise(d), 220) * env(len(t), 0.001, 12) * 0.3
def slam(**_):
    d = 0.5; t = tt(d); x = np.sin(2 * np.pi * (60 + 60 * np.exp(-t * 25)) * t) * env(len(t), 0.002, 6)
    return np.tanh(1.6 * (x + lp(noise(d), 1200) * env(len(t), 0.001, 10) * 0.6)) * 0.9
def static(d=0.28, **_):
    x = bp(noise(d), 900, 4800) * env(int(d * SR), 0.004, 3); x += 0.4 * sweep(1200, 300, d) * env(int(d * SR), 0.002, 8); return x * 0.8
def tock(**_): d = 0.09; t = tt(d); return (np.sin(2 * np.pi * 420 * t) + 0.3 * np.sin(2 * np.pi * 840 * t)) * env(len(t), 0.001, 9) * 0.35
def zip_(**_):
    d = 0.32; n = bp(noise(d), 400, 3000); k = np.linspace(0, 1, len(n))
    return (n / (np.abs(n).max() + 1e-9) * 0.35 + sweep(300, 1100, d) * 0.12) * np.sin(np.pi * k) ** 1.2
def alarm(d=2.0, **_):
    x = np.zeros(int(d * SR)); one = np.sin(2 * np.pi * 150 * tt(0.22)) * env(int(0.22 * SR), 0.02, 5)
    for st in np.arange(0, d - 0.25, 0.5): i = int(st * SR); x[i:i + len(one)] += one
    return lp(x, 900) * 0.55

def inhale(d=1.0, **_):
    n = bp(noise(d), 300, 2600); k = np.linspace(0, 1, len(n)); e = np.sin(np.pi * np.minimum(1, k * 1.15)) ** 1.5 * (0.6 + 0.4 * k)
    return n / (np.abs(n).max() + 1e-9) * e * 0.5
def heartbeat(**_):
    one = lambda d, f: np.sin(2 * np.pi * f * tt(d)) * env(int(d * SR), 0.004, 7)
    x = np.concatenate([one(0.16, 58), np.zeros(int(0.09 * SR)), one(0.2, 52) * 0.75]); return lp(x, 300) * 1.0

# ---------- epic effects (wind, waves, fire, impacts) ----------
def swell(d=3.5, **_):
    """soft warm pad swell (sine chord, slow in/out) - replaces the horn-like braam"""
    t = tt(d); x = sum(np.sin(2 * np.pi * f * t) * g for f, g in ((110, 0.5), (164.8, 0.35), (220, 0.3), (277.2, 0.15)))
    e = np.minimum(1, t / 1.2) * np.minimum(1, (d - t) / 1.6); return lp(x * e, 1400)
def braam(d=2.6, **_):
    t = tt(d); x = sum(signal.sawtooth(2 * np.pi * f * (1 + dt) * t) for f in (55, 110, 165) for dt in (-0.004, 0.004))
    return np.tanh(2.2 * lp(x, 900)) * env(len(t), 0.03, 1.4)
def boom(d=3.0, **_):
    t = tt(d); x = np.sin(2 * np.pi * np.cumsum(38 + 50 * np.exp(-t * 4)) / SR) * env(len(t), 0.004, 1.6)
    return x + lp(noise(d), 300) * env(len(t), 0.002, 3) * 0.5
def riser(d=1.5, **_):
    t = tt(d); k = (t / d) ** 2; return bp(noise(d), 300, 2400) * k * 0.6 + np.sin(2 * np.pi * np.cumsum(120 + 780 * k) / SR) * k * 0.4
def wind(d=3.0, **_):
    t = tt(d); return lp(noise(d), 500) * (0.6 + 0.4 * np.sin(2 * np.pi * 0.35 * t + 1)) * np.minimum(1, np.minimum(t, d - t) / 0.6)
def waves(d=4.0, **_):
    t = tt(d); sw = 0.55 + 0.45 * np.sin(2 * np.pi * t / 3.2) ** 2
    return lp(noise(d), 900) * sw * np.minimum(1, np.minimum(t, d - t) / 0.8)
def crackle(d=2.0, **_):
    x = lp(noise(d), 700) * 0.25; n = int(d * 22)
    for k in range(n):
        i = int(rng.uniform(0, d - 0.05) * SR); c = noise(0.012) * env(int(0.012 * SR), 0.0005, 30) * rng.uniform(0.3, 1.0); x[i:i + len(c)] += lp(c, 2500)
    return x * np.minimum(1, np.minimum(tt(d), d - tt(d)) / 0.3)
FX = dict(swell=swell, braam=braam, boom=boom, riser=riser, wind=wind, waves=waves, crackle=crackle, inhale=inhale, heartbeat=heartbeat, whoosh=whoosh, slide=slide, pop=pop, plop=plop, gulp=gulp, boing=boing, bubbles=bubbles, sizzle=sizzle,
          sparkle=sparkle, thud=thud, slam=slam, tock=tock, zip=zip_, alarm=alarm, static=static)
LEVEL = dict(swell=-19, braam=-13, boom=-11, riser=-19, wind=-22, waves=-21, crackle=-21, inhale=-15, heartbeat=-8, whoosh=-17, slide=-19, pop=-14, plop=-15, gulp=-11, boing=-15, bubbles=-21, sizzle=-18, sparkle=-17,
             thud=-11, slam=-9, tock=-18, zip=-14, alarm=-17, static=-16)


# ---------- the music bed: soft pad + plucked arpeggio, 100 BPM, I–vi–IV–V ----------
def music_bed():
    bpm = 100; beat = 60 / bpm; bar = beat * 4
    chords = [[261.6, 329.6, 392.0], [220.0, 261.6, 329.6], [174.6, 220.0, 261.6], [196.0, 246.9, 293.7]]
    x = np.zeros(N)
    nb = int(np.ceil(DUR / bar)) + 1
    for b in range(nb):
        ch = chords[b % 4]; st = int(b * bar * SR); n = int(bar * SR)
        if st >= N: break
        t = tt(bar); e = np.minimum(1, t / 0.4) * np.minimum(1, (bar - t) / 0.4)
        pad = sum(np.sin(2 * np.pi * f / 2 * t) + 0.25 * np.sin(2 * np.pi * f * t) for f in ch) * e * 0.10
        x[st:st + n] += pad[:max(0, min(n, N - st))]
        for k in range(8):                                                       # eighth-note pluck arpeggio
            f = ch[[0, 1, 2, 1, 2, 0, 1, 2][k]] * (2 if k % 4 == 2 else 1); ps = st + int(k * beat / 2 * SR); pn = int(0.5 * SR)
            if ps + pn >= N: continue
            pt = tt(0.5); pl = (np.sin(2 * np.pi * f * pt) + 0.35 * np.sin(4 * np.pi * f * pt)) * env(pn, 0.003, 7) * 0.12
            x[ps:ps + pn] += pl
    x = lp(x, 3200)
    fade = np.ones(N); fo = int(1.2 * SR); fade[-fo:] = np.linspace(1, 0, fo)
    return x / (np.abs(x).max() + 1e-9) * fade

def music_tension():
    """low drone + slow minor pulse, for mysterious / tense explainers (script.json "music": "tension")"""
    t = np.arange(N) / SR; x = np.zeros(N)
    for f, g in [(55, 0.5), (82.4, 0.3), (110, 0.2), (130.8, 0.12)]: x += np.sin(2 * np.pi * f * t + np.sin(t * 0.3) * 0.5) * g
    x *= 0.55 + 0.45 * np.sin(2 * np.pi * t / 8) ** 2
    beat = 60 / 84; ping = lambda f: (np.sin(2 * np.pi * f * tt(1.2)) + 0.3 * np.sin(4 * np.pi * f * tt(1.2))) * env(int(1.2 * SR), 0.01, 5)
    seq = [220.0, 261.6, 196.0, 174.6]
    for k in range(int(DUR / (beat * 2))):
        i = int(k * beat * 2 * SR); pg = ping(seq[(k // 2) % 4]) * 0.35
        if i + len(pg) < N: x[i:i + len(pg)] += pg
    x = lp(x, 2200); fade = np.ones(N); fo = int(1.5 * SR); fade[-fo:] = np.linspace(1, 0, fo); fi = int(0.8 * SR); fade[:fi] *= np.linspace(0, 1, fi)
    return x / (np.abs(x).max() + 1e-9) * fade

# ---------- the raga score: tanpura drone + bansuri-style melody + tabla theka (script.json "music": "raga") ----------
# All synthesized here. Options live in script.json "score":
#   tonic "C#" · raga bhairavi|yaman|kafi|bhupali|marwa · pulse [[firstLine, lastLine], ...] (tabla keherwa over those lines)
#   hush [[line, hold_s], ...] (music drops out just before that line, back after hold_s) · seed · step (tabla stroke spacing, s)
NOTE = dict(zip('C C# D D# E F F# G G# A A# B'.split(), range(12)))
RAGAS = dict(bhairavi=[0, 1, 3, 5, 7, 8, 10], yaman=[0, 2, 4, 6, 7, 9, 11], kafi=[0, 2, 3, 5, 7, 9, 10], bhupali=[0, 2, 4, 7, 9], marwa=[0, 1, 4, 6, 9, 11])

def tanpura_pluck(f, d=5.5, r=rng):
    """one tanpura string: harmonics bloom after the pluck and a bright formant sweeps down (the jawari buzz)"""
    t = tt(d); x = np.zeros(len(t)); fc = 500 + 1700 * np.exp(-t / 1.2)
    for k in range(1, int(4500 / f) + 1):
        fk = f * k * (1 + 0.0003 * k)
        bloom = 1 - np.exp(-t / (0.008 + 0.005 * k)); dec = np.exp(-t * (1 + 0.05 * k) / 3.6)
        form = 0.12 + np.exp(-((fk - fc) / (300 + 0.18 * fk)) ** 2)
        x += k ** -1.05 * bloom * dec * form * np.sin(2 * np.pi * fk * t + r.uniform(0, 2 * np.pi))
    return lp(x, 2600) * np.minimum(1, (d - t) / 0.6)

def tanpura(sa, period=4.4, r=rng):
    """Pa Sa Sa Sa(low) cycle, overlap-added for the whole film; two independent instruments, left and right"""
    pa, s3, s2 = sa * 2 ** (-5 / 12), sa, sa / 2
    out = np.zeros((N, 2))
    for ch in range(2):
        cyc = []
        for v in range(3):                                                       # three cycle variants, so it never loops audibly
            c = np.zeros(int((period + 5.6) * SR))
            for k, f in enumerate([pa, s3, s3, s2]):
                pl = tanpura_pluck(f, 5.5, r) * (1.25 if k == 3 else 1.0); i = int(k * period / 4 * SR); c[i:i + len(pl)] += pl
            cyc.append(c)
        tpos = -r.uniform(0, period) if ch else -period / 2
        while tpos < DUR:
            c = cyc[r.integers(3)]; i = int((tpos + r.uniform(-0.03, 0.03)) * SR)
            a, b = max(0, i), min(N, i + len(c))
            if b > a: out[a:b, ch] += c[a - i:b - i] * r.uniform(0.85, 1.0)
            tpos += period
    return out

def bansuri(sa, scale, windows, r=rng):
    """sparse phrases with meend (glides), delayed vibrato and breath; returns mono"""
    pitches = [s - 12 for s in scale if s >= 5] + scale + [12, 12 + scale[1], 12 + scale[2]]
    rest_deg = {0, 7, scale[2]}
    F = np.full(N, sa * 2.0); A = np.zeros(N); onsets = []
    for (w0, w1) in windows:
        t = w0
        while t < w1 - 1.5:
            n = int(r.integers(3, 7)); idx = pitches.index(0) if r.random() < 0.6 else pitches.index(7)
            seq = []
            for j in range(n):
                if j:
                    pull = (1 if idx < 4 else -1 if idx > len(pitches) - 3 else 0) * (r.random() < 0.3)
                    idx = int(np.clip(idx + r.choice([-2, -1, -1, 1, 1, 2]) + pull, 0, len(pitches) - 1))
                d = float(r.choice([0.45, 0.6, 0.8, 1.0, 1.3], p=[0.2, 0.25, 0.25, 0.2, 0.1]))
                seq.append([idx, d])
            last = min((i for i, p_ in enumerate(pitches) if (p_ % 12) in rest_deg), key=lambda i: abs(i - seq[-1][0]))
            seq.append([last, float(r.uniform(1.6, 3.0))])
            if t + sum(d for _, d in seq) > w1: break
            prev = None
            for k, (idx, d) in enumerate(seq):
                i0, i1 = int(t * SR), min(N, int((t + d) * SR)); tgt = sa * 2 ** (pitches[idx] / 12) * 2   # an octave above the drone Sa
                tl = np.arange(i1 - i0) / SR; f = np.full(len(tl), tgt)
                if prev is not None:                                             # meend: a smooth glide in log-pitch
                    g = min(0.28, 0.35 * d); u = np.clip(tl / g, 0, 1); u = u * u * (3 - 2 * u)
                    f = np.exp(np.log(prev) + (np.log(tgt) - np.log(prev)) * u)
                vib = 1 + 0.007 * np.clip((tl - 0.35) / 0.4, 0, 1) * np.sin(2 * np.pi * 5.2 * tl + r.uniform(0, 6))
                F[i0:i1] = f * vib
                a = 0.85 + 0.15 * np.exp(-tl / 0.18) - (0.25 * np.exp(-(tl / 0.035) ** 2) if prev is not None else 0)
                if k == 0: a = a * np.clip(tl / 0.12, 0, 1)
                if k == len(seq) - 1: a = a * np.clip((d - tl) / 0.6, 0, 1)
                A[i0:i1] = a; onsets.append(i0); prev = tgt; t += d
            t += float(r.uniform(1.4, 3.4))
    ph = 2 * np.pi * np.cumsum(F) / SR
    x = np.sin(ph) + 0.28 * np.sin(2 * ph) + 0.1 * np.sin(3 * ph) + 0.035 * np.sin(4 * ph)
    breath = bp(rng.standard_normal(N), 400, 2800) * 0.05
    chiff = np.zeros(N); nc = int(0.04 * SR)
    for i in onsets:
        c = bp(rng.standard_normal(nc), 900, 3500) * np.exp(-np.linspace(0, 6, nc)) * 0.25; m_ = min(nc, N - i); chiff[i:i + m_] += c[:m_]
    return lp((x + breath) * A + chiff * (A > 0), 3200)

def tabla_strokes(sa):
    hi = sa * 2                                                                  # dayan tuned to Sa
    def bayan(d=0.7):
        t = tt(d); f = 82 * (1 + 0.3 * (1 - np.exp(-t / 0.1)))                   # the 'ghe' swoop: pitch rises as the palm presses
        return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.24) + lp(noise(d), 300) * np.exp(-t / 0.012) * 0.4
    def dayan(d=0.5, damp=0.32, nh=5):
        t = tt(d); x = sum((1, 0.55, 0.42, 0.28, 0.18)[k] * np.exp(-t * (1 + 0.4 * k) / damp) * np.sin(2 * np.pi * hi * (k + 1) * t) for k in range(nh))
        return x + bp(noise(d), 1500, 4000) * np.exp(-t / 0.004) * 0.5
    def ka(d=0.08): t = tt(d); return lp(noise(d), 1100) * np.exp(-t / 0.014) * 0.8
    def pad(a, b): n = max(len(a), len(b)); return np.pad(a, (0, n - len(a))) + np.pad(b, (0, n - len(b)))
    na, tin = dayan(), dayan(0.6, 0.55, 2)
    return dict(dha=pad(na, bayan()), ge=bayan(), na=na, tin=tin, ka=ka(), dhi=pad(tin, bayan()))

def music_raga(lines, duck):
    sc = script.get('score', {}); r = np.random.default_rng(sc.get('seed', 7))
    sa = 130.81 * 2 ** (NOTE[sc.get('tonic', 'C#')] / 12)                         # Sa in octave 3 (C3 = 130.81 Hz)
    scale = RAGAS[sc.get('raga', 'bhairavi')]
    S = lambda i: lines[i]['start']; E_ = lambda i: lines[i]['end']
    dr = tanpura(sa, r=r); dr /= np.sqrt(np.mean(dr ** 2)) + 1e-9                  # 1) drone, everywhere
    me = bansuri(sa, scale, [(0.3, DUR - 0.5)], r)                                # 2) melody, sparse phrases
    me /= np.sqrt(np.mean(me[np.abs(me) > 1e-4] ** 2)) + 1e-9
    tb = np.zeros(N); ST = tabla_strokes(sa); step = sc.get('step', 0.42)        # 3) tabla keherwa over chosen lines
    pat = ['dha', 'ge', 'na', 'tin', 'na', 'ka', 'dhi', 'na']
    for l0, l1 in sc.get('pulse', []):
        t0, t1 = S(l0) + 0.03, E_(l1); k = 0
        while t0 + k * step < t1:
            x = ST[pat[k % 8]] * (1.0 if k % 8 == 0 else 0.75) * r.uniform(0.85, 1.0); i = int((t0 + k * step) * SR)
            ramp = min(1, (k + 1) / 6, (t1 - (t0 + k * step)) / 1.5); m_ = min(len(x), N - i); tb[i:i + m_] += x[:m_] * ramp; k += 1
    if tb.any(): tb /= np.sqrt(np.mean(tb[np.abs(tb) > 1e-4] ** 2)) + 1e-9
    # the band: drone wide, melody centre, tabla slightly left; each ducks by its own amount under the voice
    tN0 = np.arange(N) / SR                                                       # 4) shruti-box style low drone (warmth under everything)
    sb = (np.sin(2 * np.pi * sa / 2 * tN0) * 0.7 + np.sin(2 * np.pi * sa * 0.75 * tN0 + 1) * 0.3 + np.sin(2 * np.pi * sa * tN0 + 2) * 0.18) * (0.8 + 0.2 * np.sin(2 * np.pi * tN0 / 7.3))
    sb /= np.sqrt(np.mean(sb ** 2)) + 1e-9
    m = (dr + (sb * sc.get('warmth', 0.45))[:, None]) * (1 - 0.45 * duck)[:, None]
    m = m + (me * 0.7 * (1 - 0.72 * duck))[:, None]
    m = m + np.stack([tb * 0.55, tb * 0.42], 1) * (1 - 0.3 * duck)[:, None]
    ir_t = tt(2.4); ir = rng.standard_normal(len(ir_t)) * np.exp(-ir_t * 3.0); ir = lp(ir, 3500); ir /= np.sqrt(np.sum(ir ** 2))
    wet = np.stack([signal.fftconvolve(m[:, c], np.roll(ir, 37 * c))[:N] for c in range(2)], 1)
    m = m * 0.8 + wet * 0.45                                                      # a soft synthetic hall on the whole band
    g = np.ones(N); tN = np.arange(N) / SR                                        # hush: drop out just before key lines
    for h in sc.get('hush', []):
        i, hold = (h, 1.0) if isinstance(h, int) else h
        a = S(i) - 0.45; b = S(i) + hold
        g = np.minimum(g, np.clip((a + 0.2 - tN) / 0.2, 0, 1) + np.clip((tN - b) / 0.8, 0, 1))
    fade = np.clip(np.minimum(tN / 0.6, (DUR - tN) / 1.8), 0, 1)
    return m * (g * fade)[:, None]

def load_audio(f):
    out = subprocess.run(['ffmpeg', '-v', 'error', '-i', str(f), '-f', 'f32le', '-ac', '2', '-ar', str(SR), '-'], capture_output=True, check=True).stdout
    a = np.frombuffer(out, dtype=np.float32).reshape(-1, 2).astype(np.float64); return a


mix = np.zeros((N, 2))
# voice
vf = P / 'data/narration.wav'
voice = None
if vf.exists():
    v = load_audio(vf)[:N]; voice = np.zeros((N, 2)); voice[:len(v)] = v
    rms = np.sqrt(np.mean(voice ** 2) + 1e-12); voice *= db(-19) / rms
    mix += voice
# music
import os
mus = os.environ.get('MUSIC') or script.get('music', 'bed')          # MUSIC=none -> voice + SFX only (the Instagram cut)
if mus == 'raga':
    lines = json.loads((P / 'data/lines.json').read_text(encoding='utf-8'))['lines']
    if voice is not None:
        lev = np.abs(voice.mean(1)); lev = signal.lfilter([1 - 0.9993], [1, -0.9993], lev); duck = np.clip(lev / (np.percentile(lev, 90) + 1e-9) * 1.6, 0, 1)
    else: duck = np.zeros(N)
    m = music_raga(lines, duck)
    vr = np.sqrt(np.mean(voice ** 2)) if voice is not None else db(-19)
    m *= vr * db(script.get('score', {}).get('level', -12)) / (np.sqrt(np.mean(m ** 2)) + 1e-9)   # ~12 dB under the voice, ~17 once ducked
    if voice is not None:
        on, off = duck > 0.7, duck < 0.2
        print(f"music vs voice while speaking: {20 * np.log10(np.sqrt(np.mean(m[on] ** 2)) / np.sqrt(np.mean(voice[on] ** 2))):.1f} dB; music in gaps vs voice average: {20 * np.log10(np.sqrt(np.mean(m[off] ** 2) + 1e-12) / vr):.1f} dB")
    wavfile.write(P / 'data/music.wav', SR, (m / (np.abs(m).max() + 1e-9) * 0.9 * 32767).astype(np.int16))   # the score alone, for review
    mix += m
elif mus and mus != 'none' and (mus.startswith('audio/') or mus.startswith('../audio/')):
    # Tech ki Tapri: a stereo Suno beat, looped to length, RMS-matched under the voice, ducked while he talks;
    # the beat fades out under the end card while the jingle plays (script "jingle", "music_start", "music_level")
    a = load_audio(P / mus); a = a[int(script.get('music_start', 0) * SR):]
    reps = int(np.ceil(N / len(a))) + 1; m = np.concatenate([a] * reps)[:N]
    lines_t = json.loads((P / 'data/lines.json').read_text(encoding='utf-8'))['lines']; END = lines_t[-1]['end'] + 0.8   # matches src/main.js END (ep02 cut)
    vr = np.sqrt(np.mean(voice ** 2)) if voice is not None else db(-19)
    m *= vr * db(script.get('music_level', -13)) / (np.sqrt(np.mean(m[:int(END * SR)] ** 2)) + 1e-9)
    if voice is not None:
        lev = np.abs(voice.mean(1)); lev = signal.lfilter([1 - 0.9993], [1, -0.9993], lev); duck = np.clip(lev / (np.percentile(lev, 90) + 1e-9) * 1.6, 0, 1)
        m *= (1 - 0.45 * duck)[:, None]
    tN = np.arange(N) / SR; m *= np.clip(np.minimum(tN / 0.3, (END + 0.4 - tN) / 0.8), 0, 1)[:, None]
    if script.get('jingle'):
        j = load_audio(P / script['jingle'])[int(script.get('jingle_start', 0) * SR):]; i0 = int((END - 0.1) * SR); n = min(len(j), N - i0)
        if n > 0: mix[i0:i0 + n] += j[:n] * vr * db(-3) / (np.sqrt(np.mean(j ** 2)) + 1e-9)
    mix += m
elif mus and mus != 'none':
    m = music_bed() if mus == 'bed' else music_tension() if mus == 'tension' else None
    if m is None:
        a = load_audio(P / mus)[:N]; m = np.zeros(N); m[:len(a)] = a.mean(1); m /= np.abs(m).max() + 1e-9
    m = np.stack([m, m], 1) * db(-24 if voice is not None else -20)
    if voice is not None:                                                        # duck under the voice
        lev = np.abs(voice.mean(1)); lev = signal.lfilter([1 - 0.9995], [1, -0.9995], lev); lev /= lev.max() + 1e-9
        m *= (1 - 0.55 * np.clip(lev * 3, 0, 1))[:, None]
    mix += m
# effects
# ---- Upgrade #2 (lab 30 Nov 2026, cinecode sound.md 2.10/5): SFX are placed by their PEAK, not their file start ----
# cue t = the picture event. Placement by kind (a cue may override with "align": peak|end|start and "lead" frames):
#   impacts (slam thud pop tock plop gulp boing)  loudest point ON the contact frame
#   whooshes (whoosh swoosh swipe slide zip)       loudest point 2-3 frames BEFORE the cut / landing (lead 2.5 frames)
#   risers (riser swell)                           build ends on the cue: the climax lands on t, the rest after it is faded in 0.12 s
#   sparkle / chimes                               the brightest note on the event
#   beds (waves wind crackle media)                file start on t (ambience)
# Budget gate (run before placement, also over cues written by older shot code): <= 2 whoosh-like per 30 s window,
# <= 1 riser per 30 s, no same SFX within 1.5 s (the later one is dropped unless it has prio). Kept/dropped list printed.
FPSV = 30.0
WHOOSHY = {'whoosh', 'swoosh', 'swipe', 'slide', 'zip'}
IMPACT = {'slam', 'thud', 'pop', 'tock', 'plop', 'gulp', 'boing', 'boom', 'braam'}
RISERS = {'riser', 'swell'}
BEDS = {'waves', 'wind', 'crackle', 'bubbles', 'sizzle', 'alarm', 'media'}
def peak_of(x):
    w = max(1, int(SR * 0.02)); e = np.sqrt(np.convolve(x ** 2, np.ones(w) / w, 'same')); return int(np.argmax(e))
def budget(cues):
    """keep cues in priority order (prio desc, then time); drop one that would break a budget rule"""
    def over(times, t, cap, win=30.0):                                           # would any win-s window holding t contain > cap?
        ts = sorted(times + [t]); return any(sum(1 for u in ts if s0 <= u < s0 + win) > cap for s0 in ts if s0 <= t < s0 + win) or \
            any(sum(1 for u in ts if s0 <= u < s0 + win) > cap for s0 in [t - win + 1e-6])
    keep, drop = [], []
    for c in sorted(cues, key=lambda c: (-(c.get('prio', 0)), c['t'])):
        k = c['type']; why = None
        same = [d for d in keep if k != 'media' and d['type'] == k and abs(d['t'] - c['t']) < 1.5]
        if same: why = f'same sound within 1.5 s of {same[0]["t"]:.2f}'
        elif k in WHOOSHY and over([d['t'] for d in keep if d['type'] in WHOOSHY], c['t'], 2): why = 'over 2 whoosh-like per 30 s'
        elif k == 'riser' and over([d['t'] for d in keep if d['type'] == 'riser'], c['t'], 1): why = 'over 1 riser per 30 s'
        (drop if why else keep).append({**c, 'why': why} if why else c)
    return sorted(keep, key=lambda c: c['t']), drop
cues_kept, cues_dropped = budget(cj['cues'])
(P / 'data/cues.json').write_text(json.dumps({**cj, 'cues': cues_kept, 'budget_dropped': cues_dropped}, indent=1))   # the gate's verdict is what gets mixed and linted
for d in cues_dropped: print(f"budget: dropped {d['type']:8s} at {d['t']:6.2f}s ({d['why']})")
placed = []
for c in cues_kept:
    if c['type'] == 'media':                                                     # a real clip's own audio (Day 2: the TV serial line), at voice level
        mf = P / c['file'] if (P / c['file']).exists() else P.parent / c['file']   # media/ lives at the project root
        a = load_audio(mf)[int(c.get('from', 0) * SR):]
        if c.get('len'): a = a[:int(c['len'] * SR)]
        vr = np.sqrt(np.mean(voice ** 2)) if voice is not None else db(-19)
        a *= vr * db(c.get('db', 0)) / (np.sqrt(np.mean(a ** 2)) + 1e-9); i = int(c['t'] * SR); n = min(len(a), N - i)
        if n > 0: mix[i:i + n] += a[:n]
        continue
    fn = FX.get(c['type'])
    sf_ = next((d / 'audio/sfx' / (c['type'] + '.wav') for d in (P, P.parent) if (d / 'audio/sfx' / (c['type'] + '.wav')).exists()), None)
    if sf_:                                                            # 26 Nov 2026: Earshot SFX (audio/sfx/<type>.wav) win over the synths, as in the handbook
        sr_, x = wavfile.read(sf_); x = x.astype(np.float64); x = x.mean(1) if x.ndim > 1 else x
        if sr_ != SR: x = signal.resample(x, int(len(x) * SR / sr_))
        x = x * db(LEVEL.get(c['type'], -14)) * c.get('gain', 1.0) / (np.abs(x).max() + 1e-9) * 0.9
    elif not fn: print('unknown cue type, skipped:', c['type']); continue
    else:
        x = fn(**({'d': c['dur']} if c.get('dur') else {}))
        x = lp(x, 5000) * db(LEVEL[c['type']]) * c.get('gain', 1.0) / (np.abs(x).max() + 1e-9) * 0.9
    k = c['type']; pk = peak_of(x)
    align = c.get('align') or ('start' if k in BEDS else 'riser' if k in RISERS else 'peak')
    lead = c.get('lead', 2.5 if k in WHOOSHY else 0.0) / FPSV                     # seconds the peak sits before the event
    if align == 'start': i = int(c['t'] * SR)
    elif align == 'end': i = int(c['t'] * SR) - len(x)
    else:
        i = int((c['t'] - lead) * SR) - pk
        if align == 'riser':                                                     # the build ends on the cue: fade what follows the climax
            f = int(0.12 * SR); x = x.copy(); x[pk + f:] = 0; x[pk:pk + f] *= np.linspace(1, 0, min(f, len(x) - pk))
    if i < 0: x = x[-i:]; pk += i; i = 0                                          # a sound whose build would start before 0 s is trimmed at 0
    n = min(len(x), N - i)
    if n > 0: pan = c.get('pan', 0.0); mix[i:i + n, 0] += x[:n] * (1 - max(0, pan)); mix[i:i + n, 1] += x[:n] * (1 + min(0, pan))
    placed.append({'t': c['t'], 'type': k, 'align': align, 'start': round(i / SR, 3), 'peak_at': round((i + max(0, pk)) / SR, 3),
                   'peak_vs_cue_frames': round(((i + max(0, pk)) / SR - c['t']) * FPSV, 1)})
(P / 'data/cues_placed.json').write_text(json.dumps({'kept': placed, 'dropped': cues_dropped}, indent=1))
# master: gentle soft-clip, peak -1 dBFS
# 26 Nov 2026: no tanh soft-clip (it saturated loud syllables on Tapri ep10); clean peak normalise
mix *= db(-1) / (np.abs(mix).max() + 1e-9)
OUTF = P / os.environ.get('MIXOUT', 'data/mix.wav')
wavfile.write(OUTF, SR, (mix * 32767).astype(np.int16))
# 28 Nov 2026: loudness to -14 LUFS (final_gates/look.py: -14 +-1, true peak <= -1 dBTP). Peak-normalising alone left Day 6 EN at -15.2.
# Measure, apply the gain, brick-wall limit at 0.84 (~ -1.5 dBFS) with no make-up gain; a second pass trims what the limiter took.
import subprocess, re as _re
def _lufs(f):
    r = subprocess.run(['ffmpeg', '-hide_banner', '-nostats', '-i', str(f), '-af', 'ebur128=peak=true', '-f', 'null', '-'], capture_output=True, text=True).stderr
    return float(_re.findall(r'I:\s+(-?[\d.]+) LUFS', r)[-1])
for _ in range(2):
    g = -14.0 - _lufs(OUTF)
    if abs(g) < 0.3: break
    tmp = OUTF.with_suffix('.tmp.wav')
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', str(OUTF), '-af', f'volume={g:.2f}dB,alimiter=limit=0.84:level=disabled', '-ar', str(SR), '-c:a', 'pcm_s16le', str(tmp)], check=True)
    tmp.replace(OUTF)
print(f"loudness {_lufs(OUTF):.1f} LUFS (target -14)")
print(f"data/mix.wav: {DUR:.2f} s · voice: {'yes' if voice is not None else 'NO (captions-only)'} · music: {mus} · {len(cj['cues'])} cues")
