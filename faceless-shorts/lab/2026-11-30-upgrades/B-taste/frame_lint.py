"""AI-look frame lint (prototype, lab only). Measurable "looks generated" tells on 1 fps frames of a finished video.

  python3 frame_lint.py <frames_dir> [--json out.json]      frames_dir holds f001.jpg ... (ffmpeg -vf fps=1), t = index - 1 s

Rules are adapted from the four evaluated skills (hallmark gates 2a/29/65/6b/69, unslop signs.md "Surfaces and color" and
"Motion", taste-skill backgrounds.md "never violet", open-design motion-design "slideshow / everything competes") and
translated from CSS checks into pixel checks on video frames. Thresholds are first guesses calibrated on Itihas d06 and
Tapri ep10 (30 Nov 2026); treat FLAGs as "look at this frame", not as proof.

Per frame:
  violet      share of pixels in hue 255-320 deg, S > .30, V > .15  (purple/violet/magenta ground: the #1 generated look)
  halo        share of the frame in a gradual light falloff around a bright core (bloom, god-ray, lens glow, neon tube)
  neon        the same, on a dark frame (median luma < .35): neon tubes, glowing pills and bars
  cream       share of pale warm paper (hue 20-55, S .08-.45, V > .78): hallmark 65 "cream + serif + clay" look
  palette     colours (5 bits/channel) needed to cover 90% of the pixels
  centred     horizontal centroid of edge energy (title strip and caption band excluded) within 4% of the centre line
  band        share of smooth-gradient 16x16 blocks whose luminance takes too few distinct levels (banding / posterised wash)
Per video:
  chrome      share of the frame covered by pixels that never change and carry edges (permanent plaques, HUDs, watermarks)
  holds       runs of >= 3 near-identical seconds (a still frame under the voice: slideshow tell)
  repeats     pairs of non-adjacent seconds that are near duplicates (the same composition reused)
"""
import sys, glob, os, json
import numpy as np
from PIL import Image
from scipy import ndimage as ndi

W = 270  # analysis width (frames are 9:16); small on purpose: the tells are large-scale

def load(f):
    im = Image.open(f).convert('RGB')
    im = im.resize((W, int(W * im.height / im.width)), Image.BILINEAR)
    return np.asarray(im).astype(np.float32) / 255.0

def hsv(a):
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    mx, mn = a.max(-1), a.min(-1); d = mx - mn + 1e-6
    h = np.where(mx == r, (g - b) / d % 6, np.where(mx == g, (b - r) / d + 2, (r - g) / d + 4)) * 60
    s = np.where(mx > 0, (mx - mn) / (mx + 1e-6), 0)
    return h, s, mx

def luma(a): return a @ np.array([0.2126, 0.7152, 0.0722], np.float32)

