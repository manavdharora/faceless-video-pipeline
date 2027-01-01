"""Final gates from the handbook (section 8), in one run, so none get skipped on the cloud pipeline.
   python3 tools/final_gates.py <project_dir> <final.mp4> [--short]
Runs, in order, and prints PASS / WARN / FAIL per gate (any FAIL blocks posting):
  hindi      data/hindi_review.json gate (mean >= 4, no line <= 2) and data/hindi_lint.json (no FAIL)
  voice_qa   data/voice_qa.json from tools/voice_qa.py (run it on the assembled narration first): no FAIL lines
  decode     ffmpeg -v error -f null: zero decode errors
  look       motionmaxxing scripts/look.py gates G0/G2/G3 + loudness (-14 +-1 LUFS, true peak <= -1 dBTP), silent tail
  readback   Whisper on the FINAL mix: per-line CER vs the script inside each line's window (> 0.20 FAIL), and any speech
             outside the narration windows before the outro (babble / runaway take) = FAIL
  length     <= 55 s when --short (handbook Shorts rule), else noted
  frames     writes review/fps2/sheet_XX.jpg: the MP4 at 2 fps, 40 frames per sheet, for the by-eye check (not auto-judged)
Written 26 Nov 2026 after ep10 shipped with a babbling take and clipped audio: the PC ran these by hand, the cloud run did not."""
import json, re, subprocess, sys
from pathlib import Path
import numpy as np

P, F = Path(sys.argv[1]), Path(sys.argv[2]); SHORT = '--short' in sys.argv
S = json.loads((P / 'script.json').read_text(encoding='utf-8'))
TD = P / 'tools' if (P / 'tools').exists() else P.parent / 'tools'      # Itihas: <proj>/<lang> with tools at the project root
LOOK = next((d / 'ai/motionmaxxing/scripts/look.py' for d in (Path.home(), Path.home()) if (d / 'ai/motionmaxxing/scripts/look.py').exists()), Path.home() / 'ai/motionmaxxing/scripts/look.py')
res = []
def gate(name, verdict, note): res.append((name, verdict, note)); print(f'{name:9s} {verdict:4s} {note}', flush=True)

# hindi (Hindi scripts only)
if json.loads((P / 'script.json').read_text(encoding='utf-8')).get('lang', 'hi') != 'hi': gate('hindi', 'NOTE', 'English script: Hindi gates not applicable')
else:
 try:
    hr = json.loads((P / 'data/hindi_review.json').read_text(encoding='utf-8'))
    hl = json.loads((P / 'data/hindi_lint.json').read_text(encoding='utf-8')) if (P / 'data/hindi_lint.json').exists() else {}
    ok = hr['mean'] >= 4 and hr['min'] > 2 and 'FAIL' not in json.dumps(hl.get('result', ''))
    gate('hindi', 'PASS' if ok else 'FAIL', f"review mean {hr['mean']} min {hr['min']} ({hr.get('model')})")
 except FileNotFoundError: gate('hindi', 'FAIL', 'no data/hindi_review.json: run tools/hindi_review.py')

# voice_qa
try:
    vq = json.loads((P / 'data/voice_qa.json').read_text(encoding='utf-8'))['lines']
    bad = [f"L{r['line']}:{'/'.join(r['issues'])}" for r in vq if r['verdict'] == 'FAIL']
    warn = sum(r['verdict'] == 'WARN' for r in vq)
    gate('voice_qa', 'FAIL' if bad else 'WARN' if warn else 'PASS', f"{len(vq) - len(bad) - warn} pass, {warn} warn, fail {bad}")
except FileNotFoundError: gate('voice_qa', 'FAIL', 'no data/voice_qa.json: run tools/voice_qa.py <proj>')

# decode
err = subprocess.run(['ffmpeg', '-v', 'error', '-i', str(F), '-f', 'null', '-'], capture_output=True, text=True).stderr.strip()
gate('decode', 'FAIL' if err else 'PASS', err[:200] if err else 'no decode errors')

