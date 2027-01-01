# Tech ki Tapri ep11 "RBI scam refund from 1 Jan 2027" (13 Dec 2026): voice D (design_3), 5 takes per line; picking + post happen locally.
import subprocess, sys, os, glob, json
subprocess.run([sys.executable, "-m", "pip", "install", "-q", "voxcpm"], check=True)
import soundfile as sf
import voxcpm.model.voxcpm2 as V
V.pick_runtime_dtype = lambda device, dt: "float32"
from voxcpm import VoxCPM
JOBS = [["A", 0, "किसी ने ओटीपी माँगा, तुमने दे दिया, और खाते से चालीस-हज़ार गायब! अब तक बैंक कहता था कि गलती तुम्हारी है। पर एक-जनवरी से ये नियम बदल रहा है।"], ["A", 1, "गलती चाहे तुम्हारी ही हो, अगर नुकसान पचास-हज़ार तक का है, तो पचासी-परसेंट पैसा वापस मिलेगा, पर ज़्यादा से ज़्यादा पच्चीस-हज़ार ही।"], ["A", 2, "पर इसकी दो शर्तें हैं। ये मदद ज़िंदगी में सिर्फ़ एक-बार मिलेगी, और फ्रॉड के पाँच-दिन के अंदर रिपोर्ट करनी होगी।"], ["A", 3, "रिपोर्ट दो जगह करनी है: उन्नीस-सौ-तीस पर कॉल करो या साइबरक्राइम-डॉट-जीओवी-डॉट-इन पर जाओ, और अपने बैंक को भी बताओ।"], ["A", 4, "और अगर गलती बैंक की निकली, तो पूरा पैसा वापस मिलेगा, चाहे तुमने रिपोर्ट की हो या नहीं।"], ["A", 5, "तो ये वीडियो घर के उस मेंबर को भेजो, जिसे ओटीपी वाले कॉल सबसे ज़्यादा आते हैं।"], ["A", 6, "क्या तुम्हारे घर में कभी किसी के साथ ऑनलाइन फ्रॉड हुआ है? कमेंट में उन्नीस-सौ-तीस लिखो, मैं तुम्हें पूरी चेकलिस्ट भेज दूँगा।"], ["A", 7, "और आज का कोडिंग साउंडट्रैक है, उमैर की बीट पर अलीम-आर-के का थैंक-गॉड। फ्रॉड से बच गए, तो थैंक गॉड बोलना बनता है!"]]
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
