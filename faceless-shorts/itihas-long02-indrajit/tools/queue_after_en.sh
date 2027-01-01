#!/usr/bin/env bash
# Runs after the first EN render: redo EN c00 (new opening) + remux, then render HI chunks c00-c07 (CHUNK=25) locally.
# Kaggle renders HI c08-c17; the final `CHUNK=25 bash tools/render_long.sh hi ...` picks everything up and muxes.
cd "$(dirname "$0")/.."
export HIGH_GPU=1
if [ "$1" = en ]; then
T="${WAIT_FOR:?set WAIT_FOR to the log file of the first EN render}"
until grep -q "exited with code" "$T"; do sleep 20; done
rm -f renders/_chunks_en/c00.mp4
bash tools/render_long.sh en renders/indrajit-en.mp4 || exit 1
  exit 0
fi
mkdir -p renders/_chunks_hi
ok() { d=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$1" 2>/dev/null || echo 0); python -c "import sys;sys.exit(0 if float('${d:-0}' or 0) >= $2 - 0.2 else 1)"; }
for i in 0 1 2 3 4 5 6 7; do
  f=$(printf "renders/_chunks_hi/c%02d.mp4" $i); a=$((i*25)); b=$((a+25))
  ok "$f" 25 && { echo "ok $f"; continue; }
  for try in 1 2 3; do
    QS="&lang=hi" MIX=none node tools/capture.mjs video "$f.part.mp4" $a $b >/dev/null 2>&1 && ok "$f.part.mp4" 25 && { mv "$f.part.mp4" "$f"; break; }
    rm -f "$f.part.mp4"
  done
  echo "ok $f $(date +%H:%M)"
done
echo "HI local half done"
