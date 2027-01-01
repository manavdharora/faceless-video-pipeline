# SRT from data/lines_<lang>.json: each line is split at sentence/clause breaks into cues of at most ~84 chars
# (two rows of 42), timed in proportion to character count.   python tools/make_srt.py en|hi  -> renders/indrajit-<lang>.srt
import json, re, sys, pathlib
P = pathlib.Path(__file__).resolve().parent.parent
lang = sys.argv[1]; MAX = 84
lines = json.loads((P / f'data/lines_{lang}.json').read_text(encoding='utf-8'))['lines']

def chunks(text):
    parts = [p for p in re.split(r'(?<=[.?!।:;])\s+', text.strip()) if p]
    out = []
    for p in parts:
        while len(p) > MAX:                                   # split long sentences at the comma nearest the middle, else a space
            cut = [m.end() for m in re.finditer(r',\s', p)] or [m.start() for m in re.finditer(r'\s', p)]
            k = min(cut, key=lambda c: abs(c - len(p) / 2))
            out.append(p[:k].strip()); p = p[k:].strip()
        out.append(p)
    return out

def wrap(s):                                                  # two rows, broken at the space nearest the middle
    if len(s) <= 42: return s
    sp = [m.start() for m in re.finditer(r'\s', s)]
    k = min(sp, key=lambda c: abs(c - len(s) / 2)); return s[:k] + '\n' + s[k + 1:]

ts = lambda t: f'{int(t // 3600):02d}:{int(t % 3600 // 60):02d}:{int(t % 60):02d},{int(round(t % 1 * 1000)) % 1000:03d}'
n, out = 0, []
for ln in lines:
    cs = chunks(ln['text']); tot = sum(len(c) for c in cs); t = ln['start']
    for c in cs:
        d = (ln['end'] - ln['start']) * len(c) / tot; n += 1
        out.append(f'{n}\n{ts(t)} --> {ts(t + d)}\n{wrap(c)}\n'); t += d
dst = P / f'renders/indrajit-{lang}.srt'; dst.write_text('\n'.join(out), encoding='utf-8')
print(dst, n, 'cues')
