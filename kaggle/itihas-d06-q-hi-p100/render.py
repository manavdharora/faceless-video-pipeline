# Day 6 Ahalya HI re-voice in voice Q (13 Dec 2026): the owner picked Q (VoxCPM2 design b5 seed 3) for Itihas on 11 Dec; Day 6 still
# had the svara voice. Designed voice only (no human voice cloned); reference = the designed sample ref_b5_s3.wav (kernel voice-casting).
# 8 takes per line: t1-t4 the description (+ names said slowly), t5-t8 the same + a slow-pace clause. Out: out/Q/hi_L<i>_t<k>.wav.
import subprocess, sys, os, json, time, glob
subprocess.run([sys.executable, "-m", "pip", "install", "-q", "voxcpm"], check=True)
import soundfile as sf, torch, numpy as np
import voxcpm.model.voxcpm2 as Vm
Vm.pick_runtime_dtype = lambda device, dt: "float32"
from voxcpm import VoxCPM
J = json.loads('{"LINES": ["टीवी वाली रामायण में श्रीराम का पैर लगते ही पत्थर अहिल्या बन जाता है। पर वाल्मीकि रामायण में तो बिल्कुल उल्टा है, श्रीराम और लक्ष्मण ख़ुद अहिल्या के चरण छूते हैं!", "वाल्मीकि रामायण में गौतम ऋषि अहिल्या को शाप देते हैं कि तुम हज़ारों साल यहीं हवा के सहारे, राख में पड़ी रहोगी और किसी को दिखाई नहीं दोगी।", "यानी शाप पत्थर बनने का नहीं, अदृश्य होने का था।", "फिर श्रीराम आश्रम पहुँचते हैं, तो अहिल्या धुएँ से घिरी आग की लौ जैसी नज़र आती हैं।", "दोनों भाई आगे बढ़कर उनके चरण छूते हैं। पैर लगने वाली बात तो वाल्मीकि रामायण में है ही नहीं।", "तो पत्थर आया कहाँ से? इसका सबसे पुराना ज़िक्र हमें क़रीब पंद्रह सौ साल पहले, कालिदास के रघुवंश में मिलता है।", "तुमने कौन-सी कहानी सुनी है? कमेंट करके बताओ, फिर मिलते हैं कल, अगले वाल्मीकि चेक में!"], "REF": "ref_b5_s3.wav", "DESC": "Mature male kathavachak, deep baritone, devotional warmth, high fidelity studio recording, clear articulation, gently rising and falling melody, unhurried pace, says names like Ahalya, Gautam and Lakshman slowly and clearly, never rushing names", "SLOW": ", slow and measured narration with natural pauses between phrases"}')
m = VoxCPM.from_pretrained("openbmb/VoxCPM2", load_denoiser=False, optimize=False, device="cuda"); sr = m.tts_model.sample_rate
ref = glob.glob(f"/kaggle/input/**/{J['REF']}", recursive=True)[0]
W = "/kaggle/working/out/Q"; os.makedirs(W, exist_ok=True); t0 = time.time()
for i, t in enumerate(J["LINES"]):
    for k in range(1, 9):
        desc = J["DESC"] + (J["SLOW"] if k > 4 else "")
        torch.manual_seed(7 + i + 1000 * k); np.random.seed(7 + i + 1000 * k)
        w = m.generate(text=f"({desc}){t}", reference_wav_path=ref, cfg_value=2.0, inference_timesteps=10)
        sf.write(f"{W}/hi_L{i}_t{k}.wav", w, sr)
    print(i, round(time.time() - t0), flush=True)
print("ALL DONE", round(time.time() - t0), flush=True)
