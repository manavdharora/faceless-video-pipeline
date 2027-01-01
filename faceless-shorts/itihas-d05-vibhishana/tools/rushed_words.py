"""Rushed-word check (29 Nov 2026: the owner heard "अहल्या" swallowed and sped up in Day 6 HI; it lasted 0.28 s for 3 syllables).
Uses <proj>/<lang>/data/words.json (word timings on the assembled narration). For every word of 4+ letters, characters per second vs
the median of its line; names and key words (caption words marked * or ^, and any Latin-capitalised caption word) get a stricter limit.
  python tools/rushed_words.py <proj>/<lang>        -> prints the rushed words; exit 1 if any FAIL
FAIL: a key word / name > 1.35x its line's median speed (calibrated on the owner's ear: अहल्या at 1.50x sounded wrong), or any word > 1.9x.
WARN: > 1.45x. Words under 0.06 s are alignment glitches (NOTE only)."""
import json, re, sys, statistics as st
from pathlib import Path
L = Path(sys.argv[1]); S = json.loads((L / 'script.json').read_text(encoding='utf-8'))
if S.get('lang', L.name) != 'hi':                                   # English spelling doesn't track syllables and Whisper's EN word times are coarse
    print('rushed words: n/a (Hindi only)'); sys.exit(0)
W = json.loads((L / 'data/words.json').read_text(encoding='utf-8'))
letters = lambda w: len(re.sub(r'[^\w]|[्]', '', w))          # Devanagari letters + matras, no punctuation / virama
bad = 0
for i, ln in enumerate(S['lines']):
    ws = [w for w in W if w['line'] == i]
    caps = (ln.get('caps') or ln['text']).replace('|', ' ').split()
    rates = [letters(w['w']) / max(0.04, w['e'] - w['s']) for w in ws]
    med = st.median([r for w, r in zip(ws, rates) if letters(w['w']) >= 3] or rates or [1])
    for j, (w, r) in enumerate(zip(ws, rates)):
        if letters(w['w']) < 4: continue
        c = caps[j] if j < len(caps) else ''
        prev = caps[j - 1] if 0 < j <= len(caps) else '.'
        key = '*' in c or '^' in c or (c[:1].isupper() and not re.search(r'[.?!:]$', prev))
        if w['e'] - w['s'] < 0.06: print(f"NOTE L{i} {w['w']}: {w['e'] - w['s']:.2f} s (timing glitch, not judged)"); continue
        k = r / med
        lvl = 'FAIL' if (key and k > 1.35) or k > 1.9 else 'WARN' if k > 1.45 else ''
        if lvl:
            bad += lvl == 'FAIL'
            print(f"{lvl} L{i} {w['w']} ({c.strip('*^')}) {w['e'] - w['s']:.2f} s, {k:.2f}x the line's speed{' [name/key word]' if key else ''}")
print(f"rushed words: {'FAIL' if bad else 'PASS'} ({bad} fail)")
sys.exit(1 if bad else 0)
