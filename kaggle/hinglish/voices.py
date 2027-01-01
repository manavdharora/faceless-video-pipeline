# Hinglish voice bake-off on a Kaggle T4: Veena (4 built-in voices) vs VoxCPM2 (designed energetic voices).
# Same three original lines for every voice. Output: /kaggle/working/out/<engine>_<voice>.wav + log.json
import subprocess, sys, os, json, time, gc
subprocess.run([sys.executable, "-m", "pip", "install", "-q", "voxcpm", "snac"], check=True)
import numpy as np, soundfile as sf, torch

W = "/kaggle/working/out"; os.makedirs(W, exist_ok=True)
MIXED = [
  "रुको, scroll मत करो! तुम हर दिन UPI से payment करते हो, पर क्या पता है वो दो second में होता कैसे है?",
  "तुम Pay दबाते हो, request जाती है NPCI के server पर, वहाँ से तुम्हारे bank को, फिर सामने वाले के bank को, और confirmation वापस आ जाता है।",
  "ऐसी ही tech की बातें, एकदम आसान भाषा में, चाहिए तो follow कर लो!",
]
DEVA = [
  "रुको, स्क्रॉल मत करो! तुम हर दिन यूपीआई से पेमेंट करते हो, पर क्या पता है वो दो सेकंड में होता कैसे है?",
  "तुम पे दबाते हो, रिक्वेस्ट जाती है एनपीसीआई के सर्वर पर, वहाँ से तुम्हारे बैंक को, फिर सामने वाले के बैंक को, और कन्फ़र्मेशन वापस आ जाता है।",
  "ऐसी ही टेक की बातें, एकदम आसान भाषा में, चाहिए तो फ़ॉलो कर लो!",
]
log = {"gpu": torch.cuda.get_device_name(0), "runs": {}}
def save(name, parts, sr, gap=0.35):
    z = np.zeros(int(gap * sr), np.float32); out = []
    for p in parts: out += [np.asarray(p, np.float32), z]
    a = np.concatenate(out[:-1]); sf.write(f"{W}/{name}.wav", a, sr); return len(a) / sr

# ── VoxCPM2: design two upbeat creator voices once, then clone them for the lines ──
import voxcpm.model.voxcpm2 as V
V.pick_runtime_dtype = lambda device, dt: "float32"
from voxcpm import VoxCPM
m = VoxCPM.from_pretrained("openbmb/VoxCPM2", load_denoiser=False, optimize=False, device="cuda"); sr = m.tts_model.sample_rate
DESIGN = {
  "vox_male":   "A young Indian man in his twenties, an energetic and friendly tech YouTuber, fast conversational Hinglish, bright and confident, smiling while he talks",
  "vox_female": "A young Indian woman in her twenties, an energetic and friendly tech creator, fast conversational Hinglish, bright, witty and confident",
}
STYLE = "energetic, upbeat, conversational, fast-paced, like talking to a friend"
for name, desc in DESIGN.items():
    t0 = time.time()
    ref = m.generate(text=f"({desc})अरे दोस्तों, आज मैं तुम्हें एक मज़ेदार चीज़ बताने वाला हूँ, ध्यान से सुनना।", cfg_value=2.0, inference_timesteps=10)
    rp = f"{W}/{name}_ref.wav"; sf.write(rp, ref, sr)
    for tag, lines in (("deva", DEVA), ("mixed", MIXED)):
        parts = [m.generate(text=f"({STYLE}){t}", reference_wav_path=rp, cfg_value=2.0, inference_timesteps=10) for t in lines]
        d = save(f"{name}_{tag}", parts, sr); log["runs"][f"{name}_{tag}"] = {"sec": d, "gen_s": time.time() - t0}; print(name, tag, round(d, 1), flush=True)
del m; gc.collect(); torch.cuda.empty_cache()

# ── Veena: 4 built-in voices, code-mixed text as written ──
from transformers import AutoModelForCausalLM, AutoTokenizer
from snac import SNAC
tok = AutoTokenizer.from_pretrained("maya-research/Veena", trust_remote_code=True)
model = AutoModelForCausalLM.from_pretrained("maya-research/Veena", torch_dtype=torch.float16, device_map="cuda", trust_remote_code=True).eval()
snac = SNAC.from_pretrained("hubertsiuzdak/snac_24khz").eval().cuda()
SOS, EOS, SOH, EOH, SOA, EOA, BASE = 128257, 128258, 128259, 128260, 128261, 128262, 128266
def veena(text, spk, temperature=0.45, top_p=0.9):
    ids = [SOH, *tok.encode(f"<spk_{spk}> {text}", add_special_tokens=False), EOH, SOA, SOS]
    x = torch.tensor([ids], device="cuda")
    with torch.no_grad():
        out = model.generate(x, max_new_tokens=min(int(len(text) * 1.3) * 7 + 21, 1800), do_sample=True, temperature=temperature, top_p=top_p,
                             repetition_penalty=1.05, pad_token_id=tok.pad_token_id, eos_token_id=[EOS, EOA])
    g = [t for t in out[0][len(ids):].tolist() if BASE <= t < BASE + 7 * 4096]; g = g[: len(g) // 7 * 7]
    lv = [[], [], []]
    for i in range(0, len(g), 7):
        o = [g[i + k] - (BASE + k * 4096) for k in range(7)]
        lv[0].append(o[0]); lv[1] += [o[1], o[4]]; lv[2] += [o[2], o[3], o[5], o[6]]
    codes = [torch.tensor(l, dtype=torch.int32, device="cuda").unsqueeze(0) for l in lv]
    with torch.no_grad(): return snac.decode(codes).squeeze().clamp(-1, 1).cpu().numpy()
for spk in ["agastya", "vinaya", "kavya", "maitri"]:
    t0 = time.time(); parts = [veena(t, spk) for t in MIXED]
    d = save(f"veena_{spk}_mixed", parts, 24000); log["runs"][f"veena_{spk}_mixed"] = {"sec": d, "gen_s": time.time() - t0}; print("veena", spk, round(d, 1), flush=True)
json.dump(log, open(f"{W}/log.json", "w"), indent=1, ensure_ascii=False); print("ALL DONE", flush=True)
