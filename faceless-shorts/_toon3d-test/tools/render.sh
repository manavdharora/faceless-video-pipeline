#!/bin/bash
# silent picture in 4 parts, then joined:  bash tools/render.sh
export CHROME=${CHROME:-/opt/pw-browsers/chromium-1243/chrome-linux64/chrome}; mkdir -p renders; rm -f renders/p*.mp4 data/mix.wav
C=($(python3 -c "import json,math;e=math.floor(json.load(open('data/lines.json'))['duration']*30)/30;print(*[round(round(e*k/4*30)/30,4) for k in range(5)])")); for i in 0 1 2 3; do node tools/capture.mjs video renders/p$i.mp4 ${C[$i]} ${C[$((i+1))]} > review/r$i.log 2>&1 & done; wait
for i in 0 1 2 3; do echo "file p$i.mp4"; done > renders/list.txt; ffmpeg -v error -y -f concat -safe 0 -i renders/list.txt -c copy renders/silent.mp4; ffprobe -v error -count_packets -show_entries stream=nb_read_packets,duration,width,height -of csv renders/silent.mp4
