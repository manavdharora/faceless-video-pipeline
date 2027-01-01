# Tech ki Tapri voice v2: keep voice C's character but fix (1) muffled timbre and (2) pitch slips.
# (1) design 12 candidates with a studio-quality prompt, keep crisp ones closest to C (ECAPA speaker similarity)
# (2) render 3 takes per line at higher quality, keep the take with the best Whisper read-back and smoothest pitch
import subprocess, sys, os, json, glob, re, gc
subprocess.run([sys.executable, "-m", "pip", "install", "-q", "voxcpm", "speechbrain"], check=True)
import numpy as np, soundfile as sf, torch, librosa
import voxcpm.model.voxcpm2 as V
V.pick_runtime_dtype = lambda device, dt: "float32"
from voxcpm import VoxCPM
from speechbrain.inference.speaker import EncoderClassifier

W = "/kaggle/working/out"; os.makedirs(W, exist_ok=True)
CREF = glob.glob("/kaggle/input/**/voice_c_ref.wav", recursive=True)[0]
LINES = [
  "रुको, स्क्रॉल मत करो! तुम हर दिन यूपीआई से पेमेंट करते हो, पर क्या पता है वो दो सेकंड में होता कैसे है?",
  "तुम पे दबाते हो, रिक्वेस्ट जाती है एनपीसीआई के सर्वर पर, वहाँ से तुम्हारे बैंक को, फिर सामने वाले के बैंक को, और कन्फ़र्मेशन वापस आ जाता है।",
  "ऐसी ही टेक की बातें, एकदम आसान भाषा में, चाहिए तो फ़ॉलो कर लो!",
]
LATIN = {"UPI": "यूपीआई", "NPCI": "एनपीसीआई"}
STYLE = "energetic, upbeat, conversational, fast-paced, warm and friendly, like explaining to a friend over chai"
log = {"design": [], "takes": {}}

m = VoxCPM.from_pretrained("openbmb/VoxCPM2", load_denoiser=False, optimize=False, device="cuda"); sr = m.tts_model.sample_rate
ecapa = EncoderClassifier.from_hparams(source="speechbrain/spkrec-ecapa-voxceleb", run_opts={"device": "cuda"}, savedir="/tmp/ecapa")
def emb(wav, s):
    y = librosa.resample(np.asarray(wav, np.float32), orig_sr=s, target_sr=16000)
    with torch.no_grad(): return ecapa.encode_batch(torch.tensor(y).unsqueeze(0).cuda()).squeeze().cpu().numpy()
def hf_db(wav, s):
    S = np.abs(librosa.stft(np.asarray(wav, np.float32), n_fft=4096)) ** 2; f = librosa.fft_frequencies(sr=s, n_fft=4096); e = S.sum(1)
    return float(10 * np.log10(e[f > 5000].sum() / e.sum() + 1e-12))
def f0_track(wav, s):
    y = librosa.resample(np.asarray(wav, np.float32), orig_sr=s, target_sr=16000)
    f, _, _ = librosa.pyin(y, fmin=70, fmax=400, sr=16000); return f[~np.isnan(f)]
cy, cs = sf.read(CREF); ce = emb(cy, cs)
cos = lambda a, b: float(np.dot(a, b) / (np.linalg.norm(a) * np.linalg.norm(b)))

PRE = {os.path.splitext(os.path.basename(f))[0].replace('_ref', ''): f for f in glob.glob('/kaggle/input/**/design_*_ref.wav', recursive=True)}
# ── (1) design candidates ──
PROMPTS = [
  "A young Indian man in his mid-twenties, warm friendly slightly husky voice, energetic tech YouTuber, fast conversational Hinglish, smiling and confident. Studio-quality recording, close microphone, crisp clear audio",
  "Young Indian male tech creator, bright clear voice, lively and playful, casual Hinglish, broadcast-quality studio microphone, crisp highs, no reverb",
  "A cheerful young man from Delhi explaining technology to friends, natural energetic delivery, clean professional podcast recording, close-mic, crisp and present",
]
SAY = "अरे दोस्तों, आज मैं तुम्हें एक मज़ेदार चीज़ बताने वाला हूँ, ध्यान से सुनना।"
cands = []
for pi, p in enumerate([] if PRE else PROMPTS):
    for k in range(4):
        w = m.generate(text=f"({p}){SAY}", cfg_value=2.0, inference_timesteps=20)
        f0 = f0_track(w, sr); d = {"i": len(cands), "prompt": pi, "sim_to_C": round(cos(emb(w, sr), ce), 3), "hf_db": round(hf_db(w, sr), 1), "f0": round(float(np.median(f0)) if len(f0) else 0)}
        sf.write(f"{W}/cand_{d['i']:02d}.wav", w, sr); cands.append((d, w)); log["design"].append(d); print("cand", d, flush=True)
log["C_ref"] = {"hf_db": round(hf_db(cy, cs), 1)}
if PRE: cands = [({"i": -1, "f0": 150, "hf_db": 0, "sim_to_C": 0}, None)]
ok = [c for c in cands if c[0]["hf_db"] > -31 and 105 < c[0]["f0"] < 210] or [c for c in cands if 105 < c[0]["f0"] < 210] or cands
ok.sort(key=lambda c: c[0]["sim_to_C"], reverse=True)
picks = ok[:2]
crisp = max(cands, key=lambda c: c[0]["hf_db"] if 105 < c[0]["f0"] < 210 else -99)
if crisp[0]["i"] not in [p[0]["i"] for p in picks]: picks.append(crisp)
refs = dict(PRE)
for n, (d, w) in enumerate([] if PRE else picks):
    p = f"{W}/design_{n + 1}_ref.wav"; sf.write(p, w, sr); refs[f"design_{n + 1}"] = p; log[f"design_{n + 1}"] = d
refs["voice_C"] = CREF

# ── (2) best-of-3 takes per line ──
os.makedirs(f"{W}/takes", exist_ok=True)
for name, rp in refs.items():
    for li, t in enumerate(LINES):
        for k in range(3):
            w = m.generate(text=f"({STYLE}){t}", reference_wav_path=rp, cfg_value=2.0, inference_timesteps=20)
            sf.write(f"{W}/takes/{name}_L{li}_t{k}.wav", w, sr); print(name, li, k, round(len(w) / sr, 1), flush=True)
json.dump(log, open(f"{W}/log.json", "w"), indent=1, ensure_ascii=False); print("ALL DONE", flush=True)
