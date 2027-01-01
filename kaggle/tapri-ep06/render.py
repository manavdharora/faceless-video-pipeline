# Tech ki Tapri narration render: voice D (design_3), N takes per line; picking + post happen locally.
import subprocess, sys, os, glob, json
subprocess.run([sys.executable, "-m", "pip", "install", "-q", "voxcpm"], check=True)
import soundfile as sf
import voxcpm.model.voxcpm2 as V
V.pick_runtime_dtype = lambda device, dt: "float32"
from voxcpm import VoxCPM
JOBS = [["G", 7, "और जाते जाते, आज का कोडिंग साउंडट्रैक है मेरे फ़ेवरेट विचार का नॉर्थसाइड, साथ में आईपैच और अभिन पंडिता। विचार की कलम और आईपैच की जैज़ वाली बीट, दोनों कमाल हैं। लूप पे लगाओ और गेम डाउनलोड होने तक कोड करो।"]]
TAKES = 4
STYLE = "energetic, upbeat, conversational, fast-paced, warm and friendly, like explaining to a friend over chai"
REF = glob.glob("/kaggle/input/**/design_3_ref.wav", recursive=True)[0]
W = "/kaggle/working/takes"; os.makedirs(W, exist_ok=True)
m = VoxCPM.from_pretrained("openbmb/VoxCPM2", load_denoiser=False, optimize=False, device="cuda"); sr = m.tts_model.sample_rate
for reel, li, t in JOBS:
    for k in range(TAKES):
        w = m.generate(text=f"({STYLE}){t}", reference_wav_path=REF, cfg_value=2.0, inference_timesteps=20)
        sf.write(f"{W}/{reel}_voiceD_L{li}_t{k}.wav", w, sr); print(reel, li, k, round(len(w) / sr, 1), flush=True)
json.dump({"jobs": JOBS, "takes": TAKES}, open(f"{W}/meta.json", "w"), ensure_ascii=False)
print("ALL DONE", flush=True)
