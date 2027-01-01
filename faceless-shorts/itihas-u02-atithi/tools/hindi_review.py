"""Native-Hindi naturalness review by a second model (Gemini).
   python tools/hindi_review.py <proj>/hi [--model <model>]
Default: the Antigravity CLI (agy) on the owner's Google AI Pro sign-in (OAuth, no API cost); model = --model, else
$GEMINI_MODEL, else gemini-4-hydrogen-high. Fallback when agy is not installed or not signed in: the Gemini API with GEMINI_API_KEY
(environment or a .env file in the project or a parent folder), model gemini-4-hydrogen (23 Dec 2026: gemini-flash-latest hung or returned 503).
Sends the Hindi lines (plus the English version as meaning reference, if <proj>/en/script.json exists) and asks for a
1-5 naturalness score per line, the exact problem, and a natural rewrite of similar length that keeps every fact.
Writes <proj>/hi/data/hindi_review.json. Gate: mean >= 4.0 and no line <= 2 (exit 1 otherwise).
Rewrites are SUGGESTIONS: a human (or Claude) applies them, re-runs hindi_lint.py, then voices."""
import json, os, re, shutil, subprocess, sys, tempfile, time, urllib.error, urllib.request
from pathlib import Path

P = Path(sys.argv[1]); S = json.loads((P / 'script.json').read_text(encoding='utf-8'))
def api_key():
    if os.environ.get('GEMINI_API_KEY'): return os.environ['GEMINI_API_KEY'].strip()
    for d in [P.resolve(), *P.resolve().parents]:
        env = d / '.env'
        if env.is_file():
            for line in env.read_text(encoding='utf-8').splitlines():
                if line.strip().startswith('GEMINI_API_KEY='): return line.split('=', 1)[1].strip().strip('"\'')
    return ''


AGY = shutil.which('agy') or str(Path.home() / '.local/bin/agy')
def signed_in():                       # `agy models` answers at once; a review on a signed-out agy hangs instead
    try: return subprocess.run([AGY, 'models'], stdin=subprocess.DEVNULL, capture_output=True, timeout=30).returncode == 0
    except (OSError, subprocess.TimeoutExpired): return False


USE_AGY = signed_in()
KEY = '' if USE_AGY else api_key()
MODEL = sys.argv[sys.argv.index('--model') + 1] if '--model' in sys.argv else os.environ.get('GEMINI_MODEL', 'gemini-4-hydrogen-high' if USE_AGY else 'gemini-4-hydrogen')
en_p = P.parent / 'en' / 'script.json'
EN = {l['key']: l['text'] for l in json.loads(en_p.read_text(encoding='utf-8'))['lines']} if en_p.exists() else {}
rows = [{'i': i, 'key': l.get('key'), 'hindi': l['text'], 'meaning_en': EN.get(l.get('key'), '')} for i, l in enumerate(S['lines'])]
prompt = """You are a native Hindi speaker from North India who writes and voices Hindi storytelling for YouTube Shorts
(mythology channel, narrator speaks casually to the viewer using तुम). Below is a narration script, one JSON row per line,
with the English meaning for reference. Judge ONLY how natural the Hindi sounds when SPOKEN by a storyteller:
does it sound like real spoken Hindi, or like English translated word by word? Typical problems: yes/no questions without
क्या, telegraphic fragments copied from English, translated metaphors, missing कि/तो/ही, stiff or bookish words where a
storyteller would use everyday or devotional words, wrong gender/number agreement, unnatural word order.
For EACH line return: score 1-5 (5 = a native storyteller would say exactly this), problem (short, in English; "" if none),
rewrite (natural Hindi in Devanagari, within ±15% of the original word count, keep every fact, name and number, keep
तुम register; "" if score is 5). Character quotes may use आप. Do NOT change facts or add claims.
Return ONLY a JSON array: [{"i":0,"score":5,"problem":"","rewrite":""}, ...] with no other text.

SCRIPT:
""" + json.dumps(rows, ensure_ascii=False, indent=1)
def via_api():
    if not KEY: print('no GEMINI_API_KEY (environment or .env): cannot review'); sys.exit(2)
    body = json.dumps({'contents': [{'role': 'user', 'parts': [{'text': prompt}]}],
                       'generationConfig': {'temperature': 0.2, 'responseMimeType': 'application/json'}}).encode('utf-8')
    req = urllib.request.Request(f'https://generativelanguage.googleapis.com/v1beta/models/{MODEL}:generateContent',
                                 data=body, headers={'Content-Type': 'application/json', 'x-goog-api-key': KEY})
    for wait in (5, 15, 30, 60, 0):          # 503 = model busy, passes by itself
        try:
            with urllib.request.urlopen(req, timeout=600) as resp: data = json.loads(resp.read().decode('utf-8'))
            break
        except urllib.error.HTTPError as e:
            if e.code == 503 and wait: print(f'Gemini busy, retrying in {wait} s', flush=True); time.sleep(wait); continue
            print(f'Gemini API error {e.code}:', e.read().decode('utf-8', 'replace')[:800]); sys.exit(2)
    return ''.join(p.get('text', '') for c in data.get('candidates', []) for p in c.get('content', {}).get('parts', [])), ''


def via_agy():
    with tempfile.TemporaryDirectory() as ws:        # empty workspace: the reviewer has nothing to read or edit
        r = subprocess.run([AGY, '-p', prompt, '--model', MODEL, '--output-format', 'json', '--disable-slash-commands', '--print-timeout', '15m'],
                           cwd=ws, capture_output=True, text=True, encoding='utf-8', timeout=1000)
    try: d = json.loads(r.stdout)
    except json.JSONDecodeError: return r.stdout, r.stderr
    return d.get('response', ''), (d.get('error') or '') + r.stderr


raw, err = via_agy() if USE_AGY else via_api()
m = re.search(r'\[\s*\{.*\}\s*\]', raw, re.S)
if not m: print('reviewer returned no JSON:\n', raw[-1500:], err[-800:]); sys.exit(2)
rev = json.loads(m.group(0))
sc = [x['score'] for x in rev]; mean = sum(sc) / len(sc); ok = mean >= 4.0 and min(sc) > 2
for x in rev:
    print(f'L{x["i"]} {x["score"]}/5  {x.get("problem","")}')
    if x.get('rewrite'): print(f'      → {x["rewrite"]}')
print(f'RESULT {"PASS" if ok else "FAIL"}  mean {mean:.2f} min {min(sc)}  ({MODEL})')
(P / 'data').mkdir(exist_ok=True)
(P / 'data/hindi_review.json').write_text(json.dumps({'model': MODEL, 'mean': round(mean, 2), 'min': min(sc), 'pass': ok, 'lines': rev},
                                                     ensure_ascii=False, indent=1), encoding='utf-8')
sys.exit(0 if ok else 1)
