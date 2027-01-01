"""Build the real narration from Kaggle takes: pick the best take per line, space lines at Shorts pacing, run the voice
post chain, write data/narration.wav + data/lines.json.
   python tools/voice_assemble.py . <takes_dir>      (faceless venv: faster-whisper, scipy; ffmpeg on PATH)
Picking: Whisper read-back (character error vs the script, Devanagari or mixed caption spelling, whichever is closer)
x2 + a pitch-jump score (sudden jumps / far-off notes). Post chain: high-pass, warmth, de-mud, presence, air, de-ess,
gentle compression (tools/voice_chain.txt overrides it).
Pace (added ep03 after "the narration sped up in a few sections"): Whisper writes numbers as digits, which used to
inflate the error of good takes ("8" vs "आठ"), so digits are mapped to Hindi words first. Each take is split into
chunks at silences; chunk speed = characters / seconds. Takes with chunks well above the episode's median speed are
penalised, and any picked chunk still >10% fast is slowed (ffmpeg atempo, pitch kept) to +4%, never below x0.82.
Slow chunks are left alone (deliberate emphasis)."""
import json, re, subprocess, sys, glob
from pathlib import Path
import numpy as np
from scipy.io import wavfile
from scipy.signal import resample_poly
from faster_whisper import WhisperModel
import pyworld as pw
sys.path.insert(0, str(Path(__file__).parent)); import asr_norm as AN

P = Path(sys.argv[1]); TD = Path(sys.argv[2]); S = json.loads((P / 'script.json').read_text(encoding='utf-8'))
LEAD, GAP, TAIL = 0.1, float(S.get('gap', 0.18)), float(S.get('tail', 2.2))   # Tapri: gap 0.16, tail from script (song outro)
CHAIN = (P / 'tools/voice_chain.txt').read_text().strip() if (P / 'tools/voice_chain.txt').exists() else \
    'highpass=f=85,bass=g=1.5:f=120,equalizer=f=260:t=q:w=1.0:g=-3,equalizer=f=3500:t=q:w=1.2:g=3,treble=g=2:f=9000,deesser=i=0.35,acompressor=threshold=-20dB:ratio=3:attack=4:release=60:makeup=3,alimiter=limit=0.89:level=disabled'   # 26 Nov 2026: alimiter's default auto-level pushed peaks into clipping
NUM = {'0': 'शून्य', '1': 'एक', '2': 'दो', '3': 'तीन', '4': 'चार', '5': 'पाँच', '6': 'छह', '7': 'सात', '8': 'आठ', '9': 'नौ', '10': 'दस',
       '12': 'बारह', '15': 'पंद्रह', '20': 'बीस', '30': 'तीस', '40': 'चालीस', '50': 'पचास', '60': 'साठ', '100': 'सौ', '1000': 'हज़ार'}
LANG = S.get('lang', 'hi')
num0 = lambda s: re.sub(r'\d+', lambda m: NUM.get(m.group(), m.group()), re.sub(r'(?<=\d),(?=\d{3})', '', s))
num = num0 if LANG == 'hi' else (lambda s: s)
norm = lambda s: re.sub(r"[\s\.,!?।'\"\-–:;*|]", '', s.lower())
def cer(a, b):
    a, b = norm(a), norm(b); dp = list(range(len(b) + 1))
    for i in range(1, len(a) + 1):
        prev, dp[0] = dp[0], i
        for j in range(1, len(b) + 1): prev, dp[j] = dp[j], min(dp[j] + 1, dp[j - 1] + 1, prev + (a[i - 1] != b[j - 1]))
    return dp[-1] / max(1, len(b))
def load(p):
    sr, x = wavfile.read(p); x = x.astype(np.float32) / (32768 if x.dtype == np.int16 else 1)
    return (x.mean(1) if x.ndim > 1 else x), sr
def f0_yin(y, sr=16000, fmin=70, fmax=400, hop=160, win=1024):
    out = []
    for s in range(0, len(y) - win, hop):
        f = y[s:s + win]
        if np.sqrt(np.mean(f ** 2)) < 0.01: continue
        d = np.array([np.sum((f[:win - t] - f[t:]) ** 2) for t in range(int(sr / fmax), int(sr / fmin))])
        cm = d / (np.cumsum(d) / np.arange(1, len(d) + 1) + 1e-9); i = np.argmin(cm)
        if cm[i] < 0.25: out.append(sr / (i + int(sr / fmax)))
    return np.array(out)
