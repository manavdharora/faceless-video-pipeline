#!/usr/bin/env bash
# QA: capture frames at the given times (s) for a language and tile them with timecodes.
#   bash tools/qa_tile.sh en "20,40,72.5,105" review/qa/fix.jpg [cols]
cd "$(dirname "$0")/.."
L=$1; TS=$2; OUT=$3; COLS=${4:-3}
D=$(mktemp -d); QS="&lang=$L" HIGH_GPU=1 node tools/capture.mjs frames "$D" "$TS" >/dev/null 2>&1
python - "$D" "$OUT" "$COLS" <<'EOF'
import sys, glob, re
from PIL import Image, ImageDraw
d, out, cols = sys.argv[1], sys.argv[2], int(sys.argv[3])
fs = sorted(glob.glob(d + '/t*.jpg'), key=lambda f: float(re.findall(r't([\d.]+)\.jpg', f)[0]))
W, H = 640, 360; rows = (len(fs) + cols - 1) // cols; o = Image.new('RGB', (cols * (W + 4), rows * (H + 4)))
for i, f in enumerate(fs):
    im = Image.open(f).resize((W, H)); dr = ImageDraw.Draw(im); t = re.findall(r't([\d.]+)\.jpg', f)[0]
    dr.rectangle((0, 0, 70, 18), fill=(0, 0, 0)); dr.text((4, 3), t + 's', fill=(255, 255, 0)); o.paste(im, ((i % cols) * (W + 4), (i // cols) * (H + 4)))
o.save(out, quality=85); print(out, len(fs))
EOF
rm -rf "$D"
