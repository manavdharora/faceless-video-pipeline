# Long-form #3: "Was Vibhishana a Traitor? The Valmiki Check" — build log

## 25 Nov 2026 02:16 UK: DELIVERED
Drive: `Itihas Untold/2026-11-25 · Long-form Vibhishana/` — HINDI/ENGLISH mp4 (16 Mbps copies of the masters), THUMB-*, SRT-*,
captions + settings.txt (from meta.json). Masters: `renders/vibhishana-<lang>-final.mp4` (not in git).

| | EN | HI |
|---|---|---|
| Length | 7:23.7 | 8:24.1 |
| Loudness / peak | -14.1 LUFS / -1.7 dBFS | -13.9 LUFS / -1.1 dBFS |
| Retention gate (opening) | PASS: word 0.30 s, motion 0.27 | PASS: word 0.27 s, motion 0.28 |
| Joins | 17 clean | 20 clean |

## How it was built (cloud + Kaggle, no PC)
1. **Research** (`research/`): 3 parallel agents (Valmiki verses, other tellings, packaging) + a second-source pass.
   `sources.md` = the claim table; only **2 src** claims are on screen. Key correction: Griffith notes the Bengal recension
   has the kick, so the script says "the standard text" has none. Dropped: Mandodari defending Vibhishana; the Mandodari
   marriage story (no primary source).
2. **Scripts**: `script_en.md`, native `script_hi.md`; hindi_lint PASS; hindi_review via `agy` 3 rounds (4.12 → 4.40).
3. **Voice**: `tools/make_kernel.py <lang> [--only=N,..]` → `kaggle/itihas-long3-<lang>` (VoxCPM2, 2 takes + designed alts for
   Ravana's curse and Rama's vow). Picks: EN CER 0.017, HI 0.046. EN seg 59 re-voiced ("traitor portrait" → "trader").
   pick_takes → alt_check → pace_fix → `bench/longform/assemble.py`.
4. **Visuals**: engine from long-form #2; new `src/film.js` (41 shots, anchors in both languages). 1 s QA in both
   languages fixed: costume bloom (Vibhishana top now ochre), Lanka court not Ayodhya palace, flight framing, scorecard
   holds, skyline, stamps, horse blobs, static shots, closing board.
5. **Mix**: `tools/mix_long.py` (hush on 5 reveal lines, dry cold open, bed_c at the verdict, earshot SFX in audio/sfx).
6. **Render**: `CHUNK=25 bash tools/render_long.sh <lang>` locally (0.45 s/frame) + 4 Kaggle kernels for tail chunks
   (`kaggle/long3-render-*`, dataset itihas-long3-pkg). Opening fix: c00 re-rendered from 0.85 s with a fast pull-out;
   audio muxed from 0.85 s, limited to -2 dB (AAC overshoot). SRTs and chapters use OFFSET=0.85.

## Left for the owner
- Post both languages (suggested 12:30 UK / 18:00 IST). Upload the SRTs ("with timing"), thumbnails, pinned comment.
- Info card + description link to the Indrajit long-form at 4:18 (EN) / 4:49 (HI). End screen: Indrajit + subscribe.
- Shorts to cut later: "No kick in Valmiki" (check 1) and "Crowned before the war" (check 3).
