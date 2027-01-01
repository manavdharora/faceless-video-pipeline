# Evaluator A (styles) — summary of the agent's report, 30 Nov 2026
Prototype proto-ahalya/: 4.6 s 1080x1920 Canvas2D scene (Ahalya rises, the brothers take her feet; deities as light silhouettes only), huashu libs
unchanged inside our OP contract + capture.mjs. ?style=patta | madhubani. 73 / 110 ms per frame; out-of-order re-render PSNR 75 dB (frame-exact).
First-3-s motion 0.21 / 0.14 (needs an opening camera push to pass 0.25); overall 0.35 / 0.31. Main session pick: Pattachitra (Madhubani washes the light figures out).
- huashu-art-motion (MIT): ADOPT libs + recipe cards (no Indian style ships; we compose our own; avoid ctx.filter-heavy parts; re-compose 9:16).
- anidoodle (Apache-2.0, keep NOTICE): TRIAL strong: "made in the order of the medium" films, deterministic, 11-15 ms/frame, least AI-looking.
- papercraft (MIT): TRIAL for Tapri; 4.6 s/frame on CPU (Kaggle GPU needed); time steps forward only.
- mg-styles-15 (MIT): TRIAL for Tapri (05-cel-boil line boil, frame-exact 67 ms/frame).
- line-art-animation: SKIP (only forward-stepped). code-animation-prompts: SKIP (reference; custom licence). WebGL-Fluid: SKIP (not deterministic).
Note: five repos were cloned to /dev/shm (RAM disk) during the disk-full spell; the huashu libs needed are copied here (vendor/, with LICENSE).
