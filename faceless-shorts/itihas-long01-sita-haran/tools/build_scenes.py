"""script_<lang>.md -> data/scene_<lang>.json (segments for the VoxCPM2 Kaggle render and assemble.py).
Skips headings and [cards]. Splits paragraphs at sentence ends into ~12-32 word segments.
Pauses: 0.35 s inside a paragraph, 0.7 s between paragraphs, 1.3 s between sections.
The inner-Ravana line ("Aur kitne shraap lega?") goes to the ravan voice."""
import json, re, sys
from pathlib import Path

P = Path(__file__).resolve().parents[1]
NARR = {'en': 'warm, curious documentary storyteller, measured pace, clear diction',
        'hi': 'warm, curious documentary storyteller, measured pace, clear Hindi diction'}
RAVAN_Q = {'en': ('"Aur kitne shraap lega?"', 'और कितने शाप लेगा?'), 'hi': ('"और कितने शाप लेगा?"', 'और कितने शाप लेगा?')}
SPLIT = re.compile(r'(?<=[.!?।])["”]?\s+(?=[^\s])')

def chunks(par, lo=12, hi=32):
    sents = [s for s in SPLIT.split(par.strip()) if s]
    out, cur = [], ''
    for s in sents:
        cand = (cur + ' ' + s).strip()
        if cur and len(cand.split()) > hi: out.append(cur); cur = s
        else: cur = cand
        if len(cur.split()) >= lo: out.append(cur); cur = ''
    if cur:
        if out and len(cur.split()) < 5 and len((out[-1] + ' ' + cur).split()) <= hi + 6: out[-1] += ' ' + cur
        else: out.append(cur)
    return out

def build(lang):
    segs, section_end = [], []
    for raw in (P / f'script_{lang}.md').read_text(encoding='utf-8').splitlines():
        line = raw.strip()
        if not line or line.startswith('['): continue
        if line.startswith('#'):
            if segs: segs[-1]['pause'] = 1.3
            continue
        q, tts = RAVAN_Q[lang]
        parts = line.split(q) if q in line else [line]
        for k, part in enumerate(parts):
            for c in chunks(part):
                segs.append({'spk': 'narrator', 'text': c, 'style': NARR[lang], 'pause': 0.35})
            if k < len(parts) - 1:
                segs.append({'spk': 'ravan', 'text': tts, 'style': 'low, weary inner voice, a quiet warning', 'pause': 0.6})
        if segs and segs[-1].get('pause', 0) < 0.7: segs[-1]['pause'] = 0.7
    segs[-1].pop('pause', None)
    scene = {'title': f'Itihas Untold long-form #1 ({lang}): Did Ravana Touch Sita?', 'lang': lang, 'space': 'hall',
             'speakers': {'narrator': f'narrator_{lang}', 'ravan': 'ravan'}, 'segments': segs}
    (P / 'data').mkdir(exist_ok=True)
    (P / f'data/scene_{lang}.json').write_text(json.dumps(scene, ensure_ascii=False, indent=1), encoding='utf-8')
    w = [len(s['text'].split()) for s in segs]
    print(lang, len(segs), 'segments, words/seg min', min(w), 'max', max(w), 'total', sum(w))

for lang in (sys.argv[1:] or ['en', 'hi']): build(lang)
