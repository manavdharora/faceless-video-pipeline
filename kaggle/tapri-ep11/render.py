# Tech ki Tapri narration render: voice D (design_3), N takes per line; picking + post happen locally.
import subprocess, sys, os, glob, json
subprocess.run([sys.executable, "-m", "pip", "install", "-q", "voxcpm"], check=True)
import soundfile as sf
import voxcpm.model.voxcpm2 as V
V.pick_runtime_dtype = lambda device, dt: "float32"
from voxcpm import VoxCPM
JOBS = [["A", 0, "स्पॉटिफ़ाई रैप्ड तो आ गया, पर क्या तुम्हें पता है कि इसमें पंद्रह नवंबर के बाद का एक भी गाना गिना ही नहीं गया?"], ["A", 1, "रैप्ड में एक जनवरी से पंद्रह नवंबर तक तुमने जो सुना, सिर्फ़ वही गिना जाता है। यानी पिछले सत्रह दिन तो तुम्हारे टॉप गानों में हैं ही नहीं।"], ["A", 2, "रैप्ड पाने के लिए कम से कम पाँच आर्टिस्ट और तीस अलग गाने, तीस-तीस सेकंड से ज़्यादा सुनने ज़रूरी हैं।"], ["A", 3, "और मज़े की बात सुनो, व्हाइट नॉइज़ और प्राइवेट सेशन भी तुम्हारे कुल मिनटों में जुड़ते हैं!"], ["A", 4, "इस बार लिसनिंग पावर नया आया है। यह एक से एक हज़ार तक का स्कोर है, जो बताता है कि दुनिया भर में तुम उस आर्टिस्ट के कितने बड़े फ़ैन हो।"], ["A", 5, "और पहली बार लिसनिंग रिसीट्स भी आई हैं, जिनमें हर महीने तुम्हारे टॉप गानों का हिसाब दिखता है।"], ["A", 6, "तो बताओ, तुम्हारे टॉप आर्टिस्ट का लिसनिंग पावर कितना आया? कमेंट में रैप्ड लिखो और अपना स्कोर बताओ!"]]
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