def frame_metrics(a):
    h, s, v = hsv(a); L = luma(a); n = L.size
    m = {}
    m['violet'] = float(((h >= 255) & (h <= 320) & (s > .30) & (v > .15)).sum() / n)
    m['cream'] = float(((h >= 20) & (h <= 55) & (s > .08) & (s < .45) & (v > .78)).sum() / n)
    # glow: a bright core whose surroundings fall off gradually (near ring > mid ring > far ring), unlike a hard-edged
    # object on a flat ground (mid ring ~ far ring). Counts the mid-ring area of glowing cores; neon = saturated cores.
    core = (v > .90) & ((s > .35) | (L > .93))
    core = ndi.binary_opening(core, iterations=1)
    lab, k = ndi.label(core)
    halo_px = neon_px = 0
    if k:
        d1 = ndi.binary_dilation(core, iterations=3); d2 = ndi.binary_dilation(d1, iterations=8); d3 = ndi.binary_dilation(d2, iterations=10)
        _, idx = ndi.distance_transform_edt(~core, return_indices=True)
        owner = lab[idx[0], idx[1]]                      # nearest core component for every pixel
        r1, r2, r3 = d1 & ~core, d2 & ~d1, d3 & ~d2
        ids = np.arange(1, k + 1)
        def mean(mask):
            c = ndi.sum(mask, owner, ids); return ndi.sum(L * mask, owner, ids) / np.maximum(c, 1), c
        m1, _ = mean(r1); m2, c2 = mean(r2); m3, c3 = mean(r3)
        satc = ndi.mean(s, lab, ids)
        glow = (m1 - m2 > 0.02) & (m2 - m3 > 0.05) & (c3 > 30)
        halo_px = float(c2[glow].sum()); neon_px = float(c2[glow & (satc > .45)].sum())
    m['halo'] = halo_px / n
    m['neon'] = halo_px / n if np.median(L) < .35 else 0.0   # glow on a dark ground (neon look)
    # palette: 5-bit quantised colours covering 90% of pixels
    q = (a * 31).astype(np.int32); key = (q[..., 0] << 10) | (q[..., 1] << 5) | q[..., 2]
    cnt = np.sort(np.bincount(key.ravel()))[::-1]
    m['palette'] = int(np.searchsorted(np.cumsum(cnt), 0.9 * n) + 1)
    # composition: edge energy distribution
    gx, gy = ndi.sobel(L, 1), ndi.sobel(L, 0); e = np.hypot(gx, gy)
    e[: int(.08 * e.shape[0])] = 0; e[int(.80 * e.shape[0]):] = 0      # ignore title strip and caption band
    col = e.sum(0); tot = col.sum() + 1e-6; w = len(col)
    m['centre'] = float(col[w // 3: 2 * w // 3].sum() / tot)
    m['cx'] = float((col * np.arange(w)).sum() / tot / w)
    es = ndi.zoom(e, 0.25); mir = es[:, ::-1]
    m['mirror'] = float(np.corrcoef(es.ravel(), mir.ravel())[0, 1]) if es.std() > 0 else 0.0
    # banding: smooth gradient blocks with few distinct 8-bit levels
    L8 = np.round(L * 255).astype(np.int32); bad = tot_b = 0
    for y in range(0, L8.shape[0] - 16, 16):
        for x in range(0, L8.shape[1] - 16, 16):
            blk = L8[y:y + 16, x:x + 16]; rng = int(blk.max() - blk.min())
            if 6 <= rng <= 40 and np.abs(np.diff(blk, axis=1)).mean() < 1.5:   # a gentle gradient, no texture
                tot_b += 1
                if len(np.unique(blk)) < 0.6 * (rng + 1): bad += 1
    m['band'] = float(bad / tot_b) if tot_b else 0.0
    m['_L'] = L
    return m

def main():
    d = sys.argv[1]; out = sys.argv[sys.argv.index('--json') + 1] if '--json' in sys.argv else None
    files = sorted(glob.glob(os.path.join(d, 'f*.jpg')))
    frames = []
    for f in files:
        m = frame_metrics(load(f)); m['t'] = int(os.path.basename(f)[1:4]) - 1; frames.append(m)
    Ls = np.stack([m.pop('_L') for m in frames])
    # permanent chrome: never changes, carries edges
    still = Ls.std(0) < 0.012
    edges = np.hypot(ndi.sobel(Ls.mean(0), 1), ndi.sobel(Ls.mean(0), 0)) > 0.15
    chrome_mask = ndi.binary_dilation(still & edges, iterations=2) & still
    chrome = float(chrome_mask.mean())
    rows = np.where(chrome_mask.mean(1) > 0.05)[0]
    # holds and repeats
    diffs = [float(np.abs(Ls[i] - Ls[i - 1]).mean()) for i in range(1, len(Ls))]
    holds, run = [], 0
    for i, dv in enumerate(diffs, 1):
        run = run + 1 if dv < 0.006 else 0
        if run == 2: holds.append(frames[i - 2]['t'])
    small = np.stack([ndi.zoom(x, 0.125) for x in Ls]); reps = []
    for i in range(len(small)):
        for j in range(i + 3, len(small)):
            if np.abs(small[i] - small[j]).mean() < 0.012: reps.append((frames[i]['t'], frames[j]['t']))
    T = dict(violet=.15, halo=.014, neon=.014, cream=.35, palette_hi=900, centre=.62, mirror=.80, band=.30)
    flags = {k: [] for k in ('violet', 'halo', 'neon', 'cream', 'centred', 'band')}
    for m in frames:
        for k in ('violet', 'halo', 'neon', 'cream', 'band'):
            if m[k] > T[k]: flags[k].append(m['t'])
        if abs(m['cx'] - .5) < .04: flags['centred'].append(m['t'])
    def spans(ts):
        out, s = [], None
        for t in ts:
            if s is None: s = p = t
            elif t == p + 1: p = t
            else: out.append(f'{s}-{p}s' if p > s else f'{s}s'); s = p = t
        if s is not None: out.append(f'{s}-{p}s' if p > s else f'{s}s')
        return ', '.join(out) or '-'
    n = len(frames)
    print(f'{d}: {n} s')
    for k in ('violet', 'halo', 'neon', 'cream', 'band'):
        vals = [m[k] for m in frames]
        print(f'  {k:8s} median {np.median(vals):.3f} max {max(vals):.3f}  FLAG {len(flags[k]):3d}/{n} at {spans(flags[k])}')
    cxs = np.array([m['cx'] for m in frames])
    print(f'  centred  {len(flags["centred"]):3d}/{n} frames have their visual weight within 4% of the centre line at {spans(flags["centred"])}; '
          f'weight x spread (std) {cxs.std():.3f} (low = every shot composed the same way)')
    print(f'  palette  median {int(np.median([m["palette"] for m in frames]))} colours (5-bit) for 90% of pixels; '
          f'min {min(m["palette"] for m in frames)} max {max(m["palette"] for m in frames)}')
    print(f'  chrome   {chrome*100:.1f}% of the frame never changes and carries edges (rows {rows.min() if len(rows) else "-"}'
          f'-{rows.max() if len(rows) else "-"} of {Ls.shape[1]})')
    print(f'  holds    {len(holds)} runs of >= 3 near-still seconds starting at {holds or "-"}')
    print(f'  repeats  {len(reps)} near-duplicate pairs (non-adjacent): {reps[:8]}{" ..." if len(reps) > 8 else ""}')
    if out:
        json.dump(dict(frames=frames, flags=flags, chrome=chrome, holds=holds, repeats=reps, thresholds=T), open(out, 'w'), indent=1)
    if '--mask' in sys.argv:
        Image.fromarray((chrome_mask * 255).astype(np.uint8)).save(sys.argv[sys.argv.index('--mask') + 1])

if __name__ == '__main__':
    main()
