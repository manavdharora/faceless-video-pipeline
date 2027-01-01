"""Voice + the channel score (audio/bed_a.mp3, same settings as Day 8: start 1.183 s, -15 dB, ducked) + effects.  python3 tools/mix.py -> data/mix.wav"""
import os, json, re, subprocess, numpy as np, soundfile as sf
from math import gcd
from scipy import signal
src = open('../itihas-d08-kaikeyi/tools/mix.py').read(); SR = 48000; rng = np.random.default_rng(11)
exec(src[src.index('def lp('):src.index('FX = dict')], globals())
LG = os.environ.get('LG', 'hi'); SX = '' if LG == 'hi' else '_' + LG   # LG=en -> data/mix_en.wav
J = json.load(open(f'data/lines{SX}.json')); L = J['lines']; D = J['duration']; N = int(D * SR); x, sr = sf.read(f'data/voice{SX}.wav'); g = gcd(SR, sr); v = signal.resample_poly(x, SR // g, sr // g)[:N]; v = np.pad(v, (0, N - len(v)))
C = {c['type']: c['t'] for c in json.load(open(f'data/cues_{LG}.json'))['cues']}
fx = np.zeros(N); TMP = '/tmp/m' + SX + '.wav'
def put(buf, t, s, dB):
    i = max(0, int(t * SR)); s = s[:max(0, N - i)]; buf[i:i + len(s)] += s / (np.abs(s).max() + 1e-9) * db(dB)
def ting(f=2900, d=1.1): t = tt(d); return sum(a * np.sin(2 * np.pi * f * k * t) * np.exp(-t * q) for k, a, q in ((1, 1, 5), (1.52, .6, 7), (2.31, .35, 11)))
def drum(f=70, d=.5): t = tt(d); return np.sin(2 * np.pi * np.cumsum(f * (1 + .8 * np.exp(-t * 26))) / SR) * np.exp(-t * 8) + lp(noise(d), 1500) * np.exp(-t * 55) * .35
def fire(d): return lp(noise(d), 700) * .5 + np.where(rng.random(int(d * SR)) > .9996, 1, 0) * 0 + bp((rng.random(int(d * SR)) > .9997) * rng.standard_normal(int(d * SR)), 500, 3000) * 9
def birds(d):
    y = np.zeros(int(d * SR))
    for k in range(int(d * 2.2)): s = sweep(rng.uniform(2300, 2900), rng.uniform(3100, 3900), .09) * np.hanning(int(.09 * SR)); i = int(rng.uniform(0, d - .5) * SR); [y.__setitem__(slice(i + j, i + j + len(s)), y[i + j:i + j + len(s)] + s * rng.uniform(.3, 1)) for j in (0, int(.13 * SR))]
    return y
fade = lambda s, a=.3: s * np.minimum(1, np.minimum(np.arange(len(s)), np.arange(len(s))[::-1]) / (a * SR))
def moo(d=1.1): t = tt(d); f = 118 + 34 * np.sin(np.pi * np.clip(t / d, 0, 1)) - 22 * t / d; y = signal.sawtooth(2 * np.pi * np.cumsum(f) / SR); return (bp(y, 180, 520) + .5 * bp(y, 700, 1100)) * np.sin(np.pi * t / d) ** .6
def growl(d=.9): t = tt(d); return lp(signal.sawtooth(2 * np.pi * np.cumsum(62 + 16 * np.sin(2 * np.pi * 3.1 * t)) / SR), 330) * (.55 + .45 * np.sin(2 * np.pi * 13 * t)) * np.sin(np.pi * t / d)
def crickets(d): t = tt(d); return np.sin(2 * np.pi * 3700 * t) * (np.sin(2 * np.pi * 21 * t) > .1) * (np.sin(2 * np.pi * 1.25 * t) > -.2)
def creak(d=1.0): t = tt(d); return bp(signal.sawtooth(2 * np.pi * np.cumsum(70 + 45 * t / d + 9 * np.sin(2 * np.pi * 5 * t)) / SR), 260, 1300) * (.4 + .6 * np.abs(np.sin(2 * np.pi * 9 * t))) * np.sin(np.pi * t / d)
def putt(d): t = tt(d); return lp(signal.square(2 * np.pi * 31 * t) * .6 + noise(d) * (np.sin(2 * np.pi * 31 * t) > .4), 620)
def shimmer(d): t = tt(d); return sum(a * np.sin(2 * np.pi * f * t + 3 * np.sin(2 * np.pi * r * t)) for f, a, r in ((523, 1, .7), (784, .7, .9), (1046, .45, 1.3), (1568, .2, 1.7)))   # the light figure is near
def span(a, b): return max(.3, C[b] - C[a])
# effects that match the picture
put(fx, 0, fade(shimmer(span('gate', 'belly'))), -31); put(fx, C['gate'] + .05, whoosh(.5), -21); put(fx, C['m_bow'] - .15, whoosh(.55), -18); put(fx, C['m_bow'] + .55, boom(1.6), -14)
put(fx, C['belly'] + .15, growl(), -17); put(fx, C['belly'] + 1.35, growl(.6), -21)
put(fx, C['yard'], fade(birds(span('yard', 'askf'))), -30); put(fx, C['yard'] - .1, whoosh(.35), -23); put(fx, C['father'] + .5, moo(.9), -25); put(fx, C['cow'] + .1, moo(1.2), -20)
put(fx, C['m_milk'] + .5, ting(1900, .7), -17); put(fx, C['m_milk'] + .52, plop(), -21); put(fx, C['nachi'] + .3, moo(.8), -27)
for k in range(3): put(fx, C['three'] + .12 + k * span('three', 'snap') / 3, pop(), -17)
put(fx, C['snap'], slam(), -16); put(fx, C['snap'] + .02, whoosh(.3), -19); put(fx, C['m_death'], boom(2.0), -12); put(fx, C['m_death'] - .5, riser(.5), -21)
for k in range(2): put(fx, C['shock'] + .55 + k * .55, heartbeat(), -19)
put(fx, C['arrive'], fade(wind(span('arrive', 'return'))), -28)
for k in range(5): put(fx, C['arrive'] + .3 + k * .42, thud(), -26)
put(fx, C['empty'] - .1, creak(1.1), -20); put(fx, C['nights'], fade(crickets(span('nights', 'return')), .4), -37)
for k in range(3): put(fx, C['nights'] + k * span('nights', 'return') / 3 + .05, whoosh(.3), -25)
put(fx, C['nights'] + span('nights', 'return') * .6, growl(.8), -21)
put(fx, C['return'] + .05, whoosh(.9), -17); put(fx, C['return'] + .8, boom(1.6), -16); put(fx, C['return'], fade(shimmer(span('return', 'ad'))), -32); put(fx, C['bow'] + .1, whoosh(.5), -22)
for k in range(3): put(fx, C['m_boons'] + .12 + k * .4, sparkle(.8), -20); put(fx, C['m_boons'] + .12 + k * .4, pop(), -22)
put(fx, C['ad'] - .1, whoosh(.35), -21); put(fx, C['ad'], fade(putt(2.2)), -24); put(fx, C['guest'] - .05, whoosh(.3), -23); put(fx, C['guest'] + span('guest', 'leaf') * .6, sparkle(.9), -22)
for k in range(4): put(fx, C['leaf'] + .1 + k * .13, tock(), -20)
put(fx, C['leaf'] + .75, drum(58, .7), -17); put(fx, C['agree'], fade(shimmer(span('agree', 'first'))), -32); put(fx, C['agree'] + .7, tock(), -21)
put(fx, C['first'] + .1, sparkle(.9), -23)
for k in range(9): put(fx, C['m_gold'] - .05 + k * .055, ting(2300 + 170 * (k * 5 % 9), .5), -22)
put(fx, C['m_gold'] + .3, thud(), -19); put(fx, C['hug'], fade(birds(span('hug', 'dodge'))), -31); put(fx, C['hug'] + .8, sparkle(1.0), -24)
put(fx, C['dodge'], fade(shimmer(span('dodge', 'later'))), -32); put(fx, C['dodge'] + .7, whoosh(.4), -20); put(fx, C['later'], drum(58, .7), -17); put(fx, C['later'] + .1, ting(1700, .9), -21)
put(fx, C['you'], fade(shimmer(D - C['you'] - .1)), -31); put(fx, C['you'] + .1, sparkle(1.1), -21); put(fx, D - .75, boom(.7), -18)
lev = signal.lfilter([1 - .9993], [1, -.9993], np.abs(v)); duck = np.clip(lev / (np.percentile(lev, 90) + 1e-9) * 1.6, 0, 1); v = hp(v, 60); v = v / np.sqrt(np.mean(v[np.abs(v) > .01] ** 2)) * db(-17); fx = fx * (1 - .5 * duck)
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', 'audio/bed_a.mp3', '-ar', str(SR), '-ac', '2', TMP], check=True); m = sf.read(TMP)[0][int(1.183 * SR):]; m = np.concatenate([m] * (N // len(m) + 1))[:N]
m = m * np.sqrt(np.mean(v ** 2)) * db(-15) / np.sqrt(np.mean(m ** 2)) * (1 - .45 * duck)[:, None]; tN = np.arange(N) / SR; m *= np.clip(np.minimum(tN / .3, (D - tN) / .8), 0, 1)[:, None]; rest = m.mean(1) + fx
f = int(.2 * SR); e = np.ones(N); e[-f:] = np.linspace(1, 0, f); st = (np.stack([v + fx + .06 * np.roll(fx, 400), v + fx - .06 * np.roll(fx, 400)], 1) + m) * e[:, None]; sf.write(TMP, st * .5, SR, subtype='FLOAT')
def lufs(p): return float(re.findall(r'I:\s+(-?[\d.]+) LUFS', subprocess.run(['ffmpeg', '-hide_banner', '-i', p, '-af', 'ebur128=peak=true', '-f', 'null', '-'], capture_output=True, text=True).stderr)[-1])
gn = -14 - lufs(TMP)
for _ in range(3): subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', TMP, '-af', f'volume={gn}dB,alimiter=limit=0.8:level=disabled', '-c:a', 'pcm_s16le', f'data/mix{SX}.wav'], check=True); l = lufs(f'data/mix{SX}.wav'); gn += -14 - l
z, _ = sf.read(f'data/mix{SX}.wav'); r = lambda q: 20 * np.log10(np.sqrt(np.mean(q ** 2)) + 1e-9); print('voice over the rest, line by line:', [round(r(v[i:j][np.abs(v[i:j]) > .01]) - r(rest[i:j]), 1) for i, j in ((int(q['start'] * SR), int(q['end'] * SR)) for q in L)]); print('LUFS', l, 'peak', round(20 * np.log10(np.abs(z).max()), 1))
