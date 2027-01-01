# Tech ki Tapri narration render: voice D (design_3), N takes per line; picking + post happen locally.
import subprocess, sys, os, glob, json
subprocess.run([sys.executable, "-m", "pip", "install", "-q", "voxcpm"], check=True)
import soundfile as sf
import voxcpm.model.voxcpm2 as V
V.pick_runtime_dtype = lambda device, dt: "float32"
from voxcpm import VoxCPM
JOBS = [["A", 0, "फ़िले मिन्यॉन ने लगभग एक दिन में साढ़े-चार-लाख व्यूज़ पार कर लिए, लेकिन यूट्यूब पर व्यू का मतलब बदल चुका है।"], ["A", 1, "चौबीस अगस्त से व्यू पहले फ़्रेम से ही गिना जाता है, जबकि स्पॉटिफ़ाई पर तीस सेकंड तक सुनना पड़ता है।"], ["A", 2, "शॉर्ट फ़ीड या होवर पर वीडियो चला तो व्यू मिलेगा, और थंबनेल सिर्फ़ दिखा तो बस इम्प्रेशन होगा।"], ["A", 3, "पुराना व्यू अब एंगेज्ड व्यू है, यानी टैप करके या कुछ सेकंड से ज़्यादा देर देखना।"], ["A", 4, "कमाई और रिटेंशन का असली हिसाब अब भी इसी से होता है, प्लस हज़ार ऑरा!"], ["A", 5, "नवंबर से टीवी पर साथ बैठे लोगों की गिनती भी अंदाज़े से की जाती है।"], ["A", 6, "अगर तुमने एक ही वीडियो कई टैब या डिवाइस पर चलाया, तो वो प्ले कट सकते हैं, सीधा एल!"], ["A", 7, "कमेंट करके बताओ, तुम्हें व्यू पर भरोसा है या एंगेज्ड पर?"], ["A", 8, "जीटीए सिक्स पहले आया, रफ़्तार का नया गाना बाद में! कोडिंग का साउंडट्रैक है फ़िले मिन्यॉन, कृष्णा, सीधे मौत, रफ़्तार!"]]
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
