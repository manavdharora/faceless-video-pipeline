# Pick the best take per line: Whisper read-back (character error rate) + pitch smoothness.
# usage: python pick_takes.py <takes_dir> <out_dir>      (faceless venv: faster-whisper; pitch via scipy-free YIN below)
import sys, os, re, glob, json, wave
import numpy as np
from faster_whisper import WhisperModel
from scipy.io import wavfile
from scipy.signal import resample_poly
TD, OUT = sys.argv[1], sys.argv[2]; os.makedirs(OUT, exist_ok=True)
LINES = [
  "रुको, स्क्रॉल मत करो! तुम हर दिन यूपीआई से पेमेंट करते हो, पर क्या पता है वो दो सेकंड में होता कैसे है?",
  "तुम पे दबाते हो, रिक्वेस्ट जाती है एनपीसीआई के सर्वर पर, वहाँ से तुम्हारे बैंक को, फिर सामने वाले के बैंक को, और कन्फ़र्मेशन वापस आ जाता है।",
  "ऐसी ही टेक की बातें, एकदम आसान भाषा में, चाहिए तो फ़ॉलो कर लो!",
]
LATIN = {"UPI": "यूपीआई", "NPCI": "एनपीसीआई"}
norm = lambda s: re.sub(r"[\s\.,!?।'\"\-–:;]", "", s)
def cer(a, b):
    a, b = norm(a), norm(b); dp = list(range(len(b) + 1))
    for i in range(1, len(a) + 1):
        prev, dp[0] = dp[0], i
        for j in range(1, len(b) + 1): prev, dp[j] = dp[j], min(dp[j] + 1, dp[j - 1] + 1, prev + (a[i - 1] != b[j - 1]))
    return dp[-1] / max(1, len(b))
def load16(p):
    sr, x = wavfile.read(p); x = x.astype(np.float32) / (32768 if x.dtype == np.int16 else 1)
    if x.ndim > 1: x = x.mean(1)
    return resample_poly(x, 16000, sr).astype(np.float32), x, sr
def f0_yin(y, sr=16000, fmin=70, fmax=400, hop=160, win=1024):
    out = []
    for s in range(0, len(y) - win, hop):
        f = y[s:s + win]
        if np.sqrt(np.mean(f ** 2)) < 0.01: continue
        d = np.array([np.sum((f[:win - t] - f[t:]) ** 2) for t in range(int(sr / fmax), int(sr / fmin))])
        cm = d / (np.cumsum(d) / np.arange(1, len(d) + 1) + 1e-9); i = np.argmin(cm)
        if cm[i] < 0.25: out.append(sr / (i + int(sr / fmax)))
    return np.array(out)
def pitch_bad(y):
    f = f0_yin(y)
    if len(f) < 10: return 1.0
    st = 12 * np.log2(f / np.median(f)); return float(np.mean(np.abs(np.diff(st)) > 4) * 5 + np.mean(np.abs(st) > 9) * 3)
asr = WhisperModel("large-v3-turbo", device="cpu", compute_type="int8")
voices = sorted({os.path.basename(p).split("_L")[0] for p in glob.glob(f"{TD}/*_L*_t*.wav")}); rep = {}
for v in voices:
    parts, info = [], []
    for li, t in enumerate(LINES):
        best = None
        for p in sorted(glob.glob(f"{TD}/{v}_L{li}_t*.wav")):
            y16, x, sr = load16(p)
            heard = " ".join(s.text for s in asr.transcribe(y16, language="hi")[0])
            for a, b in LATIN.items(): heard = heard.replace(a, b)
            sc = {"take": os.path.basename(p), "cer": round(cer(heard, t), 3), "pitch": round(pitch_bad(y16), 3)}; sc["score"] = round(sc["cer"] * 2 + sc["pitch"], 3)
            print(v, li, sc, flush=True)
            if best is None or sc["score"] < best[0]["score"]: best = (sc, x, sr)
        parts.append(best[1]); info.append(best[0]); sr = best[2]
    z = np.zeros(int(0.35 * sr), np.float32); a = np.concatenate([q for p_ in parts for q in (p_, z)][:-1])
    wavfile.write(f"{OUT}/{v}.wav", sr, (np.clip(a, -1, 1) * 32767).astype(np.int16)); rep[v] = info
json.dump(rep, open(f"{OUT}/picks.json", "w"), indent=1, ensure_ascii=False); print("done", list(rep))
