#!/usr/bin/env bash
# Every second of the film as contact sheets, before rendering.   bash tools/qa_1s.sh en [parallel=3]   -> review/s1/<lang>_NNN.jpg (60 s each, 6 columns)
cd "$(dirname "$0")/.."; l=$1; D=$(python3 -c "import json;print(int(json.load(open('data/lines_$l.json'))['duration']))")
for a in $(seq 0 60 $D); do b=$((a+60)); [ $b -gt $D ] && b=$D; echo "$l review/s1/${l}_$(printf %03d $a).jpg 1s $a $b 6"; done | xargs -P ${2:-3} -L1 node tools/shot_sheet.cjs
