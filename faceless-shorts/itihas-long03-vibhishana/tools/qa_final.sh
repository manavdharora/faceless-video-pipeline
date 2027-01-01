#!/usr/bin/env bash
# QA a finished long-form mp4: duration vs mix, loudness, a strip of frames around every 25 s chunk join
# (prev frame | join frame | next frame), and a 1 fps contact sheet cut into parts.
#   bash tools/qa_final.sh en
cd "$(dirname "$0")/.."
L=$1; F=renders/vibhishana-$L-final.mp4; O=review/final_$L; rm -rf "$O"; mkdir -p "$O/j" "$O/s"
echo "video $(ffprobe -v error -show_entries format=duration -of csv=p=0 $F) s · audio $(ffprobe -v error -show_entries format=duration -of csv=p=0 renders/audio_$L.wav) s"
ffmpeg -v error -i $F -map 0:a -af ebur128=peak=true -f null - 2>&1 | grep -E "^\s+(I|Peak):" | tr -s ' ' | tr '\n' ' '; echo
ffprobe -v error -select_streams v -show_entries stream=codec_name,width,height,r_frame_rate,nb_frames -of csv=p=0 $F
DUR=$(ffprobe -v error -show_entries format=duration -of csv=p=0 $F)
for j in $(python -c "print(' '.join(str(x) for x in range(25, int($DUR), 25)))"); do
  for d in -0.034 0.0 0.034; do t=$(python -c "print(max(0, $j + $d))"); ffmpeg -v error -y -ss $t -i $F -frames:v 1 -vf scale=480:270 "$O/j/${j}_$d.jpg"; done
done
ffmpeg -v error -i $F -vf "fps=1,scale=320:180" -q:v 5 "$O/s/f%04d.jpg"
python - "$O" <<'EOF'
import sys, glob, os
from PIL import Image, ImageDraw
O = sys.argv[1]
js = sorted({int(os.path.basename(f).split('_')[0]) for f in glob.glob(O + '/j/*.jpg')})
rows = [[Image.open(f'{O}/j/{j}_{d}.jpg') for d in ('-0.034', '0.0', '0.034')] for j in js]
im = Image.new('RGB', (3 * 482, len(rows) * 272))
for r, row in enumerate(rows):
    for c, t in enumerate(row): d = ImageDraw.Draw(t); d.rectangle((0, 0, 60, 14), fill=(0, 0, 0)); d.text((2, 2), f'{js[r]}s {["-1", "0", "+1"][c]}', fill=(255, 255, 0)); im.paste(t, (c * 482, r * 272))
im.save(O + '/joins.jpg', quality=82)
fs = sorted(glob.glob(O + '/s/*.jpg')); per = 72
for p in range(0, len(fs), per):
    part = fs[p:p + per]; cols = 8; rws = (len(part) + cols - 1) // cols; o = Image.new('RGB', (cols * 322, rws * 182))
    for i, f in enumerate(part):
        t = Image.open(f); d = ImageDraw.Draw(t); d.rectangle((0, 0, 40, 13), fill=(0, 0, 0)); d.text((2, 1), f'{p + i}s', fill=(255, 255, 0)); o.paste(t, ((i % cols) * 322, (i // cols) * 182))
    o.save(f'{O}/sheet{p // per}.jpg', quality=80)
print(O, len(js), 'joins', len(fs), 'frames')
EOF
