# Long-form #2 (Indrajit) + Day 4 short: status (20 Nov 2026, ~23:15 UK)

Post on 21 Nov: the long-form EN and HI at 12:30 UK (18:00 IST), the short EN and HI at 14:00 UK. Related video = the long-form.

## Done
- **Research and scripts.**
  - Research: `research/sources.md` (verified), `research/editor_plan.md` (editor agent plan, adopted).
  - Scripts: `script_en.md` (v2, 1,049 words) and `script_hi.md` (native, lint + Gemini fixes applied); v1 kept as `*_v1.md`.
- **Voices (Kaggle).**
  - Long-form: `~/ai/bench/long2/{en,hi}/out/<lang>/seg_XX_t{0,1}.wav`, plus `seg_39/56_alt{0..2}` (EN designed voices) and `seg_45/65_alt*` (HI).
  - Short: `~/ai/bench/itihas_d04/{en,hi}/takes`.
- **Engine.**
  - `src/engine.js`: 2D stage on a CanvasTexture, plus bloom, grade, grain.
  - `src/main.js`: runner, OP API, `?thumb=1`.
  - `src/film.js`: about 50 shots anchored to phrases in EN and HI.
  - `src/art.js`, `src/hud.js` (burn dissolve, cards, stamps, scoreboard), `src/stage16.js` (portrait sets cropped to 16:9).
- **Cast additions:** jambavan (bear head), urmila, janaka, guha, trijata, indrajitS, vibhishanaS (shadow crowns); `props2d.garuda`.
- **Thumbnails:** `review/thumb_en/t1.00.jpg`, `review/thumb_hi/t1.00.jpg` (copy to `renders/` at 1280x720).
- **Metadata:**
  - Long-form: `tools/make_meta.py` → `meta.json`. Rerun after the real `lines_<lang>.json` exists, for the chapters.
  - Short: `itihas-d04-urmila/meta.json`.
- **SFX:** earshot bank in `audio/sfx/*.wav`; `tools/mix_long.py` mixes cues from `data/cues_<lang>.json`, plus hush beats, the switch to bed_c at the duel, and no music before "the condition…".
- **Short EN** rendered: `itihas-d04-urmila/renders/d04-urmila-en.mp4` (51.9 s).

## Remaining (in order)
1. **Picks:** `tools/pick_takes.py en|hi` on GPU (`WHISPER_DEVICE=cuda`, torch lib on PATH), writes `picked/<lang>`. Then `tools/alt_check.py <lang> <out_dir>` swaps in a designed voice if its CER is under 0.10.
2. **Pace:** `/e/ai/envs/demucs/Scripts/python.exe tools/pace_fix.py <lang>` → `paced/<lang>`.
3. **Assemble:** `assemble.py paced/<lang> data/narration_<lang>.wav --scene=data/scene_<lang>.json --lines-out=data/lines_<lang>.json`. Script: `~/ai/bench/longform/assemble.py`; env: demucs or voxcpm python.
4. **Cues:** `QS="&lang=<lang>" node tools/capture.mjs cues` → `data/cues_<lang>.json`.
5. **Mix:** `python tools/mix_long.py <lang>` (demucs env) → `renders/audio_<lang>.wav`.
6. **Check:** `capture.mjs check` and a contact sheet with the real timings (look for anchors).
7. **Render:** `HIGH_GPU=1 bash tools/render_long.sh <lang> renders/indrajit-<lang>.mp4` (100 s chunks, resumable; about 0.31 s/frame). Kaggle can render HI chunks in parallel if the `itihas-long2-render` test is fast. To do that, refresh the `itihas-long2-pkg` dataset with the final `lines_hi.json`.
8. **Short HI:** voice assembly in progress, then `LANG_KEY=hi HIGH_GPU=1 node tools/capture.mjs cues` → `tools/mix.py hi` → `video renders/d04-urmila-hi.mp4`.
9. **Gates:** `retention_gate.py` on both shorts and the long-form opening; motionmaxxing `look.py` gates on the renders (`~/ai/ref/vendor/motionmaxxing/scripts/look.py`).
10. **Deliver:** `make_meta.py`, SRTs, then `tools/to_drive.py itihas …`, and tell the user the posting order.

## Progress, 20 Nov ~23:40 UK
- Steps 1–6 done for EN and HI. Narration: EN 443.0 s, HI 449.1 s. Designed-voice alts used for the 6.85 quote and the oath. Mixes are in `renders/audio_<lang>.wav`. Scoreboard text-fit fixed.
- EN render: local, `renders/_chunks_en` (100 s chunks).
- HI render, split:
  - Kaggle `itihas-long2-render` does c08–c12 and `itihas-long2-render-b` does c13–c17. CHUNK=25, so chunk i covers [25i, 25i+25].
  - Local does c00–c07.
  - Then download the Kaggle `chunks/*.mp4` into `renders/_chunks_hi/` and run `CHUNK=25 bash tools/render_long.sh hi renders/indrajit-hi.mp4`. It skips existing chunks and muxes.
  - Check the joins. If concat copy glitches, re-encode.
