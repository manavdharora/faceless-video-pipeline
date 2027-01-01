#!/usr/bin/env bash
# Sound + picture + joined MP4 for a 3D cartoon Short (itihas-u*).  bash tools/make_short.sh <episode folder> [hi|en] [seconds]
# With [seconds] it makes only the opening, as a quick test.
set -e
cd "$(dirname "$0")/../$1"; export LG=${2:-hi}; SEC=$3; SX=$([ "$LG" = hi ] && echo "" || echo "_$LG"); mkdir -p renders review takes
[ -n "$CHROME" ] || export CHROME=$(sed -n 's/^export CHROME="\{0,1\}\([^"]*\)"\{0,1\}$/\1/p' ~/.bashrc ~/.zshrc 2>/dev/null | tail -1)
[ -f "data/voice$SX.wav" ] || { echo "No narration yet: see 'Record the voice' in docs/MAKING-A-VIDEO.md"; exit 1; }
export QS="&lang=$LG"; node tools/capture.mjs cues; python3 tools/mix.py
OUT=renders/$1-$LG.mp4; CUT=
if [ -n "$SEC" ]; then OUT=renders/$1-$LG-test.mp4; CUT="-t $SEC"; node tools/capture.mjs video renders/silent_test.mp4 0 "$SEC"; PIC=renders/silent_test.mp4
else
  END=$(python3 -c "import json,math;print(math.floor(json.load(open('data/lines$SX.json'))['duration']*30)/30)"); : > renders/list.txt; PIDS=
  for i in 0 1 2 3; do read -r A B < <(python3 -c "e=$END;print(*[round(round(e*k/4*30)/30,4) for k in ($i,$i+1)])"); node tools/capture.mjs video renders/p$i.mp4 "$A" "$B" > review/part$i.log 2>&1 & PIDS="$PIDS $!"; echo "file p$i.mp4" >> renders/list.txt; done
  for p in $PIDS; do wait "$p" || { echo "A part failed: see review/part*.log"; exit 1; }; done
  PIC=renders/silent_$LG.mp4; ffmpeg -v error -y -f concat -safe 0 -i renders/list.txt -c copy "$PIC"
fi
ffmpeg -v error -y -i "$PIC" -i "data/mix$SX.wav" -map 0:v -map 1:a -c:v copy -c:a aac -b:a 256k -ar 48000 -movflags +faststart -shortest $CUT "$OUT"
ffmpeg -v error -y -i "$OUT" -vf "fps=1,scale=230:-1,tile=8x10" -frames:v 1 "review/every_second_$LG.jpg"
echo "Video: $(pwd)/$OUT"; echo "One frame per second: $(pwd)/review/every_second_$LG.jpg"
