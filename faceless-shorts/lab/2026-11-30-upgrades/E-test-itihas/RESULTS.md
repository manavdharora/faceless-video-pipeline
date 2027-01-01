# A/B test: Itihas Day 6 ENGLISH, 0-15 s: baseline vs upgrades 1-6 (+ Itihas tempo note of 7)

Run on 1 Dec 2026 (lab, 4-CPU box shared with the Tapri test agent). The script, voice, timings and narration are the same in both
(en/data/narration.wav, words.json and lines.json are copied unchanged from itihas-d06-ahalya). Baseline = 0-15 s cut from
itihas-d06-ahalya/renders/d06-ENGLISH.mp4 and re-encoded. Upgraded = this copy rendered with tools/capture.mjs (`LANG_KEY=en QS="&v=clip"`).

## Measurements (same tools on both clips)
| Metric (tool) | Baseline 0-15 s | Upgraded 0-15 s | Note |
|---|---|---|---|
| Motion, first 3 s (faceless-shorts/tools/retention_gate.py; target >= 0.25) | 0.30 | **0.31** | hook unchanged; the header leaving adds a little |
| Motion overall (retention_gate, 0-15 s; target >= 0.30) | 0.51 | 0.47 | flat colour fields change fewer pixels than the haze + rays |
| Retention gate result | PASS (0 fail, 4 warn) | PASS (0 fail, 4 warn) | same 4 WARNs (they come from the 15 s cut and the hook) |
| camLint worst per shot, px/frame @30 fps / zoom %/frame (OP.camLint; limit 60 / 4.5) | s1 4.4/2.75 · s1b 37.0/3.42 · s2 13.4/0.88 | s1 4.4/2.75 · s1b 28.4/1.50 · s2a 24.6/0.91 · s2b 18.8/1.00 | all OK; s2a is the planned fast pan into the cut |
| frame_lint (B-taste) halo/glow, 1 fps | 1/15 (8 s) | **0/15** | the light figures had to lose their gold outline to get to 0 (black ink now) |
| frame_lint cream "named look" | 8/15 (7-14 s), median 0.43 | **0/15**, median 0.02 | |
| frame_lint violet / neon | 0 / 0 | 0 / 0 | |
| frame_lint centred (whole frame) | 11/15, x-spread 0.031 | 14/15, x-spread 0.021 | artifact: the symmetric motif border dominates the edge energy |
| frame_lint centred (panel interior crop, same crop both) | 12/15, x-spread 0.032 | 11/15, **x-spread 0.065** | upgraded 10-14 s is a two-shot (Gautama left, Ahalya right), not one centred figure |
| frame_lint permanent chrome | 2.9% (title plaque) | **0.2%** | header plaque only 0-3 s |
| frame_lint banding (experimental) | 0/15 | 7/15 | artifact: only ~15 smooth blocks per frame qualify (flat fills); the cloth is textured |
| frame_lint palette (5-bit colours, median) | 188 | 230 | |
| frame_lint holds / repeats | 0 / 0 | 0 / 0 | |
| Stamps in the segment (source) | 2 ("VALMIKI?", "REVERSED!") | **1** ("VALMIKI?", in the hook) | |
| Glow/ambient layers in 6-15 s (source) | rays + 2 glows + smoke vortex + 80 petals + ash motes | 0 | |
| SFX peaks late (C-engines/sound_lint.py, 0-15 s cues) | 7 late: swell +74 fr, slam +9 ×2, whoosh +27 ×2, sparkle +22, waves +36 | 5 listed, but see the next row | the lint assumes each file STARTS on its cue (the old mix.py), so it prints each file's internal peak offset |
| SFX peak vs cue, as actually mixed (data/cues_placed.json from the new mix.py) | as above (start placement) | **0 frames on every cue**; whooshes −2.5 fr by design | impacts on the contact frame, swell/riser climax on the cue |
| Whoosh-like per 30 s (sound_lint) | whole video 5.1 (0-15 s: 2 in 15 s) | whole video **1.9** (0-15 s: 1, the scroll cut) | budget <= 2 |
| Risers per 30 s / impacts / same SFX within 1.5 s (sound_lint, whole video) | 1.3 / 7 / 5 repeats | 0.6 / 6 / **0** | |
| Loudness (ffmpeg ebur128 on the clip) | −13.9 LUFS, LRA 1.2 LU, peak −1.4 dBFS | −13.9 LUFS, LRA 1.2 LU, peak −1.4 dBFS | both from mix.py's −14 LUFS pass |
| Render time, 450 frames 1080x1920 (capture.mjs video, same box, 1 worker) | 57 s (7.9 fps) | 69 s (6.5 fps) | +21%: per-frame brush strokes (huashu PAINT.brush); earlier runs 66-73 s under load |

