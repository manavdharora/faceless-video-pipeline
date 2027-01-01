"""Flow QA from frames sampled every second (node tools/capture.mjs frames review/qa_<lang> "0.5,1.5,..."):
   python tools/flow_qa.py <lang> [max_gap_s=9]      (demucs env: numpy, pillow)
An "event" is a frame whose change clearly beats the slow camera drift (a cut, a board, a puppet moving).
Reports events per minute and every stretch longer than max_gap_s without one, with the narration over it."""
import glob, json, re, sys
import numpy as np
from PIL import Image
from pathlib import Path
P = Path(__file__).resolve().parents[1]; lang = sys.argv[1]; MAXG = float(sys.argv[2]) if len(sys.argv) > 2 else 9
fs = sorted(glob.glob(str(P / f'review/qa_{lang}/t*.jpg')), key=lambda f: float(re.findall(r't([0-9.]+)\.jpg', f)[0]))
im = [np.asarray(Image.open(f).convert('L').resize((192, 108)), dtype=np.float32) for f in fs]
d = np.array([0] + [float(np.mean(np.abs(im[i] - im[i - 1]))) for i in range(1, len(im))])
base = np.array([np.median(d[max(0, i - 4):i + 5]) for i in range(len(d))])
ev = (d > base * 1.5) & (d > 1.8)
L = json.loads((P / f'data/lines_{lang}.json').read_text(encoding='utf-8'))['lines']
print(f'{lang}: {int(ev.sum())} events in {len(d)} s = one every {len(d) / max(1, ev.sum()):.1f} s')
idx = np.concatenate([[0], np.where(ev)[0], [len(d) - 1]]); bad = 0
for k in range(len(idx) - 1):
    a, b = idx[k], idx[k + 1]
    if b - a > MAXG:
        bad += 1; txt = ' '.join(l['text'] for l in L if l['end'] > a and l['start'] < b)[:120]
        print(f'  GAP {a // 60}:{a % 60:02d} -> {b // 60}:{b % 60:02d} ({b - a}s) | {txt}')
print('PASS' if not bad else f'{bad} gaps over {MAXG:.0f} s')