def pitch_bad(y16):
    f = f0_yin(y16)
    if len(f) < 10: return 1.0
    st = 12 * np.log2(f / np.median(f)); return float(np.mean(np.abs(np.diff(st)) > 4) * 5 + np.mean(np.abs(st) > 9) * 3)
def trim(x, sr, thr=0.012, pad=0.05):                       # cut silence at both ends
    idx = np.where(np.abs(x) > thr)[0]
    if not len(idx): return x
    a, b = max(0, idx[0] - int(pad * sr)), min(len(x), idx[-1] + int(pad * sr)); y = x[a:b].copy()
    fi, fo = min(len(y) // 4, int(0.015 * sr)), min(len(y) // 4, int(0.04 * sr))   # 26 Nov 2026: fades, the hard cut clicked at every line start
    y[:fi] *= np.linspace(0, 1, fi); y[len(y) - fo:] *= np.linspace(1, 0, fo); return y

CEIL = float(S.get('pitch_ceiling_st', 5.0))              # semitones above the voice's normal pitch
def f0h(x, sr):
    f0, t = pw.harvest(x.astype(np.float64), sr, f0_floor=70, f0_ceil=500, frame_period=10); return f0
takes = {}
for li in range(len(S['lines'])):
    for p in sorted(glob.glob(str(TD / f'*_L{li}_t*.wav'))):
        x, sr = load(p); y16 = resample_poly(x, 16000, sr).astype(np.float32); takes.setdefault(li, []).append((p, x, sr, y16, f0h(y16, 16000)))
GMED = float(np.median(np.concatenate([f[f > 0] for v in takes.values() for *_, f in v])))
print(f'voice median pitch {GMED:.0f} Hz, ceiling +{CEIL} st = {GMED * 2 ** (CEIL / 12):.0f} Hz')
def pitch_score(f):
    v = f[f > 0]
    if len(v) < 10: return 1.0, 0.0
    st = 12 * np.log2(v / GMED); jumps = np.mean(np.abs(np.diff(st)) > 4); high = np.mean(st > CEIL); p95 = float(np.percentile(st, 95))
    return float(jumps * 5 + high * 8 + max(0.0, p95 - CEIL) * 0.3), p95
def ceiling(x, sr):
    """compress pitch above the ceiling (WORLD vocoder); only used on lines whose best take still goes high"""
    x64 = x.astype(np.float64); f0, t = pw.harvest(x64, sr, f0_floor=70, f0_ceil=500, frame_period=5)
    st = np.where(f0 > 0, 12 * np.log2(np.maximum(f0, 1) / GMED), 0); over = st > CEIL
    if over.mean() < 0.01: return x, 0.0
    st2 = np.where(over, CEIL + (st - CEIL) * 0.35, st); f02 = np.where(f0 > 0, GMED * 2 ** (st2 / 12), 0)
    sp = pw.cheaptrick(x64, f0, t, sr); ap = pw.d4c(x64, f0, t, sr)
    y = pw.synthesize(f02, sp, ap, sr, frame_period=5).astype(np.float32)[:len(x)]
    y = np.pad(y, (0, max(0, len(x) - len(y)))); y *= np.sqrt(np.mean(x ** 2)) / (np.sqrt(np.mean(y ** 2)) + 1e-9)
    # use the corrected audio only around the high spots (dilated 60 ms, 30 ms crossfades); keep the original take elsewhere
    m = np.repeat(over.astype(np.float32), int(sr * 0.005))[:len(x)]; m = np.pad(m, (0, max(0, len(x) - len(m))))
    k = int(sr * 0.06); m = np.convolve(m, np.ones(2 * k + 1), mode='same') > 0
    f = int(sr * 0.03); m = np.convolve(m.astype(np.float32), np.ones(f) / f, mode='same')
    return x * (1 - m) + y * m, float(over.mean())
HOP = 0.01
def chunks(x, sr, words, thr=0.02, min_sil=0.1, min_len=0.4):
    """[(a, b, nchars)] speech runs between silences >= min_sil; runs shorter than min_len merge into the previous one"""
    h = int(sr * HOP); e = np.array([np.abs(x[i:i + h]).max() for i in range(0, len(x), h)]) > thr
    on = np.where(e)[0]
    if not len(on): return []
    a, b = on[0], on[-1]; runs, k, st = [], a, a
    while k <= b:
        if not e[k]:
            j = k
            while j <= b and not e[j]: j += 1
            if (j - k) * HOP >= min_sil: runs.append([st * HOP, k * HOP]); st = j
            k = j
        else: k += 1
    runs.append([st * HOP, (b + 1) * HOP]); merged = []
    for r in runs:
        if merged and (r[1] - r[0] < min_len or merged[-1][1] - merged[-1][0] < min_len): merged[-1][1] = r[1]
        else: merged.append(r)
    out = []
    for a_, b_ in merged:
        n = len(re.sub(r'[^\wऀ-ॣ०-ॿ]|_', '', ''.join(num(w) for s_, e_, w in words if a_ - 0.05 <= (s_ + e_) / 2 <= b_ + 0.05)))
        out.append((a_, b_, n))
    return out
def atempo(x, sr, f):
    import tempfile, os
    d = tempfile.mkdtemp(); i, o = os.path.join(d, 'i.wav'), os.path.join(d, 'o.wav')
    wavfile.write(i, sr, (np.clip(x, -1, 1) * 32767).astype(np.int16))
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', i, '-af', f'atempo={f:.4f}', o], check=True)
    y, _ = load(o); os.remove(i); os.remove(o); os.rmdir(d); return y
FAST, TO, MINF = 1.10, 1.04, 0.82
SLOW, TO_SLOW, MAXF = 0.92, 0.97, 1.18     # slow chunks are sped up toward the median too (Shorts: keep the spread narrow without stretching)
TEMPO = float(S.get('tempo', 1.0))          # whole-narration tempo per script (pitch kept)
PAUSE_MAX, PAUSE_KEEP = float(S.get('pause_max', 0.45)), float(S.get('pause_keep', 0.45))
STRETCH, CEILING = S.get('stretch', True), S.get('ceiling', True)   # Itihas Hindi: both off (they made the narration sound unnatural)   # Shorts rule: no pause inside a line over ~0.4 s
def cap_pauses(x, sr, thr=0.02):
    """shorten silences inside the take longer than PAUSE_MAX to PAUSE_KEEP (kept from the middle; 20 ms crossfades)"""
    h = int(sr * HOP); e = np.array([np.abs(x[i:i + h]).max() for i in range(0, len(x), h)]) > thr
    on = np.where(e)[0]
    if not len(on): return x, 0.0
    a, b = on[0], on[-1]; cuts, k = [], a
    while k <= b:
        if not e[k]:
            j = k
            while j <= b and not e[j]: j += 1
            if (j - k) * HOP > PAUSE_MAX: cuts.append((k * h, j * h))
            k = j
        else: k += 1
    if not cuts: return x, 0.0
    out, pos, cut, xf = [], 0, 0.0, int(sr * 0.02)
    for s0, s1 in cuts:
        p_ = (s1 - s0) / sr; keep = PAUSE_KEEP + 0.12 * min(1.0, (p_ - PAUSE_MAX) / 1.2)     # 0.45-0.57 s, longer pauses stay longer
        half = int(keep * sr / 2); mid = (s0 + s1) // 2; out.append(x[pos:mid - half]); pos = mid + half; cut += (s1 - s0 - 2 * half) / sr
    out.append(x[pos:]); y = out[0]
    for sg in out[1:]:
        n = min(xf, len(y), len(sg)); w = np.linspace(0, 1, n, dtype=np.float32)
        y = np.concatenate([y[:-n], y[-n:] * (1 - w) + sg[:n] * w, sg[n:]]) if n else np.concatenate([y, sg])
    return y, cut
def even_pace(x, sr, ch, target):
    """slow down chunks faster than target*FAST to target*TO; cuts sit in the middle of the silences between chunks"""
    cuts = [0] + [int((ch[i][1] + ch[i + 1][0]) / 2 * sr) for i in range(len(ch) - 1)] + [len(x)]; out, log = [], []
    for i, (a, b, n) in enumerate(ch):
        seg = x[cuts[i]:cuts[i + 1]]; r = n / max(b - a, 0.15)
        f = 1.0
        if n and r > target * FAST: f = max(MINF, target * TO / r)
        elif n >= 6 and r < target * SLOW: f = min(MAXF, target * TO_SLOW / r)
        f *= TEMPO
        if abs(f - 1) > 0.01: seg = atempo(seg, sr, f); log.append((round(a, 2), round(r, 1), round(f, 3)))
        out.append(seg)
    return np.concatenate(out), log
asr = WhisperModel('large-v3-turbo', device='cpu', compute_type='int8'); picks, parts, sr0 = [], [], None
UT = json.loads((TD / '_utmos.json').read_text()) if (TD / '_utmos.json').exists() else {}   # tools/utmos.py takes <dir> (run first)
UTW = float(S.get('utmos_weight', 1.5))
PITW = float(S.get('pitch_weight', 1.0))   # Itihas: 0.25 (UTMOS already judges pitch that sounds wrong; the penalty was punishing expressiveness)
def utmos_of(p): return UT.get(f'{Path(p).name}:{Path(p).stat().st_size}')
SPK = json.loads((TD / '_spk.json').read_text()) if (TD / '_spk.json').exists() else {}   # 27 Nov 2026: tools/speaker_sim.py takes <dir> --ref narrator_<lang>.wav
SPKW, SPKT = float(S.get('spk_weight', 8.0)), float(S.get('spk_target', 0.60))                 # svara drifts to other speakers per take (owner heard 5-6 voices)
def spk_of(p): return (SPK.get(f'{Path(p).name}:{Path(p).stat().st_size}') or {}).get('emb_sim_ref')
print(f'speaker sims for {len(SPK)} takes' if SPK else 'no _spk.json: picking without voice identity (run tools/speaker_sim.py takes first)', flush=True)
print(f'UTMOS scores for {len(UT)} takes' if UT else 'no UTMOS cache: picking without naturalness (run tools/utmos.py takes first)', flush=True)
heard_all = {}; CACHE = TD / '_asr_cache.json'
cache = json.loads(CACHE.read_text(encoding='utf-8')) if CACHE.exists() else {}
for li in takes:
    for k, (p, x, sr, y16, f) in enumerate(takes[li]):
        key = f'{Path(p).name}:{Path(p).stat().st_size}'
        if key not in cache:
            segs_ = list(asr.transcribe(y16, language=LANG, word_timestamps=True)[0])
            cache[key] = {'text': ' '.join(s_.text for s_ in segs_), 'words': [(w.start, w.end, w.word) for s_ in segs_ for w in (s_.words or [])]}
        heard_all[p] = (cache[key]['text'], chunks(x, sr, cache[key]['words']))
CACHE.write_text(json.dumps(cache, ensure_ascii=False), encoding='utf-8')
allr = [n / max(b - a, 0.15) for _, ch in heard_all.values() for a, b, n in ch if n]
TARGET = float(np.median(allr)); print(f'median chunk speed {TARGET:.2f} chars/s (fast > {TARGET * FAST:.2f})', flush=True)
def fast_score(ch):
    tot = sum(b - a for a, b, n in ch) or 1
    return sum((b - a) * max(0.0, n / max(b - a, 0.15) / TARGET - FAST) for a, b, n in ch) / tot
for li, ln in enumerate(S['lines']):
    best = None
    force = ln.get('take')                                   # script.json line "take": "t0" pins a take (picker still logs all)
    for p, x, sr, y16, f in takes[li]:
        heard, ch = heard_all[p]; heard = num(heard); fs = fast_score(ch) if STRETCH else 0.0
        gaps_ = [ch[j + 1][0] - ch[j][1] for j in range(len(ch) - 1)]; pz = sum(max(0.0, gp - 0.45) for gp in gaps_)
        c = min(cer(heard, ln['text']), cer(heard, ln.get('caps', ln['text']).replace('|', ' ').replace('*', '')))
        c = min(c, AN.cer_line(heard_all[p][0], ln))                     # 26 Nov 2026: Hinglish-fair read-back (Latin words, digits, nukta)
        minc = min(AN.cer_line(heard_all[q[0]][0], ln) for q in takes[li])   # accuracy guard: naturalness (UTMOS) may not outvote a misread
        acc_pen = (3 + 10 * (c - minc - 0.03)) if c > minc + 0.03 else 0.0   # a less accurate take only wins when no take is close
        ps, p95 = pitch_score(f)
        sc = {'take': Path(p).name, 'cer': round(c, 3), 'pitch': round(ps, 3), 'p95_st': round(p95, 1), 'sec': round(len(x) / sr, 2), 'fast': round(fs, 3), 'pauses': round(pz, 2), 'utmos': utmos_of(p)}; sc['score'] = round(sc['cer'] * 2 + sc['pitch'] * PITW + fs * 6 + pz * 0.5 + (max(0.0, 4.5 - sc['utmos']) * UTW if sc['utmos'] else 0), 3)
        if acc_pen: sc['acc_pen'] = round(acc_pen, 3); sc['score'] = round(sc['score'] + acc_pen, 3)
        sc['spk'] = spk_of(p)
        if sc['spk'] is not None: sc['score'] = round(sc['score'] + max(0.0, SPKT - sc['spk']) * SPKW, 3)
        med = float(np.median([len(x_) / sr_ for _, x_, sr_, _, _ in takes[li]]))         # 26 Nov 2026 (Tapri ep10): a take with 3.5 s of trailing babble won a pick
        if len(x) / sr > med * 1.3: sc['too_long'] = round(len(x) / sr / med, 2); sc['score'] += 5   # much longer than its sibling takes = babble (run trim_runaway.py first)
        print(li, sc, flush=True)
        pinned = force and Path(p).stem.endswith('_' + force)
        if pinned: sc['pinned'] = True
        if (best is None or sc['score'] < best[0]['score'] or pinned) and not (force and best and best[0].get('pinned')): best = (sc, x, sr, ch)
    x = best[1]
    if best[0].get('spk') is not None and best[0]['spk'] < 0.50: print(f"  line {li}: VOICE DRIFT spk {best[0]['spk']:.2f} < 0.50 vs ref: regenerate this line", flush=True)
    if ln.get('ceiling', CEILING) and best[0]['p95_st'] > CEIL - 1:   # per-line override: "ceiling": false (voice_qa FAILs re-synthesis > 8%)
        x, frac = ceiling(x, best[2]); best[0]['ceiling_fixed'] = round(frac, 3); print(f'  line {li}: pitch ceiling applied to {frac * 100:.0f}% of frames', flush=True)
    if STRETCH: x, plog = even_pace(x, best[2], best[3], TARGET)
    else:                                                           # one uniform tempo for the whole line (never mid-sentence changes), within +-6%
        ch = best[3]; talk = sum(b - a for a, b, n in ch) or 1; r = sum(n for a, b, n in ch) / talk
        dev = TARGET / r if r > 0 else 1.0
        f = (float(np.clip(dev, 0.95, 1.05)) if abs(dev - 1) > 0.10 else 1.0) * TEMPO; plog = []   # only lines >10% off pace, max 5% (every stretch costs naturalness)
        if abs(f - 1) > 0.02: x = atempo(x, best[2], f); plog = [('line', round(r, 1), round(f, 3))]
    if plog: best[0]['slowed'] = plog; print(f'  line {li}: slowed chunks (start s, chars/s, tempo) {plog}', flush=True)
    x, pc = cap_pauses(x, best[2])
    if pc > 0.05: best[0]['pause_cut_s'] = round(pc, 2); print(f'  line {li}: long pauses trimmed by {pc:.2f} s', flush=True)
    picks.append(best[0]); parts.append(trim(x, best[2])); sr0 = best[2]
# level each line to the median line loudness (max +/-4 dB) so no line pops out or fades (Day 2 EN CTA sat 4 dB low)
_r = [20 * np.log10(np.sqrt(np.mean(a.astype(np.float64) ** 2)) + 1e-9) for a in parts]; _m = float(np.median(_r))
parts = [(a * 10 ** (np.clip(_m - r, -4, 4) / 20)).astype(np.float32) for a, r in zip(parts, _r)]
print('  line levels (dB vs median):', [round(r - _m, 1) for r in _r], flush=True)
out, lines, t = [np.zeros(int(LEAD * sr0), np.float32)], [], LEAD
for i, (ln, a) in enumerate(zip(S['lines'], parts)):
    lines.append({'i': i, 'text': ln['text'], 'start': round(t, 3), 'end': round(t + len(a) / sr0, 3)}); g = GAP + float(ln.get('hold', 0)); out += [a, np.zeros(int(g * sr0), np.float32)]; t += len(a) / sr0 + g   # hold: extra silence after the line (TV clip slot)
out.append(np.zeros(int(TAIL * sr0), np.float32)); a = np.concatenate(out)
a *= 0.7 / (np.abs(a).max() + 1e-9)          # 26 Nov 2026: headroom before int16 (pyworld ceiling resynthesis overshot 1.0 and hard-clipped)
raw = P / 'data/narration_raw.wav'; wavfile.write(raw, sr0, (np.clip(a, -1, 1) * 32767).astype(np.int16))
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', str(raw), '-af', CHAIN, '-ar', str(sr0), str(P / 'data/narration.wav')], check=True)
dur = len(a) / sr0
(P / 'data/lines.json').write_text(json.dumps({'duration': round(dur, 3), 'voice': S.get('voice', 'VoxCPM2') + ' + post chain', 'lines': lines, 'picks': picks}, ensure_ascii=False, indent=1), encoding='utf-8')
print(f'narration {dur:.1f} s, mean CER {np.mean([p["cer"] for p in picks]):.3f}')
