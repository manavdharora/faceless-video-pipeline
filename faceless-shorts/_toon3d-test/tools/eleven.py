"""ElevenLabs takes of the whole test script in one go, with letter timings.  python3 tools/eleven.py   -> takes/el_<name>.mp3 + .json
The key is a network secret on the cloud environment (header xi-api-key is added outside this machine); nothing secret is read here. Existing takes are never paid for twice."""
import json, base64, sys, urllib.request, urllib.error
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
T = Path('takes'); T.mkdir(exist_ok=True); L = [l['text'] for l in json.load(open('data/script.json'))['lines']]
TAG = ['[playful storyteller, lively, quick pace] ', '[building up, excited] ', '[amused] ', '[faster, thrilled] ', '[low, suspenseful] ']
tagged = ' '.join(a + b for a, b in zip(TAG, L)); plain = ' '.join(L)
JOBS = {'viraj_epic_v4': ('CN3wrf4wja2qO5yPhs0E', 'eleven_v4', tagged, .4), 'viraj_narrator_v4': ('FmBhnvP58BK0vz65OOj7', 'eleven_v4', tagged, .4), 'rakshit_v4': ('k1QOdxmfP7snU9FBdiLb', 'eleven_v4', tagged, .4),
        'shivank_v4': ('3zfVMgyQmfzZpm8pYvD2', 'eleven_v4', tagged, .4), 'viraj_expressive_v4': ('3AMU7jXQuQa3oRvRqUmb', 'eleven_v4', tagged, .4), 'viraj_epic_ml2': ('CN3wrf4wja2qO5yPhs0E', 'eleven_multilingual_v2', plain, .4)}
light = '[warm, amused storyteller] ' + ' '.join(L[:4]) + ' [low, slower] ' + L[4]
E, N, R = 'CN3wrf4wja2qO5yPhs0E', 'FmBhnvP58BK0vz65OOj7', 'k1QOdxmfP7snU9FBdiLb'
JOBS |= {'2_viraj_epic_v4_light': (E, 'eleven_v4', light, .65), '2_viraj_narrator_v4_light': (N, 'eleven_v4', light, .65), '2_viraj_epic_v4_plain': (E, 'eleven_v4', plain, .5), '2_viraj_narrator_v4_plain': (N, 'eleven_v4', plain, .5),
         '2_rakshit_v4_plain': (R, 'eleven_v4', plain, .5), '2_viraj_epic_v3_plain': (E, 'eleven_v3', plain, .5), '2_viraj_narrator_ml2': (N, 'eleven_multilingual_v2', plain, .35)}
X = '3AMU7jXQuQa3oRvRqUmb'   # Viraj - Rich, Confident and Expressive: 0.87 against the reference reel (reel against itself 0.88)
tease = '[amused] ' + L[0] + ' ' + L[1] + ' ' + L[2] + ' [faster] ' + L[3] + ' [suspenseful] ' + L[4]
JOBS |= {'3_vx_plain': (X, 'eleven_v4', plain, .5), '3_vx_plain_low': (X, 'eleven_v4', plain, .3), '3_vx_tease': (X, 'eleven_v4', tease, .5), '3_vx_ml2': (X, 'eleven_multilingual_v2', plain, .35), '3_vx_v3': (X, 'eleven_v3', plain, .5)}
JOBS |= {'4_vx_ml2_fast': (X, 'eleven_multilingual_v2', plain, .35, 1.12), '4_vx_ml2_fast_b': (X, 'eleven_multilingual_v2', plain, .3, 1.12, 21)}
JOBS |= {'5_vx_v4_brisk': (X, 'eleven_v4', '[brisk pace] ' + plain, .5), '5_vx_v4_tight': (X, 'eleven_v4', plain.replace('। ', ', ').replace(',,', ','), .5)}
pace = '[brisk pace] ' + ' '.join(L[:3]) + ' [faster, urgent] ' + L[3] + ' [slow, hushed] ' + L[4]
JOBS |= {'6_vx_v4_paced': (X, 'eleven_v4', pace, .5), '6_vx_v4_paced_b': (X, 'eleven_v4', pace, .5, 1, 33)}
def go(k):
    v, m, t, st, *x = JOBS[k]; sp = x[0] if x else 1; seed = x[1] if len(x) > 1 else 7; o = T / f'el_{k}.mp3'
    if o.exists(): return k, 'have it'
    b = json.dumps({'text': t, 'model_id': m, 'voice_settings': {'stability': st, 'similarity_boost': .75, **({'speed': sp} if sp != 1 else {})}, 'seed': seed}).encode()
    try: r = urllib.request.urlopen(urllib.request.Request(f'https://api.elevenlabs.io/v1/text-to-speech/{v}/with-timestamps?output_format=mp3_44100_128', b, {'Content-Type': 'application/json'}), timeout=100); d = json.load(r)
    except urllib.error.HTTPError as e: return k, f'HTTP {e.code} ' + e.read().decode()[:400]
    o.write_bytes(base64.b64decode(d['audio_base64'])); o.with_suffix('.json').write_text(json.dumps(d.get('alignment'), ensure_ascii=False)); return k, f"ok, cost {r.headers.get('character-cost')}"
if __name__ == '__main__':
    with ThreadPoolExecutor(2) as ex:
        for r in ex.map(go, sys.argv[1:] or JOBS): print(*r, flush=True)
