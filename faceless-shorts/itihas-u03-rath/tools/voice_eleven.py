"""One ElevenLabs take of the whole script, paced line by line, then cut into lines. python3 tools/voice_eleven.py [seed]
Key: ELEVENLABS_API_KEY in the environment (or a network secret the Claude cloud proxy adds). A take that exists is never paid for twice."""
import os, json, base64, sys, subprocess, urllib.request, urllib.error
from pathlib import Path
import numpy as np, soundfile as sf
seed = int(sys.argv[1]) if len(sys.argv) > 1 else 7; LG = os.environ.get('LG', 'hi'); VO = os.environ.get('VOICE', ''); PF = '' if LG == 'hi' else LG + VO[:3] + '_'   # LG=en VOICE=<id> for another language / voice
D = json.load(open(LG + '/script.json')); V = D['voice']; L = D['lines']; Path('takes').mkdir(exist_ok=True)
TAG = {'brisk': '[brisk pace] ', 'faster': '[faster, urgent] ', 'slow': '[slow, hushed] ', 'normal': '[natural pace] '}
say = [l.get('say', l['text']).replace('«', '"').replace('»', '"') for l in L]; txt, last = '', None
for l, s in zip(L, say): txt += (' ' if txt else '') + (TAG[l['pace']] if l['pace'] != last else '') + s; last = l['pace']
o = Path(f'takes/{PF}s{seed}.mp3')
if not o.exists():
    b = json.dumps({'text': txt, 'model_id': V['model'], 'voice_settings': {'stability': V['stability'], 'similarity_boost': V['similarity']}, 'seed': seed}).encode()
    try: r = urllib.request.urlopen(urllib.request.Request(f"https://api.elevenlabs.io/v1/text-to-speech/{VO or V['voice_id']}/with-timestamps?output_format=mp3_44100_128", b, {'Content-Type': 'application/json', **({'xi-api-key': os.environ['ELEVENLABS_API_KEY']} if os.environ.get('ELEVENLABS_API_KEY') else {})}), timeout=180); d = json.load(r)
    except urllib.error.HTTPError as e: sys.exit(f'HTTP {e.code} ' + e.read().decode()[:300])
    o.write_bytes(base64.b64decode(d['audio_base64'])); o.with_suffix('.json').write_text(json.dumps(d['alignment'], ensure_ascii=False)); print('cost', r.headers.get('character-cost'), 'for', len(txt))
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', str(o), '-ac', '1', str(o.with_suffix('.wav'))], check=True)
x, sr = sf.read(o.with_suffix('.wav'), dtype='float32'); d = json.load(open(o.with_suffix('.json'))); t = ''.join(d['characters']); a, b = d['character_start_times_seconds'], d['character_end_times_seconds']; p = 0; S = []
for s in say: i = t.index(s, p); p = i + len(s); S.append((a[i], b[p - 1]))
env = np.sqrt(np.convolve(x ** 2, np.ones(int(.01 * sr)) / int(.01 * sr), 'same'))
def quiet(t0, t1): i, j = int(max(0, t0) * sr), int(min(len(x) / sr, t1) * sr); return i + int(np.argmin(np.convolve(env[i:j], np.ones(400) / 400, 'same'))) if j > i else i
cuts = [0] + [quiet(S[k][1] - .15, S[k + 1][0] + .1) for k in range(len(S) - 1)] + [len(x)]; tot = 0
for k in range(len(S)):
    y = x[cuts[k]:cuts[k + 1]]; q = env[cuts[k]:cuts[k + 1]] < .008; keep = np.ones(len(y), bool); i = 0; cap = .34 if L[k]['pace'] == 'slow' else .22
    while i < len(y):
        if q[i]:
            j = i
            while j < len(y) and q[j]: j += 1
            if (j - i) > cap * sr: h = int(cap / 2 * sr); keep[i + h:j - h] = False
            i = j
        else: i += 1
    y = y[keep]; w = np.where(np.abs(y) > .01)[0]; y = y[max(0, w[0] - int(.03 * sr)):w[-1] + int(.08 * sr)]; tot += len(y) / sr; sf.write(f'takes/{PF}s{seed}_L{k}.wav', y, sr); print(L[k]['key'], round(len(y) / sr, 2), f"{len(say[k]) / (len(y) / sr):.1f} letters/s")
print('total', round(tot, 1))
