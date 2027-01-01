# Voice emulation stage 3 (10 Dec 2026): the owner's picks C (d4_s2) and D (d5_s1) are natural but less deep, lower quality
# and flatter than the reference. Same designed voices (their stage-1 refs, kernel source voice-design), now with:
#   q  : inference_timesteps 25 (quality)                               reference = stage-1 ref
#   e  : + an expressive prompt passage spoken by the same voice (prompt_wav + prompt_text: prosody carries over) + emotive style
#   e3 : as e with cfg 3.0 (follows the style text harder)
import subprocess, sys, os, json, time, glob
subprocess.run([sys.executable, "-m", "pip", "install", "-q", "voxcpm"], check=True)
import soundfile as sf, torch, numpy as np
import voxcpm.model.voxcpm2 as Vm
Vm.pick_runtime_dtype = lambda device, dt: "float32"
from voxcpm import VoxCPM
V = json.loads("{\"d4_s2\": \"Mature Indian male kathavachak voice, rich and deep, devotional warmth, dramatic but controlled, crisp Hindi diction, medium-fast pace\", \"d5_s1\": \"Calm, confident male documentary narrator, low pitch, smooth and slightly raspy texture, cinematic and engaging, brisk pace\"}")
LINES = json.loads("[\"\u091f\u0940\u0935\u0940 \u0935\u093e\u0932\u0940 \u0930\u093e\u092e\u093e\u092f\u0923 \u092e\u0947\u0902 \u0939\u0928\u0941\u092e\u093e\u0928 \u0932\u0902\u0915\u093e \u0938\u0947 \u0930\u093e\u0935\u0923 \u0915\u0947 \u0935\u0948\u0926\u094d\u092f \u0938\u0941\u0937\u0947\u0923 \u0915\u094b \u0909\u0920\u093e \u0932\u093e\u0924\u0947 \u0939\u0948\u0902\u0964 \u092a\u0930 \u0935\u093e\u0932\u094d\u092e\u0940\u0915\u093f \u0930\u093e\u092e\u093e\u092f\u0923 \u092e\u0947\u0902 \u0938\u0941\u0937\u0947\u0923 \u0932\u0902\u0915\u093e \u0915\u0947 \u0935\u0948\u0926\u094d\u092f \u0925\u0947 \u0939\u0940 \u0928\u0939\u0940\u0902, \u0935\u094b \u090f\u0915 \u0935\u093e\u0928\u0930 \u0925\u0947!\", \"\u0935\u093e\u0932\u094d\u092e\u0940\u0915\u093f \u0932\u093f\u0916\u0924\u0947 \u0939\u0948\u0902 \u0915\u093f \u0938\u0941\u0937\u0947\u0923 \u0935\u0930\u0941\u0923 \u0915\u0947 \u092a\u0941\u0924\u094d\u0930 \u0925\u0947, \u0914\u0930 \u092c\u093e\u0932\u0940 \u0915\u0940 \u092a\u0924\u094d\u0928\u0940 \u0924\u093e\u0930\u093e \u0915\u0947 \u092a\u093f\u0924\u093e\u0964\", \"\u0914\u0930 \u0932\u0902\u0915\u093e \u0915\u0947 \u092f\u0941\u0926\u094d\u0927 \u092e\u0947\u0902 \u0935\u094b \u092a\u0939\u0932\u0947 \u0938\u0947 \u0936\u094d\u0930\u0940\u0930\u093e\u092e \u0915\u0940 \u0938\u0947\u0928\u093e \u092e\u0947\u0902 \u0925\u0947, \u092a\u0936\u094d\u091a\u093f\u092e\u0940 \u0926\u094d\u0935\u093e\u0930 \u0915\u0940 \u0930\u0916\u0935\u093e\u0932\u0940 \u0915\u0930 \u0930\u0939\u0947 \u0925\u0947\u0964\"]")
EXPR = "और फिर... वो हुआ, जिसकी किसी ने कल्पना भी नहीं की थी! सोचो, एक वानर, जो पूरा पर्वत ही उठा लाया? पर रुको... असली कहानी तो अब शुरू होती है।"
EMO = "highly expressive emotional storytelling, dramatic rises and falls in pitch within every sentence, strong emphasis on key words, wonder and suspense, lower and fuller chest voice, close warm studio microphone"
RD = os.path.dirname(glob.glob("/kaggle/input/**/ref_d4_s2.wav", recursive=True)[0])
W = "/kaggle/working/out"; os.makedirs(W, exist_ok=True)
m = VoxCPM.from_pretrained("openbmb/VoxCPM2", load_denoiser=False, optimize=False, device="cuda"); sr = m.tts_model.sample_rate
t0 = time.time()
for v, desc in V.items():
    ref = f"{RD}/ref_{v}.wav"
    torch.manual_seed(11)
    ex = m.generate(text=f"({desc}, {EMO}){EXPR}", reference_wav_path=ref, cfg_value=2.0, inference_timesteps=25)
    xp = f"{W}/expr_{v}.wav"; sf.write(xp, ex, sr); print(v, "expr", round(time.time() - t0), flush=True)
    for cfg_name, kw in [("q", dict(text_style=desc, prompt=False, cfg=2.0)), ("e", dict(text_style=desc + ", " + EMO, prompt=True, cfg=2.0)), ("e3", dict(text_style=desc + ", " + EMO, prompt=True, cfg=3.0))]:
        for i, t in enumerate(LINES):
            torch.manual_seed(7 + i)
            args = dict(text=f"({kw['text_style']}){t}", reference_wav_path=ref, cfg_value=kw["cfg"], inference_timesteps=25)
            if kw["prompt"]: args.update(prompt_wav_path=xp, prompt_text=EXPR)
            w = m.generate(**args); sf.write(f"{W}/{cfg_name}-{v}_L{i}.wav", w, sr)
            print(v, cfg_name, i, round(len(w) / sr, 1), "s", round(time.time() - t0), flush=True)
print("ALL DONE", round(time.time() - t0), flush=True)
