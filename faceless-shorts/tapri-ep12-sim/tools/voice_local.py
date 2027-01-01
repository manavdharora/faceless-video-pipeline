"""Local CPU fallback for Tapri narration (Kaggle GPU slots busy): VoxCPM2 fp32 on CPU, voice D (design_3_ref), same
style prompt as the Kaggle tapri-render kernel. Writes <out>/voiceD_L<i>_t<k>.wav (the layout voice_assemble.py reads).
   python3 tools/voice_local.py <project> <out> [takes=3] [lines, e.g. 5,0,2]
Take 0 of every line first, so a usable set exists early; skips takes that already exist."""
import json, os, sys, time
from pathlib import Path
import soundfile as sf, torch
import voxcpm.model.voxcpm2 as V
V.pick_runtime_dtype = lambda device, dt: "float32"
from voxcpm import VoxCPM
torch.set_num_threads(4)
P, OUT = sys.argv[1], sys.argv[2]; TAKES = int(sys.argv[3]) if len(sys.argv) > 3 else 3
ONLY = [int(x) for x in sys.argv[4].split(',')] if len(sys.argv) > 4 else None
LINES = [l['text'] for l in json.load(open(os.path.join(P, 'script.json'), encoding='utf-8'))['lines']]
STYLE = "energetic, upbeat, conversational, fast-paced, warm and friendly, like explaining to a friend over chai"
REF = str(Path.home() / 'ai/kaggle/tapri-refs/design_3_ref.wav')
os.makedirs(OUT, exist_ok=True)
m = VoxCPM.from_pretrained('openbmb/VoxCPM2', load_denoiser=False, optimize=False, device='cpu'); sr = m.tts_model.sample_rate
for k in range(TAKES):
    for i in (ONLY or range(len(LINES))):
        t = LINES[i]
        p = os.path.join(OUT, f'voiceD_L{i}_t{k}.wav')
        if os.path.exists(p): continue
        t0 = time.time()
        w = m.generate(text=f'({STYLE}){t}', reference_wav_path=REF, cfg_value=2.0, inference_timesteps=20)
        sf.write(p, w, sr); print(i, k, f'{len(w) / sr:.1f}s audio in {time.time() - t0:.0f}s', flush=True)
print('DONE', flush=True)
