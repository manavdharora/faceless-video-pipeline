# Itihas Untold daily Shorts narration: narrator_hi / narrator_en refs (dataset voice-refs), N takes per line.
# Picking, pace fix and post chain happen locally (tools/voice_assemble.py <proj>/<lang> <takes>/<lang>).
import subprocess, sys, os, glob, json
subprocess.run([sys.executable, "-m", "pip", "install", "-q", "voxcpm"], check=True)
import soundfile as sf
import voxcpm.model.voxcpm2 as V
V.pick_runtime_dtype = lambda device, dt: "float32"
from voxcpm import VoxCPM
LINES = {"en": ["In the TV Ramayan, Ram's foot touches a stone and it turns into Ahalya. But in Valmiki's Ramayana, it's the other way round: Ram and Lakshman touch her feet!", "In Valmiki, the sage Gautama curses her: you will live here for thousands of years, living on air, lying on ash, unseen by every living being.", "So the curse was not stone. It was to be invisible.", "Then Ram arrives at the hermitage, and Ahalya appears like a blazing flame wrapped in smoke.", "Both brothers step forward and touch her feet. Ram's foot touching her? Nowhere in Valmiki.", "So where does the stone come from? The earliest one we found is Kalidasa's Raghuvamsha, about fifteen hundred years ago.", "Which version did you grow up with? Tell us in the comments, and see you tomorrow for the next Valmiki Check."]}
TAKES = 4
STYLE = {"hi": "natural flowing Hindi storytelling, confident and conversational, smooth continuous delivery, short natural pauses only, clear Hindi diction",
         "en": "gripping storyteller building suspense, steady even pace, clear diction, warm and serious"}
REF = {k: glob.glob(f"/kaggle/input/**/narrator_{k}.wav", recursive=True)[0] for k in ("hi", "en")}
m = VoxCPM.from_pretrained("openbmb/VoxCPM2", load_denoiser=False, optimize=False, device="cuda"); sr = m.tts_model.sample_rate
for k in range(TAKES):                      # take 0 of everything first, so a usable set exists early
    for lang, lines in LINES.items():
        W = f"/kaggle/working/takes/{lang}"; os.makedirs(W, exist_ok=True)
        for li, t in enumerate(lines):
            w = m.generate(text=f"({STYLE[lang]}){t}", reference_wav_path=REF[lang], cfg_value=2.0, inference_timesteps=20)
            sf.write(f"{W}/{lang}_L{li}_t{k}.wav", w, sr); print(lang, li, k, round(len(w) / sr, 1), flush=True)
print("ALL DONE", flush=True)
