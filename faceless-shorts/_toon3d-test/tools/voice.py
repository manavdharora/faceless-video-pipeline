"""Two free voices for the test: A = our voice Q told to be livelier, B = a new designed voice (text description only, nobody cloned).   /root/voxenv/bin/python tools/voice.py"""
import json, time
from pathlib import Path
import numpy as np, soundfile as sf, torch
import voxcpm.model.voxcpm2 as V
V.pick_runtime_dtype = lambda device, dt: "float32"
from voxcpm import VoxCPM
torch.set_num_threads(4); P = Path(__file__).resolve().parents[1]; T = P / 'takes'; T.mkdir(exist_ok=True)
L = [l['text'] for l in json.loads((P / 'data/script.json').read_text(encoding='utf-8'))['lines']]
A = 'Lively Hindi storyteller, smiling, playful and dramatic, quick confident pace, big rises and falls in pitch'
B = 'Young Indian man, warm deep resonant voice, lively playful storyteller with a smile, quick confident pace, big expressive pitch movement, close microphone, clean studio recording'
m = VoxCPM.from_pretrained('openbmb/VoxCPM2', load_denoiser=False, optimize=False, device='cpu'); sr = m.tts_model.sample_rate
def gen(n, text, d, seed, ref=None):
    p = T / f'{n}.wav'
    if p.exists(): return p
    torch.manual_seed(seed); np.random.seed(seed); t = time.time(); w = np.asarray(m.generate(text=f'({d}){text}', cfg_value=2.0, inference_timesteps=12, **({'reference_wav_path': str(ref)} if ref else {})))
    sf.write(p, w, sr); print(n, f'{len(w) / sr:.1f}s in {time.time() - t:.0f}s', flush=True); return p
R = gen('refB', 'सुनो, आज की कहानी ज़रा मज़ेदार है। एक राक्षस था, जो बस सोता ही रहता था।', B, 41)
for i, t in enumerate(L): gen(f'B{i}', t, B, 60 + i, R); gen(f'A{i}', t, A, 80 + i, P.parent / 'research/voice-emulation-2026-12-10/ref_b5_s3.wav')
print('DONE')