# picture (12 Dec 2026, research report item 8): black stretches, frozen picture, photosensitive flashes. Luma of every frame at 36x64.
_raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', str(F), '-vf', 'scale=36:64,format=gray', '-f', 'rawvideo', '-'], capture_output=True).stdout
_fps = eval(subprocess.run(['ffprobe', '-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=avg_frame_rate', '-of', 'csv=p=0', str(F)], capture_output=True, text=True).stdout.strip() or '30')
_fr = np.frombuffer(_raw, np.uint8).reshape(-1, 64, 36).astype(np.float32)
def _runs(mask, min_s):                                              # (start s, length s) of True runs longer than min_s
    out, i = [], 0
    while i < len(mask):
        if mask[i]:
            j = i
            while j < len(mask) and mask[j]: j += 1
            if (j - i) / _fps >= min_s: out.append((round(i / _fps, 1), round((j - i) / _fps, 1)))
            i = j
        else: i += 1
    return out
_lum = _fr.mean((1, 2)); _dif = np.r_[255, np.abs(np.diff(_fr, axis=0)).mean((1, 2))]
_end = len(_fr) - int(0.5 * _fps)                                    # a fade to black in the last 0.5 s is allowed
_black = _runs(np.r_[_lum[:_end] < 12, np.zeros(len(_fr) - _end, bool)], 0.4)
_frozen = _runs(_dif < 0.15, 2.5)                                    # long holds: verse cards should still drift (Ken Burns)
_jumps = np.where(np.abs(np.diff(_lum)) > 50)[0] / _fps                # big full-frame luma swings (WCAG: no more than 3 flashes a second)
_flash = sorted({round(t, 1) for t in _jumps if ((_jumps >= t) & (_jumps < t + 1)).sum() > 6})   # > 3 flashes = > 6 transitions in 1 s
gate('picture', 'FAIL' if _black or _flash or any(l > 5 for _, l in _frozen) else 'WARN' if _frozen else 'PASS',
     f"black >0.4 s {_black or 'none'}; frozen >2.5 s {_frozen or 'none'}; flashing at {_flash[:5] or 'none'}")

# meta (12 Dec 2026): titles that went live on 18 and 25 Nov carried a doubled phrase and a stray "· Day 4." prefix; AI disclosure from report item 2
_mp = next((m for m in (P / 'meta.json', P.parent / 'meta.json') if m.exists()), None)
if not _mp: gate('meta', 'FAIL', 'no meta.json next to the project')
else:
    _meta = json.loads(_mp.read_text(encoding='utf-8')); _probs = []
    def _titles(o, path=''):
        if not isinstance(o, dict): return
        for k, v in o.items():
            if k == 'title' and isinstance(v, str): yield path + k, v
            else: yield from _titles(v, path + k + '.')
    for k, t in _titles(_meta):
        w = [x for x in re.sub(r'[|·:,!?#()\[\]"\'😱]', ' ', t.lower()).split() if x not in ('vs', '#shorts', 'shorts')]; grams = [' '.join(w[i:i + 3]) for i in range(len(w) - 2)]
        if len(t) > 100: _probs.append(f'{k}: {len(t)} chars (YouTube cuts at 100)')
        if re.match(r'^\s*[·\-|:,.]', t): _probs.append(f'{k}: starts with punctuation')
        if len(grams) != len(set(grams)): _probs.append(f'{k}: repeated phrase')
        if re.search(r'\b(final|master|v\d|ep\d+)\b|\.mp4', t, re.I): _probs.append(f'{k}: looks like a file name')
    _us = json.dumps(_meta.get('upload_settings', {}), ensure_ascii=False).lower()
    if 'ai' not in re.findall(r'\b\w+\b', _us) and 'synthetic' not in _us: _probs.append('upload_settings has no AI disclosure (to_drive.py adds the checklist; record the choice in meta.json "upload_settings")')
    gate('meta', 'FAIL' if any('disclosure' not in p for p in _probs) else 'WARN' if _probs else 'PASS', '; '.join(_probs) or 'titles clean, AI disclosure recorded')

# look.py
if not LOOK.exists():
    subprocess.run(['git', 'clone', '--depth', '1', 'https://github.com/Tejashmakwana/motionmaxxing', str(LOOK.parents[1])], check=False)
