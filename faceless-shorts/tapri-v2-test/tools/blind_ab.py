"""Build a loudness-matched blind A/B folder from several assembled narrations of the same script.
   python tools/blind_ab.py <out_dir> <seed> name=<proj_dir> [name=<proj_dir> ...] [--lines 3,8,9]
Each <proj_dir> holds data/narration.wav + data/lines.json. Writes full_<X>.wav, line<i>_<X>.wav (-16 LUFS, 48 kHz),
KEY_dont_peek.json and README.txt."""
import json, random, subprocess, sys
from pathlib import Path

args = [a for a in sys.argv[1:] if not a.startswith('--')]
OUT, SEED = Path(args[0]), int(args[1]); OUT.mkdir(parents=True, exist_ok=True)
LINES = [int(x) for x in sys.argv[sys.argv.index('--lines') + 1].split(',')] if '--lines' in sys.argv else [3, 8, 9]
src = dict(a.split('=', 1) for a in args[2:] if '=' in a)
names = list(src); random.Random(SEED).shuffle(names)
letters = 'ABCDEFGH'[: len(names)]; key = dict(zip(letters, names))
norm = 'loudnorm=I=-16:TP=-1.5:LRA=11'
for X, name in key.items():
    P = Path(src[name]); wav = P / 'data/narration.wav'; L = json.loads((P / 'data/lines.json').read_text(encoding='utf-8'))['lines']
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', str(wav), '-af', norm, '-ar', '48000', str(OUT / f'full_{X}.wav')], check=True)
    for i in LINES:
        a, b = max(0, L[i]['start'] - 0.1), L[i]['end'] + 0.25
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', f'{a:.3f}', '-to', f'{b:.3f}', '-i', str(wav), '-af', norm, '-ar', '48000',
                        str(OUT / f'line{i}_{X}.wav')], check=True)
(OUT / 'KEY_dont_peek.json').write_text(json.dumps(key, indent=1), encoding='utf-8')
print('built', OUT, 'letters', letters)
