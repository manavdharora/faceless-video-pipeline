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
def crickets(d): t = tt(d); return np.sin(2 * np.pi * 3700 * t) * (np.sin(2 * np.pi * 21 * t) > .1) * (np.sin(2 * np.pi * 1.25 * t) > -.2)
def shimmer(d): t = tt(d); return sum(a * np.sin(2 * np.pi * f * t + 3 * np.sin(2 * np.pi * r * t)) for f, a, r in ((523, 1, .7), (784, .7, .9), (1046, .45, 1.3), (1568, .2, 1.7)))   # the light figure is near
def span(a, b): return max(.3, C[b] - C[a])
def hoofs(d, r=5.6, wild=0):   # four soft beats per stride
    y = np.zeros(int(d * SR) + SR)
    for k in range(int(d * r)):
        for j, o in enumerate((0, .09, .2, .29)): t0 = (k + o * 2.2 + (rng.uniform(-.09, .09) if wild else 0)) / r; h = lp(noise(.07), 900) * np.exp(-tt(.07) * 60) + sweep(210 + 25 * j, 95, .07) * np.exp(-tt(.07) * 45); i = max(0, int(t0 * SR)); y[i:i + len(h)] += h[:max(0, len(y) - i)] * rng.uniform(.6, 1)
    return y[:int(d * SR)]
