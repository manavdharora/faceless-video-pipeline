# Parler-only rerun (first run hit a protobuf/transformers import error; protobuf upgraded after install).
# Voice casting (10 Dec 2026): owner wants a crisp, high-quality narrator "whose voice people want to hear".
# No real person's voice is cloned or used as reference. Two free engines:
#  VoxCPM2 voice design (48 kHz): 6 new descriptions x 3 seeds. ref_<d>_s<k>.wav (a designed sample), then lines 0-2 with it as reference.
#  Indic Parler-TTS (ai4bharat, 44.1 kHz): description-driven, 4 descriptions x 2 seeds, lines 0-2.
# Outputs out/<cand>_L<i>.wav (cand = vox-<d>_s<k> or par-<p>_s<k>); screened locally (UTMOS, crispness, depth, read-back).
import subprocess, sys, os, json, time
W = "/kaggle/working/out"; os.makedirs(W, exist_ok=True)
VOX = json.loads("{\"b1\": \"Deep male Hindi broadcast narrator, rich low baritone, crystal clear studio recording, crisp consonants, warm and engaging storytelling, moderate pace\", \"b2\": \"Indian male audiobook narrator in his forties, deep resonant chest voice, clean professional microphone, expressive storytelling with natural rises and falls, measured pace\", \"b3\": \"Male mythology storyteller, deep and smooth voice, slight husk, very clear and close studio sound, dramatic pauses, captivating and warm\", \"b4\": \"Confident Indian male documentary voice-over artist, low pitch, polished broadcast quality, crisp diction, emotional emphasis on key words, calm pace\", \"b5\": \"Mature male kathavachak, deep baritone, devotional warmth, high fidelity studio recording, clear articulation, gently rising and falling melody, unhurried pace\", \"b6\": \"Deep-voiced male narrator for epic Indian history, gravelly low tone, cinematic, pristine studio audio, crisp and present, storytelling with suspense\"}"); PARLER = json.loads("{\"p_rohit1\": \"Rohit speaks in a deep, resonant voice with expressive, dramatic storytelling delivery at a moderate pace. The recording is of very high quality, with the speaker's voice sounding clear and very close up.\", \"p_rohit2\": \"Rohit narrates a story in a low-pitched, warm voice with natural, slightly expressive intonation and a measured pace. The recording is very clear and close-sounding, with no background noise.\", \"p_aman1\": \"Aman speaks in a deep, resonant voice with expressive, dramatic storytelling delivery at a moderate pace. The recording is of very high quality, with the speaker's voice sounding clear and very close up.\", \"p_male1\": \"A male speaker with a deep, low-pitched voice narrates a story expressively with natural rises and falls in pitch at a moderate pace. The recording is of very high quality, clear and very close up.\"}")
LINES = json.loads("[\"\\u091f\\u0940\\u0935\\u0940 \\u0935\\u093e\\u0932\\u0940 \\u0930\\u093e\\u092e\\u093e\\u092f\\u0923 \\u092e\\u0947\\u0902 \\u0939\\u0928\\u0941\\u092e\\u093e\\u0928 \\u0932\\u0902\\u0915\\u093e \\u0938\\u0947 \\u0930\\u093e\\u0935\\u0923 \\u0915\\u0947 \\u0935\\u0948\\u0926\\u094d\\u092f \\u0938\\u0941\\u0937\\u0947\\u0923 \\u0915\\u094b \\u0909\\u0920\\u093e \\u0932\\u093e\\u0924\\u0947 \\u0939\\u0948\\u0902\\u0964 \\u092a\\u0930 \\u0935\\u093e\\u0932\\u094d\\u092e\\u0940\\u0915\\u093f \\u0930\\u093e\\u092e\\u093e\\u092f\\u0923 \\u092e\\u0947\\u0902 \\u0938\\u0941\\u0937\\u0947\\u0923 \\u0932\\u0902\\u0915\\u093e \\u0915\\u0947 \\u0935\\u0948\\u0926\\u094d\\u092f \\u0925\\u0947 \\u0939\\u0940 \\u0928\\u0939\\u0940\\u0902, \\u0935\\u094b \\u090f\\u0915 \\u0935\\u093e\\u0928\\u0930 \\u0925\\u0947!\", \"\\u0935\\u093e\\u0932\\u094d\\u092e\\u0940\\u0915\\u093f \\u0932\\u093f\\u0916\\u0924\\u0947 \\u0939\\u0948\\u0902 \\u0915\\u093f \\u0938\\u0941\\u0937\\u0947\\u0923 \\u0935\\u0930\\u0941\\u0923 \\u0915\\u0947 \\u092a\\u0941\\u0924\\u094d\\u0930 \\u0925\\u0947, \\u0914\\u0930 \\u092c\\u093e\\u0932\\u0940 \\u0915\\u0940 \\u092a\\u0924\\u094d\\u0928\\u0940 \\u0924\\u093e\\u0930\\u093e \\u0915\\u0947 \\u092a\\u093f\\u0924\\u093e\\u0964\", \"\\u0914\\u0930 \\u0932\\u0902\\u0915\\u093e \\u0915\\u0947 \\u092f\\u0941\\u0926\\u094d\\u0927 \\u092e\\u0947\\u0902 \\u0935\\u094b \\u092a\\u0939\\u0932\\u0947 \\u0938\\u0947 \\u0936\\u094d\\u0930\\u0940\\u0930\\u093e\\u092e \\u0915\\u0940 \\u0938\\u0947\\u0928\\u093e \\u092e\\u0947\\u0902 \\u0925\\u0947, \\u092a\\u0936\\u094d\\u091a\\u093f\\u092e\\u0940 \\u0926\\u094d\\u0935\\u093e\\u0930 \\u0915\\u0940 \\u0930\\u0916\\u0935\\u093e\\u0932\\u0940 \\u0915\\u0930 \\u0930\\u0939\\u0947 \\u0925\\u0947\\u0964\"]"); REF_TEXT = "\u0928\u092e\u0938\u094d\u0924\u0947, \u092e\u0948\u0902 \u0906\u092a\u0915\u094b \u0930\u093e\u092e\u093e\u092f\u0923 \u0915\u0940 \u090f\u0915 \u0915\u0939\u093e\u0928\u0940 \u0938\u0941\u0928\u093e\u0924\u093e \u0939\u0942\u0901\u0964 \u0938\u0941\u0928\u093f\u090f, \u0927\u094d\u092f\u093e\u0928 \u0938\u0947\u0964"
json.dump(dict(VOX=VOX, PARLER=PARLER), open(f"{W}/casting.json", "w"), ensure_ascii=False, indent=1)
VOXCODE = r"""
import json, time, soundfile as sf, torch, numpy as np
import voxcpm.model.voxcpm2 as Vm
Vm.pick_runtime_dtype = lambda device, dt: "float32"
from voxcpm import VoxCPM
c = json.load(open("/kaggle/working/job.json")); W = "/kaggle/working/out"
m = VoxCPM.from_pretrained("openbmb/VoxCPM2", load_denoiser=False, optimize=False, device="cuda"); sr = m.tts_model.sample_rate; t0 = time.time()
for d, desc in c["VOX"].items():
    for k in (1, 2, 3):
        torch.manual_seed(k * 313); np.random.seed(k * 313)
        ref = m.generate(text=f"({desc}){c['REF_TEXT']}", cfg_value=2.0, inference_timesteps=10); rp = f"{W}/ref_{d}_s{k}.wav"; sf.write(rp, ref, sr)
        for i, t in enumerate(c["LINES"]):
            torch.manual_seed(7 + i); w = m.generate(text=f"({desc}){t}", reference_wav_path=rp, cfg_value=2.0, inference_timesteps=10)
            sf.write(f"{W}/vox-{d}_s{k}_L{i}.wav", w, sr)
        print("vox", d, k, round(time.time() - t0), flush=True)
"""
PARCODE = r"""
import json, time, soundfile as sf, torch
from parler_tts import ParlerTTSForConditionalGeneration
from transformers import AutoTokenizer
c = json.load(open("/kaggle/working/job.json")); W = "/kaggle/working/out"
m = ParlerTTSForConditionalGeneration.from_pretrained("ai4bharat/indic-parler-tts").to("cuda")
tok = AutoTokenizer.from_pretrained("ai4bharat/indic-parler-tts"); dtok = AutoTokenizer.from_pretrained(m.config.text_encoder._name_or_path)
sr = m.config.sampling_rate; t0 = time.time()
for p, desc in c["PARLER"].items():
    d = dtok(desc, return_tensors="pt").to("cuda")
    for k in (1, 2):
        for i, t in enumerate(c["LINES"]):
            torch.manual_seed(k * 97 + i); q = tok(t, return_tensors="pt").to("cuda")
            g = m.generate(input_ids=d.input_ids, attention_mask=d.attention_mask, prompt_input_ids=q.input_ids, prompt_attention_mask=q.attention_mask, do_sample=True, temperature=1.0)
            sf.write(f"{W}/par-{p}_s{k}_L{i}.wav", g.cpu().numpy().squeeze(), sr)
        print("parler", p, k, round(time.time() - t0), flush=True)
"""
json.dump(dict(VOX=VOX, PARLER=PARLER, LINES=LINES, REF_TEXT=REF_TEXT), open("/kaggle/working/job.json", "w"), ensure_ascii=False)
def run(tag, code, pip):
    t0 = time.time(); r = subprocess.run([sys.executable, "-m", "pip", "install", "-q"] + pip, capture_output=True, text=True)
    print(tag, "pip rc", r.returncode, r.stderr[-600:], flush=True)
    r = subprocess.run([sys.executable, "-c", code], capture_output=True, text=True)
    print(tag, "rc", r.returncode, round(time.time() - t0), "s\n", r.stdout[-3000:], r.stderr[-2500:], flush=True)
run("parler", "print(1)", ["git+https://github.com/huggingface/parler-tts.git"])
run("parler", PARCODE, ["-U", "protobuf>=5.26.1", "sentencepiece"])
print("ALL DONE", len(os.listdir(W)), flush=True)
