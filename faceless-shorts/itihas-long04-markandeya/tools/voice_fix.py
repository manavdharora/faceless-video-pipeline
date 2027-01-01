"""Child lines from the boy reference (audio/ref_child_boy.wav: "little boy, six years old", ~290 Hz) + single narrator lines to redo.
   /root/voxenv/bin/python tools/voice_fix.py en:41,hi:12 [first seed no.=8]     -> takes/<lang>/seg_XX_boy<k>.wav, seg_XX_t<k>.wav"""
import json, sys, time
from pathlib import Path
import numpy as np, soundfile as sf, torch
import voxcpm.model.voxcpm2 as V
V.pick_runtime_dtype = lambda device, dt: "float32"
from voxcpm import VoxCPM
torch.set_num_threads(4); P = Path(__file__).resolve().parents[1]; ns = {}
for l in (P / 'tools/voice_local.py').read_text(encoding='utf-8').splitlines():
    if l.startswith('DESC ='): exec(l, ns)
REF = {'hi': str(P.parent / 'research/voice-emulation-2026-12-10/ref_b5_s3.wav'), 'en': __import__('os').path.expanduser('~/ai/voicerefs/narrator_en.wav')}; BOY = str(P / 'audio/ref_child_boy.wav')
KD = 'A little boy, six years old, high-pitched childish voice, sweet, calm and gentle, speaking slowly'; K0 = int(sys.argv[2]) if len(sys.argv) > 2 else 8
S = {l: json.loads((P / f'data/scene_{l}.json').read_text(encoding='utf-8'))['segments'] for l in ('hi', 'en')}; jobs = []
for k in range(3):
    if k < 2: jobs += [(l, i, f'boy{k}', KD, 300 + 17 * k, BOY) for l in S for i, s in enumerate(S[l]) if s['spk'] == 'child']
    jobs += [(l, int(i), f't{K0 + k}', ns['DESC'][l], 7 + int(i) + 1000 * (K0 + k + 1), REF[l]) for l, i in (x.split(':') for x in sys.argv[1].split(',') if x)]
m = VoxCPM.from_pretrained('openbmb/VoxCPM2', load_denoiser=False, optimize=False, device='cpu'); sr = m.tts_model.sample_rate
for l, i, n, d, seed, r in jobs:
    p = P / f'takes/{l}/seg_{i:02d}_{n}.wav'
    if p.exists(): continue
    torch.manual_seed(seed); np.random.seed(seed); t0 = time.time(); w = np.asarray(m.generate(text=f"({d}){S[l][i]['text'].replace('«', '').replace('»', '')}", cfg_value=2.0, inference_timesteps=12, reference_wav_path=r), dtype=np.float32).squeeze()
    sf.write(p, w, sr); print(l, p.stem, f'{len(w) / sr:.1f}s in {time.time() - t0:.0f}s', flush=True)
print('DONE', flush=True)
