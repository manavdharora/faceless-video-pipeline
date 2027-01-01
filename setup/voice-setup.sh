#!/usr/bin/env bash
# CPU voice engine + models + Gemini CLI for a fresh cloud machine (23 Dec 2026). Run after setup/cloud-setup.sh; safe to re-run.
# Kept separate so the environment's start-up script stays quick (this one downloads about 6.6 GB).
#   ~/voxenv         VoxCPM2 on CPU, used by <project>/tools/voice_local.py when Kaggle's GPU slots are full
#   ~/.local/bin/agy Antigravity CLI for tools/hindi_review.py (sign in once with: agy)
set -e
command -v uv >/dev/null || python3 -m pip install -q uv
if ! "$HOME/voxenv/bin/python" -c "import torch, torchaudio, voxcpm" 2>/dev/null; then
  [ -d "$HOME/voxenv" ] || uv venv -q -p 3.11 "$HOME/voxenv"
  VIRTUAL_ENV="$HOME/voxenv" uv pip install -q torch==2.11.0 torchaudio==2.11.0 "voxcpm==2.0.3" soundfile scipy
fi
"$HOME/voxenv/bin/python" - <<'PY'
from huggingface_hub import snapshot_download
for r in ['openbmb/VoxCPM2', 'mobiuslabsgmbh/faster-whisper-large-v3-turbo', 'Systran/faster-whisper-small']:
    snapshot_download(r); print('model ok:', r)
PY
if [ ! -x "$HOME/.local/bin/agy" ]; then                 # the installer checks the download's sha512 itself
  T=$(mktemp -d); curl -fsSL -o "$T/install.sh" https://antigravity.google/cli/install.sh && bash "$T/install.sh" >/dev/null; rm -rf "$T"
fi
"$HOME/.local/bin/agy" --version
echo "voice setup done"
