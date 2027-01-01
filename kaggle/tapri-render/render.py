# Tech ki Tapri narration render: voice D (design_3), N takes per line; picking + post happen locally.
import subprocess, sys, os, glob, json
subprocess.run([sys.executable, "-m", "pip", "install", "-q", "voxcpm"], check=True)
import soundfile as sf
import voxcpm.model.voxcpm2 as V
V.pick_runtime_dtype = lambda device, dt: "float32"
from voxcpm import VoxCPM
JOBS = [["A", 0, "आज रात जो जीटीए सिक्स खुलेगा ना, उसकी कहानी शुरू हुई थी स्कॉटलैंड के डंडी से।"], ["A", 1, "उन्नीस-सौ-अट्ठासी में वहाँ बनी एक कंपनी, डीएमए डिज़ाइन। उनका बड़ा हिट था लेमिंग्स।"], ["A", 4, "फिर रॉकस्टार के मालिक टेक-टू ने डीएमए ख़रीद ली, और आगे चलकर वही बनी रॉकस्टार नॉर्थ, जो आज जीटीए की कमान संभालती है।"], ["A", 6, "और आज रात? जीटीए सिक्स उसी वाइस सिटी में लौट रहा है, पूरे चौबीस साल बाद।"], ["A", 7, "आज का कोडिंग साउंडट्रैक: नाम सुजल का प्लॉट नंबर वन-ट्वेंटी। बीट पे आईपैच और एंक्शियस, और ये टिपिकल डीएचएच नहीं है। जैज़ वाली कॉर्ड्स, ऑर्केस्ट्रा जैसी परतें, और नीचे भारी बेस। देसी हिप हॉप का नया साउंड यही है।"], ["A", 8, "तुम्हारा पहला जीटीए कौन सा था? वाइस सिटी, सैन एंड्रियास, या जीटीए फ़ाइव? कमेंट करो।"], ["B", 0, "जिस इंजन पर जीटीए फ़ाइव चलता है ना, उसकी शुरुआत एक टेबल टेनिस गेम से हुई थी।"], ["B", 1, "सच में, अप्रैल दो-हज़ार-छह में रॉकस्टार ने रॉकस्टार गेम्स प्रेज़ेंट्स टेबल टेनिस नाम का गेम निकाला था।"], ["B", 2, "न कोई गाड़ी, न पुलिस, बस पिंग-पोंग, लेकिन ये रॉकस्टार के नए इंजन रेज पर बना पहला गेम था।"], ["B", 3, "रेज, यानी रॉकस्टार एडवांस्ड गेम इंजन।"], ["B", 4, "फिर इसी इंजन पर जीटीए फ़ोर, रेड डेड रिडेम्प्शन, जीटीए फ़ाइव, और रेड डेड रिडेम्प्शन टू बने।"], ["B", 5, "अकेले जीटीए फ़ाइव की लगभग साढ़े-तेईस करोड़ कॉपियाँ बिक चुकी हैं।"], ["B", 6, "और आज रात आने वाला जीटीए सिक्स? वो भी उसी इंजन का नया रूप है।"], ["B", 7, "और आज का साउंडट्रैक, पार्ट टू: विचार, आईपैच और अभिन पंडिता का नॉर्थसाइड। फिर से आईपैच, फिर से वही नया रंग, जैज़ और ऑर्केस्ट्रा वाली बीट, पर इस बार तेज़। लूप पे लगाओ, और कोड करो।"], ["B", 8, "क्या तुमने कभी रॉकस्टार का टेबल टेनिस खेला है? कमेंट में हाँ या ना लिखकर बताओ।"]]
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
