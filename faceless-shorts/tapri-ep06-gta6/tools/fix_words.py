"""Repair collapsed word timings: if a line's words bunch up (Whisper missed them), spread them across the line by length.
   python tools/fix_words.py .     (run after words_ml.py)"""
import json, sys
from pathlib import Path
P = Path(sys.argv[1] if len(sys.argv) > 1 else '.')
lines = json.loads((P / 'data/lines.json').read_text(encoding='utf-8'))['lines']; words = json.loads((P / 'data/words.json').read_text(encoding='utf-8'))
fixed = 0
for ln in lines:
    ws = [w for w in words if w['line'] == ln['i']]
    if not ws: continue
    starts = [w['s'] for w in ws]; span = ln['end'] - ln['start']
    bunched = len(set(round(s, 2) for s in starts)) < 0.6 * len(ws) or any(b - a < 0.03 for a, b in zip(starts, starts[1:]) for _ in [0]) and sum(b - a < 0.03 for a, b in zip(starts, starts[1:])) > 2
    if not bunched: continue
    wts = [len(w['w']) + 2 for w in ws]; tot = sum(wts); t = ln['start']
    for w, k in zip(ws, wts): d = span * k / tot; w['s'], w['e'] = round(t, 3), round(t + d * 0.92, 3); t += d
    fixed += 1
(P / 'data/words.json').write_text(json.dumps(words, ensure_ascii=False, indent=1), encoding='utf-8'); print('lines repaired:', fixed)
