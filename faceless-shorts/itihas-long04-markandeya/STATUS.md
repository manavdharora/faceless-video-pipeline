# Long-form #4: "The Man Who Outlived the Universe" (Markandeya) — build log

## How it was built (cloud machine + one Colab run)
1. **Research** (`research/sources.md`): any scripture allowed for this one (owner, 25 Dec). Mahabharata Vana Parva (Ganguli + Dutt), Bhagavata 12.9 and others
   (Vedabase + Tagare), Vishnu Purana (Wilson), Gita 8.17, Rigveda 10.129.7 (Griffith), NASA and USGS. Single-source lines: twelve years of rain (Ganguli), RV 10.129.7 (Griffith). Critical Edition not checked.
2. **Scripts**: `script_en.md`, `script_hi.md`; Hindi lint + Gemini review PASS (4.84 / 4.92; four tiny wording changes came after that review).
3. **Voice** (VoxCPM2; no human voice cloned): HI narrator = voice Q (`research/voice-emulation-2026-12-10/ref_b5_s3.wav`), EN = narrator_en.
   - Kaggle's T4 queue never moved, so take 0 ran here (`tools/voice_local.py`, ~40 s a clip) and takes 5-6 on Colab (`tools/make_colab.py`, 336 clips in ~45 min).
     The notebook must stay tiny: v1 held a 0.7 MB job in its cell and froze Safari on the iPad. Colab writes part_NN.zip to Drive; the Drive connector downloads them.
   - `pick_takes.py` over all takes. The first child design came out at ~118 Hz (a grown man); redone with "little boy, six years old" (`audio/ref_child_boy.wav`, ~290 Hz) via `tools/voice_fix.py`.
   - `level_takes.py` (new) → `pace_fix.py` → `bench/longform/assemble.py`.
4. **Visuals**: `src/film.js`, `src/sets4.js`, `src/glx.js`, `src/figures.js`; deities as light only.
5. **Render**: here, not on Kaggle (its rules exclude work that isn't ML / data science: see `claude/memory/parallel-compute.md`).
6. **Delivery**: 16 Mbps copies, thumbnails, SRTs, captions + settings and a resources folder in Drive: `Itihas Untold/2026-12-25 · Long-form Markandeya`.

## Final checks (25 Dec 2026)
| Check | English | Hindi |
|---|---|---|
| Length | 7:13 | 7:48 |
| Loudness / peak (on the MP4) | -14.0 LUFS / -1.3 dBFS | -14.0 LUFS / -1.1 dBFS |
| Retention gate (first 40 s) | PASS, motion 0.27 | PASS, motion 0.275 (measured on the first section) |
| Words read back from the film | all fine (L41 differs only in how the number is written) | all fine (L0, L76 differ only in spelling) |
| Stray voice between words | none | none |
| Language review | n/a | PASS, mean 4.87, min 3 (L65 "जिया"); final_gates marks the min 3 as FAIL |
| voice_qa | 50 pass, 23 warn, 4 flagged | 74 pass, 11 warn, 4 flagged |
| Naturalness, UTMOS (narrator mean / child lines) | 3.9 / 2.7 | 3.3 / 1.9-2.3 |
| Every second viewed | yes, no faults left | yes, no faults |

Flagged voice lines were checked one by one: words complete and endings clean; EN L15, L38, L41, L48 have uneven pace. The "black" flag (EN 2:32, HI 2:48) is the
deliberate dark beat on "he expects darkness". No person has listened to it yet: only transcripts and measurements.

## Fixed at the end
- **Opening too still** (retention 0.08): the camera now pulls back from the temple while the land sinks, and is already moving on frame 0 (first cam key has a negative time).
- **Child voice in a stone hall**: `bench/longform/assemble.py` defaults to the "hall" echo for any non-narrator. Set `"space"` in every scene file (`forest` = open air here). UTMOS on the child lines went 1.3 -> 2.7 (EN), 1.9-2.3 (HI).
- **Effects over the voice**: `mix_long.py` ducks effects to ~11 dB under speech. **English numbers** used Indian commas in the scribe shot. **Crash** in the laugh shot (negative index).
- Run the retention gate and UTMOS straight after the first section renders, not at the very end; both found real faults this time.

## Posted
Fri 25 Dec 2026 by the owner: English https://www.youtube.com/watch?v=rVHivibGNuM · Hindi https://www.youtube.com/watch?v=UhfXRBO24lU ("जिया" kept). Snapshots due at 48 h / 7 d / 28 d.
