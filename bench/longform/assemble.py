"""Long-form assembler: per-line renders -> finished episode audio.

  python assemble.py <engine_out_dir> <out.wav> [--scene=path.json] [--rain] [--dry]

1. Context pauses: each gap is chosen from what just happened and what comes next
   (a shout rings out, a whispered threat hangs, a quick reply snaps back, a short narration beat is isolated).
   A segment's "pause" field in scene.json overrides the gap after it; "beat_before" adds silence before it.
2. Voice chain: high-pass, gentle compression, then a room. The narrator sits in a small warm room
   (close, intimate); the characters sit in the scene's space ("space" in scene.json; default a stone hall), with
   a longer tail on loud lines. Dialogue gets a small lift (sleep-safe: +2 dB, not the +4-8 dB of the reference).
3. Ambience bed: soft procedural rain under everything, fading in and out.
4. Master: gentle bus compression, then loudness to -16 LUFS / -1.5 dBTP (ffmpeg loudnorm, two passes).
"""
import sys, os, json, re, subprocess, tempfile
import numpy as np, soundfile as sf
from scipy.signal import butter, sosfilt, fftconvolve

FFMPEG = os.environ.get("FFMPEG", "ffmpeg")  # on PATH after setup/cloud-setup.sh
ROOT = os.path.dirname(os.path.abspath(__file__))
rng = np.random.default_rng(7)

# ---------- pauses ----------
LOUD = re.compile(r"loud|furious|shout|scream|roar", re.I)
HUSH = re.compile(r"whisper|barely|hushed|dangerous", re.I)
PLEAD = re.compile(r"plead|breaking|tears|desperate", re.I)

def gap_after(i, segs):
    s = segs[i]
    if "pause" in s: return float(s["pause"])
    if i + 1 >= len(segs): return 0.0
    n = segs[i + 1]; st, nst = s.get("style", ""), n.get("style", "")
    words = len(s["text"].split()); nwords = len(n["text"].split())
    narr, nnarr = s["spk"] == "narrator", n["spk"] == "narrator"
    if LOUD.search(st): return 1.4                       # let a shout ring out and die in the room
    if HUSH.search(st): return 1.0                       # a whispered threat hangs before anyone answers
    if i + 1 == len(segs) - 1: return 1.1                # breath before the closing line
    if narr and words <= 6: return 0.9                   # a one-line narration beat stands alone
    if nnarr and nwords <= 6: return 0.8                 # ...and gets space before it too
    if not narr and not nnarr:                           # dialogue exchange
        if s["text"].rstrip().endswith("?"): return 0.45
        if PLEAD.search(nst): return 0.5
        return 0.3                                       # quick back-and-forth
    if narr and nnarr: return 0.7                        # paragraph to paragraph
    return 0.45                                          # narration <-> dialogue hand-off

# ---------- dsp ----------
def hp(x, sr, f=75): return sosfilt(butter(2, f, "highpass", fs=sr, output="sos"), x)

def compress(x, sr, thresh_db=-24, ratio=2.5, att=0.01, rel=0.15, makeup_db=3):
    env = np.abs(x); a, r = np.exp(-1 / (att * sr)), np.exp(-1 / (rel * sr))
    out = np.empty_like(env); e = 0.0
    for k in range(0, len(env), 64):                  # block-wise envelope follower (fast enough for episodes)
        v = env[k:k + 64].max(); e = a * e + (1 - a) * v if v > e else r * e + (1 - r) * v; out[k:k + 64] = e
    lvl = 20 * np.log10(out + 1e-9); over = np.maximum(0, lvl - thresh_db)
    return x * 10 ** ((-over * (1 - 1 / ratio) + makeup_db) / 20)

def impulse(sr, rt60, predelay=0.012, bright=6000, er=True):
    n = int(sr * rt60 * 1.2); t = np.arange(n) / sr
    tail = rng.standard_normal(n) * np.exp(-6.91 * t / rt60)
    tail = sosfilt(butter(2, bright, "lowpass", fs=sr, output="sos"), tail)   # stone/wood absorbs highs
    ir = np.zeros(int(predelay * sr) + n); ir[int(predelay * sr):] = tail * 0.5
    if er:                                                                    # a few early reflections
        for d, g in ((0.007, 0.5), (0.013, 0.35), (0.021, 0.25), (0.034, 0.18)): ir[int(d * sr)] += g
    return ir / np.sqrt(np.sum(ir ** 2))

SPACES = {   # name: (rt60 s, wet level, brightness)
    "room": (0.45, 0.10, 7000),
    "hall": (1.6, 0.20, 5000),       # stone hall
    "forest": (0.6, 0.08, 9000),
    "cave": (2.4, 0.25, 3500),
}

def place(x, sr, space, wet_boost=1.0):
    rt, wet, br = SPACES[space]; ir = impulse(sr, rt, bright=br)
    y = fftconvolve(x, ir)[: len(x) + int(rt * sr)]
    dry = np.concatenate([x, np.zeros(len(y) - len(x))])
    return dry + y * wet * wet_boost

