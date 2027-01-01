"""Three more takes of the last line in our own voice Q (the first one blurred the name).  /root/voxenv/bin/python tools/retake_A4.py"""
import re
from pathlib import Path
s = Path(__file__).with_name('voice.py').read_text(encoding='utf-8'); exec(s[:s.index("R = gen('refB'")].replace('__file__', repr(str(Path(__file__).resolve()))))
for k, t in enumerate(['और तब, कुंभकर्ण ने आँख खोली।', 'और तब, कुम्भ कर्ण ने आँख खोली।', 'और तब... कुम्भकर्ण ने, आँख खोली!']): gen(f'A4r{k}', t, A, 91 + k, P.parent / 'research/voice-emulation-2026-12-10/ref_b5_s3.wav')
