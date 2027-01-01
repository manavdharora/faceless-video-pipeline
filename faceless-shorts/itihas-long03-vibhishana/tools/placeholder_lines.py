"""Estimated narration clock until the real voice lands: data/scene_<lang>.json -> data/lines_<lang>.json
   (same shape as assemble.py --lines-out: {duration, lines:[{i,text,start,end}]}). EN 2.55 words/s, HI 2.45 words/s."""
import json, sys
from pathlib import Path
P = Path(__file__).resolve().parents[1]
for lang in sys.argv[1:] or ['en', 'hi']:
    S = json.loads((P / f'data/scene_{lang}.json').read_text(encoding='utf-8')); wps = 2.55 if lang == 'en' else 2.45
    t, L = 0.25, []
    for i, s in enumerate(S['segments']):
        d = len(s['text'].split()) / wps + 0.25; L.append({'i': i, 'text': s['text'], 'sec': s['sec'], 'start': round(t, 3), 'end': round(t + d, 3)}); t += d + s.get('pause', 0.35)
    (P / f'data/lines_{lang}.json').write_text(json.dumps({'duration': round(t + 3.0, 2), 'placeholder': True, 'lines': L}, ensure_ascii=False, indent=1), encoding='utf-8')
    print(lang, round(t, 1), 's')
