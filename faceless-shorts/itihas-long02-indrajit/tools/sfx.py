"""SFX synths ported from _itihas-epic/tools/mix.py (procedural, deterministic). FX[name](d=..) -> mono float array at SR; LEVEL in dB."""
import numpy as np
from scipy import signal
SR = 48000
rng = np.random.default_rng(11)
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
