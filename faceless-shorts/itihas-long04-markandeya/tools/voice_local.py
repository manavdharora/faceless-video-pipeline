"""Local CPU hedge for the Kaggle voice kernels (T4 queue stalled, 25 Dec 2026): same model, refs, styles and seeds as tools/make_kernel.py.
Order: child (3 seeds), then take 0 of every HI and EN segment, then take 1 .. ; skips files that exist, so it can be stopped and resumed.
   /root/voxenv/bin/python tools/voice_local.py [takes=2]      -> takes/<lang>/seg_XX_t<k>.wav, seg_XX_kid<k>.wav"""
import json, sys, time
from pathlib import Path
import numpy as np, soundfile as sf, torch
import voxcpm.model.voxcpm2 as V
V.pick_runtime_dtype = lambda device, dt: "float32"
from voxcpm import VoxCPM
torch.set_num_threads(4); P = Path(__file__).resolve().parents[1]; TAKES = int(sys.argv[1]) if len(sys.argv) > 1 else 2
REF = {'hi': str(P.parent / 'research/voice-emulation-2026-12-10/ref_b5_s3.wav'), 'en': __import__('os').path.expanduser('~/ai/voicerefs/narrator_en.wav')}
DESC = {'hi': 'Mature male kathavachak, deep baritone, devotional warmth, high fidelity studio recording, clear articulation, gently rising and falling melody, unhurried pace', 'en': 'warm, curious documentary storyteller with quiet wonder, steady even pace, clear diction'}
KD = 'A young boy around ten years old, soft clear gentle voice, calm and serene, wise beyond his years, speaking slowly with a small smile, clean studio recording'
S = {l: json.loads((P / f'data/scene_{l}.json').read_text(encoding='utf-8'))['segments'] for l in ('hi', 'en')}
m = VoxCPM.from_pretrained('openbmb/VoxCPM2', load_denoiser=False, optimize=False, device='cpu'); sr = m.tts_model.sample_rate
def gen(p, text, desc, seed, r=None):
    if p.exists(): return
    p.parent.mkdir(parents=True, exist_ok=True); torch.manual_seed(seed); np.random.seed(seed); t0 = time.time()
    w = m.generate(text=f"({desc}){text.replace('«', '').replace('»', '')}", cfg_value=2.0, inference_timesteps=12, **({'reference_wav_path': r} if r else {}))
    tmp = p.with_suffix('.part'); sf.write(tmp, w, sr, format='WAV'); tmp.rename(p); print(p.parent.name, p.stem, f'{len(w) / sr:.1f}s in {time.time() - t0:.0f}s', flush=True)
def take(k):
    for i in range(max(map(len, S.values()))):
        for l in ('hi', 'en'):
            if i < len(S[l]) and S[l][i]['spk'] != 'child': gen(P / f'takes/{l}/seg_{i:02d}_t{k}.wav', S[l][i]['text'], DESC[l], 7 + i + 1000 * (k + 1), REF[l])
take(0)
for k in range(3):
    for l in ('hi', 'en'):
        r = None
        for i, s in enumerate(S[l]):
            if s['spk'] == 'child': p = P / f'takes/{l}/seg_{i:02d}_kid{k}.wav'; gen(p, s['text'], KD, 300 + 17 * k, r); r = r or str(p)
for k in range(1, TAKES): take(k)
print('DONE', flush=True)