# ---------- ambience ----------
def rain(n, sr, level_db=-38):
    w = rng.standard_normal(n)
    b = sosfilt(butter(2, [400, 6000], "bandpass", fs=sr, output="sos"), w)
    drops = (rng.random(n) < 30 / sr) * rng.random(n)          # sparse closer drops on the windows
    drops = sosfilt(butter(2, [1500, 7000], "bandpass", fs=sr, output="sos"), drops) * 6
    slow = 1 + 0.25 * np.sin(2 * np.pi * np.arange(n) / sr / 9.0)  # the rain swells and eases
    y = (b + drops) * slow; y /= np.sqrt(np.mean(y ** 2)) + 1e-9
    return y * 10 ** (level_db / 20)

def loudnorm(inp, out):
    m = subprocess.run([FFMPEG, "-hide_banner", "-i", inp, "-af", "loudnorm=I=-16:TP=-1.5:LRA=11:print_format=json", "-f", "null", "-"], capture_output=True, text=True).stderr
    j = json.loads(m[m.rfind("{"):m.rfind("}") + 1])
    af = (f"loudnorm=I=-16:TP=-1.5:LRA=11:measured_I={j['input_i']}:measured_TP={j['input_tp']}:"
          f"measured_LRA={j['input_lra']}:measured_thresh={j['input_thresh']}:offset={j['target_offset']}:linear=true")
    subprocess.run([FFMPEG, "-hide_banner", "-loglevel", "error", "-y", "-i", inp, "-af", af, "-ar", "48000", "-c:a", "pcm_s16le", out], check=True)

# ---------- main ----------
def main():
    src, dst = sys.argv[1], sys.argv[2]; amb = "--rain" in sys.argv; dry = "--dry" in sys.argv   # default: no ambience (user pick)
    sp = next((a.split("=", 1)[1] for a in sys.argv if a.startswith("--scene=")), os.path.join(ROOT, "scene.json"))
    scene = json.load(open(sp, encoding="utf-8")); segs = scene["segments"]
    space = scene.get("space", "hall")
    clips = []; sr = None
    for i, s in enumerate(segs):
        x, r = sf.read(os.path.join(src, f"seg_{i:02d}.wav"), dtype="float32"); sr = sr or r
        if x.ndim > 1: x = x.mean(1)
        nz = np.where(np.abs(x) > 0.01)[0]                                 # trim engine silence; we set the gaps
        x = x[max(0, nz[0] - int(0.03 * sr)): nz[-1] + int(0.08 * sr)] if len(nz) else x
        if not dry:
            x = compress(hp(x, sr), sr)
            narr = s["spk"] == "narrator"
            x = place(x, sr, "room" if narr else space, wet_boost=1.6 if LOUD.search(s.get("style", "")) else 1.0)
            if not narr: x *= 10 ** (2 / 20)                               # sleep-safe dialogue lift
        clips.append(x)
    # lay out on a timeline (reverb tails overlap the following silence, as in a real room)
    opt = lambda k, d: next((float(x.split("=", 1)[1]) for x in sys.argv if x.startswith(f"--{k}=")), d)
    lead, tail = opt("lead", 1.5), opt("tail", 3.0); ends = []
    starts, t = [], lead
    for i, x in enumerate(clips):
        starts.append(t)
        dur = len(x) / sr - (0 if dry else (SPACES["room" if segs[i]["spk"] == "narrator" else space][0]))
        ends.append(t + max(dur, 0.2))
        t += max(dur, 0.2) + gap_after(i, segs) + float(segs[i + 1].get("beat_before", 0) if i + 1 < len(segs) else 0)
    total = int((t + tail) * sr) + max(len(c) for c in clips)
    mix = np.zeros(total, np.float32)
    for st, x in zip(starts, clips): k = int(st * sr); mix[k:k + len(x)] += x
    end = int((t + tail) * sr); mix = mix[:end]
    if amb and not dry:
        bed = rain(len(mix), sr); fade = np.ones(len(mix)); f = int(2.5 * sr)
        fade[:f] = np.linspace(0, 1, f); fade[-f:] = np.linspace(1, 0, f); mix += (bed * fade).astype(np.float32)
    if not dry: mix = compress(mix, sr, thresh_db=-20, ratio=1.8, att=0.02, rel=0.3, makeup_db=0)
    tmp = os.path.join(tempfile.gettempdir(), "assemble_tmp.wav"); sf.write(tmp, mix / (np.abs(mix).max() + 1e-9) * 0.9, sr)
    loudnorm(tmp, dst)
    lo = next((x.split("=", 1)[1] for x in sys.argv if x.startswith("--lines-out=")), None)
    if lo: json.dump({"duration": round(len(mix) / sr, 3), "voice": "VoxCPM2 (designed voices, Kaggle T4)", "speed": 1.0,
                      "lines": [{"i": i, "text": s_["text"], "start": round(starts[i], 3), "end": round(ends[i], 3)} for i, s_ in enumerate(segs)]},
                     open(lo, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    print(f"wrote {dst}: {len(mix)/sr:.1f}s | gaps: " + " ".join(f"{gap_after(i, segs):.2f}" for i in range(len(segs) - 1)))

if __name__ == "__main__":
    main()
