"""Contact sheet from a folder of 1 fps JPEG frames, each tile labelled with its timestamp (t = index-1 s)."""
import sys, glob, os
from PIL import Image, ImageDraw, ImageFont
src, out = sys.argv[1], sys.argv[2]
cols = int(sys.argv[3]) if len(sys.argv) > 3 else 8
start = int(sys.argv[4]) if len(sys.argv) > 4 else 0
count = int(sys.argv[5]) if len(sys.argv) > 5 else 10**6
tw = int(sys.argv[6]) if len(sys.argv) > 6 else 270
files = sorted(glob.glob(os.path.join(src, 'f*.jpg')))[start:start+count]
th = int(tw * 16 / 9)
rows = (len(files) + cols - 1) // cols
sheet = Image.new('RGB', (cols * tw, rows * th), (40, 40, 40))
font = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', max(14, tw // 11))
for i, f in enumerate(files):
    t = int(os.path.basename(f)[1:4]) - 1
    im = Image.open(f).convert('RGB').resize((tw, th))
    d = ImageDraw.Draw(im)
    d.rectangle([0, 0, tw // 3, tw // 8], fill=(0, 0, 0))
    d.text((4, 2), f'{t}s', fill=(255, 255, 0), font=font)
    sheet.paste(im, ((i % cols) * tw, (i // cols) * th))
sheet.save(out, quality=85)
print(out, sheet.size)
