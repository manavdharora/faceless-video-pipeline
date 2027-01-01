# Faceless video pipeline: Itihas Untold + Tech ki Tapri

This repo is the code for two faceless channels, moved off the original Windows PC (24 Nov 2026) so it can be driven from an
iPad through Claude Code on the web (a Linux cloud machine) with Kaggle for GPU work. Read these first:

1. `docs/How-we-make-videos-handbook.pdf` is the full handbook: channels and rules, resources/repos, the pipeline, all workflows,
   QA gates, delivery, lessons. A text copy of the key points is in `claude/memory/` (the original assistant memory notes; start
   with `claude/memory/MEMORY.md`).
2. `MIGRATION-IPAD.md` explains how the pieces run now (cloud + Kaggle + iPad) and what still points at Windows paths.
3. `setup/cloud-setup.sh` installs the tools on a fresh Linux machine; `setup/install-credentials.sh` writes the API tokens from
   environment variables.

## Layout
- `faceless-shorts/` : projects (one folder per episode) and shared code
  - `_itihas-epic/` Itihas Short template (2D rig, cast, sets) · `itihas-d04-urmila/` latest Short
  - `itihas-long02-indrajit/` latest long-form (STATUS.md = full build log) · `itihas-long01-sita-haran/` long-form #1
  - `tapri-v2-test/` Tech ki Tapri v2 engine template · `tapri-ep07-ram/` (voice tools live here) · `tapri-ep08-views/` unfinished reel
  - `tools/` shared (to_drive.py, retention_gate.py, scout.py) · `studio/` local Content Studio · `research/` playbooks and briefs
  - `brand/`, `tapri-brand/` brand art, fonts, beds
- `kaggle/` : every Kaggle kernel / dataset definition (render.py + kernel-metadata.json). Push with `kaggle kernels push -p kaggle/<name>`.
- `bench/` : voice assembly and take-picking scripts that lived outside the projects.
- `claude/skills/` : the Claude skills the pipeline uses (bang-motion, faceless-shorts). Install into `~/.claude/skills/`.
- `claude/memory/` : the assistant's saved notes (rules, decisions, user feedback). Treat them as background context.
- `tools-windows/gemini.ps1` : the Gemini (Antigravity CLI) wrapper used on Windows.

## Standing rules (from the owner)
- The owner is on UK time; posting windows are planned in IST. Always label times with a zone.
- Never print, commit or paste secrets. Credentials live outside the repo (see `setup/install-credentials.sh`).
- Confirm before anything outward-facing (posting, public repos). Free / local tools unless the owner approves paid ones.
- Itihas: Valmiki-sourced, other versions labelled, two sources per claim, deities only in light form (no drawn deity faces),
  no film footage in the animation.
- Tapri: official sources only, Hinglish "tum" register, end on a question, comment-keyword CTA, a "coding ka soundtrack"
  outro with a short real clip of the song of the day (warn once about Content ID).
- Hindi is written natively (kya for yes/no questions, no translated fragments); run `tools/hindi_lint.py` and
  `tools/hindi_review.py` before voicing.
- QA standard: look at every scene at ~1 s spacing in every language before calling a video done; run the retention gate.
- Plan compute up front: GPU work on Kaggle (max 2 sessions), never stack heavy jobs.
