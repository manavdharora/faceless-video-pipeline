# Evaluator C (engines) — summary of the agent's report, 30 Nov 2026
Render speed (10 s, 1080x1920, this 4-CPU box): ours 4.8 fps; cinecode 4.4-4.9 fps; hyperframes ~7 fps on a trivial DOM scene (screenshot mode).
No engine is faster or better-looking => no engine switch. Ours leads on voice QA, Hindi gates, retention gate, word-timed cuts.
- cinecode (MIT): TRIAL, borrow rules (camera line per shot, beat types, cut seams, transitions with a cause, sound budget) + scene_check.py action as WARN.
- huashu-motion (MIT): ADOPT the music arranger (fit_music.mjs): bar-aligned joins, the track's own ending on the CTA, beat map for cut snapping.
- GSAP: ADOPT small: upgrade Tapri vendor 3.12.5 -> 3.15 (all plugins now free under the Standard licence).
- Manim (MIT): TRIAL for Tapri DSA inserts only (5.1 s scene in 6.5 s; needs libpango + 410 MB venv; huashu t1_3b1b.js grammar is a canvas alternative).
- SKIP: hyperframes as engine (Pro features paid, telemetry unless DO_NOT_TRACK=1, churn; keep its motion.md tells), Remotion (+skills),
  EffectCraft (alpha), Lottie (stale), Blender MCP (GUI + CPU renders), ComfyUI (no GPU; AI-look; deity rules). three.js: keep.
Measured (sound_lint.py): mix.py places SFX by file START, so peaks land late (Day 6: whoosh +27 frames, slam +9, sparkle +22, swell +74);
budgets over (Day 6 5.1 whooshes/30 s vs 2; ep10 6.3 whooshes/30 s, 13 impacts, 32 same-sound repeats within 1.5 s).
Top 3: (1) peak-aligned SFX + sound budget gate (~3 h); (2) music fitted to the cut (huashu arranger; Itihas: frame-integer tempo, cuts on beats) (~3-4 h);
(3) shot direction rules in the scene-agent prompt + scene_check WARN (~2-3 h).
Note: the agent apt-installed libpango1.0-dev for the Manim test (system package, outside the lab dir).
