"""Hand-set pauses from the editor plan (run after build_scenes.py). python tools/set_pauses.py <lang>"""
import json, re, sys
from pathlib import Path
P = Path(__file__).resolve().parents[1]; lang = sys.argv[1]
RULES = {'en': [(r'he makes a vow\.$', 1.2), (r'destroy this Indrajit\.$', 1.5), (r'shining like gold\.$', 2.0), (r'cause of your killing\.$', 1.0), (r'Valmiki never says that\.$', 0.5)],
         'hi': [(r'सौगंध लेते हैं।$', 1.2), (r'अंत कर दो।$', 1.5), (r'चमकता हुआ।$', 2.0), (r'मृत्यु का कारण बनेगा।$', 1.0), (r'कहीं नहीं कहते।$', 0.5)]}
f = P / f'data/scene_{lang}.json'; S = json.loads(f.read_text(encoding='utf-8')); segs = S['segments']
for i, s in enumerate(segs):
    if s['sec'] == 'hook' and i < len(segs) - 1 and segs[i + 1]['sec'] == 'hook' and s.get('pause', 0) > 0.35: s['pause'] = 0.35
    for rx, p in RULES[lang]:
        if re.search(rx, s['text'].strip()): s['pause'] = p; print('pause', p, '<-', s['text'][-40:])
f.write_text(json.dumps(S, ensure_ascii=False, indent=1), encoding='utf-8')
