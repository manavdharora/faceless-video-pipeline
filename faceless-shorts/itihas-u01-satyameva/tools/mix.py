"""Voice + the channel score (audio/bed_a.mp3, same settings as Day 8: start 1.183 s, -15 dB, ducked) + effects.  python3 tools/mix.py -> data/mix.wav"""
import os, json, re, subprocess, numpy as np, soundfile as sf
from math import gcd
from scipy import signal
src = open('../itihas-d08-kaikeyi/tools/mix.py').read(); SR = 48000; rng = np.random.default_rng(11)
exec(src[src.index('def lp('):src.index('FX = dict')], globals())
LG = os.environ.get('LG', 'hi'); SX = '' if LG == 'hi' else '_' + LG   # LG=en -> data/mix_en.wav
EN = {'जेब': 'pocket', 'मुंडक': 'Mundaka', 'नानृतम्': 'Nanritam', 'झूठ': 'not'}
J = json.load(open(f'data/lines{SX}.json')); L = J['lines']; D = J['duration']; N = int(D * SR); x, sr = sf.read(f'data/voice{SX}.wav'); g = gcd(SR, sr); v = signal.resample_poly(x, SR // g, sr // g)[:N]; v = np.pad(v, (0, N - len(v)))
C = {c['type']: c['t'] for c in json.load(open(f'data/cues_{LG}.json'))['cues']}; w = lambda i, s: next(q['s'] for q in L[i]['words'] if (s if LG == 'hi' else EN[s]) in q['w'])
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
# effects that match the picture
put(fx, w(0, 'जेब') - .02, whoosh(.3), -19); put(fx, w(0, 'जेब') + .1, ting(), -20); put(fx, C['toss'], ting(3200), -17); put(fx, C['toss'] + .05, whoosh(.5), -19); put(fx, C['glow'] - .1, whoosh(.25), -24); put(fx, C['macro'] - .15, whoosh(.35), -17); put(fx, C['macro'] + .12, ting(2400, 1.6), -17); put(fx, C['macro'] + .1, boom(1.4), -16)
hit = w(1, 'मुंडक'); put(fx, C['sheet'] - .1, whoosh(.4), -20); put(fx, hit - .32, whoosh(.32), -18); put(fx, hit + .03, slam(), -14); put(fx, hit + .05, ting(2600), -20)
put(fx, C['half'] - .1, whoosh(.4), -20); nan = w(2, 'नानृतम्'); put(fx, nan - .5, riser(.5), -20); put(fx, nan, boom(1.8), -13); put(fx, nan + .02, sparkle(1.2), -20)
pop_ = w(2, 'झूठ'); d = pop_ - C['lie']; put(fx, C['lie'], fade(lp(signal.sawtooth(2 * np.pi * 46 * tt(d)) * (.6 + .4 * np.sin(2 * np.pi * 9 * tt(d))), 420)), -17); a = tt(.75); put(fx, pop_, fade(lp(signal.square(2 * np.pi * np.cumsum(240 + 130 * np.sin(2 * np.pi * 15 * a) - 150 * a) / SR), 1700) + lp(noise(.75), 2200) * .8, .05), -16)
for s, e in (('valley', 'ask'), ('court', 'truth'), ('smile', 'write')): put(fx, C[s], fade(birds(C[e] - C[s])), -30)
put(fx, C['ask'], fade(fire(C['court'] - C['ask'])), -31)
for k in range(5): put(fx, C['ask'] + k * .19, drum(95, .16), -23)
put(fx, C['court'] + .2, whoosh(.35), -22); put(fx, C['guru'], drum(58, .8), -14); put(fx, C['tempt'] + .1, plop(), -17); put(fx, C['tempt'] + .3, sparkle(.8), -24)
for k in range(5): put(fx, C['truth'] + .05 + k * .58, heartbeat(), -17)
put(fx, C['gasp'] + .1, whoosh(.3), -18); put(fx, C['smile'] + .3, sparkle(1.0), -23)
for k in range(5): put(fx, C['wood'] + k * .25, drum(95, .16), -21)
z = int((C['rise'] - C['write'] - .4) * SR); put(fx, C['write'] + .1, fade(bp(noise(z / SR), 900, 3200) * (.35 + .65 * np.abs(np.sin(np.arange(z) / SR * 17)))), -27)
for k in range(6): put(fx, C['rise'] + .1 + k * .08, pop(), -20)
put(fx, C['rise'], whoosh(.5), -18); put(fx, C['inside'], whoosh(.6), -22); put(fx, C['end'], ting(3200), -16); put(fx, C['end'] + .1, whoosh(.5), -20); put(fx, C['end'] + 1.1, ting(2400, 1.4), -18)
lev = signal.lfilter([1 - .9993], [1, -.9993], np.abs(v)); duck = np.clip(lev / (np.percentile(lev, 90) + 1e-9) * 1.6, 0, 1); v = hp(v, 60); v = v / np.sqrt(np.mean(v[np.abs(v) > .01] ** 2)) * db(-17); fx = fx * (1 - .5 * duck)
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', 'audio/bed_a.mp3', '-ar', str(SR), '-ac', '2', TMP], check=True); m = sf.read(TMP)[0][int(1.183 * SR):]; m = np.concatenate([m] * (N // len(m) + 1))[:N]
m = m * np.sqrt(np.mean(v ** 2)) * db(-15) / np.sqrt(np.mean(m ** 2)) * (1 - .45 * duck)[:, None]; tN = np.arange(N) / SR; m *= np.clip(np.minimum(tN / .3, (D - tN) / .8), 0, 1)[:, None]; rest = m.mean(1) + fx
f = int(.2 * SR); e = np.ones(N); e[-f:] = np.linspace(1, 0, f); st = (np.stack([v + fx + .06 * np.roll(fx, 400), v + fx - .06 * np.roll(fx, 400)], 1) + m) * e[:, None]; sf.write(TMP, st * .5, SR, subtype='FLOAT')
def lufs(p): return float(re.findall(r'I:\s+(-?[\d.]+) LUFS', subprocess.run(['ffmpeg', '-hide_banner', '-i', p, '-af', 'ebur128=peak=true', '-f', 'null', '-'], capture_output=True, text=True).stderr)[-1])
gn = -14 - lufs(TMP)
for _ in range(3): subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', TMP, '-af', f'volume={gn}dB,alimiter=limit=0.8:level=disabled', '-c:a', 'pcm_s16le', f'data/mix{SX}.wav'], check=True); l = lufs(f'data/mix{SX}.wav'); gn += -14 - l
z, _ = sf.read(f'data/mix{SX}.wav'); r = lambda q: 20 * np.log10(np.sqrt(np.mean(q ** 2)) + 1e-9); print('voice over the rest, line by line:', [round(r(v[i:j][np.abs(v[i:j]) > .01]) - r(rest[i:j]), 1) for i, j in ((int(q['start'] * SR), int(q['end'] * SR)) for q in L)]); print('LUFS', l, 'peak', round(20 * np.log10(np.abs(z).max()), 1))
