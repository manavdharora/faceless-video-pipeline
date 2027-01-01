#!/usr/bin/env bash
# Chunked long-form render: 100 s silent chunks (a long headless-Chrome session can die), joined, then the mix muxed once.
#   bash tools/render_long.sh en renders/sita-haran-en-v1.mp4
# - a chunk is kept only if ffprobe reads its full duration (re-running resumes; broken or partial chunks are redone)
# - each chunk is written to a .part file and renamed when complete
set -e
LANG_=$1; OUT=$2; CH=${CHUNK:-100}
cd "$(dirname "$0")/.."
DUR=$(python -c "import json;print(json.load(open('data/lines_$LANG_.json',encoding='utf-8'))['duration'])")
TMP=renders/_chunks_$LANG_; mkdir -p "$TMP"; : > "$TMP/list.txt"
ok() { d=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$1" 2>/dev/null || echo 0); python -c "import sys;sys.exit(0 if float('${d:-0}' or 0) >= $2 - 0.2 else 1)"; }
i=0; a=0
while python -c "import sys;sys.exit(0 if $a < $DUR else 1)"; do
  if [ -n "$LAST" ] && [ $i -gt $LAST ]; then echo "stopped after chunk $LAST (rest rendered elsewhere)"; exit 0; fi   # LAST=n: render chunks 0..n only (Kaggle does the tail)
  b=$(python -c "print(min($a + $CH, $DUR))"); len=$(python -c "print($b - $a)"); f=$(printf "c%02d.mp4" $i)
  if ! ok "$TMP/$f" "$len"; then
    rm -f "$TMP/$f"
    for try in 1 2 3; do
      if QS="&lang=$LANG_" MIX=none node tools/capture.mjs video "$TMP/$f.part.mp4" $a $b && ok "$TMP/$f.part.mp4" "$len"; then mv "$TMP/$f.part.mp4" "$TMP/$f"; break; fi
      echo "retry $f ($try)"; rm -f "$TMP/$f.part.mp4"
    done
    ok "$TMP/$f" "$len" || { echo "FAILED $f"; exit 1; }
  fi
  echo "ok $f"; echo "file '$f'" >> "$TMP/list.txt"; i=$((i+1)); a=$b
done
ffmpeg -v error -y -f concat -safe 0 -i "$TMP/list.txt" -i "renders/audio_$LANG_.wav" -map 0:v -map 1:a -c:v copy -c:a aac -b:a 192k -shortest -movflags +faststart "$OUT"
echo "done $OUT"
