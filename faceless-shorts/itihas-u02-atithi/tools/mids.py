"""Print check times for a language: start + a, for each shot.  python3 tools/mids.py hi 0.35 0.85 -> 3 comma lists"""
import json, sys
c = [q for q in json.load(open(f'data/cues_{sys.argv[1]}.json'))['cues'] if not q['type'].startswith('m_')]; d = json.load(open('data/lines.json' if sys.argv[1] == 'hi' else f'data/lines_{sys.argv[1]}.json'))['duration']
e = [q['t'] for q in c[1:]] + [d]; T = [round(a['t'] + (b - a['t']) * float(f), 2) for a, b in zip(c, e) for f in sys.argv[2:]]; n = -(-len(T) // 3); n += n % 2
for k in range(3): print(','.join(map(str, T[k * n:(k + 1) * n])))