out = P / 'review/look'; out.mkdir(parents=True, exist_ok=True)
_lj = json.loads((P / 'data/lines.json').read_text(encoding='utf-8'))['lines']; _ev = out / 'events.json'
_ev.write_text(json.dumps([{'type': 'cut', 't': round(l['start'], 3)} for l in _lj[1:]]))      # scene boundaries = line starts (look.py misses crossfades)
lk = subprocess.run([sys.executable, str(LOOK), str(F), '--out', str(out), '--expect-audio', '--events', str(_ev)], capture_output=True, text=True).stdout
g = json.loads((out / 'gates.json').read_text()) if (out / 'gates.json').exists() else {}
fails = [x['id'] for x in g.get('gates', []) if x.get('status') == 'FAIL']
m = re.search(r'integrated (-?[\d.]+) LUFS.*?true peak (-?[\d.]+) dBFS', lk)
lufs, tp = (float(m.group(1)), float(m.group(2))) if m else (None, None)
lv = 'FAIL' if fails or lufs is None or abs(lufs + 14) > 1 or tp > -1 else 'PASS'
tail = re.search(r'tail silence ([\d.]+) s', lk)
if tail and float(tail.group(1)) > 0.5: lv = 'FAIL'
gate('look', lv, f"gates fail {fails or 'none'}; {lufs} LUFS, TP {tp} dBFS, tail silence {tail.group(1) if tail else '?'} s")

# readback on the final mix
from faster_whisper import WhisperModel
try: sys.path.insert(0, str(TD)); import asr_norm as AN
except ImportError: AN = None
S = json.loads((P / 'script.json').read_text(encoding='utf-8')); LJ = json.loads((P / 'data/lines.json').read_text(encoding='utf-8'))
wav = P / 'review/_final16k.wav'
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', str(F), '-ac', '1', '-ar', '16000', str(wav)], check=True)
from scipy.io import wavfile
sr, a = wavfile.read(wav); a = a.astype(np.float32) / 32768
NUMW = set('एक दो तीन चार पाँच पांच छह छः सात आठ नौ दस ग्यारह बारह तेरह चौदह पंद्रह सोलह सत्रह अठारह उन्नीस बीस इक्कीस बाईस तेईस चौबीस पच्चीस तीस चालीस पचास साठ सत्तर अस्सी नब्बे निन्यानवे उनतालीस अड़सठ सौ हज़ार लाख करोड़ अरब साढ़े डेढ़ ढाई'.split())
def norm(s):
    s = s.replace('\u093c', '').replace('ँ', 'ं').lower()            # Whisper drops nukta and chandrabindu
    return re.sub(r"[\s\.,!?।'\"\-–:;*|…]", '', s)
def strip_nums(s, ref):
    toks = re.split(r'[\s\-]+', s)
    return ' '.join(t for t in toks if not (re.search(r'\d', t) if not ref else norm(re.sub(r'[^\u0900-\u097F]', '', t)) in {norm(w) for w in NUMW}))
def cer(h, r):
    h, r = norm(h), norm(r); dp = list(range(len(r) + 1))
    for i in range(1, len(h) + 1):
        prev, dp[0] = dp[0], i
        for j in range(1, len(r) + 1): prev, dp[j] = dp[j], min(dp[j] + 1, dp[j - 1] + 1, prev + (h[i - 1] != r[j - 1]))
    return dp[-1] / max(1, len(r))
asr = WhisperModel('large-v3-turbo', device='cpu', compute_type='int8')
lines = LJ['lines']; rows, heard_all, extra = [], [], []
for ln, sl in zip(lines, S['lines']):
    x = a[int(max(0, ln['start'] - 0.1) * sr):int((ln['end'] + 0.1) * sr)]
    heard = ' '.join(s_.text for s_ in asr.transcribe(x, language=S.get('lang', 'hi'), beam_size=5)[0])
    c = min(cer(heard, sl['text']), cer(strip_nums(heard, False), strip_nums(sl['text'], True)))
    if AN: c = min(c, AN.cer_line(heard, sl))
    rows.append((ln['i'], round(c, 3))); heard_all.append(heard.strip())
    if len(norm(heard)) > len(norm(sl['text'])) * 1.25: extra.append((ln['i'], 'heard much more than the script (babble?)'))
