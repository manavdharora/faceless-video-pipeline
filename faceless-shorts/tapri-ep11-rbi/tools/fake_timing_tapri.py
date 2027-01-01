"""Placeholder timings for a Tech ki Tapri project (no audio yet), adapted from faceless-shorts/tools/fake_timing.py to the
Tapri data format (data/lines.json {duration, lines}, data/words.json [{w, line, s, e}], data/mouth.json {fps, v}).
Pace ~2.7 words/s (the brief), word length ~ characters, 0.12 s after commas, 0.3 s after a sentence end inside a line,
lead 0.1 s, the script's "gap" between lines and its "tail" after the last line (the song outro), like voice_assemble.py.
  python tools/fake_timing_tapri.py [proj]
Never deliver from these: voice_assemble.py + mouth.py overwrite all three files with the real voice's timings."""
import json, math, re, sys
from pathlib import Path
P = Path(sys.argv[1] if len(sys.argv) > 1 else '.'); S = json.loads((P / 'script.json').read_text(encoding='utf-8'))
WPS, LEAD, GAP, TAIL = 2.7, 0.1, float(S.get('gap', 0.16)), float(S.get('tail', 2.2))
clean = lambda w: re.sub(r'[^\w]', '', w)
lines, words, t = [], [], LEAD
for i, ln in enumerate(S['lines']):
    ws = ln['text'].split(); chars = sum(len(clean(w)) for w in ws) or 1
    pauses = sum(0.12 if re.search(r'[,;:]$', w) else 0.3 if re.search(r'[.?!।]$', w) and w is not ws[-1] else 0 for w in ws)
    per = max(0.0, len(ws) / WPS - pauses) / chars; s0 = t
    for w in ws:
        d = max(0.14, len(clean(w)) * per); words.append({'w': w, 'line': i, 's': round(t, 3), 'e': round(t + d * 0.92, 3)}); t += d
        if re.search(r'[,;:]$', w): t += 0.12
        elif re.search(r'[.?!।]$', w) and w is not ws[-1]: t += 0.3
    lines.append({'i': i, 'text': ln['text'], 'start': round(s0, 3), 'end': round(t, 3)}); t += GAP + 0.2   # + breath
dur = round(lines[-1]['end'] + TAIL, 3)
(P / 'data').mkdir(exist_ok=True)
(P / 'data/lines.json').write_text(json.dumps({'duration': dur, 'voice': 'placeholder (tools/fake_timing_tapri.py, 2.7 words/s)', 'lines': lines}, ensure_ascii=False, indent=1), encoding='utf-8')
(P / 'data/words.json').write_text(json.dumps(words, ensure_ascii=False), encoding='utf-8')
fps = 30; v = [0.0] * int(math.ceil(dur * fps))
for w in words:                                                     # a syllable-ish flap inside each word
    for f in range(int(w['s'] * fps), min(len(v), int(w['e'] * fps) + 1)):
        u = (f / fps - w['s']) / max(0.05, w['e'] - w['s']); v[f] = round(0.35 + 0.55 * abs(math.sin(u * math.pi * max(1, len(clean(w['w'])) // 3))), 3)
(P / 'data/mouth.json').write_text(json.dumps({'fps': fps, 'v': v, 'placeholder': True}), encoding='utf-8')
print(f'{P}: {dur} s placeholder, {len(words)} words, tail {TAIL} s')
for l in lines: print(f"  L{l['i']} {l['start']:6.2f}-{l['end']:6.2f}")
