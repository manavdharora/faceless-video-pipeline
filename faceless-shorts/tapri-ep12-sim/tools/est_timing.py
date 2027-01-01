"""Stand-in timings (no audio) so scenes can be built before the voice lands: per-word durations estimated from word length.
   python3 tools/est_timing.py <proj dir with script.json> [chars_per_s]"""
import json, sys
from pathlib import Path
P = Path(sys.argv[1]); S = json.loads((P / 'script.json').read_text()); cps = float(sys.argv[2]) if len(sys.argv) > 2 else 13.5
t, L, W = 0.1, [], []
for i, l in enumerate(S['lines']):
    a = t
    for w in l['text'].split():
        d = max(0.14, (len(w) + 1) / cps); W.append({'w': w, 's': round(t, 3), 'e': round(t + d * 0.92, 3), 'line': i}); t += d + (0.18 if w[-1] in ',.?!।' else 0)
    L.append({'i': i, 'text': l['text'], 'start': round(a, 3), 'end': round(t, 3)}); t += 0.2
(P / 'data').mkdir(exist_ok=True); json.dump({'duration': round(t + 0.9, 3), 'voice': 'estimate', 'lines': L}, open(P / 'data/lines.json', 'w'), ensure_ascii=False, indent=1); json.dump(W, open(P / 'data/words.json', 'w'), ensure_ascii=False); print(P, round(t, 1), 's', len(W), 'words')
