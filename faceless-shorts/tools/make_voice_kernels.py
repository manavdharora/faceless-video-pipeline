"""Write the Kaggle voice kernels for one Itihas Short straight from its script.json files (28 Nov 2026), so the lines on
Kaggle can never drift from the scripts:
  python tools/make_voice_kernels.py <proj> <slug> [--hi-kernels 2] [--hi-takes 3] [--en-takes 4] [--only 0,3]
-> kaggle/<slug>-hi-a, <slug>-hi-b (svara clone of narrator_hi, temperature 0.4, different seeds per kernel so takes don't repeat)
   kaggle/<slug>-en (VoxCPM2, narrator_en). Push with: kaggle kernels push -p kaggle/<name>  (max 2 GPU sessions at once).
Take names: hi kernel a -> t0..t2, kernel b -> t3..t5 (voice_assemble reads every hi_L<i>_t<k>.wav it finds)."""
import json, re, sys, argparse
from pathlib import Path

ap = argparse.ArgumentParser(); ap.add_argument('proj'); ap.add_argument('slug')
ap.add_argument('--hi-kernels', type=int, default=2); ap.add_argument('--hi-takes', type=int, default=3); ap.add_argument('--en-takes', type=int, default=4)
ap.add_argument('--only', default=''); ap.add_argument('--temp', type=float, default=0.4); ap.add_argument('--langs', default='hi,en')
a = ap.parse_args()
P = Path(a.proj); ROOT = Path(__file__).resolve().parents[2]; K = ROOT / 'kaggle'
only = [int(x) for x in a.only.split(',') if x != '']
langs = a.langs.split(',')

def meta(name):
    return {"id": f"YOUR_KAGGLE_USERNAME/{name}", "title": name, "code_file": "render.py", "language": "python", "kernel_type": "script", "is_private": True,
            "enable_gpu": True, "enable_internet": True, "machine_shape": "NvidiaTeslaT4", "dataset_sources": ["YOUR_KAGGLE_USERNAME/voice-refs"],
            "competition_sources": [], "kernel_sources": []}

def write(name, code):
    d = K / name; d.mkdir(parents=True, exist_ok=True)
    (d / 'render.py').write_text(code, encoding='utf-8'); (d / 'kernel-metadata.json').write_text(json.dumps(meta(name), indent=1), encoding='utf-8')
    print('wrote', d)

if 'hi' in langs:
    base = (K / 'itihas-clone-fix' / 'render.py').read_text(encoding='utf-8')
    hi = [l['text'] for l in json.loads((P / 'hi/script.json').read_text(encoding='utf-8'))['lines']]
    for j in range(a.hi_kernels):
        code = re.sub(r'^LINES = .*$', 'LINES = ' + json.dumps(hi, ensure_ascii=False), base, count=1, flags=re.M)
        code = re.sub(r'^ONLY = .*$', 'ONLY = ' + json.dumps(only or list(range(len(hi)))), code, count=1, flags=re.M)
        code = re.sub(r'temperature=[\d.]+', f'temperature={a.temp}', code)
        code = code.replace('hi_L{i}_t{k + 10}.wav', 'hi_L{i}_t{k + %d}.wav' % (j * a.hi_takes))
        code = re.sub(r'(\+ \[SOA, SOS\], )\d+, \d+\)', lambda m: f'{m.group(1)}{a.hi_takes}, {9000 + 1000 * j})', code)
        assert f'{a.hi_takes}, {9000 + 1000 * j})' in code, 'svara_run call not found'
        write(f'{a.slug}-hi-{"ab"[j]}', code)

if 'en' in langs:
    base = (K / 'itihas-render' / 'render.py').read_text(encoding='utf-8')
    en = [l['text'] for l in json.loads((P / 'en/script.json').read_text(encoding='utf-8'))['lines']]
    code = re.sub(r'^LINES = .*$', 'LINES = ' + json.dumps({'en': en}, ensure_ascii=False), base, count=1, flags=re.M)
    code = re.sub(r'^TAKES = .*$', f'TAKES = {a.en_takes}', code, count=1, flags=re.M)
    if only: code = code.replace('for li, t in enumerate(lines):', f'for li, t in enumerate(lines):\n            if li not in {only}: continue', 1)
    write(f'{a.slug}-en', code)
