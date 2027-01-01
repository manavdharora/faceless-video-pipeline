"""Narration QA: does each line sound natural? Objective checks, per line, on the assembled narration.
   python tools/voice_qa.py <proj>/<lang>          (faceless venv: faster-whisper, scipy, pyworld)
Writes <lang>/data/voice_qa.json and prints a table with PASS / WARN / FAIL per line.
Checks (thresholds chosen from what sounded wrong in Itihas Day 1 Hindi):
  readback   Whisper large-v3-turbo character error vs the script (digits mapped to Hindi words)    WARN > 0.12, FAIL > 0.20
  edits      speed changes applied to the line (mid-sentence time-stretch sounds unnatural)          WARN 1 (uniform), FAIL > 1
  pitchfix   share of frames re-synthesised by the pitch ceiling (vocoder buzz)                       WARN > 0.03, FAIL > 0.08
  pace       clause speaking-rate spread within the line (max/min chars per s)                        WARN > 1.45, FAIL > 1.8
  pauses     internal pauses: longest (s) and how uniform they are (all the same length = robotic)   WARN longest > 0.65 or > 3 identical
  melody     pitch range p10-p90 in semitones (flat = monotone) and big jumps (> 5 st between frames) WARN range < 2.5 st or jumps > 2%
"""
import json, re, subprocess, sys
from pathlib import Path
import numpy as np
from scipy.io import wavfile
from scipy.signal import resample_poly
import pyworld as pw
from faster_whisper import WhisperModel
sys.path.insert(0, str(Path(__file__).parent)); import asr_norm as AN

P = Path(sys.argv[1]); S = json.loads((P / 'script.json').read_text(encoding='utf-8'))
LJ = json.loads((P / 'data/lines.json').read_text(encoding='utf-8')); LANG = S.get('lang', 'hi')
sr, a = wavfile.read(P / 'data/narration_raw.wav'); a = a.astype(np.float32) / 32768; a = a.mean(1) if a.ndim > 1 else a
NUM = {'1': 'एक', '2': 'दो', '5': 'पाँच', '7': 'सात', '8': 'आठ', '10': 'दस', '50': 'पचास', '60': 'साठ', '1000': 'हज़ार', '60000': 'साठ हज़ार'}
num = lambda s: re.sub(r'\d+', lambda m: NUM.get(m.group(), m.group()), re.sub(r'(?<=\d),(?=\d{3})', '', s)) if LANG == 'hi' else s
norm = lambda s: re.sub(r"[\s\.,!?।'\"\-–:;*|…]", '', s.lower())
def cer(h, r):
    h, r = norm(h), norm(r); dp = list(range(len(r) + 1))
    for i in range(1, len(h) + 1):
        prev, dp[0] = dp[0], i
        for j in range(1, len(r) + 1): prev, dp[j] = dp[j], min(dp[j] + 1, dp[j - 1] + 1, prev + (h[i - 1] != r[j - 1]))
    return dp[-1] / max(1, len(r))
