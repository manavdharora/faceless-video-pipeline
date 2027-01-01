# Itihas Untold daily Shorts narration: narrator_hi / narrator_en refs (dataset voice-refs), N takes per line.
# Picking, pace fix and post chain happen locally (tools/voice_assemble.py <proj>/<lang> <takes>/<lang>).
import subprocess, sys, os, glob, json
subprocess.run([sys.executable, "-m", "pip", "install", "-q", "voxcpm"], check=True)
import soundfile as sf
import voxcpm.model.voxcpm2 as V
V.pick_runtime_dtype = lambda device, dt: "float32"
from voxcpm import VoxCPM
LINES = {"en": ["Did Ravan really kick Vibhishan in front of the whole court? In Valmiki's Ramayana, that kick is nowhere to be found.", "Vibhishan tells the court to return Sita. Ravan's answer: shame on you, you disgrace to our family!", "That's it. Valmiki gives him harsh words, not a kick. Then Vibhishan rises into the sky, mace in hand, with four companions.", "So where does the kick come from? The Ramcharitmanas, in the sixteenth century. There, Ravan really does kick him, and Vibhishan still clasps his feet again and again.", "To be fair, the translator Griffith notes an old Bengali version with a kick. But in the standard Valmiki, Vibhishan leaves by choice.", "And the biggest surprise: Ram crowned him king of Lanka before the war even began. That whole story is in our new video.", "So was Vibhishan a traitor, or a righteous man? Tell us in the comments."]}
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
