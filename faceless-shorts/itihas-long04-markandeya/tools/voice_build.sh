#!/usr/bin/env bash
# picked/<lang> -> level -> pace -> data/narration_<lang>.wav + data/lines_<lang>.json      bash tools/voice_build.sh en
cd "$(dirname "$0")/.."; l=$1; T=$(mktemp -d)
python3 tools/level_takes.py $l; python3 tools/pace_fix.py $l
TMPDIR=$T python3 ../../bench/longform/assemble.py paced/$l data/narration_$l.wav --scene=data/scene_$l.json --lead=0.3 --tail=5 --lines-out=data/lines_$l.json; rm -rf "$T"
