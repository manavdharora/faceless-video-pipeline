"""IndicMOS (Interspeech 2024; SYSPIN/IndicMOS weights, inference code from ~/ai/indicmos/infer_indicmos.py): predicted MOS for
Indian-language TTS, trained on Indian listeners' ratings. Internal QA only (no licence stated). Language-ID predictor, lang=hi.
   python3 tools/indicmos.py lines <proj>/<lang> [narration_raw.wav] [lines.json]
   python3 tools/indicmos.py files <wav> [<wav> ...]"""
import json, sys
from pathlib import Path
import numpy as np, soundfile as sf, torch
from scipy.signal import resample_poly
IMD = next((d for d in (Path(__import__('os').path.expanduser('~/ai/indicmos')), Path.home() / 'ai/indicmos') if (d / 'infer_indicmos.py').exists()), Path.home() / 'ai/indicmos')
sys.path.insert(0, str(IMD)); sys.argv_backup = sys.argv; sys.argv = [sys.argv[0]]
import infer_indicmos as IM                      # module only defines things at import; its CLI is under __main__
sys.argv = sys.argv_backup
torch.set_num_threads(8)
MODEL = IM.load_model(use_cer=False, use_langid=True, download_path=str(IMD / 'hf_inference_models'), device='cpu')
HI = torch.tensor([IM.LANG_ID_MAPPING['hi']])
def score(x, sr):
    x = x.mean(1) if x.ndim > 1 else x
    y = torch.from_numpy(resample_poly(x.astype(np.float32), 16000, sr).astype(np.float32))[None]
    with torch.no_grad(): return round(float(MODEL(y, lang_data=HI, lengths=[y.shape[-1]], batch_mode=True).squeeze()), 3)
mode = sys.argv[1]
if mode == 'files':
    for f in sys.argv[2:]: x, sr = sf.read(f, dtype='float32'); print(f'{Path(f).name}\t{score(x, sr)}', flush=True)
else:
    P = Path(sys.argv[2]); wav = P / 'data' / (sys.argv[3] if len(sys.argv) > 3 else 'narration_raw.wav'); lj = P / 'data' / (sys.argv[4] if len(sys.argv) > 4 else 'lines.json')
    x, sr = sf.read(wav, dtype='float32'); L = json.loads(lj.read_text(encoding='utf-8'))['lines']
    sc = [score(x[int(l['start'] * sr):int(l['end'] * sr)], sr) for l in L]
    print(f'{P} {wav.name}: ' + ' '.join(f'L{i} {s:.2f}' for i, s in enumerate(sc)) + f'  | mean {np.mean(sc):.2f} min {min(sc):.2f}')
