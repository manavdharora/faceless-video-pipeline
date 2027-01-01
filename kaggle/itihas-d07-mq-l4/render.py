# L4 re-take 2 (11 Dec 2026): every L4 take still read Lakshman ~0.3 s right after the comma (rushed_words FAIL), so the comma
# before the name is gone (hindi_lint PASS, hindi_review 5/5); 8 takes t21-t28 per voice.
# Earlier re-takes: Lakshman rushed in L3/L4 (rushed_words gate) for both voices, M L0 weakest MOS.
# Style clause asks for names said slowly; 8 takes t11-t18 of L3/L4 (both voices) and 6 of M L0. Was: Day 7 HI full voicing in the owner's round-3 picks (11 Dec 2026): M = VoxCPM2 design b6 seed 3, Q = design b5 seed 3.
# Designed voices only (no human voice cloned); each uses its own designed sample ref_<d>_s3.wav (kernel voice-casting) as reference.
# Takes t1-t3: the picked description; t4-t6: the same + a slow, measured pace clause (time-stretching wrecks quality, so pace
# has to come from the model). Outputs out/<M|Q>/hi_L<i>_t<k>.wav; polish + voice_full_qa run locally.
import subprocess, sys, os, json, time, glob
subprocess.run([sys.executable, "-m", "pip", "install", "-q", "voxcpm"], check=True)
import soundfile as sf, torch, numpy as np
import voxcpm.model.voxcpm2 as Vm
Vm.pick_runtime_dtype = lambda device, dt: "float32"
from voxcpm import VoxCPM
J = json.loads("{\"LINES\": [\"टीवी वाली रामायण में हनुमान लंका से रावण के वैद्य सुषेण को उठा लाते हैं। पर वाल्मीकि रामायण में सुषेण लंका के वैद्य थे ही नहीं, वो एक वानर थे!\", \"वाल्मीकि लिखते हैं कि सुषेण वरुण के पुत्र थे, और बाली की पत्नी तारा के पिता।\", \"और लंका के युद्ध में वो पहले से श्रीराम की सेना में थे, पश्चिमी द्वार की रखवाली कर रहे थे।\", \"जब रावण की शक्ति लगने से, लक्ष्मण गिरे, तो सुषेण ने हनुमान को चार औषधियाँ लाने भेजा। हनुमान उन्हें पहचान नहीं पाए, तो पूरा पर्वत ही उठा लाए।\", \"फिर सुषेण ने वो जड़ी-बूटी पीसकर, लक्ष्मण को सुंघाई, और वो उठ खड़े हुए।\", \"तो लंका वाला वैद्य आया कहाँ से? तुलसीदास जी के रामचरितमानस में हनुमान सुषेण को उनके घर समेत लंका से उठा लाते हैं।\", \"तुमने कौन-से सुषेण की कहानी सुनी थी, लंका वाले या वानर वाले? कमेंट में बताओ, कल मिलते हैं अगले वाल्मीकि चेक में!\"], \"VOICES\": {\"M\": {\"ref\": \"ref_b6_s3.wav\", \"desc\": \"Deep-voiced male narrator for epic Indian history, gravelly low tone, cinematic, pristine studio audio, crisp and present, storytelling with suspense\"}, \"Q\": {\"ref\": \"ref_b5_s3.wav\", \"desc\": \"Mature male kathavachak, deep baritone, devotional warmth, high fidelity studio recording, clear articulation, gently rising and falling melody, unhurried pace\"}}, \"SLOW\": \", slow and measured narration with natural pauses between phrases\"}")
m = VoxCPM.from_pretrained("openbmb/VoxCPM2", load_denoiser=False, optimize=False, device="cuda"); sr = m.tts_model.sample_rate
t0 = time.time()
for v, c in J["VOICES"].items():
    ref = glob.glob(f"/kaggle/input/**/{c['ref']}", recursive=True)[0]
    W = f"/kaggle/working/out/{v}"; os.makedirs(W, exist_ok=True)
    for i, t in enumerate(J["LINES"]):
        if i != 4: continue
        t = "फिर सुषेण ने वो जड़ी-बूटी पीसकर लक्ष्मण को सुंघाई, और वो उठ खड़े हुए।"
        for k in range(21, 29):
            desc = c["desc"] + ", says the name Lakshman slowly and clearly, never rushing names"
            torch.manual_seed(7 + i + 1000 * k); np.random.seed(7 + i + 1000 * k)
            w = m.generate(text=f"({desc}){t}", reference_wav_path=ref, cfg_value=2.0, inference_timesteps=10)
            sf.write(f"{W}/hi_L{i}_t{k}.wav", w, sr)
        print(v, i, round(time.time() - t0), flush=True)
print("ALL DONE", round(time.time() - t0), flush=True)
