# Local GPU fallback for the Tapri narration: VoxCPM2, voice D (design_3), N takes per line. Same settings as the Kaggle kernel.
import sys, json, os, time
import soundfile as sf, torch
import voxcpm.model.voxcpm2 as V
V.pick_runtime_dtype = lambda device, dt: "float32"
from voxcpm import VoxCPM
S = json.load(open(sys.argv[1], encoding='utf-8')); OUT = sys.argv[2]; TAKES = int(sys.argv[3]) if len(sys.argv) > 3 else 3
STYLE = "energetic, upbeat, conversational, fast-paced, warm and friendly, like explaining to a friend over chai"
REF = os.path.expanduser("~/ai/kaggle/tapri-refs/design_3_ref.wav"); os.makedirs(OUT, exist_ok=True)
m = VoxCPM.from_pretrained("openbmb/VoxCPM2", load_denoiser=False, optimize=False, device="cuda"); sr = m.tts_model.sample_rate
for k in range(TAKES):
    for li, l in enumerate(S['lines']):
        f = f"{OUT}/A_voiceD_L{li}_t{k}.wav"
        if os.path.exists(f): continue
        t0 = time.time(); w = m.generate(text=f"({STYLE}){l['text']}", reference_wav_path=REF, cfg_value=2.0, inference_timesteps=20)
        sf.write(f, w, sr); print(li, k, round(len(w) / sr, 1), 's audio in', round(time.time() - t0, 1), 's', flush=True)
print("ALL DONE", flush=True)
