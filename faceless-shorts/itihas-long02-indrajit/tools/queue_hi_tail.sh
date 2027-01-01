#!/usr/bin/env bash
# Race the Kaggle sessions for HI chunks c08-c17 (CHUNK=25): render from c17 downward, skipping any chunk already on disk
# or already reported done (rc 0) in that Kaggle kernel's log. Kaggle files arrive via the download watcher when a kernel ends.
cd "$(dirname "$0")/.."
export HIGH_GPU=1
DUR=449.073
ok() { d=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$1" 2>/dev/null || echo 0); python -c "import sys;sys.exit(0 if float('${d:-0}' or 0) >= $2 - 0.2 else 1)"; }
kdone() { local k=itihas-long2-render; [ $1 -ge 13 ] && k=itihas-long2-render-b; timeout 60 kaggle kernels logs YOUR_KAGGLE_USERNAME/$k 2>/dev/null | grep -q "\"data\":\"$(printf c%02d $1) [0-9. ]* rc 0"; }
for i in 17 16 15 14 13 12 11 10 9 8; do
  f=$(printf "renders/_chunks_hi/c%02d.mp4" $i); a=$((i*25)); b=$(python -c "print(min($a+25, $DUR))"); len=$(python -c "print($b-$a)")
  ok "$f" $len && { echo "have $f"; continue; }
  kdone $i && { echo "kaggle has $(basename $f)"; continue; }
  for try in 1 2 3; do
    QS="&lang=hi" MIX=none node tools/capture.mjs video "$f.part.mp4" $a $b >/dev/null 2>&1 && ok "$f.part.mp4" $len && { mv "$f.part.mp4" "$f"; break; }
    rm -f "$f.part.mp4"
  done
  echo "local $f $(date +%H:%M)"
done
echo "HI tail pass done"
