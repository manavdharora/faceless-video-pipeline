#!/usr/bin/env python3
"""Style profile of a narration voice, and the distance to a target profile (10 Dec 2026).

  python3 tools/voice_style.py profile <name> <wav> [<wav> ...] [--text "<the spoken text>"]  -> one JSON line
  python3 tools/voice_style.py rank <target.json> <cand_dir> [--glob '{name}_L*.wav'] [--texts lines.json]

Measures what the ear hears as delivery, not who is speaking:
  f0_med (Hz), f0_range (st, p5-p95), f0_sd (st), rate (syllables/s over speech incl. short pauses),
  tilt (dB: 2-5 kHz energy minus 100-800 Hz; lower = darker/deeper), bw (Hz above which speech energy is gone).
No speaker embedding is used on purpose: matching a style must not turn into copying a real person's voice.
Distance = weighted |delta| per feature (weights in W), lower is closer. Use UTMOS / readback separately as a floor.
"""
import argparse, glob, json, os, re, subprocess, sys
import numpy as np, librosa

V = 'अआइईउऊएऐओऔािीुूेैोौृॅॉ'
W = {'f0_med_st': 1.0, 'f0_range': 0.35, 'f0_sd': 0.6, 'rate': 2.0, 'tilt': 0.25}


def syllables(t):
    d = sum(1 for ch in t if ch in V) + len(re.findall(r'[क-ह](?![्ािीुूेैोौृॅॉ])', t))
    return d + len(re.findall(r'[aeiouy]+', re.sub(r'[^\x00-\x7f]', ' ', t).lower()))


def load(p, sr):
    r = subprocess.run(['ffmpeg', '-v', 'error', '-i', p, '-ac', '1', '-ar', str(sr), '-f', 'f32le', '-'], capture_output=True)
    return np.frombuffer(r.stdout, dtype=np.float32)


def speech_dur(y, sr):
    """Duration from first to last speech, minus pauses longer than 0.35 s (sentence gaps are a choice of the editor)."""
    e = librosa.feature.rms(y=y, frame_length=1024, hop_length=256)[0]
    on = e > max(1e-4, 0.08 * np.percentile(e, 95))
    if not on.any(): return 0.0
    idx = np.flatnonzero(on); on = on[idx[0]: idx[-1] + 1]
    dur, gap = 0, 0
    for v in on:
        if v: dur += 1 + (gap if gap * 256 / sr <= 0.35 else 0); gap = 0
        else: gap += 1
    return dur * 256 / sr


def profile(wavs, text=None):
    f0s, durs, tilts, bws = [], 0.0, [], []
    for p in wavs:
        y = load(p, 16000)
        f0, vf, vp = librosa.pyin(y, fmin=60, fmax=400, sr=16000, frame_length=1024, hop_length=160)
        f0s.append(f0[vf & (vp > 0.6)]); durs += speech_dur(y, 16000)
        z = load(p, 44100); S = np.abs(librosa.stft(z, n_fft=4096, hop_length=2048)) ** 2; f = librosa.fft_frequencies(sr=44100, n_fft=4096)
        e = S.sum(0); S = S[:, e > np.percentile(e, 40)]; L = 10 * np.log10(S.mean(1) + 1e-20)
        tilts.append(L[(f > 2000) & (f < 5000)].mean() - L[(f > 100) & (f < 800)].mean())
        ref = L[(f > 300) & (f < 3000)].mean(); above = f[(L > ref - 45) & (f > 4000)]
        bws.append(float(above.max()) if len(above) else 4000.0)
    f0 = np.concatenate(f0s); st = 12 * np.log2(f0 / np.median(f0))
    out = {'f0_med': round(float(np.median(f0)), 1), 'f0_med_st': round(float(12 * np.log2(np.median(f0) / 100)), 2),
           'f0_range': round(float(np.percentile(st, 95) - np.percentile(st, 5)), 2), 'f0_sd': round(float(st.std()), 2),
           'tilt': round(float(np.mean(tilts)), 1), 'bw': round(float(np.median(bws)))}
    if text: out['rate'] = round(syllables(text) / max(durs, 1e-3), 2)
    return out


def dist(a, t):
    return round(sum(w * abs(a[k] - t[k]) for k, w in W.items() if k in a and k in t), 2)


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    sp = ap.add_subparsers(dest='cmd', required=True)
    p1 = sp.add_parser('profile'); p1.add_argument('name'); p1.add_argument('wavs', nargs='+'); p1.add_argument('--text')
    p2 = sp.add_parser('rank'); p2.add_argument('target'); p2.add_argument('cand_dir'); p2.add_argument('--texts', required=True)
    p2.add_argument('--glob', default='{name}_L*.wav')
    a = ap.parse_args()
    if a.cmd == 'profile':
        print(json.dumps({'name': a.name, **profile(a.wavs, a.text)}, ensure_ascii=False)); return
    T = json.load(open(a.target)); texts = json.load(open(a.texts))
    names = sorted({re.sub(r'_L\d+\.wav$', '', os.path.basename(p)) for p in glob.glob(os.path.join(a.cand_dir, '*_L*.wav'))})
    rows = []
    for n in names:
        ws = sorted(glob.glob(os.path.join(a.cand_dir, a.glob.format(name=n))))
        txt = ' '.join(texts[int(re.search(r'_L(\d+)', w).group(1))] for w in ws)
        pr = profile(ws, txt); rows.append({'name': n, **pr, 'dist': dist(pr, T)})
    rows.sort(key=lambda r: r['dist'])
    print(f"target: {json.dumps(T)}")
    for r in rows: print(json.dumps(r, ensure_ascii=False))


if __name__ == '__main__':
    main()
