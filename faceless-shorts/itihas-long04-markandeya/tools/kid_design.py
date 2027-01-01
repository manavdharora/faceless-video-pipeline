"""Find a real child's voice for the boy on the banyan: several designs, short test line, pitch measured (a small boy sits around 220-320 Hz).
   /root/voxenv/bin/python tools/kid_design.py <out dir>      stops itself once 4 designs land in range"""
import sys, time
from pathlib import Path
import numpy as np, soundfile as sf, torch, librosa
import voxcpm.model.voxcpm2 as V
V.pick_runtime_dtype = lambda device, dt: "float32"
from voxcpm import VoxCPM
torch.set_num_threads(4); O = Path(sys.argv[1]); O.mkdir(parents=True, exist_ok=True); m = VoxCPM.from_pretrained('openbmb/VoxCPM2', load_denoiser=False, optimize=False, device='cpu'); sr = m.tts_model.sample_rate
D = {'a': 'A little boy, six years old, high-pitched childish voice, sweet, calm and gentle', 'b': 'Small child speaking, five year old kid, very high pitched, light, innocent, soft and clear',
     'c': 'A young girl, eight years old, high clear bright childlike voice, calm, gentle smile', 'd': '小男孩，六岁，童声，音调很高，清脆，温柔，平静'}
T = "I know you're tired. Rest inside my body, for as long as you like."; ok = 0
for s in (300, 317):
    for k, d in D.items():
        torch.manual_seed(s); np.random.seed(s); t0 = time.time(); w = np.asarray(m.generate(text=f'({d}){T}', cfg_value=2.5, inference_timesteps=12), dtype=np.float32).squeeze(); sf.write(O / f'{k}_{s}.wav', w, sr)
        f = librosa.pyin(librosa.resample(w, orig_sr=sr, target_sr=16000), fmin=70, fmax=600, sr=16000)[0]; f = f[~np.isnan(f)]; p = float(np.median(f)); ok += 200 < p < 340
        print(k, s, f'{len(w) / sr:.1f}s f0 {p:.0f} ({np.percentile(f, 10):.0f}-{np.percentile(f, 90):.0f}) in {time.time() - t0:.0f}s', flush=True)
        if ok >= 4: sys.exit()
