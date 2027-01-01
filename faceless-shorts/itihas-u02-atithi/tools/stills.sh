#!/bin/bash
# contact sheet of full frames:  bash tools/stills.sh out.jpg "1.2,3.4" cols [module]
rm -rf review/tmp_$$; QS="&m=${4:-main}&lang=${LG:-hi}" timeout 110 node tools/capture.mjs frames review/tmp_$$ "$2" 2>&1 | grep -iE "error|warn" | head; python3 - review/tmp_$$ $1 $3 <<'P'
import sys,glob,re; from PIL import Image
f=sorted(glob.glob(sys.argv[1]+'/*.jpg'),key=lambda p:float(re.search(r't([\d.]+)\.jpg',p)[1])); c=int(sys.argv[3]); w=int(1620/c); h=w*16//9; W=Image.new('RGB',(w*c,h*-(-len(f)//c)))
for i,p in enumerate(f): W.paste(Image.open(p).resize((w,h)),(w*(i%c),h*(i//c)))
W.save(sys.argv[2],quality=88); print(len(f),W.size)
P
rm -rf review/tmp_$$
