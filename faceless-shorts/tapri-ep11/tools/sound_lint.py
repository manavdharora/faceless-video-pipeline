"""LAB copy of C-engines/sound_lint.py (cinecode sound rules, MIT ideas), extended for the A/B test.
  python3 tools/sound_lint.py <cues.json> <sfx_dir> [t0 t1] [whoosh_cue_lead]
(whoosh_cue_lead: the baseline timeline put whoosh cues 0.05 s BEFORE the cut; pass 0.05 so the cut is used as the event.)
Cue t = the picture event. If a cue has "start" (written by tools/mix.py into data/cues_mixed.json) the file starts there;
otherwise it starts at t (the old mix.py). Reports where each peak lands vs its target (impact: on t; whoosh-like: 2.5 frames
before t; riser: file END on t), and the budget over the window: whoosh-like per 30 s (<= 2), risers per 30 s (<= 1), impacts,
same SFX twice within 1.5 s."""
import json, sys, collections
from pathlib import Path
import numpy as np
from scipy.io import wavfile
cj = json.loads(Path(sys.argv[1]).read_text()); SFX = Path(sys.argv[2])
t0 = float(sys.argv[3]) if len(sys.argv) > 3 else 0.0; t1 = float(sys.argv[4]) if len(sys.argv) > 4 else cj['duration']
LEAD = float(sys.argv[5]) if len(sys.argv) > 5 else 0.0
cues = [c for c in cj['cues'] if t0 <= c['t'] < t1 and c['type'] != 'media']; D = t1 - t0
WH = {'whoosh', 'swoosh', 'swipe', 'slide', 'zip'}
def info(k):
    f = SFX / f'{k}.wav'
    if not f.exists(): return None, None
    sr, x = wavfile.read(f); x = x.astype(float); x = x.mean(1) if x.ndim > 1 else x
    w = int(sr * 0.02); e = np.sqrt(np.convolve(x ** 2, np.ones(w) / w, 'same')); return np.argmax(e) / sr, len(x) / sr
print(f'# {sys.argv[1]} window {t0:.1f}-{t1:.1f} s: {len(cues)} cues')
offs = []
for c in cues:
    pk, ln = info(c['type'])
    if pk is None: print(f'  {c["t"]:6.2f}s {c["type"]:7s} (no file)'); continue
    st = c.get('start', c['t'])
    if c['type'] == 'riser': got, want = st + ln, c['t']
    else: got, want = st + pk, (c['t'] + LEAD - 2.5 / 30) if c['type'] in WH else c['t']
    d = (got - want) * 30; offs.append(abs(d))
    print(f'  {c["t"]:6.2f}s {c["type"]:7s} peak at {got:6.2f}s, target {want:6.2f}s  ({d:+.1f} frames)')
n = collections.Counter(c['type'] for c in cues); per30 = lambda ks: sum(n[x] for x in ks) / D * 30
rep = [(a['t'], a['type']) for i, a in enumerate(cues) for b in cues[i + 1:] if b['type'] == a['type'] and 0 < b['t'] - a['t'] < 1.5]
print(f'peak error: mean {np.mean(offs):.1f} frames, max {max(offs):.1f} frames' if offs else 'peak error: -')
print(f"budget: whoosh-like {per30(WH):.1f}/30s (<= 2) · risers {per30(['riser']):.1f}/30s (<= 1) · impacts {sum(n[x] for x in ['slam','boom','braam','thud'])} · total SFX {len(cues)}")
print(f'repeats within 1.5 s: {len(rep)} {rep[:8]}')
