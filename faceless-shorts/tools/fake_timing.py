"""Placeholder timings (no audio) so scenes can be built and checked before the real voice lands (28 Nov 2026; Kokoro is not
installed on the cloud machine). Word length ~ characters; pace calibrated on Day 5 (HI svara ~2.45 words/s, EN VoxCPM2 ~2.6 words/s),
0.12 s pause after commas, 0.3 s after sentence ends, 0.35 s between lines.
  python tools/fake_timing.py <proj>/<lang>   -> <proj>/<lang>/data/lines.json + words.json (voice: "placeholder")
Never render a delivery from these: voice_full_qa.sh overwrites both files with the real timings."""
import json, re, sys
from pathlib import Path
L = Path(sys.argv[1]); S = json.loads((L / 'script.json').read_text(encoding='utf-8')); hi = S.get('lang', L.name) == 'hi'
WPS = 2.45 if hi else 2.6
lines, words, t = [], [], 0.1
for i, ln in enumerate(S['lines']):
    ws = ln['text'].split(); chars = sum(len(re.sub(r'[^\w]', '', w)) for w in ws) or 1
    per = len(ws) / WPS / chars; s0 = t
    for w in ws:
        d = max(0.12, len(re.sub(r'[^\w]', '', w)) * per); words.append({'w': w, 'line': i, 's': round(t, 3), 'e': round(t + d * 0.92, 3)}); t += d
        if re.search(r'[,;:]$', w): t += 0.12
        elif re.search(r'[.?!।]$', w) and w is not ws[-1]: t += 0.3
    lines.append({'i': i, 'text': ln['text'], 'start': round(s0, 3), 'end': round(t, 3)}); t += 0.35 + float(ln.get('hold', 0))
dur = round(t + 1.6, 3)
(L / 'data').mkdir(exist_ok=True)
(L / 'data/lines.json').write_text(json.dumps({'duration': dur, 'voice': 'placeholder (fake_timing.py)', 'lines': lines}, ensure_ascii=False, indent=1), encoding='utf-8')
(L / 'data/words.json').write_text(json.dumps(words, ensure_ascii=False), encoding='utf-8')
print(f'{L}: {dur} s placeholder, {len(words)} words')