- Done: SRTs (`tools/make_srt.py` → `renders/indrajit-<lang>.srt`), thumbnails `renders/indrajit-<lang>-thumb.jpg`, meta.json rerun.
- Short HI: render running (`itihas-d04-urmila/renders/d04-urmila-hi.mp4`).

## Progress, 21 Nov ~00:00 UK
- **Day 4 short:** done. The s1 opening camera passes the retention gate (0.37 / 0.38). Silent tails trimmed into `renders/d04-urmila-<lang>-final.mp4`. Copied to Drive at `Itihas Untold/2026-11-21 · Day 4 Urmila`.
- **Long-form opening:** h1 camera reworked (gate 0.32, was 0.14). `tools/queue_after_en.sh en` re-renders EN c00 after the first EN pass and remuxes.
- **HI long-form:**
  - Local c00–c07: `queue_after_en.sh hi`.
  - Then `tools/queue_hi_tail.sh` renders c17 downward; it races Kaggle on files, skipping any chunk already on disk.
  - The Kaggle watcher copies chunks into `renders/_chunks_hi` as each kernel ends.
  - Final step: `CHUNK=25 bash tools/render_long.sh hi renders/indrajit-hi.mp4`.
- **Drive for the long-form:** `python tools/to_drive.py itihas itihas-long02-indrajit "2026-11-21 · Long-form Indrajit" hindi=renders/indrajit-hi.mp4 english=renders/indrajit-en.mp4 thumb-hindi=renders/indrajit-hi-thumb.jpg thumb-english=renders/indrajit-en-thumb.jpg srt-hindi=renders/indrajit-hi.srt srt-english=renders/indrajit-en.srt`. to_drive now handles long-form meta and copies .jpg/.srt extras as they are.

## 21 Nov ~00:55 UK: QA pass and re-render
- The user caught buggy scenes. A full 1 s QA was done in EN and HI (review/qa/F*.jpg, H*.jpg). Fixed:
  - **Engine:** the flash shader (was a grey lift); deity glow toned down (epic.js aura/halo/radiance).
  - **Silhouettes:** no crown side wings, hanging bow or hair strands.
  - **film.js shots:** b1 orb position, b3/s2 bloom, b4 framing, r2 hold, r4 Garuda, u1 rope, c1 Hanuman carries the mountain, c2 map animates both trips, w3 multiplying leaves, h4 flash.
  - **HI:** conq anchor (the duel card was stuck from 0:55), kinetic text split per word for Devanagari (hud.js).
  - Memory: render-qa-standard.md.
- **Re-render:** CHUNK=25. Local renders EN and HI c00–c13, then c14–c17 (render_long.sh has a LAST=n option), then muxes renders/indrajit-<lang>.mp4. Kaggle v6/v3 also render c14–c17 as spares; they're copied into _chunks_* around 01:55 and are not needed.
- **Tomorrow (about 1 h, start by 10:30 UK):**
  1. If the render was stopped: `CHUNK=25 HIGH_GPU=1 bash tools/render_long.sh <lang> renders/indrajit-<lang>.mp4`. It resumes and muxes.
  2. `bash tools/qa_final.sh en` and `hi`. Look at review/final_<lang>/joins.jpg and sheet*.jpg; check video length = audio length and about -14 to -16 LUFS. If a join glitches (Kaggle spare chunks use a different x264), delete that chunk and rerun step 1.
  3. Drive (command above, "Drive for the long-form").
  4. Posting order: long-form 12:30 UK; Short 14:00 UK, Related video = long-form; pinned comments; card at "made a short about her"; end screen.
- The Day 4 short is unchanged (still in Drive). Optional: re-render it with the softer halo if the user wants (about 5 min).

## 21 Nov 10:35 UK: DELIVERED
- Final renders QA'd at 1 fps and every join; lengths = audio (443.0 / 449.1 s); -13.9 / -14.0 LUFS; zero decode errors.
- Drive: `Itihas Untold/2026-11-21 · Long-form Indrajit`: HINDI/ENGLISH mp4 (NVENC lighter copies, about 885 MB), thumbs, SRTs, captions + settings. Day 4 short is in its own folder.
- The overnight to_drive stalled (the PC slept). For big files, lighter copies now go through h264_nvenc (3 min for both).
- Left for the user: post the long-form at 12:30 UK, the short at 14:00 UK (Related video = long-form), then the info card and swapping in the real links.
