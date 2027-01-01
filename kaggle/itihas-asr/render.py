# Whisper read-back of every long-form take on a T4 (large-v3-turbo fp16): asr_<lang>.json {filename: text}
import subprocess, sys, glob, json, os, time
subprocess.run([sys.executable, "-m", "pip", "install", "-q", "faster-whisper"], check=True)
from faster_whisper import WhisperModel
import soundfile as sf, numpy as np
from scipy.signal import resample_poly
def load(f):
    x, sr = sf.read(f, dtype="float32"); x = x.mean(1) if x.ndim > 1 else x
    return resample_poly(x, 16000, sr).astype(np.float32)
m = WhisperModel("large-v3-turbo", device="cuda", compute_type="float16")
for lang in ("en", "hi"):
    fs = sorted(glob.glob(f"/kaggle/input/**/out/{lang}/seg_*.wav", recursive=True)); out = {}; t0 = time.time()
    print(lang, len(fs), "files", flush=True)
    for f in fs:
        out[os.path.basename(f)] = " ".join(s.text for s in m.transcribe(load(f), language=lang, beam_size=5)[0])
    json.dump(out, open(f"/kaggle/working/asr_{lang}.json", "w", encoding="utf-8"), ensure_ascii=False, indent=0)
    print(lang, "done", round(time.time() - t0), "s", flush=True)
print("ALL DONE", flush=True)
