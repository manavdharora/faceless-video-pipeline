# Voice design bake-off (10 Dec 2026): VoxCPM2 designed voices in the "calm-epic mythology narrator" style.
# No reference audio is used: each voice comes only from a text description. Outputs: ref_<d>_s<seed>.wav (the svara
# reference sentence) and <d>_s<seed>_L<i>.wav (Day 7 HI lines 0-2 spoken with that designed voice as reference).
import subprocess, sys, os, json, time
subprocess.run([sys.executable, "-m", "pip", "install", "-q", "voxcpm"], check=True)
import soundfile as sf, torch, numpy as np
import voxcpm.model.voxcpm2 as V
V.pick_runtime_dtype = lambda device, dt: "float32"
from voxcpm import VoxCPM
D = json.loads("{\"d1\": \"A middle-aged Indian man with a deep, slightly husky, warm voice, a calm yet epic storyteller narrating the Ramayana with reverence, expressive rises and falls, flowing natural pace, close studio microphone\", \"d2\": \"Deep resonant baritone of a forty-five year old Hindi narrator for a mythology documentary, gentle gravitas, intimate and a little breathy, steady flowing delivery, not slow\", \"d3\": \"Husky, intimate male voice in his late thirties telling a mystery from ancient India, curious and serious, strong emphasis on key words, conversational flow\", \"d4\": \"Mature Indian male kathavachak voice, rich and deep, devotional warmth, dramatic but controlled, crisp Hindi diction, medium-fast pace\", \"d5\": \"Calm, confident male documentary narrator, low pitch, smooth and slightly raspy texture, cinematic and engaging, brisk pace\", \"d6\": \"Deep warm male voice, epic and powerful yet soft-spoken, like a temple storyteller at night, close microphone, wide expressive pitch range\"}")
LINES = json.loads("[\"\u091f\u0940\u0935\u0940 \u0935\u093e\u0932\u0940 \u0930\u093e\u092e\u093e\u092f\u0923 \u092e\u0947\u0902 \u0939\u0928\u0941\u092e\u093e\u0928 \u0932\u0902\u0915\u093e \u0938\u0947 \u0930\u093e\u0935\u0923 \u0915\u0947 \u0935\u0948\u0926\u094d\u092f \u0938\u0941\u0937\u0947\u0923 \u0915\u094b \u0909\u0920\u093e \u0932\u093e\u0924\u0947 \u0939\u0948\u0902\u0964 \u092a\u0930 \u0935\u093e\u0932\u094d\u092e\u0940\u0915\u093f \u0930\u093e\u092e\u093e\u092f\u0923 \u092e\u0947\u0902 \u0938\u0941\u0937\u0947\u0923 \u0932\u0902\u0915\u093e \u0915\u0947 \u0935\u0948\u0926\u094d\u092f \u0925\u0947 \u0939\u0940 \u0928\u0939\u0940\u0902, \u0935\u094b \u090f\u0915 \u0935\u093e\u0928\u0930 \u0925\u0947!\", \"\u0935\u093e\u0932\u094d\u092e\u0940\u0915\u093f \u0932\u093f\u0916\u0924\u0947 \u0939\u0948\u0902 \u0915\u093f \u0938\u0941\u0937\u0947\u0923 \u0935\u0930\u0941\u0923 \u0915\u0947 \u092a\u0941\u0924\u094d\u0930 \u0925\u0947, \u0914\u0930 \u092c\u093e\u0932\u0940 \u0915\u0940 \u092a\u0924\u094d\u0928\u0940 \u0924\u093e\u0930\u093e \u0915\u0947 \u092a\u093f\u0924\u093e\u0964\", \"\u0914\u0930 \u0932\u0902\u0915\u093e \u0915\u0947 \u092f\u0941\u0926\u094d\u0927 \u092e\u0947\u0902 \u0935\u094b \u092a\u0939\u0932\u0947 \u0938\u0947 \u0936\u094d\u0930\u0940\u0930\u093e\u092e \u0915\u0940 \u0938\u0947\u0928\u093e \u092e\u0947\u0902 \u0925\u0947, \u092a\u0936\u094d\u091a\u093f\u092e\u0940 \u0926\u094d\u0935\u093e\u0930 \u0915\u0940 \u0930\u0916\u0935\u093e\u0932\u0940 \u0915\u0930 \u0930\u0939\u0947 \u0925\u0947\u0964\"]")
REF_TEXT = "बहुत समय पहले की बात है, जब जंगल घने थे और नदियाँ शांत बहती थीं, तब एक छोटे से गाँव में एक बूढ़ा कथावाचक रहता था।"
W = "/kaggle/working/out"; os.makedirs(W, exist_ok=True)
m = VoxCPM.from_pretrained("openbmb/VoxCPM2", load_denoiser=False, optimize=False, device="cuda"); sr = m.tts_model.sample_rate
print(torch.cuda.get_device_name(0), "sr", sr, flush=True); t0 = time.time(); log = {}
for d, desc in D.items():
    for seed in (1, 2):
        torch.manual_seed(seed * 101); np.random.seed(seed * 101)
        ref = m.generate(text=f"({desc}){REF_TEXT}", cfg_value=2.0, inference_timesteps=10)
        rp = f"{W}/ref_{d}_s{seed}.wav"; sf.write(rp, ref, sr)
        for i, t in enumerate(LINES):
            torch.manual_seed(7 + i)
            w = m.generate(text=f"({desc}){t}", reference_wav_path=rp, cfg_value=2.0, inference_timesteps=10)
            sf.write(f"{W}/{d}_s{seed}_L{i}.wav", w, sr)
        log[f"{d}_s{seed}"] = round(time.time() - t0); print(d, seed, round(time.time() - t0), "s", flush=True)
json.dump({"sr": sr, "descriptions": D, "times": log}, open(f"{W}/design.json", "w"), ensure_ascii=False, indent=1)
print("ALL DONE", flush=True)
