# Itihas Untold Shorts: new narrator lines for the two long-form trailers. VoxCPM2, 3 takes each.
import subprocess, sys, os, json, glob
subprocess.run([sys.executable, "-m", "pip", "install", "-q", "voxcpm"], check=True)
import soundfile as sf
import voxcpm.model.voxcpm2 as V
V.pick_runtime_dtype = lambda device, dt: "float32"
from voxcpm import VoxCPM
NEW = json.loads('{"en": {"s1_cta": "So which of these did the new film choose? All five tellings, and the film\'s answer, are in our full video.", "s2_hook": "In the new Ramayana film, Ravana\'s ten heads argue over Sita. And one of them says this.", "s2_bridge": "That line is not the film\'s invention.", "s2_curse": "Valmiki writes that Brahma had cursed him: force a woman again, and your head bursts into a hundred pieces.", "s2_cta": "So did Ravana ever touch Sita? Valmiki, Kamban and Tulsidas each answer differently. All five tellings are in our full video."}, "hi": {"s1_cta": "तो नई फ़िल्म ने इनमें से क्या चुना? पाँचों कथाएँ और फ़िल्म का जवाब, हमारे पूरे वीडियो में।", "s2_hook": "नई रामायण फ़िल्म में, रावण के दस सिर सीता को लेकर बहस करते हैं। और उनमें से एक ये कहता है।", "s2_bridge": "ये पंक्ति फ़िल्म की कल्पना नहीं है।", "s2_curse": "वाल्मीकि लिखते हैं, ब्रह्मा ने उसे शाप दिया था: किसी स्त्री के साथ फिर ज़बरदस्ती की, तो सिर के सौ टुकड़े हो जाएँगे।", "s2_cta": "तो क्या रावण ने कभी सीता को छुआ? वाल्मीकि, कंबन और तुलसीदास, सबके जवाब अलग हैं। पाँचों कथाएँ हमारे पूरे वीडियो में।"}}')
STYLE = {"en": "warm, curious documentary storyteller, measured pace, clear diction", "hi": "warm, curious documentary storyteller, measured pace, clear Hindi diction"}
refs = {os.path.splitext(os.path.basename(f))[0]: f for f in glob.glob("/kaggle/input/**/*.wav", recursive=True)}
m = VoxCPM.from_pretrained("openbmb/VoxCPM2", load_denoiser=False, optimize=False, device="cuda"); sr = m.tts_model.sample_rate
for lang, lines in NEW.items():
    os.makedirs(f"/kaggle/working/new/{lang}", exist_ok=True)
    for key, text in lines.items():
        for k in range(3):
            wav = m.generate(text=f"({STYLE[lang]}){text}", reference_wav_path=refs[f"narrator_{lang}"], cfg_value=2.0, inference_timesteps=10)
            sf.write(f"/kaggle/working/new/{lang}/{key}_t{k}.wav", wav, sr); print(lang, key, k, flush=True)
