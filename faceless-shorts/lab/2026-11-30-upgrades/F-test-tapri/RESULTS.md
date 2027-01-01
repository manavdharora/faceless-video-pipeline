# Tapri A/B: ep10 Bigg Boss, YouTube cut, 0-15 s (1 Dec 2026)

Same voice (data/narration.wav), same word timings (data/words.json, lines.json), same script. Baseline = the delivered
`tapri-ep10-biggboss/renders/deliver/ep10-BiggBoss-YOUTUBE-v3.mp4` cut to 0-15 s and re-encoded (renders/baseline_0-15.mp4).
Upgrade = this copy with DECISION.md items 1, 2, 4, 7, 8 (renders/upgrade_0-15.mp4). Blind sheets: review/X.jpg, review/Y.jpg
(key only in review/KEY.txt). The original project, tapri-v2-test, faceless-shorts/tools and claude/ were not edited.

## Measurements (same tools, both files)
| Metric | Baseline | Upgrade | Note |
|---|---|---|---|
| retention_gate: speech starts | 0.0 s PASS | 0.0 s PASS | |
| retention_gate: motion first 3 s (>= 0.25) | 0.36 PASS | 0.33 PASS | first upgrade render failed at 0.24 (smooth board barely registers); fixed by opening inside the real teaser and pulling back |
| retention_gate: motion overall (>= 0.30) | 0.43 PASS | 0.38 PASS | baseline gets motion from drifting smoke + floating icons |
| retention_gate result | PASS (4 warn) | PASS (4 warn) | same 4 WARNs (cut detector sees one 15 s shot in both: camera-led engine) |
| frame_lint violet (> 15 % of frame) | 15/15 s, median 0.355 | 0/15 s, median 0.002 | |
| frame_lint halo / neon glow | 4/15 s (9-12 s) | 0/15 s (max 0.003) | 2 quarks beats use normal blending (matte chalk dust) |
| frame_lint cream / banding | 0 / 0 | 0 / 0 | |
| frame_lint centred | 9/15, x-spread 0.025 | 11/15, x-spread 0.043 | upgrade still mostly centred (TV, phones); more varied weight |
| frame_lint palette (5-bit colours, 90 %) | median 672 | median 368 | one accent, fewer colours |
| frame_lint permanent chrome | 0.3 % (REC/HUD rows) | 0.3 % (series handle + counter edge) | |
| frame_lint holds / repeats | 0 / 0 | 0 / 0 | |
| sound_lint (tools/sound_lint.py, 0-15 s) peak error | mean 3.7, max 5.8 frames late | 0.0 / 0.0 frames | baseline read with whoosh_cue_lead 0.05 (its whooshes sat 0.05 s before the cut) |
| sound_lint whoosh-like per 30 s (<= 2) | 12.0 | 2.0 | 1 whoosh in 15 s (the whip-pan) |
| sound_lint repeats < 1.5 s / impacts / SFX | 3 / 3 / 10 | 0 / 2 / 8 | |
| sound_lint full film 0-110 s | 6.3 whoosh/30 s, 103 repeat pairs, 73 SFX | 1.6 whoosh/30 s, 0 repeats, 35 SFX | mix.py budget gate dropped 36 cues (data/cues_mixed.json) |
| Loudness (ebur128) segment | -13.9 LUFS, TP -3.2 dBFS, LRA 1.3 | -13.8 LUFS, TP -2.6 dBFS, LRA 1.3 | full mix -14.0 LUFS, TP -2.0 (copy's mix.py now gains to -14) |
| Render 0-15 s (capture.mjs, 1 worker, shared 4-CPU box, load 2-3.5) | 546 s (original project re-render) | 554-575 s (3 runs) | +2-5 %: quarks replay only in its 2 windows; swiftshader WebGL dominates |
| quarks seek determinism | n/a | byte-identical JPEGs at 5.3 s and 10.0 s, 2 fresh browser sessions, seek orders [5.3,10] vs [12,10,2,5.3] | scratch/quarks_check.sh |
| AI-look checklist (GATE.md C ids, builder's own count, NOT blind) | R1 R2 R4 R5 R6 R7 R8 + FLOOR F1 (6.58 CR slab under the cam tag 3-5 s) = 8 | R7 = 1, FLOOR 0 | blind review of X/Y still to do |

## What changed (files in this copy)
- #8 re-skin: src/look.js (new: palette tokens, chalk text + write-on, board/tin/steel textures, light video-stats card, reels UI with drawn
  icons); src/world.js (tin wall, chalkboard in a wooden frame per scene, tube light, steel counter + chai glasses; nebula, synthwave grid,
  blue dust and floating icon tiles off; warm lights; bloom 0.8 -> 0.12 x; scanlines off); src/scenes10.js (steel TV bezels, credit printed
  inside the screen, real teaser numbers 6,58,02,268 on a product card, chalk "20 saal purana show" and "clip-worthy moments", ONE stamp
  "Viral kaise?" on the TV glass, emoji removed, labels arrive with their bars); src/cam.js (painted tin signs, warm bulbs, no purple fog);
  src/main.js (no REC dot / timecode / progress / tag pill; small handle only); index.html (Kalam chalk heading written on, shown ~3 s,
  steel cam frame, tag "Tapri"). Accent = brand kulhad #C8673A. Fonts: Kalam (OFL, @fontsource/kalam 5.3.0) added.
- three.quarks 0.16.0 (MIT) vendored ESM in vendor/quarks/ + import map; src/fx.js seeded replay per seek (D-media recipe). 2 beats:
  chalk dust as "20 saal purana show" finishes (4.93 s) and as "clip-worthy moments" finishes (9.69 s).
- GSAP 3.12.5 -> 3.15.1 (npm gsap, Standard no-charge licence) + CustomEase registered (not needed in the end; SplitText not used: the
  chalk write-on is a clip-path reveal). 3.15 skips zero-time sets on a paused seek to exactly 0 -> main.js seeks max(t, 1e-4).
- #1 captions: src/captions.js colour only (no scale), key words in the accent, underline grows inside the word's own width.
- #2 SFX: tools/mix.py places each SFX by its 20 ms RMS peak (impacts on the event, whoosh peak 2.5 frames before the cut, riser ends on
  cue), budget gate (same SFX < 1.5 s, > 2 whoosh-like per rolling 30 s), writes data/cues_mixed.json, then one gain to -14 LUFS.
  tools/sound_lint.py = lab lint extended to read the placement. Timeline cues now sit on the picture event (cut / contact frame).
