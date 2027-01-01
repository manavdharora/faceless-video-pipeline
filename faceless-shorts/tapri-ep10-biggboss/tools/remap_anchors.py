"""Remap wt(line, index) anchors in src/main.js + src/timeline.js after a script rewrite.
ANCHORS maps (line, old_index) -> (word, nth) in the NEW script text (whitespace tokens, punctuation ignored)."""
import json, re, sys
from pathlib import Path
P = Path(sys.argv[1]); S = json.loads((P / 'script.json').read_text(encoding='utf-8'))
ANCHORS = {(1,12):('क्लिप्स',1),(2,10):('शर्ट',1),(2,13):('उस',1),(2,17):('एक-करोड़-अड़सठ-लाख',1),(2,21):('दो-करोड़-दस-लाख',1),
 (3,16):('सबक',1),(4,5):('हमने',1),(4,18):('करीब',1),(5,8):('सीने',1),(5,10):('दर्द',1),(5,24):('प्रैंक',1),(7,11):('क्योंकि',1),(7,14):('सौ',1),
 (8,3):('दोनों',1),(8,7):('घमासान',1),(8,8):('छिड़',1),(8,14):('दोगुने',1),(8,19):('और',1),(8,22):('ये',1),(8,27):('अरब',1),
 (9,11):('पाँच-करोड़-नब्बे-लाख',1),(9,22):('वीडियो',1),(11,14):('सबसे',1),(12,19):('बस',1),(12,21):('क्योंकि',1),(12,22):('प्रोमो',1),(12,31):('बाक़ी',1),(12,33):('बस',2)}
clean = lambda w: re.sub(r'[^ऀ-ॿ\w-]', '', w)
new = {}
for (li, old), (word, nth) in ANCHORS.items():
    toks = [clean(t) for t in S['lines'][li]['text'].split()]
    hits = [k for k, t in enumerate(toks) if t == word]
    assert len(hits) >= nth, (li, word, toks); new[(li, old)] = hits[nth - 1]
for f in ('src/main.js', 'src/timeline.js'):
    src = (P / f).read_text(encoding='utf-8')
    def sub(m):
        li, n = int(m.group(1)), int(m.group(2)); k = new.get((li, n), n)
        return f'wt({li}, {k})'
    out = re.sub(r'wt\((\d+),\s*(\d+)\)', sub, src); (P / f).write_text(out, encoding='utf-8')
for (li, old), k in sorted(new.items()): print(f'L{li}: {old} -> {k} ({ANCHORS[(li, old)][0]})')
