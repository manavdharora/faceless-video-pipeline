# Voice quality bake-off (10 Dec 2026). The owner finds X/Y/Z similar and wants crisper, higher-quality narration.
# Free speech-enhancement / super-resolution models on the raw round-2 takes (lines 0-2):
#   X = VoxCPM2 design d4_s2 (voice-design d4_s2_L*), Y = same at 25 steps (voice-design3 q-d4_s2_L*), Z = svara (voice-design-svara sv_d5_s2_t1_L*)
# Enhancers: ClearerVoice MossFormer2_SR_48K (super-resolution), MossFormer2_SE_48K (enhancement), Resemble Enhance (denoise+enhance).
# Each runs in its own subprocess so one failing install does not stop the others. Outputs out/<enh>__<cand>_L<i>.wav
import subprocess, sys, os, glob, shutil, json, time
W = "/kaggle/working/out"; IN = "/kaggle/working/in"; os.makedirs(W, exist_ok=True); os.makedirs(IN, exist_ok=True)
def find(name):
    g = glob.glob(f"/kaggle/input/**/{name}", recursive=True); return g[0] if g else None
src = {}
for i in range(3):
    for cand, name in [("X", f"d4_s2_L{i}.wav"), ("Y", f"q-d4_s2_L{i}.wav"), ("Z", f"sv_d5_s2_t1_L{i}.wav")]:
        p = find(name)
        if p: shutil.copy(p, f"{IN}/{cand}_L{i}.wav"); src[f"{cand}_L{i}"] = p
print(json.dumps(src, indent=0), flush=True)
def run(tag, code, pip):
    t0 = time.time()
    r = subprocess.run([sys.executable, "-m", "pip", "install", "-q"] + pip, capture_output=True, text=True)
    print(tag, "pip rc", r.returncode, r.stderr[-800:], flush=True)
    r = subprocess.run([sys.executable, "-c", code], capture_output=True, text=True)
    print(tag, "rc", r.returncode, round(time.time() - t0), "s\n", r.stdout[-1500:], r.stderr[-2500:], flush=True)
CV = '''
import glob, os, soundfile as sf, numpy as np
from clearvoice import ClearVoice
for task, model in [("speech_super_resolution", "MossFormer2_SR_48K"), ("speech_enhancement", "MossFormer2_SE_48K")]:
    cv = ClearVoice(task=task, model_names=[model])
    for f in sorted(glob.glob("/kaggle/working/in/*.wav")):
        out = cv(input_path=f, online_write=False)
        o = f"/kaggle/working/out/{model}__{os.path.basename(f)}"
        cv.write(out, output_path=o); print(model, os.path.basename(f), flush=True)
'''
RE = '''
import glob, os, torch, torchaudio, soundfile as sf
from resemble_enhance.enhancer.inference import denoise, enhance
dev = "cuda"
for f in sorted(glob.glob("/kaggle/working/in/*.wav")):
    w, sr = torchaudio.load(f); w = w.mean(0)
    for lam, tag in [(0.1, "RE_l01"), (0.5, "RE_l05")]:
        o, nsr = enhance(w, sr, dev, nfe=64, solver="midpoint", lambd=lam, tau=0.5)
        sf.write(f"/kaggle/working/out/{tag}__{os.path.basename(f)}", o.cpu().numpy(), nsr)
    print(os.path.basename(f), flush=True)
'''
run("clearvoice", CV, ["clearvoice"])
run("resemble", RE, ["resemble-enhance"])
print("ALL DONE", sorted(os.listdir(W)), flush=True)
