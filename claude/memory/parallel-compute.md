---
name: parallel-compute
description: "User wants heavy jobs split across the local GPU, the CPU and Kaggle in parallel, never everything on the CPU; how to do each"
metadata:
  node_type: memory
  type: feedback
  originSessionId: b9fd3723-75f6-479b-ac93-0b83cc93489f
  modified: 2026-11-20T23:11:49.778Z
---

On 2026-11-20, during the Indrajit long-form night build, the user said twice: "the cpu is running on full and the gpu is 0, why aren't we using both", then "save this in the memory to run task parallely to save time and the laptop performance".

**Why:** the CPU sat at 97% while the GTX 1650 was idle, and everything slowed down. That covered Whisper take-picking on CPU (about 1.5 min per line), pyworld analysis and the Chrome render all at once. It cost about an hour, and the laptop became hard to use.

**How to apply:**
- **Plan the compute before starting.** For each heavy step, decide where it runs: local GPU, local CPU or Kaggle. Don't stack two CPU-heavy jobs at the same time.
- **Local GPU (GTX 1650, 4 GB): Whisper.**
  - faster-whisper on CUDA works in `~/.faceless-shorts/venv` once torch's CUDA DLLs are on PATH: `export PATH="/e/ai/envs/voxcpm/Lib/site-packages/torch/lib:$PATH"`.
  - Use `device='cuda', compute_type='int8_float16'`.
  - In the long-form project, `pick_takes.py` reads the `WHISPER_DEVICE=cuda` env var.
  - Run one Whisper model on the GPU at a time.
- **Local GPU: Chrome renders.** Always pass `HIGH_GPU=1` (the `--force_high_performance_gpu` flag in `capture.mjs`). Without it, Chrome uses the Intel iGPU.
- **Kaggle in parallel.**
  - At most 2 GPU sessions at once ("Maximum batch GPU session count of 2"). Queue the rest with a watcher script that pushes as slots free.
  - A kernel can read another kernel's output via `kernel_sources`, so takes never need re-uploading.
  - Whisper on the Kaggle image failed: `libcublas.so.12` missing, and PyAV's `av.open` rejects `metadata_errors`. Prefer the local GPU for Whisper.
  - For frame rendering on Kaggle (Node + Chrome for Testing + the project as a private dataset), the test kernel is `YOUR_KAGGLE_USERNAME/itihas-long2-render`.
- Tell the user up front what runs where, so they don't have to ask.

Related: [[faceless-shorts-setup]], [[drive-handoff]], [[itihas-epic-kit]].

**Kaggle queues and rules (25 Dec 2026, staff post kaggle.com/product-feedback/766456, 9 Dec):** demand doubled, so GPU jobs can sit in "Queued" for a long time; that is normal, not a stuck
job. P100 is retired (requests fall back to T4). Do NOT delete and re-push a queued job: it goes to the back of the queue. The post also says activity unrelated to ML / data science (it names
image generation services and compute farming) may be stopped or lead to account action, so do not render video on Kaggle; render on the cloud machine. AI voice jobs there are a grey area: owner to decide.
Read forum posts with `kaggle forums topics show <id>` (the web page is an empty shell without a browser).
