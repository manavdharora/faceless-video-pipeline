# VoxCPM2 render job for Kaggle (T4). Designs character voices, renders each scene line by line, reports speed.
# Inputs: /kaggle/input/voice-refs/*.wav (fixed voices), SCENES embedded below. Outputs: /kaggle/working/{refs,out}.
import subprocess, sys, os, json, time, glob
subprocess.run([sys.executable, "-m", "pip", "install", "-q", "voxcpm"], check=True)
import numpy as np, soundfile as sf, torch, librosa
import voxcpm.model.voxcpm2 as V
V.pick_runtime_dtype = lambda device, dt: "float32"      # T4 has no native bf16; fp16 risks NaNs
from voxcpm import VoxCPM

W = "/kaggle/working"; os.makedirs(f"{W}/refs", exist_ok=True)
INP = glob.glob("/kaggle/input/**/narrator_en.wav", recursive=True)
SCENES = json.load(open(glob.glob("/kaggle/input/**/scenes.json", recursive=True)[0], encoding="utf-8"))
DESIGN = SCENES["design"]
log = {"gpu": torch.cuda.get_device_name(0), "torch": torch.__version__, "design": {}, "scenes": {}}
print(log, flush=True)

t0 = time.time()
m = VoxCPM.from_pretrained("openbmb/VoxCPM2", load_denoiser=False, optimize=False, device="cuda")
sr = m.tts_model.sample_rate; log["load_s"] = time.time() - t0

def f0_of(wav):
    y = librosa.resample(np.asarray(wav, np.float32), orig_sr=sr, target_sr=16000)
    f, _, _ = librosa.pyin(y, fmin=50, fmax=400, sr=16000); f = f[~np.isnan(f)]
    return float(np.median(f)) if len(f) else 999.0

refs = {os.path.splitext(os.path.basename(f))[0]: f for f in glob.glob("/kaggle/input/**/*.wav", recursive=True)}   # fixed voices
ONLY = SCENES.get("render_only")
for name, d in DESIGN.items():
    cands = []
    for k in range(d.get("tries", 3)):
        wav = m.generate(text=f"({d['description']}){d['text']}", cfg_value=2.0, inference_timesteps=10)
        cands.append((f0_of(wav), wav))
    target = d["target_f0"]
    f0, wav = min(cands, key=lambda c: abs(c[0] - target)) if target > 0 else min(cands, key=lambda c: c[0])
    shift = 0
    if d.get("max_f0") and f0 > d["max_f0"]:                     # still too high: lower the reference itself
        shift = -min(6, round(12 * np.log2(f0 / d["max_f0"])))
        wav = librosa.effects.pitch_shift(np.asarray(wav, np.float32), sr=sr, n_steps=shift)
    p = f"{W}/refs/{name}.wav"; sf.write(p, wav, sr); refs[name] = p
    log["design"][name] = {"candidates_f0": [round(c[0]) for c in cands], "picked_f0": round(f0), "pitch_shift_st": shift}
    print("designed", name, log["design"][name], flush=True)

NARR = "calm, unhurried, intimate storytelling"
for lang, sc in SCENES["scenes"].items():
    out = f"{W}/out/{lang}"; os.makedirs(out, exist_ok=True); stats = []; ts = time.time()
    for i, s in enumerate(sc["segments"]):
        if ONLY and s["spk"] not in ONLY: continue
        t1 = time.time()
        wav = m.generate(text=f"({s.get('style', NARR)}){s['text']}", reference_wav_path=refs[sc["speakers"][s["spk"]]],
                         cfg_value=2.0, inference_timesteps=10)
        sf.write(f"{out}/seg_{i:02d}.wav", wav, sr)
        stats.append({"i": i, "spk": s["spk"], "sec": len(wav) / sr, "gen_s": time.time() - t1})
        print(lang, i, s["spk"], round(len(wav) / sr, 1), "s in", round(time.time() - t1, 1), "s", flush=True)
    a = sum(x["sec"] for x in stats); g = time.time() - ts
    log["scenes"][lang] = {"audio_s": a, "gen_s": g, "rtf": g / a, "segments": stats}
    print(f"DONE {lang}: {a:.1f}s audio in {g:.0f}s, RTF {g/a:.2f}", flush=True)
json.dump(log, open(f"{W}/log.json", "w"), indent=1, ensure_ascii=False)
