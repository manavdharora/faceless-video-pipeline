# Tech ki Tapri ep12 "SIM binding from 1 Jan 2027" (24 Dec 2026): voice D (design_3), 5 takes per line, L0-L7.
import subprocess, sys, os, glob, json
subprocess.run([sys.executable, "-m", "pip", "install", "-q", "voxcpm"], check=True)
import soundfile as sf
import voxcpm.model.voxcpm2 as V
V.pick_runtime_dtype = lambda device, dt: "float32"
from voxcpm import VoxCPM
JOBS = [["A", 0, "फ़ोन से सिम निकाली, तो क्या व्हाट्सऐप भी बंद? एक-जनवरी से सरकार का नया नियम आ रहा है, और ये सिर्फ़ व्हाट्सऐप के लिए नहीं है।"], ["A", 1, "जिस नंबर से ऐप चलता है, वो सिम उसी फ़ोन में होनी चाहिए। और टेलीग्राम, सिग्नल, स्नैपचैट पर भी यही नियम है।"], ["A", 2, "इसकी वजह है फ्रॉड। ठग सिम से अकाउंट बनाते हैं, फिर सिम हटाकर लोगों को लूटते हैं, और पकड़ में नहीं आते।"], ["A", 3, "पर घबराओ मत, पुराना अकाउंट एकदम से बंद नहीं होगा। सिम नहीं मिली तो पहले नोटिफ़िकेशन आएगा, फिर कुछ पाबंदियाँ लग सकती हैं, और आख़िर में लॉगआउट हो सकता है।"], ["A", 4, "हाँ, एक-जनवरी से नया अकाउंट बिना सिम के नहीं बनेगा। और लैपटॉप पर व्हाट्सऐप वेब चलता रहेगा।"], ["A", 5, "आज ही चेक करो, मम्मी-पापा का व्हाट्सऐप किसी पुराने नंबर पर तो नहीं चल रहा? ये वीडियो उन्हें भेज दो।"], ["A", 6, "और तुम्हारा व्हाट्सऐप किस सिम पर है, पहली या दूसरी? कमेंट में सिम लिखो, मैं चेकलिस्ट भेज दूँगा।"], ["A", 7, "और आज का कोडिंग साउंडट्रैक है, वासु-कैंठ और अंश-फ़ॉर-श्योर का आई-मस्ट-नो। सिम तुम्हारे फ़ोन में है या नहीं? आई-मस्ट-नो!"]]
TAKES = 5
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
