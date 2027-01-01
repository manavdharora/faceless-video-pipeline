# Vivah Panchami special (14 Dec 2026) narration, HI + EN in one GPU session.
# HI: voice Q (VoxCPM2 design b5 seed 3; designed voice, no human voice cloned; ref ref_b5_s3.wav from kernel voice-casting), 8 takes per
# line, t5-t8 with a slow-pace clause. EN: narrator_en ref (dataset voice-refs), 4 takes per line, as Day 7 EN.
# Out: out/Q/hi_L<i>_t<k>.wav, takes/en/en_L<i>_t<k>.wav. Picking + QA locally (tools/voice_full_qa.sh).
import subprocess, sys, os, json, time, glob
subprocess.run([sys.executable, "-m", "pip", "install", "-q", "voxcpm"], check=True)
import soundfile as sf, torch, numpy as np
import voxcpm.model.voxcpm2 as Vm
Vm.pick_runtime_dtype = lambda device, dt: "float32"
from voxcpm import VoxCPM
J = json.loads("{\"HI\": [\"टीवी वाली रामायण में धनुष टूटते ही परशुराम सभा में आते हैं, और लक्ष्मण से उनकी बहस होती है। पर वाल्मीकि रामायण में ये बहस है ही नहीं!\", \"राम तो बस धनुष देखने मिथिला आए थे। वो लोहे के संदूक में रखा था, और उसे पाँच-हज़ार लोग खींचकर लाए थे।\", \"राम ने डोरी चढ़ाकर धनुष खींचा, तो वो बीच से टूट गया। आवाज़ ऐसी हुई कि चार लोगों के सिवा सब बेहोश हो गए।\", \"फिर विवाह हुआ, जनक ने दहेज दिया, और बारात अयोध्या लौटने लगी। परशुराम तब आए, वो भी रास्ते में!\", \"परशुराम ने राम को ललकारा, तो राम ने उनके लाए हुए विष्णु-धनुष पर भी डोरी चढ़ा दी। इसमें तो लक्ष्मण का नाम तक नहीं आता।\", \"सभा वाली बहस तुलसीदास जी के रामचरितमानस में है, और स्कूलों में यही पढ़ाया जाता है।\", \"तुमने कौन-सा किस्सा सुना था, सभा वाला या रास्ते वाला? कमेंट में बताओ! विवाह-पंचमी की शुभकामनाएँ!\"], \"EN\": [\"In the TV Ramayan, Parashuram storms into the hall the moment the bow breaks, and argues with Lakshman. But in Valmiki, that argument never happens!\", \"Ram came to Mithila just to see the bow. It lay in an iron chest on an eight-wheeled cart that five thousand men hauled in.\", \"Ram strung it, drew it, and it snapped in the middle, so loud that all but four people fainted.\", \"Then came the wedding and the dowry, and the party set off for Ayodhya. Only then did Parashuram appear, on the road!\", \"Parashuram challenged Ram, and Ram strung even the bow of Vishnu that he had brought. In this whole episode, Lakshman isn't even named.\", \"The hall argument comes from Tulsidas's Ramcharitmanas, and that's the version taught in schools today.\", \"Which one did you grow up with, the hall or the road? Tell us below. Happy Vivah Panchami!\"], \"REF\": \"ref_b5_s3.wav\", \"DESC\": \"Mature male kathavachak, deep baritone, devotional warmth, high fidelity studio recording, clear articulation, gently rising and falling melody, unhurried pace, says names like Parshuram, Mithila and Lakshman slowly and clearly, never rushing names\", \"SLOW\": \", slow and measured narration with natural pauses between phrases\", \"EN_STYLE\": \"gripping storyteller building suspense, steady even pace, clear diction, warm and serious\"}")
m = VoxCPM.from_pretrained("openbmb/VoxCPM2", load_denoiser=False, optimize=False, device="cuda"); sr = m.tts_model.sample_rate
ref = glob.glob(f"/kaggle/input/**/{J['REF']}", recursive=True)[0]
ref_en = glob.glob("/kaggle/input/**/narrator_en.wav", recursive=True)[0]
W = "/kaggle/working/out/Q"; os.makedirs(W, exist_ok=True); E = "/kaggle/working/takes/en"; os.makedirs(E, exist_ok=True); t0 = time.time()
for i, t in enumerate(J["HI"]):
    for k in range(1, 9):
        desc = J["DESC"] + (J["SLOW"] if k > 4 else "")
        torch.manual_seed(7 + i + 1000 * k); np.random.seed(7 + i + 1000 * k)
        w = m.generate(text=f"({desc}){t}", reference_wav_path=ref, cfg_value=2.0, inference_timesteps=10)
        sf.write(f"{W}/hi_L{i}_t{k}.wav", w, sr)
    print("hi", i, round(time.time() - t0), flush=True)
for k in range(4):
    for i, t in enumerate(J["EN"]):
        w = m.generate(text=f"({J['EN_STYLE']}){t}", reference_wav_path=ref_en, cfg_value=2.0, inference_timesteps=20)
        sf.write(f"{E}/en_L{i}_t{k}.wav", w, sr)
    print("en take", k, round(time.time() - t0), flush=True)
print("ALL DONE", round(time.time() - t0), flush=True)