Blind sheets: review/X.jpg and review/Y.jpg (0.5 s spacing, 0.0-14.5 s, 6 columns, timestamps only). Key: review/KEY.txt only.

## What changed (all in this copy; the original project, the templates, faceless-shorts/tools and claude/ are untouched)
1. Captions (src/captions.js): the active word changes colour only, no scale; gap 0.32 em; stroke 9 px; no shadowBlur. maxW 900 (shots.js `cap`) keeps captions inside the painted panel.
2. SFX by peak + budget (tools/mix.py): each SFX is placed by its RMS peak (impacts on the cue, whooshes peak 2.5 frames early, riser/swell climax on the cue
   with the tail faded, beds by start; per-cue `align`/`lead` override). The budget gate runs first (<= 2 whoosh-like per 30 s, <= 1 riser per 30 s,
   no same SFX within 1.5 s, `prio` wins), writes the kept cues back to en/data/cues.json and logs placement in en/data/cues_placed.json. Segment cues
   were re-chosen in src/shots.js: the swell builds into the freeze, slam on the freeze flash, a pop as the TV collapses to its line, sparkle on the
   hands-on-feet frame, ONE whoosh for the scroll cut, a thud as Gautama's finger lands. The REVERSED stamp slam is gone.
   Tempo (#7): bed_a.mp3 measured at 150.0 BPM = exactly 12 frames per beat; `music_start` 1.183 s in en/script.json puts beats on the TV collapse
   (6.16 s), on the scroll cut's fastest frame (8.96 s) and a downbeat on "curses" (10.96 s, the s2a to s2b cut).
4. Shot direction (src/shots.js): a written camera line per shot; keys straddle each cut so it falls on the fastest frame, in the same direction
   (s1b tilts down onto the feet and the cloth scrolls on down; s2a pans right with the pointing arm and s2b opens mid-pan right). Transitions are
   caused by the picture: the TV switching off (kept) and the patta scrolling to its next panel (new `scroll` in src/main.js); s2a to s2b is a hard
   cut on the curse. camLint: OK on all shots.
5. Tells (src/shots.js, src/patta.js): header plaque fades out at 2.6-3.05 s; the series tag is a small untracked sentence-case line; one stamp;
   no petals, rays, glows or motes; the deities are flat light silhouettes with a designed halo disc (flat ring, incised rays, carved dots) and a black
   ink outline, no face; off-centre framing (Ahalya on the right third, the brothers enter from the left; Gautama on the left third with room ahead).
6. Look (src/patta.js new, vendor/huashu + LICENSE copied, index.html loads them): s1b (the reversal) and s2a/s2b (the curse) are redrawn as
   Pattachitra panels: red primed cloth and weave, a travelling lotus-petal border band, ink lines that write themselves in the painter's order,
   colour floods rising from the feet, Ahalya from the prototype, a new Gautama (sage: beard, jata, rudraksha, kamandal, saffron dhoti), the curse as
   one red brush line, sun and moon crossing for "thousands of years", wind curls on "air", her colour draining from the feet up, ash, then her line
   fading on "unseen" (16.8-17.6 s). The TV hook (clip, PAUSE, VALMIKI? stamp, crack, switch-off) is unchanged.

## Not done / caveats
- No new opening camera move was added: the hook is kept as it is, and its existing pull-out already gives 0.31 (>= 0.25).
- sound_lint.py was not modified: its "late peaks" list cannot see peak placement (it assumes start placement), so placed peaks are reported from
  cues_placed.json. Its budget and repeats lines do reflect the gate.
- Scenes 3-7 (18.8 s on) still use the baseline art. The budget gate thinned their cues too (it runs over the whole video).
- Hindi: it boots and its captions are fine (only EN was rendered). In HI, s2a is 3.6 s long and its last second shows half of Ahalya at the right edge:
  re-key the HI camera before any HI render.
- frame_lint "centred" and "band" rise for format reasons (the symmetric border, flat fills), not because of composition or banding (see the rows above).
