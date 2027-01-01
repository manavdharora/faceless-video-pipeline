"""Score the designed-voice alt takes (seg_XX_altK.wav) by Whisper read-back CER; copy the best into picked/<lang>/ if CER < 0.10.
   python tools/alt_check.py <lang> <kaggle_out_dir>   (faceless venv)"""
import os, json, sys, glob, shutil, unicodedata, re
from pathlib import Path
from difflib import SequenceMatcher
from faster_whisper import WhisperModel
P = Path(__file__).resolve().parents[1]; lang, src = sys.argv[1], Path(sys.argv[2])
segs = json.loads((P / f'data/scene_{lang}.json').read_text(encoding='utf-8'))['segments']
norm = lambda s: re.sub(r'[^\w]', '', unicodedata.normalize('NFC', s.lower()).replace('़', ''))
KG = P / f'data/asr_kaggle_{lang}.json'; kag = json.loads(KG.read_text(encoding='utf-8')) if KG.exists() else {}
m = None if kag else WhisperModel('large-v3-turbo' if lang == 'hi' else 'small.en', device=os.environ.get('WHISPER_DEVICE','cpu'), compute_type='int8_float16' if os.environ.get('WHISPER_DEVICE')=='cuda' else 'int8')
res = {}
for f in sorted(glob.glob(str(src / 'seg_*_alt*.wav'))):
    i = int(Path(f).stem.split('_')[1]); txt = kag.get(Path(f).name) if kag else ''.join(s.text for s in m.transcribe(f, language=lang, beam_size=5)[0])
    a, b = norm(segs[i]['text']), norm(txt); cer = 1 - SequenceMatcher(None, a, b).ratio(); res.setdefault(i, []).append((cer, f)); print(i, Path(f).name, round(cer, 3), txt[:90])
for i, L in res.items():
    cer, f = min(L)
    if cer < 0.10: shutil.copy(f, P / f'picked/{lang}/seg_{i:02d}.wav'); print('USE alt for', i, Path(f).name, round(cer, 3))
    else: print('keep narrator for', i, '(best alt CER', round(cer, 3), ')')
