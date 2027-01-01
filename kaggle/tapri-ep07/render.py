# Tech ki Tapri narration render: voice D (design_3), N takes per line; picking + post happen locally.
import subprocess, sys, os, glob, json
subprocess.run([sys.executable, "-m", "pip", "install", "-q", "voxcpm"], check=True)
import soundfile as sf
import voxcpm.model.voxcpm2 as V
V.pick_runtime_dtype = lambda device, dt: "float32"
from voxcpm import VoxCPM
JOBS = [["R", 0, "रेडमी का ये फ़ोन पंद्रह-हज़ार-नौ-सौ-निन्यानवे का था, अब अठारह-हज़ार-नौ-सौ-निन्यानवे का हो गया।"], ["R", 1, "पंद्रह-सोलह नवंबर से सैमसंग और शाओमी ने चालीस से ज़्यादा वेरिएंट महंगे कर दिए, कुछ तो अठारह परसेंट से ज़्यादा बढ़ गए।"], ["R", 2, "पर आख़िर दाम क्यों बढ़े? क्योंकि एआई तुम्हारी रैम खा गया।"], ["R", 3, "एआई चिप्स को चाहिए एचबीएम, यानी एक के ऊपर एक लगी मेमोरी की परतें, और इसमें आम रैम से लगभग तीन गुना ज़्यादा मुनाफ़ा है।"], ["R", 4, "फ़ैक्ट्रियाँ तो वही हैं, इसलिए सैमसंग, एसके हाइनिक्स और माइक्रॉन ने फ़ोन वाली रैम की प्रोडक्शन लाइनें एआई पर शिफ़्ट कर दीं।"], ["R", 5, "इसलिए फ़ोन वाली मेमोरी की कमी है और वो महंगी भी है। एनालिस्ट्स का कहना है कि ये दिक़्क़त कम से कम दो-हज़ार-सत्ताईस तक रहेगी।"], ["R", 6, "क्या तुम नया फ़ोन अभी लोगे, या दो-हज़ार-सत्ताईस तक रुकोगे? कमेंट में बताओ।"], ["R", 7, "और जाते-जाते, आज का कोडिंग साउंडट्रैक है किड-जे-वेस्ट का महसूस, जिसकी बीट स्टोइक और पायलट-किड ने बनाई है। गाने में वो पूछते हैं, की महसूस हुंदा? तो रात के दो बजे कोड करते हुए तुम्हें कैसा लगता है? इसे लूप पर सुनो।"]]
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
