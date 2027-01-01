"""script_<lang>.md -> data/scene_<lang>.json (segments for the VoxCPM2 Kaggle render) + gate/<lang>/script.json (for hindi_lint/review).
Skips headings and [cards]. Splits paragraphs at sentence ends into ~12-32 word segments.
Pauses: 0.35 s inside a paragraph, 0.7 s between paragraphs, 1.3 s between sections. Section key kept per segment (sec)."""
import json, re, sys
from pathlib import Path
P = Path(__file__).resolve().parents[1]
NARR = {'en': 'warm, curious documentary storyteller, measured pace, clear diction',
        'hi': 'warm, curious documentary storyteller, measured pace, clear Hindi diction'}
CHILD = ["I know you're tired. Rest inside my body, for as long as you like.", "I am Narayana. While Brahma sleeps, I stay here, as a child, though I am old. When he wakes, I will make it all again.",
         "«मैं जानता हूँ कि आप थक गए हैं। मेरे शरीर के भीतर आ जाइए, और जब तक मन करे, आराम कीजिए।»", "«मैं नारायण हूँ। जब तक ब्रह्मा सो रहे हैं, मैं यहाँ बालक के रूप में रहता हूँ। जब वो जागेंगे, तो मैं सब कुछ फिर से रचूँगा।»"]
SPLIT = re.compile(r'(?<=[.!?।])["”]?\s+(?=[^\s])')
def chunks(par, lo=11, hi=30):
    sents = [s for s in SPLIT.split(par.strip()) if s]; out, cur = [], ''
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
    segs, sec = [], 'intro'
    for raw in (P / f'script_{lang}.md').read_text(encoding='utf-8').splitlines():
        line = raw.strip()
        if not line or line.startswith('['): continue
        if line.startswith('## '):
            if segs: segs[-1]['pause'] = 1.3
            sec = line[3:].strip().lower().replace(' ', '_').replace(':', '').replace('?', ''); continue
        if line.startswith('#'): continue
        q = next((c for c in CHILD if c in line), None)
        if q:
            pre = line[:line.index(q)].strip(); segs.append({'spk': 'narrator', 'sec': sec, 'text': pre, 'style': NARR[lang], 'pause': 0.45})
            segs.append({'spk': 'child', 'sec': sec, 'text': q, 'style': 'child', 'pause': 0.9}); continue
        for c in chunks(line): segs.append({'spk': 'narrator', 'sec': sec, 'text': c, 'style': NARR[lang], 'pause': 0.35})
        if segs and segs[-1].get('pause', 0) < 0.7: segs[-1]['pause'] = 0.7
    segs[-1].pop('pause', None)
    scene = {'title': f'Itihas Untold long-form #4 ({lang}): Markandeya', 'lang': lang, 'space': 'forest', 'speakers': {'narrator': f'narrator_{lang}'}, 'segments': segs}
    (P / f'data/scene_{lang}.json').write_text(json.dumps(scene, ensure_ascii=False, indent=1), encoding='utf-8')
    g = P / 'gate' / lang / 'data'; g.mkdir(parents=True, exist_ok=True)
    (g.parent / 'script.json').write_text(json.dumps({'lang': lang, 'lines': [{'key': f"{s['sec']}_{i}", 'text': s['text'], 'caps': s['text']} for i, s in enumerate(segs)]}, ensure_ascii=False, indent=1), encoding='utf-8')
    w = [len(s['text'].split()) for s in segs]
    print(lang, len(segs), 'segments, words/seg min', min(w), 'max', max(w), 'total', sum(w))
for lang in (sys.argv[1:] or ['en', 'hi']): build(lang)
