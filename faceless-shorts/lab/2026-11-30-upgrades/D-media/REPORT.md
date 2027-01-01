# Evaluator D (media) — summary of the agent's report, 30 Nov 2026
- Real-ESRGAN (BSD-3): SKIP for now. Our 632x480 TV clip shows at ~native size (CRT 640 px wide in 1080) with scanlines; upscaling adds little
  (checked crop_tv05_sage: x4plus ~ bicubic + sharpening; faces ~15 px go waxy). CPU: general-x4v3 5-11 s/frame (clip 15-20 min), x4plus 86-96 s/frame.
  Keep a Kaggle recipe (general-x4v3, denoise ~0.5) only if a clip ever goes full-screen. ncnn-vulkan can't run here (no Vulkan ICD).
- rembg (MIT): SKIP. Cutouts of 1987 footage are messy/incomplete and look pasted; our rig already renders alpha; weakens the "TV version stays in the TV" framing.
- three.quarks (MIT): ADOPT for Tapri. Works with vendored three r161; no seed API, but a seeded-replay harness (rebuild + fixed 1/120 s steps per seek)
  gave byte-identical frames across 3 browsers and 3 seek orders. 2-170 ms per seek. Effort 4-6 h (fx.js helper + import map). Keep bursts short.
- sakuga-vfx (MIT): TRIAL, core effects only (burst, puff, shards, slash, ring, kira...), re-themed; deterministic with seed + pause + advance(1/60);
  forward-only clock (replay on backward seek); drop the katakana lettering.
Main-session note: evaluator B flags glow/particle spam as an AI-look tell, so quarks/sakuga must be budgeted (one effect per beat, few beats).
