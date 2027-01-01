"""Test mix: voice + drums, snores, water, footsteps + tabla bed. No samples.  python3 tools/mix.py B -> data/mix_B.wav"""
import json, sys, subprocess, re, numpy as np, soundfile as sf
from math import gcd
from scipy import signal
V = sys.argv[1]; src = open('../itihas-d08-kaikeyi/tools/mix.py').read(); SR = 48000; rng = np.random.default_rng(11)
exec(src[src.index('def lp('):src.index('FX = dict')], globals())
J = json.load(open(f'data/lines_{V}.json')); L = J['lines']; D = J['duration']; N = int(D * SR); x, sr = sf.read(f'data/voice_{V}.wav'); g = gcd(SR, sr); v = signal.resample_poly(x, SR // g, sr // g)[:N]; v = np.pad(v, (0, N - len(v)))
fr = lambda i, u: L[i]['start'] + u * (L[i]['end'] - L[i]['start']); fx = np.zeros(N); bed = np.zeros(N)
def put(buf, t, s, dB):
    i = max(0, int(t * SR)); s = s[:max(0, N - i)]; buf[i:i + len(s)] += s / (np.abs(s).max() + 1e-9) * db(dB)
def dhol(low=True):
    d = 0.42; t = tt(d); f = 62 if low else 150; y = np.sin(2 * np.pi * np.cumsum(f * (1 + 0.9 * np.exp(-t * 28))) / SR) * np.exp(-t * (9 if low else 20)); return y + lp(noise(d), 1800) * np.exp(-t * 60) * 0.5
def snore(d=1.1):
    t = tt(d); k = np.sin(np.pi * np.clip(t / d, 0, 1)) ** 1.3; return lp((signal.sawtooth(2 * np.pi * 34 * t) * 0.7 + noise(d) * 0.35) * (0.6 + 0.4 * np.sin(2 * np.pi * 17 * t)), 520) * k
cut = dict(face=fr(0, .5), drums=L[1]['start'] - .12, s1=fr(1, .56), pour=L[2]['start'] - .12, spout=fr(2, .34), s2=fr(2, .72), run=L[3]['start'] - .12, orbit=fr(3, .52), hush=L[4]['start'] - .1, eye=fr(4, .6))
# bed: low dhol pulse, a drone under everything until the hush
b = 60 / 112
for k in range(int(cut['hush'] / b * 2)):
    t = k * b / 2
    if cut['s1'] < t < cut['pour'] or cut['s2'] < t < cut['run'] : continue
    if k % 8 in (0, 3, 6): put(bed, t, dhol(True), -15)
    if k % 8 in (2, 5, 7): put(bed, t, dhol(False), -22)
t = np.arange(N) / SR; dr = sum(np.sin(2 * np.pi * f * t + p) * a for f, a, p in ((73.4, 1, 0), (110, .5, 1), (146.8, .35, 2))) * (0.8 + 0.2 * np.sin(2 * np.pi * 0.6 * t)); bed += dr / np.abs(dr).max() * db(-27)
for k in range(9): put(fx, cut['drums'] + k / 5.4, dhol(k % 2 == 0), -9)                  # the visible drummers
for tt_, a in ((0.5, -21), (2.4, -20), (cut['s1'] + .05, -13), (cut['s2'] + .05, -13)): put(fx, tt_, snore(), a)
put(fx, cut['pour'] + .2, lp(noise(1.3), 1500) * np.linspace(1, .6, int(1.3 * SR)), -20); put(fx, cut['pour'] + .35, bubbles(1.0), -19); put(fx, cut['spout'] + .08, whoosh(.45), -14); put(fx, cut['spout'] + .1, bubbles(1.2), -17)
for k in range(46): put(fx, cut['run'] + k * (cut['hush'] - cut['run']) / 46 + rng.uniform(0, .02), thud(), -21 + rng.uniform(-3, 2))
for c in ('face', 'pour', 'orbit'): put(fx, cut[c] - .12, whoosh(.32), -21)
for k in range(3): put(fx, cut['hush'] + .25 + k * .72, heartbeat(), -12)
E0 = cut['eye'] + .34; put(fx, E0 - .55, riser(.55), -20); put(fx, E0, boom(2.0), -11); put(fx, E0, slam(), -13)
lev = signal.lfilter([1 - .9993], [1, -.9993], np.abs(v)); duck = np.clip(lev / (np.percentile(lev, 90) + 1e-9) * 1.6, 0, 1); v = hp(v, 60); v = v / np.sqrt(np.mean(v[np.abs(v) > .01] ** 2)) * db(-17); rest = bed * (1 - .5 * duck) + fx * (1 - .66 * duck)
y = v + rest; f = int(.25 * SR); y[-f:] *= np.linspace(1, 0, f); st = np.stack([y + .06 * np.roll(rest, 400), y - .06 * np.roll(rest, 400)], 1); sf.write('/tmp/m.wav', st * .5, SR, subtype='FLOAT')
def lufs(p): return float(re.findall(r'I:\s+(-?[\d.]+) LUFS', subprocess.run(['ffmpeg', '-hide_banner', '-i', p, '-af', 'ebur128=peak=true', '-f', 'null', '-'], capture_output=True, text=True).stderr)[-1])
gn = -14 - lufs('/tmp/m.wav')
for _ in range(3): subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', '/tmp/m.wav', '-af', f'volume={gn}dB,alimiter=limit=0.8:level=disabled', '-c:a', 'pcm_s16le', f'data/mix_{V}.wav'], check=True); l = lufs(f'data/mix_{V}.wav'); gn += -14 - l
z, _ = sf.read(f'data/mix_{V}.wav'); r = lambda q: 20 * np.log10(np.sqrt(np.mean(q ** 2)) + 1e-9); print('voice over the rest, line by line:', [round(r(v[i:j][np.abs(v[i:j]) > .01]) - r(rest[i:j]), 1) for i, j in ((int(q['start'] * SR), int(q['end'] * SR)) for q in L)], 'dB'); print(V, 'LUFS', l, 'peak', round(20 * np.log10(np.abs(z).max()), 1), 'voice over rest dB', round(r(v[np.abs(v) > .01]) - r(rest), 1))