def neigh(d=.9): t = tt(d); f = 760 - 330 * t / d + 60 * np.sin(2 * np.pi * 13 * t); return bp(signal.sawtooth(2 * np.pi * np.cumsum(f) / SR) + .3 * noise(d), 500, 2600) * np.sin(np.pi * t / d) ** .7 * (.65 + .35 * np.sin(2 * np.pi * 13 * t))
def trumpet(d=.75): t = tt(d); f = 330 + 210 * np.minimum(1, t / .16) + 14 * np.sin(2 * np.pi * 24 * t); return bp(signal.sawtooth(2 * np.pi * np.cumsum(f) / SR), 350, 2400) * np.sin(np.pi * t / d) ** .5
def swipe(): return whoosh(.16) + 0
def blip(f=880): t = tt(.13); return np.sin(2 * np.pi * f * t) * np.exp(-t * 26)
# effects that match the picture
put(fx, 0, fade(crickets(span('flick', 'death')), .3), -40); put(fx, 0, whoosh(.25), -21)
for k in range(5): put(fx, .04 + k * .238, swipe(), -21); put(fx, .1 + k * .238, blip((880, 990, 1175, 1320, 1175)[k]), -21)   # five reels flick past
put(fx, C['pick'], pop(), -19)
for k in range(9): put(fx, C['m_hour'] + .02 + k * .115, tock(), -17)
put(fx, C['m_hour'], whoosh(1.0), -20); put(fx, C['m_hour'] + 1.08, ting(1750, 1.2), -15); put(fx, C['death'] - .4, riser(.45), -23); put(fx, C['death'], boom(2.0), -13)
put(fx, C['death'], fade(shimmer(span('death', 'askq'))), -32); put(fx, C['boy'], sparkle(.9), -23)
for k in range(3): put(fx, C['gives'] + .5 + k * .22, sparkle(.8), -21); put(fx, C['gives'] + .5 + k * .22, pop(), -23)
put(fx, C['askq'] + .05, whoosh(.3), -22); put(fx, C['askq'] + .15, ting(1500, 1.0), -21); put(fx, C['after'], drum(52, .9), -15)
for k in range(2): put(fx, C['after'] + .35 + k * .62, heartbeat(), -18)
put(fx, C['dodge'] + .2, whoosh(.45), -18); put(fx, C['dodge'], fade(shimmer(span('dodge', 'eleph'))), -32)
put(fx, C['eleph'] - .1, whoosh(.25), -19); put(fx, C['m_el'] + .15, thud(), -11); put(fx, C['m_el'] + .2, trumpet(.5), -22)
put(fx, C['goldp'] - .05, whoosh(.2), -21)
for k in range(9): put(fx, C['m_gold'] + .1 + k * .05, ting(2300 + 170 * (k * 5 % 9), .5), -23)
put(fx, C['m_gold'] + .13, thud(), -15); put(fx, C['years'] - .05, whoosh(.25), -20); put(fx, C['years'] + .2, thud(), -16)
for k in range(3): put(fx, C['years'] + k * span('years', 'refuse') / 3 + .02, pop(), -19)
put(fx, C['refuse'] + .05, drum(60, .7), -17)
for k in range(int(span('pot', 'rath') / .19)): put(fx, C['pot'] + .05 + k * .19, ting(2100 + 190 * (k * 4 % 7), .35), -27)
put(fx, C['rath'] + .3, sparkle(1.2), -20); put(fx, C['rath'] + .3, whoosh(.5), -21); put(fx, C['body'] - .12, whoosh(.4), -18); put(fx, C['body'], boom(1.4), -17)
put(fx, C['body'], fade(hoofs(C['slack'] - C['body'], 2.6), .3), -27); put(fx, C['eyes'] + .15, neigh(.8), -25)
for k in ('body', 'eyes', 'driver', 'mind', 'owner'): put(fx, C[k] + .06, tock(), -17); put(fx, C[k] + .06, ting(1900, .5), -24)
put(fx, C['m_mind'] + .05, sparkle(1.2), -18); put(fx, C['slack'] + .1, sweep(420, 150, .5) * np.hanning(int(.5 * SR)), -21); put(fx, C['slack'], fade(hoofs(span('slack', 'wild'), 2.6), .1), -27)
put(fx, C['wild'], slam(), -17); put(fx, C['wild'] + .05, neigh(1.0), -18); put(fx, C['wild'], fade(hoofs(C['tight'] - C['wild'], 4.6, 1), .1), -20); put(fx, C['wild'], fade(wind(C['tight'] - C['wild'])), -27)
put(fx, C['reel1'], whoosh(.2), -18); put(fx, C['reel1'] + .08, blip(880), -17); put(fx, C['reel1'] + .19, blip(1175), -18)
for k in range(4): put(fx, C['reel2'] + k * .13, pop(), -18); put(fx, C['reel2'] + k * .13 + .03, blip(880 + 150 * k), -20)
put(fx, C['tight'] + .02, whoosh(.3), -18); put(fx, C['tight'] + .4, slam(), -15); put(fx, C['tight'] + .42, neigh(.6), -25); put(fx, C['tight'] + .7, fade(hoofs(C['nothorse'] - C['tight'] - .7, 2.4), .2), -26)
put(fx, C['goal'], sparkle(1.5), -21); put(fx, C['goal'], fade(birds(span('goal', 'nothorse'))), -30); put(fx, C['nothorse'] + .75, boing(), -23); put(fx, C['owner'], boom(1.8), -13); put(fx, C['owner'] + .1, sparkle(1.2), -20)
put(fx, C['say'], fade(crickets(D - C['say'] - .1), .4), -40); put(fx, C['who'] - .05, whoosh(.5), -18); put(fx, C['who'] + .45, drum(55, .8), -14); put(fx, C['who'] + .5, sweep(170, 120, .5) * np.hanning(int(.5 * SR)), -21)
for k in range(4): put(fx, C['who'] + .9 + k * .55, swipe(), -26)
put(fx, C['you'] + .75, boing(), -24); put(fx, D - .7, blip(990), -18)
lev = signal.lfilter([1 - .9993], [1, -.9993], np.abs(v)); duck = np.clip(lev / (np.percentile(lev, 90) + 1e-9) * 1.6, 0, 1); v = hp(v, 60); v = v / np.sqrt(np.mean(v[np.abs(v) > .01] ** 2)) * db(-17); fx = fx * (1 - .5 * duck)
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', 'audio/bed_a.mp3', '-ar', str(SR), '-ac', '2', TMP], check=True); m = sf.read(TMP)[0][int(1.183 * SR):]; m = np.concatenate([m] * (N // len(m) + 1))[:N]
m = m * np.sqrt(np.mean(v ** 2)) * db(-15) / np.sqrt(np.mean(m ** 2)) * (1 - .45 * duck)[:, None]; tN = np.arange(N) / SR; m *= np.clip(np.minimum(tN / .3, (D - tN) / .8), 0, 1)[:, None]; rest = m.mean(1) + fx
f = int(.2 * SR); e = np.ones(N); e[-f:] = np.linspace(1, 0, f); st = (np.stack([v + fx + .06 * np.roll(fx, 400), v + fx - .06 * np.roll(fx, 400)], 1) + m) * e[:, None]; sf.write(TMP, st * .5, SR, subtype='FLOAT')
def lufs(p): return float(re.findall(r'I:\s+(-?[\d.]+) LUFS', subprocess.run(['ffmpeg', '-hide_banner', '-i', p, '-af', 'ebur128=peak=true', '-f', 'null', '-'], capture_output=True, text=True).stderr)[-1])
gn = -14 - lufs(TMP)
for _ in range(3): subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', TMP, '-af', f'volume={gn}dB,alimiter=limit=0.8:level=disabled', '-c:a', 'pcm_s16le', f'data/mix{SX}.wav'], check=True); l = lufs(f'data/mix{SX}.wav'); gn += -14 - l
z, _ = sf.read(f'data/mix{SX}.wav'); r = lambda q: 20 * np.log10(np.sqrt(np.mean(q ** 2)) + 1e-9); print('voice over the rest, line by line:', [round(r(v[i:j][np.abs(v[i:j]) > .01]) - r(rest[i:j]), 1) for i, j in ((int(q['start'] * SR), int(q['end'] * SR)) for q in L)]); print('LUFS', l, 'peak', round(20 * np.log10(np.abs(z).max()), 1))
