# Tech ki Tapri narration render: voice D (design_3), N takes per line; picking + post happen locally.
import subprocess, sys, os, glob, json
subprocess.run([sys.executable, "-m", "pip", "install", "-q", "voxcpm"], check=True)
import soundfile as sf
import voxcpm.model.voxcpm2 as V
V.pick_runtime_dtype = lambda device, dt: "float32"
from voxcpm import VoxCPM
JOBS = [["A", 0, "बिग बॉस बीस के सिर्फ़ बीस सेकंड के टीज़र पर करीब साढ़े-छह-करोड़ व्यूज़ आ गए! ये बीस साल पुराना शो आज भी इतना वायरल कैसे है?"], ["A", 1, "और इसका जवाब है रील्स! ये शो ऐसे मोमेंट्स बनाता है, जिनकी क्लिप्स सीधे तुम्हारे फ़ोन तक पहुँचती हैं।"], ["A", 2, "पहला मोमेंट देखो: ट्रोल्स को जवाब देते हुए सलमान ने शर्ट उतार दी, और उस हफ़्ते स्ट्रीमिंग व्यूअरशिप एक-करोड़-अड़सठ-लाख से सीधे दो-करोड़-दस-लाख पहुँच गई!"], ["A", 3, "आख़िर ये चला क्यों? रिसर्च कहती है कि रियलिटी टीवी में सबसे ज़्यादा मज़ा तब आता है, जब किसी को उसके किए का सबक मिलता है।"], ["A", 4, "बाक़ी काम रील्स ने कर दिया: हमने गिना तो सोलह चैनलों पर इस एक मोमेंट के इक्कीस वीडियो मिले, जिन पर करीब चालीस लाख व्यूज़ आए!"], ["A", 5, "अब दूसरा मोमेंट देखो: प्रोमो में सलमान के सीने में दर्द उठा, फ़ैन्स डर गए, पर एपिसोड में वो क़ाज़ी को सबक सिखाने वाला प्रैंक निकला।"], ["A", 6, "इसे कहते हैं क्यूरियोसिटी गैप: अधूरी बात तुम्हारे दिमाग़ से निकलती ही नहीं, और ख़ुद सलमान ने भी माना कि प्रोमो ऐसे नहीं कटना चाहिए था।"], ["A", 7, "और तीसरा मोमेंट देखो: वीकेंड के वार में वीडियो प्रूफ़ दिखाया गया, क्योंकि घर में सौ से ज़्यादा कैमरे लगे हैं, जो चौबीसों घंटे सब कुछ रिकॉर्ड करते हैं!"], ["A", 8, "सबूत आते ही दोनों टीमों के फ़ैन्स में घमासान छिड़ जाता है, ऐसी पोस्ट्स को करीब दोगुने शेयर मिलते हैं, और ये पूरी लड़ाई साढ़े तीन अरब वोटों पर जाकर ख़त्म होती है!"], ["A", 9, "और ये सब संभालता है हॉटस्टार का सर्वर, जो क्रिकेट में पाँच-करोड़-नब्बे-लाख स्ट्रीम्स झेल चुका है, और फंडा बस एक ही है: वीडियो चलता रहना चाहिए!"], ["A", 10, "तो फ़ॉर्मूला एकदम सीधा है: पहले क्लिप बनने लायक मोमेंट्स, फिर रील्स, फिर फ़ैन वॉर, फिर वोट्स, और अगले हफ़्ते फिर वही सब!"], ["A", 11, "क्या पूरा ब्रेकडाउन चाहिए? कमेंट में लूप लिखो, और बताओ कि तुम्हें इस सीज़न का सबसे वायरल पल कौन-सा लगा?"], ["A", 12, "हरिकेन की बीट पर एनकोर और काल्म के फ़्लो के साथ, आज का कोडिंग साउंडट्रैक है सीधे मौत का बस झूठ! क्योंकि जैसा प्रोमो कटता है, वैसी ही रियलिटी दिखती है, बाक़ी सब बस झूठ है!"]]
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
