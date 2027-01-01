"""Retention gate: measure our render's opening and pacing against the scout's winners before we post.

  uv run --no-project --with faster-whisper --with numpy python tools/retention_gate.py <render.mp4> [research/scout/<dir>/scout.json]

Rules come from research/retention-playbook.md. Our own data (Nov 2026): ~50% of viewers stay past the first moment
on our best Shorts; the target is 70%+. The first 1-3 seconds decide it, so most rules are about the opening.
FAIL = fix before posting. WARN = judgement call, say why in the post notes.
"""
import json, sys, pathlib
sys.path.insert(0, str(pathlib.Path(__file__).parent))
from scout import measure

f = pathlib.Path(sys.argv[1])
S = json.load(open(sys.argv[2], encoding='utf-8'))['summary'] if len(sys.argv) > 2 else {}
m = measure(f)
h = m.get('hook') or {}
res = []
def rule(level, ok, name, detail):
    res.append(('PASS' if ok else level, name, detail))

onset = h.get('onset')
rule('FAIL', onset is not None and onset <= 0.35, 'speech starts immediately', f'first word at {onset} s (target <= 0.35 s, no silent intro)')
fc = m['first_cut']
tgt = min(S.get('median_first_cut') or 1.5, 1.5)
rule('WARN', fc is not None and fc <= max(tgt, 1.0), 'first hard cut', f'first cut at {fc} s (target <= {max(tgt, 1.0)} s)')
m3, ma = m.get('motion_3s') or 0, m.get('motion_all') or 0
rule('FAIL', m3 >= 0.25, 'screen moves from frame 0', f'{m3:.2f} of the frame changing in the first 3 s (winners median {S.get("median_motion_3s", 0.37)}, ours so far 0.04-0.28; target >= 0.25: full-bleed footage or a camera move, not a small board in a still stage)')
rule('WARN', ma >= 0.30, 'screen keeps moving', f'{ma:.2f} across the video (winners ~{S.get("median_motion_all", 0.56)}, ours so far 0.14-0.18; target >= 0.30)')
c3 = m['cuts_first3s']; t3 = max(2, int(S.get('median_cuts_first3s') or 2))
rule('WARN', c3 >= t3, 'busy opening', f'{c3} visual changes in first 3 s (winners median {S.get("median_cuts_first3s")}, target >= {t3})')
asl = m['asl']; tasl = max(min((S.get('median_asl') or 2.5) * 1.25, 3.5), 1.8)
rule('WARN', asl is not None and asl <= tasl, 'pace', f'avg shot {asl} s (winners {S.get("median_asl")}, target <= {tasl:.1f} s)')
rule('WARN', (m['longest_shot'] or 0) <= 5.0, 'no long static stretch', f'longest unchanged shot {m["longest_shot"]} s (target <= 5 s; animation inside a shot may not register)')
sec = m['seconds']; tsec = max(35.0, min((S.get('median_seconds') or 45) + 10, 60))
rule('WARN', sec <= tsec, 'length', f'{sec} s (winners median {S.get("median_seconds")}, target <= {tsec:.0f} s; our best retention so far: 35-40 s Shorts)')

print(f'# Retention gate: {f.name}')
print(f'first 3 s heard: "{h.get("first3s", "")}"')
for lvl, name, d in res:
    print(f'{lvl:4}  {name}: {d}')
fails = sum(r[0] == 'FAIL' for r in res)
print('RESULT', 'FAIL' if fails else 'PASS', f'({fails} fail, {sum(r[0] == "WARN" for r in res)} warn)')
print('Manual checks: claim/payoff promised in the first sentence · on-screen text in frame 0 says the hook · no logo/intro/greeting before the hook · '
      'ending loops back or ends on the question (no slow outro).')
sys.exit(1 if fails else 0)
