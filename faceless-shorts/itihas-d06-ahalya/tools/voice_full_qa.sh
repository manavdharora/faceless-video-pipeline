#!/usr/bin/env bash
# Full voice pipeline + QA, the same every time (owner, 27 Nov 2026: "do the proper qa again on the voice like last time").
#   bash tools/voice_full_qa.sh <proj>/<lang> <raw_takes_dir> [ref.wav]
# 1 trim_runaway (cuts run-on takes in the silence after the last word)   2 UTMOS + speaker similarity per take
# 3 voice_assemble (CER + Hinglish-fair read-back + accuracy guard + UTMOS + speaker penalty)
# 4 voice_qa (read-back, speed edits, pitch fix, pace, pauses, melody, END-OF-LINE completeness)
# 5 UTMOS / IndicMOS / speaker gate on the assembled narration   6 word timings (words_ml + fix_words)
# Stops with exit 1 if voice_qa has a FAIL, the speaker gate fails, or a MOS floor is missed. Final-mix checks: tools/final_gates.py.
set -uo pipefail
L=$1; RAW=$2; LANG_=$(basename "$L"); PROJ=$(dirname "$L"); [ "$PROJ" = "." ] && PROJ=.
REF=${3:-$HOME/ai/voicerefs/narrator_${LANG_}.wav}
MOS=$HOME/ai/envs/indicmos/bin/python; T=$(cd "$(dirname "$0")" && pwd)
OUT="$PROJ/takes/${LANG_}"; mkdir -p "$OUT"
echo "== 1 trim_runaway $RAW -> $OUT"; python3 "$T/trim_runaway.py" "$L" "$RAW" "$OUT" 2>&1 | grep -v -i warn | tail -n 50
echo "== 2 UTMOS + speaker per take"; "$MOS" "$T/utmos.py" takes "$OUT" >/dev/null 2>&1; "$MOS" "$T/speaker_sim.py" takes "$OUT" --ref "$REF" 2>&1 | tail -n 3
echo "== 3 voice_assemble"; python3 "$T/voice_assemble.py" "$L" "$OUT" > "$PROJ/review_assemble_${LANG_}.log" 2>&1 || { tail -5 "$PROJ/review_assemble_${LANG_}.log"; exit 1; }
grep -E "VOICE DRIFT|Traceback" "$PROJ/review_assemble_${LANG_}.log"
python3 - "$L" <<'EOF'
import json, sys, numpy as np
d = json.load(open(f'{sys.argv[1]}/data/lines.json')); print('duration', d['duration'], 's · mean CER', round(np.mean([p['cer'] for p in d['picks']]), 3))
for i, p in enumerate(d['picks']): print(f"  L{i} {p['take']} cer {p['cer']} utmos {p.get('utmos')} spk {p.get('spk')} sec {p['sec']}")
EOF
echo "== 4 voice_qa"; python3 "$T/voice_qa.py" "$L" 2>&1 | grep -E "^L[0-9]|^QA" | cut -c1-170; QAF=$(grep -c '"FAIL"' "$L/data/voice_qa.json")
echo "== 5 MOS + speaker on the narration"; U=$("$MOS" "$T/utmos.py" lines "$L" 2>/dev/null | grep "|"); echo "UTMOS $U"
I=""; [ "$LANG_" = hi ] && { I=$("$MOS" "$T/indicmos.py" lines "$L" 2>/dev/null | grep "|"); echo "IndicMOS $I"; }
SP=$("$MOS" "$T/speaker_sim.py" lines "$L" --ref "$REF" 2>&1 | tail -n 2); echo "$SP"
echo "== 6 word timings"; python3 "$T/words_ml.py" "$L" 2>&1 | grep -v -i warn | tail -n 1; python3 "$T/fix_words.py" "$L" | tail -n 1
echo "== 7 rushed words (names said too fast; 29 Nov 2026)"; RW=$(python3 "$T/rushed_words.py" "$L" 2>&1); echo "$RW" | grep -E "FAIL|WARN|rushed"
BAD=0; [ "$QAF" -gt 0 ] && { echo "BLOCK: voice_qa FAIL"; BAD=1; }
echo "$RW" | grep -q "rushed words: FAIL" && { echo "BLOCK: rushed word (see step 7)"; BAD=1; }
echo "$SP" | grep -q "speaker gate FAIL" && { echo "BLOCK: speaker gate FAIL"; BAD=1; }
python3 - "$U" "$I" <<'EOF' || BAD=1
import re, sys
u = re.search(r'mean ([\d.]+) min ([\d.]+)', sys.argv[1]); ok = True
if u and (float(u.group(1)) < 3.5 or float(u.group(2)) < 3.1): print('BLOCK: UTMOS below floor 3.5 / 3.1'); ok = False
i = re.search(r'mean ([\d.]+) min ([\d.]+)', sys.argv[2] or '')
if i and (float(i.group(1)) < 3.5 or float(i.group(2)) < 3.0): print('BLOCK: IndicMOS below floor 3.5 / 3.0'); ok = False
sys.exit(0 if ok else 1)
EOF
[ $BAD = 0 ] && echo "VOICE QA: PASS (now render, then tools/final_gates.py on the MP4)" || { echo "VOICE QA: BLOCKED"; exit 1; }
