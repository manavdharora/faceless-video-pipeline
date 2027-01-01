# Tech ki Tapri narration render: voice D (design_3), N takes per line; picking + post happen locally.
import subprocess, sys, os, glob, json
subprocess.run([sys.executable, "-m", "pip", "install", "-q", "voxcpm"], check=True)
import soundfile as sf
import voxcpm.model.voxcpm2 as V
V.pick_runtime_dtype = lambda device, dt: "float32"
from voxcpm import VoxCPM
JOBS = [["A", 0, "क्या तुम स्टूडेंट हो? तो सुनो, तीन-सौ-निन्यानवे रुपये महीने वाला गूगल एआई प्लस पूरे एक साल के लिए फ़्री मिल रहा है, लेकिन सिर्फ़ इकतीस दिसंबर तक ही!"], ["A", 1, "अगर तुम अठारह साल से ऊपर के हो और कॉलेज या यूनिवर्सिटी में पढ़ते हो, तो तुम भी इसका फ़ायदा उठा सकते हो।"], ["A", 2, "इसमें क्या-क्या मिलेगा? तुम्हें डबल लिमिट, चार-सौ जीबी स्टोरेज, और जेमिनी ओम्नी से वीडियो बनाने का मौका मिलेगा!"], ["A", 3, "गूगल के स्टूडेंट पेज पर जाकर शीयर-आईडी से अपना स्टूडेंट स्टेटस वेरिफ़ाई करवा लो, और पेमेंट मेथड ऐड कर लो।"], ["A", 4, "और असली पेंच तो यह है कि साल ख़त्म होते ही हर महीने तीन-सौ-निन्यानवे रुपये कटने लगेंगे।"], ["A", 5, "तो क्लेम करते ही कैलेंडर में रिमाइंडर लगा लो, और अगर आगे नहीं रखना है, तो साल पूरा होने से पहले कैंसिल कर देना।"], ["A", 6, "क्या तुम्हें स्टेप-बाय-स्टेप गाइड का लिंक चाहिए? तो कमेंट में प्लस लिख दो, और बताओ कि इस साल जेमिनी से सबसे पहले क्या बनाओगे?"], ["A", 7, "आज का कोडिंग साउंडट्रैक है यंग डीएसए का हुड टॉक, यानी पुणे का कड़क स्ट्रीट रैप! यंग भाऊ बिग बॉस में हैं, तो उन्हें जियोहॉटस्टार पर वोट करो!"]]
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