for g0, g1 in zip(lines[:-1], lines[1:]):                                  # gaps between lines must be speech-free
    if g1['start'] - g0['end'] > 0.6:
        x = a[int((g0['end'] + 0.15) * sr):int((g1['start'] - 0.15) * sr)]
        t = ' '.join(s_.text for s_ in asr.transcribe(x, language=S.get('lang', 'hi'), vad_filter=True)[0]).strip()
        if len(norm(t)) > 3: extra.append((round(g0['end'], 2), t))
bad = [r for r in rows if r[1] > 0.20]
gate('readback', 'FAIL' if bad or extra else 'WARN' if any(r[1] > 0.12 for r in rows) else 'PASS',
     f"line CER {rows}; extra speech {extra[:6] or 'none'}")
(P / 'review/final_readback.json').write_text(json.dumps({'lines': rows, 'extra': extra, 'heard': heard_all}, ensure_ascii=False, indent=1), encoding='utf-8')

# babble: Whisper leaves unintelligible speech OUT of the transcript, so text checks miss a runaway take (ep10 L4, 26 Nov).
# Acoustic check on the clean narration: voiced audio after the last recognised word (or before the first) of each line.
from scipy.signal import resample_poly
nsr, na = wavfile.read(P / 'data/narration_raw.wav'); na = na.astype(np.float32) / 32768; na = na.mean(1) if na.ndim > 1 else na
bab = []
for ln in lines:
    y = resample_poly(na[int(ln['start'] * nsr):int(ln['end'] * nsr)], 16000, nsr).astype(np.float32)
    ws = [w for s_ in asr.transcribe(y, language=S.get('lang', 'hi'), word_timestamps=True)[0] for w in (s_.words or [])]
    h = 320; rms = np.array([np.sqrt(np.mean(y[k:k + h] ** 2)) for k in range(0, len(y) - h, h)])
    vo = rms > max(0.01, np.percentile(rms, 70) * 0.15)
    aft = vo[int(((ws[-1].end if ws else 0) + 0.25) / 0.02):].sum() * 0.02; bef = vo[:max(0, int(((ws[0].start if ws else 0) - 0.25) / 0.02))].sum() * 0.02
    if aft > 0.4 or bef > 0.4: bab.append((ln['i'], round(float(bef), 2), round(float(aft), 2)))
gate('babble', 'FAIL' if bab else 'PASS', f"unrecognised voiced audio (line, before s, after s): {bab or 'none'}")

# naturalness floor (UTMOS + IndicMOS, as on the PC): MOS models judge naturalness, not style, so the floor is calibrated per voice
# on approved episodes. Tapri voice D (ep08/ep09 approved): UTMOS mean 2.86-3.19 min 2.37-2.77, IndicMOS mean 3.62-3.69 min ~2.95.
# Itihas narrator_hi: UTMOS mean >= 3.5, min >= 3.1. Override with script.json "mos_gate": {"utmos": [mean, min], "indicmos": [mean, min]}.
MOSPY = next((x for x in (__import__('os').path.expanduser('~/ai/envs/indicmos/bin/python'), str(Path.home() / 'ai/envs/indicmos/bin/python')) if Path(x).exists()), None)
MG = S.get('mos_gate', {'utmos': [2.8, 2.3], 'indicmos': [3.5, 2.9]} if 'Tapri' in S.get('brand', '') else {'utmos': [3.5, 3.1], 'indicmos': [3.5, 3.0]})
for tool in (('utmos', 'indicmos') if S.get('lang', 'hi') == 'hi' else ('utmos',)):   # IndicMOS scores Indian languages only
    if not MOSPY or not (TD / f'{tool}.py').exists(): gate(tool, 'FAIL', f'not run: needs tools/{tool}.py and the MOS env (setup/cloud-setup.sh)'); continue
    o = subprocess.run([MOSPY, str(TD / f'{tool}.py'), 'lines', str(P)], capture_output=True, text=True).stdout
    m = re.search(r'mean ([\d.]+) min ([\d.]+)', o)
    if not m: gate(tool, 'FAIL', 'no score (see the tool output)'); continue
    mean, mn = float(m.group(1)), float(m.group(2)); lo = [x for x in re.findall(r'(L\d+) ([\d.]+)', o) if float(x[1]) < MG[tool][1]]
    gate(tool, 'PASS' if mean >= MG[tool][0] and not lo else 'FAIL', f'mean {mean} min {mn} (floor {MG[tool][0]} / {MG[tool][1]}); low lines {lo or "none"}')

