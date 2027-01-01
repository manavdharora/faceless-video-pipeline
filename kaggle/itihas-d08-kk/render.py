# Day 8 Kaikeyi (24 Dec 2026) narration, HI + EN in one GPU session.
# HI: voice Q (VoxCPM2 design b5 seed 3; designed voice, no human voice cloned; ref ref_b5_s3.wav from kernel voice-casting), 8 takes per
# line, t5-t8 with a slow-pace clause. EN: narrator_en ref (dataset voice-refs), 4 takes per line, as Day 7 EN.
# Out: out/Q/hi_L<i>_t<k>.wav, takes/en/en_L<i>_t<k>.wav. Picking + QA locally (tools/voice_full_qa.sh).
import subprocess, sys, os, json, time, glob
subprocess.run([sys.executable, "-m", "pip", "install", "-q", "voxcpm"], check=True)
import soundfile as sf, torch, numpy as np
import voxcpm.model.voxcpm2 as Vm
Vm.pick_runtime_dtype = lambda device, dt: "float32"
from voxcpm import VoxCPM
J = json.loads("{\"HI\": [\"क्या कैकेयी ने सच में रथ के पहिए में उँगली लगाकर दशरथ की जान बचाई थी? वाल्मीकि रामायण में न उँगली का ज़िक्र है, न टूटे पहिए का!\", \"असल में दशरथ इंद्र की मदद के लिए असुरों से लड़ने गए थे, और कैकेयी को भी साथ ले गए। सामने था शंबर, जो सौ तरह की माया जानता था।\", \"लड़ते-लड़ते दशरथ इतने घायल हुए कि बेहोश हो गए। तब कैकेयी उन्हें रणभूमि से निकालकर ले गईं, और उनकी जान बचाई।\", \"खुश होकर दशरथ ने दो वरदान दिए। कैकेयी ने कहा, अभी नहीं, जब मन होगा तब माँग लूँगी।\", \"सालों बाद मंथरा ने वही वरदान याद दिलाए। और मंथरा को ये बात किसने बताई थी? खुद कैकेयी ने!\", \"पहिए में हाथ अड़ाने वाली कहानी अध्यात्म रामायण में मिलती है, जो वाल्मीकि के बहुत बाद लिखी गई थी।\", \"तुमने कौन-सी कहानी सुनी थी, पहिए वाली या रणभूमि वाली? कमेंट में बताओ!\"], \"EN\": [\"Did Kaikeyi really save King Dasharatha by putting her finger in his chariot wheel? Valmiki's Ramayana has no finger, and no broken wheel.\", \"Dasharatha had gone to help Indra fight the asuras, and he took Kaikeyi along. Their enemy was Shambara, master of a hundred illusions.\", \"In the fighting, Dasharatha was wounded so badly that he passed out. Kaikeyi carried him off the battlefield, and saved his life.\", \"Grateful, he gave her two boons. Not now, she said. I'll ask when I want them.\", \"Years later, it was Manthara who reminded her of them. And who had told Manthara about the boons? Kaikeyi herself.\", \"The story of her hand in the wheel is found in the Adhyatma Ramayana, written long after Valmiki.\", \"Which story did you grow up with, the wheel or the battlefield? Tell me in the comments.\"], \"REF\": \"ref_b5_s3.wav\", \"DESC\": \"Mature male kathavachak, deep baritone, devotional warmth, high fidelity studio recording, clear articulation, gently rising and falling melody, unhurried pace, says names like Parshuram, Mithila and Lakshman slowly and clearly, never rushing names\", \"SLOW\": \", slow and measured narration with natural pauses between phrases\", \"EN_STYLE\": \"gripping storyteller building suspense, steady even pace, clear diction, warm and serious\"}")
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