asr = WhisperModel('large-v3-turbo', device='cpu', compute_type='int8')
HOP = 0.01
rows = []
for i, (ln, sl) in enumerate(zip(LJ['lines'], S['lines'])):
    x = a[int(ln['start'] * sr):int(ln['end'] * sr)]; y16 = resample_poly(x, 16000, sr).astype(np.float32)
    segs, _ = asr.transcribe(y16, language=LANG, word_timestamps=True, initial_prompt=None)
    segs = list(segs); heard = ' '.join(s.text for s in segs); words = [(w.start, w.end, w.word) for s in segs for w in (s.words or [])]
    rb = min(cer(num(heard), sl['text']), cer(heard, sl.get('caps', sl['text']).replace('|', ' ').replace('*', '').replace('^', '')))
    rb = min(rb, AN.cer_line(heard, sl))                                  # Hinglish-fair read-back (tools/asr_norm.py)
    # pauses: silent runs inside the voiced span
    h = int(sr * HOP); e = np.array([np.abs(x[k:k + h]).max() for k in range(0, len(x), h)]) > 0.02
    on = np.where(e)[0]; gaps = []
    if len(on):
        k = on[0]
        while k <= on[-1]:
            if not e[k]:
                j = k
                while j <= on[-1] and not e[j]: j += 1
                if (j - k) * HOP >= 0.12: gaps.append(round((j - k) * HOP, 2))
                k = j
            else: k += 1
    same = max([sum(1 for g in gaps if abs(g - g0) < 0.025) for g0 in gaps] or [0])
    # pace: clauses = words grouped at the pauses
    cl, cur = [], []
    for w in words:
        if cur and w[0] - cur[-1][1] >= 0.12: cl.append(cur); cur = []
        cur.append(w)
    if cur: cl.append(cur)
    rates = [len(norm(''.join(num(w[2]) for w in c))) / max(0.25, c[-1][1] - c[0][0]) for c in cl if len(norm(''.join(w[2] for w in c))) >= 6]
    spread = max(rates) / min(rates) if len(rates) > 1 else 1.0
    # melody
    f0, _ = pw.harvest(y16.astype(np.float64), 16000, f0_floor=60, f0_ceil=400, frame_period=10); v = f0[f0 > 0]
    st = 12 * np.log2(v / np.median(v)) if len(v) > 20 else np.zeros(1)
    rng = float(np.percentile(st, 90) - np.percentile(st, 10)); jumps = float(np.mean(np.abs(np.diff(st)) > 5)) if len(st) > 2 else 0.0
    pk = LJ['picks'][i] if 'picks' in LJ else {}
    edits = len(pk.get('slowed', [])); pfix = float(pk.get('ceiling_fixed', 0))
    r = {'line': i, 'readback': round(rb, 3), 'edits': edits, 'pitchfix': round(pfix, 3), 'pace_spread': round(spread, 2),
         'longest_pause': max(gaps or [0]), 'identical_pauses': same, 'melody_st': round(rng, 1), 'jumps': round(jumps, 3), 'sec': round(ln['end'] - ln['start'], 2), 'take': pk.get('take', '')}
    # 27 Nov 2026: owner heard lines that cut off and don't complete; a line must END quiet (last 60 ms vs median voiced level)
    hh = int(sr * 0.01); env_ = np.array([np.sqrt(np.mean(x[k:k + hh] ** 2)) for k in range(0, len(x) - hh, hh)])
    vmed = float(np.median(env_[env_ > 0.01])) if (env_ > 0.01).any() else 0.05; tail = float(env_[-6:].mean() / vmed) if len(env_) > 6 else 0.0
    r['tail'] = round(tail, 2)
    fails, warns = [], []
    if tail > 0.35: fails.append('cut off (line ends mid-sound)')
    elif tail > 0.2: warns.append('abrupt ending')
    if rb > 0.20: fails.append('readback')
    elif rb > 0.12: warns.append('readback')
    if edits > 1: fails.append('mid-sentence speed edits')
    elif edits == 1: warns.append('uniform tempo')
    if pfix > 0.08: fails.append('pitch re-synthesis')
    elif pfix > 0.03: warns.append('pitch re-synthesis')
    if spread > 1.8: fails.append('uneven pace')
    elif spread > 1.45: warns.append('uneven pace')
    if r['longest_pause'] > 0.65 or same > 3: warns.append('pauses')
    if rng < 2.5: warns.append('monotone')
    if jumps > 0.02: warns.append('pitch jumps')
    r['verdict'] = 'FAIL' if fails else 'WARN' if warns else 'PASS'; r['issues'] = fails + warns
    rows.append(r)
    print(f"L{i} {r['verdict']:4s} cer {rb:.3f} edits {edits} pfix {pfix:.2f} pace x{spread:.2f} pause max {r['longest_pause']:.2f}s same {same} melody {rng:.1f}st jumps {jumps:.3f}  {', '.join(r['issues'])}", flush=True)
(P / 'data/voice_qa.json').write_text(json.dumps({'lines': rows}, ensure_ascii=False, indent=1), encoding='utf-8')
n = {v: sum(r['verdict'] == v for r in rows) for v in ('PASS', 'WARN', 'FAIL')}
print(f"QA {P.name}: {n['PASS']} pass, {n['WARN']} warn, {n['FAIL']} fail")