# speaker consistency (27 Nov 2026: owner heard 5-6 voices in a svara narration): tools/speaker_sim.py lines <proj>/<lang> --ref narrator_<lang>.wav
spj = P / 'data/speaker.json'
if (TD / 'speaker_sim.py').exists() and MOSPY:
    ref = next((r for r in (Path(__import__('os').path.expanduser('~/ai/voicerefs')) / f"narrator_{S.get('lang', 'hi')}.wav", P.parent / f"refs/narrator_{S.get('lang', 'hi')}.wav") if r.exists()), None)
    if S.get('speaker_ref', True) is False: ref = None          # 2 Dec 2026: Tapri's designed voice has no narrator ref (it was compared to Itihas narrator_hi); pairs only
    if isinstance(S.get('speaker_ref'), str):                   # 12 Dec 2026: Itihas voice Q (VoxCPM2 design) keeps its own ref, path relative to faceless-shorts/
        ref = next((r for r in (Path(S['speaker_ref']), Path(__file__).resolve().parent.parent / S['speaker_ref']) if r.exists()), None)
    subprocess.run([MOSPY, str(TD / 'speaker_sim.py'), 'lines', str(P)] + (['--ref', str(ref)] if ref else []), capture_output=True, text=True)
if spj.exists():
    d = json.loads(spj.read_text()); M = d['pairwise']; n = len(d['lines'])
    off = [f"L{l['i']} {l['sim_ref']:.2f}" for l in d['lines'] if l.get('sim_ref') is not None and l['sim_ref'] < 0.50]
    prs = [f'L{i}-L{k} {M[i][k]:.2f}' for i in range(n) for k in range(i + 1, n) if M[i][k] < 0.52]
    gate('speaker', 'FAIL' if off or prs else 'PASS', f"one voice: lines vs ref >= 0.50 [{' '.join(off) or 'ok'}], pairs >= 0.52 [{' '.join(prs) or 'ok'}]" + ('' if any(l.get('sim_ref') is not None for l in d['lines']) else ' (no ref: pairs only)'))
else: gate('speaker', 'FAIL', 'not run: tools/speaker_sim.py + MOS env needed')

# length
dur = float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', str(F)], capture_output=True, text=True).stdout)
gate('length', ('FAIL' if dur > 55 else 'PASS') if SHORT else 'NOTE', f'{dur:.1f} s' + (' (Shorts rule <= 55 s)' if SHORT else ''))

# 2 fps sheets for the by-eye check
fd = P / 'review/fps2'; fd.mkdir(parents=True, exist_ok=True)
for old in fd.glob('sheet_*.jpg'): old.unlink()
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', str(F), '-vf', "fps=2,scale=216:384,drawtext=text='%{pts\\:hms}':x=4:y=4:fontsize=18:fontcolor=white:box=1:boxcolor=black@0.6,tile=8x5", str(fd / 'sheet_%02d.jpg')], check=True)
gate('frames', 'NOTE', f'{len(list(fd.glob("sheet_*.jpg")))} sheets at 2 fps in {fd} (look at every one)')

nf = sum(v == 'FAIL' for _, v, _ in res)
print(f"\nFINAL GATES {P.name}: {'BLOCKED, ' + str(nf) + ' FAIL' if nf else 'clear to post (after the by-eye 2 fps check)'}")
(P / 'review/final_gates.json').write_text(json.dumps(res, ensure_ascii=False, indent=1), encoding='utf-8')