- #7 music: tools/fit_music.mjs (lab copy, path fixed). The arranger always keeps the track's own opening (quiet intro, energy 0.04),
  so the source was trimmed at its main drop downbeat (21.989 s -> audio/hype_from_drop.wav) and arranged for 88.73 s (to the outro
  song): opening bars 0-15, 1 bar-aligned join at 42.94 s (D -> Dm, smooth 0.89), the track's own ending at 88.47 s. On the 15 s
  segment alone the arranger cannot run ("no arrangement keeps the track's opening, a stable join and an ending within this film
  length" -> straight cut), so the bed is fitted to the full cut and the segment is its first 15 s. Cuts were NOT snapped to beats
  (6.65 s and 12.36 s are 0.30 / 0.27 s off the grid) because timings had to stay with the voice.
- #4 shot direction: src/timeline.js, one camera line per shot (A1-A4, R1-R3, C1); moves into a cut ease in, moves out ease out (peak
  speed on the cut); A->R whip-pan continues the camera's own move, R->C pushes through the phone's reel into the TV playing the same moment.

## Not done / caveats
- Only scenes A, R, C (0-15 s) were re-skinned; later scenes still carry the old neon look on the new set.
- Upgrade still centred most of the time (frame_lint 11/15); the hook's card can pass behind the cam window for ~0.2 s while it drops.
- Checklist counts above are mine (I built it); the blind fresh-context review of X/Y is still owed.
