"""Local CPU fallback for the Vivah Panchami voice (Kaggle GPU slots busy, 13 Dec 2026). Same model, refs, prompts, seeds and
steps as kaggle/itihas-sp01-vp/render.py, fewer takes: HI t1,t5 (normal + slow) then EN t0, then HI t2,t6, EN t1.
Writes takes/hi_raw/hi_L<i>_t<k>.wav and takes/en_raw/en_L<i>_t<k>.wav (the layout tools/voice_full_qa.sh reads). Skips existing takes.
   python3 tools/voice_local.py                 (the default set)
   python3 tools/voice_local.py en:6:2,3,4,5    (more takes for one line)"""
import json, os, re, sys, time
from pathlib import Path
import numpy as np, soundfile as sf, torch
import voxcpm.model.voxcpm2 as V
V.pick_runtime_dtype = lambda device, dt: "float32"
from voxcpm import VoxCPM
torch.set_num_threads(4)
HERE = Path(__file__).resolve().parent.parent
src = (HERE.parent.parent / 'kaggle/itihas-sp01-vp/render.py').read_text(encoding='utf-8')
J = json.loads(json.loads(re.search(r'J = json\.loads\((".*?")\)\n', src, re.S).group(1)))
REF = str(HERE.parent / 'research/voice-emulation-2026-12-10' / J['REF']); REF_EN = __import__('os').path.expanduser('~/ai/voicerefs/narrator_en.wav')
HI, EN = HERE / 'takes/hi_raw', HERE / 'takes/en_raw'; HI.mkdir(parents=True, exist_ok=True); EN.mkdir(parents=True, exist_ok=True)
m = VoxCPM.from_pretrained('openbmb/VoxCPM2', load_denoiser=False, optimize=False, device='cpu'); sr = m.tts_model.sample_rate
def hi(k, only=None):
    for i, t in enumerate(J['HI']):
        p = HI / f'hi_L{i}_t{k}.wav'
        if p.exists() or (only is not None and i not in only): continue
        desc = J['DESC'] + (J['SLOW'] if k > 4 else ''); torch.manual_seed(7 + i + 1000 * k); np.random.seed(7 + i + 1000 * k); t0 = time.time()
        w = m.generate(text=f'({desc}){t}', reference_wav_path=REF, cfg_value=2.0, inference_timesteps=10)
        sf.write(p, w, sr); print('hi', i, k, f'{len(w) / sr:.1f}s in {time.time() - t0:.0f}s', flush=True)
def en(k, only=None):
    for i, t in enumerate(J['EN']):
        p = EN / f'en_L{i}_t{k}.wav'
        if p.exists() or (only is not None and i not in only): continue
        t0 = time.time(); w = m.generate(text=f"({J['EN_STYLE']}){t}", reference_wav_path=REF_EN, cfg_value=2.0, inference_timesteps=20)
        sf.write(p, w, sr); print('en', i, k, f'{len(w) / sr:.1f}s in {time.time() - t0:.0f}s', flush=True)
if len(sys.argv) > 1:                                 # extra takes for chosen lines, e.g.  en:6:2,3,4,5  hi:3:3,7
    for arg in sys.argv[1:]:
        lang, i, ks = arg.split(':')
        for k in map(int, ks.split(',')): (en if lang == 'en' else hi)(k, {int(i)})
else:
    for step in [lambda: hi(1), lambda: hi(5), lambda: en(0), lambda: hi(2), lambda: hi(6), lambda: en(1)]: step()
print('DONE', flush=True)
