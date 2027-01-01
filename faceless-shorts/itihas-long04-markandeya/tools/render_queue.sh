#!/usr/bin/env bash
# Render both languages' silent chunks from one shared queue, JOBS at a time. Same names and sizes as render_long.sh, which then joins them.
#   JOBS=4 CHUNK=25 bash tools/render_queue.sh en hi   ->   CHUNK=25 bash tools/render_long.sh en renders/x.mp4
cd "$(dirname "$0")/.."; export CH=${CHUNK:-25}
one() { read -r l i a b <<< "$1"; d=renders/_chunks_$l; mkdir -p "$d"; f=$(printf "%s/c%02d.mp4" "$d" "$i"); need=$(python3 -c "print($b-$a-0.2)")
  ok() { t=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$1" 2>/dev/null); python3 -c "import sys;sys.exit(0 if float('${t:-0}' or 0)>=$need else 1)"; }
  ok "$f" && { echo "have $f"; return; }
  for try in 1 2 3; do rm -f "$f.part.mp4"; QS="&lang=$l" MIX=none node tools/capture.mjs video "$f.part.mp4" "$a" "$b" > "$d/log_$i.txt" 2>&1 && ok "$f.part.mp4" && { mv "$f.part.mp4" "$f"; echo "$(date +%H:%M:%S) ok $f"; return; }; echo "retry $f ($try)"; done
  echo "FAILED $f"; }
export -f one
python3 - "$@" <<'P' | xargs -P "${JOBS:-4}" -d '\n' -I{} bash -c 'one "{}"'
import json,sys,os
ch=int(os.environ['CH'])
for l in sys.argv[1:]:
    d=json.load(open(f'data/lines_{l}.json',encoding='utf-8'))['duration']; i=0; a=0
    while a<d: print(l,i,a,min(a+ch,d)); a+=ch; i+=1
P
echo "queue finished"
