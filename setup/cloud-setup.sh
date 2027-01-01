#!/usr/bin/env bash
# Fresh Linux (Ubuntu/Debian) setup for the faceless pipeline: ffmpeg, Chromium + libraries for headless capture, Node 22,
# Python tools, Kaggle CLI, Earshot (SFX), rclone (Google Drive handoff). Safe to re-run.
set -e
SUDO=$(command -v sudo || true)
$SUDO apt-get update -qq
for pk in ffmpeg git curl unzip fonts-noto fonts-noto-extra libnss3 libatk1.0-0 libatk-bridge2.0-0 libgbm1 libxkbcommon0 libxcomposite1 \
          libxdamage1 libxrandr2 libxfixes3 libasound2 libpango-1.0-0 libcairo2 libcups2 libdrm2 libxshmfence1 libgtk-3-0 chromium; do
  $SUDO apt-get install -y -qq $pk >/dev/null 2>&1 || $SUDO apt-get install -y -qq ${pk}t64 >/dev/null 2>&1 || echo "skip $pk"
done
# Node 22 (capture.mjs, studio)
if ! command -v node >/dev/null || [ "$(node -v | cut -c2- | cut -d. -f1)" -lt 22 ]; then
  curl -fsSL https://nodejs.org/dist/v22.11.0/node-v22.11.0-linux-x64.tar.xz | tar xJ -C "$HOME" && export PATH="$HOME/node-v22.11.0-linux-x64/bin:$PATH"
  echo 'export PATH="$HOME/node-v22.11.0-linux-x64/bin:$PATH"' >> "$HOME/.bashrc"
fi
# Chrome for capture.mjs: Claude Code cloud's preinstalled Chromium, else system chromium, else Chrome for Testing
PW=$(ls -d /opt/pw-browsers/chromium-*/chrome-linux64/chrome 2>/dev/null | sort -V | tail -1)
if [ -n "$PW" ]; then CH=$PW
elif command -v chromium >/dev/null && chromium --version >/dev/null 2>&1; then CH=$(command -v chromium); else
  U=$(curl -s https://googlechromelabs.github.io/chrome-for-testing/last-known-good-versions-with-downloads.json | python3 -c "import json,sys;d=json.load(sys.stdin);print([x['url'] for x in d['channels']['Stable']['downloads']['chrome'] if x['platform']=='linux64'][0])")
  curl -sL -o /tmp/chrome.zip "$U" && unzip -q -o /tmp/chrome.zip -d "$HOME" && CH="$HOME/chrome-linux64/chrome"
fi
grep -q "^export CHROME=" "$HOME/.bashrc" 2>/dev/null && sed -i "/^export CHROME=/d" "$HOME/.bashrc"
echo "export CHROME=$CH" >> "$HOME/.bashrc"; export CHROME=$CH
# Python
python3 -m pip install -q --upgrade pip 2>/dev/null || true   # a distro-managed pip cannot upgrade itself; fine
python3 -m pip install -q numpy scipy soundfile pyworld faster-whisper kaggle pillow reportlab pypdfium2 yt-dlp librosa
python3 -m pip install -q "git+https://github.com/Leonxlnx/earshot.git" || echo "earshot: install manually if needed"
# Kaggle CLI wrapper: works with the token saved as a network secret on api.kaggle.com (no token on this machine)
mkdir -p "$HOME/.local/bin" && install -m755 "$(dirname "$0")/kaggle-cloud.py" "$HOME/.local/bin/kaggle"; export PATH="$HOME/.local/bin:$PATH"; hash -r
# rclone for Google Drive
command -v rclone >/dev/null || $SUDO apt-get install -y -qq rclone >/dev/null 2>&1 || curl -s https://rclone.org/install.sh | $SUDO bash
# Claude skills used by the pipeline
mkdir -p "$HOME/.claude/skills" && cp -r "$(dirname "$0")/../claude/skills/"* "$HOME/.claude/skills/" 2>/dev/null || true
mkdir -p "$HOME/ai"
# QA gates from the handbook (26 Nov 2026: the cloud runs had skipped them). Repos by git clone: github archive URLs are
# blocked by the cloud proxy, release downloads and Hugging Face are allowed.
AI=$HOME/ai; mkdir -p "$AI"
[ -d $HOME/ai/motionmaxxing ] || GIT_LFS_SKIP_SMUDGE=1 git clone -q --depth 1 https://github.com/Tejashmakwana/motionmaxxing $HOME/ai/motionmaxxing   # look.py
[ -d "$AI/speechmos" ] || git clone -q --depth 1 --branch v1.2.0 https://github.com/tarepan/SpeechMOS "$AI/speechmos"   # UTMOS (tools/utmos.py)
[ -d "$AI/indicmos" ] || git clone -q --depth 1 https://github.com/bloodraven66/IndicMOS "$AI/indicmos"               # IndicMOS (tools/indicmos.py)
# MOS env: s3prl 0.4.4 needs Python 3.10 (dataclass defaults) and torch <= 2.4 (torchaudio.set_audio_backend); kept apart
# from the main Python so it cannot downgrade setuptools/torch there (that broke pyworld once).
# narrator refs for the speaker-consistency gate (tools/speaker_sim.py): Kaggle dataset voice-refs (needs the Kaggle token)
[ -f "$AI/voicerefs/narrator_hi.wav" ] || kaggle datasets download YOUR_KAGGLE_USERNAME/voice-refs -p "$AI/voicerefs" --unzip -q 2>/dev/null || true
if [ ! -x "$AI/envs/indicmos/bin/python" ]; then
  command -v uv >/dev/null || python3 -m pip install -q uv
  uv python install 3.10 >/dev/null && uv venv -q -p 3.10 "$AI/envs/indicmos" && \
  VIRTUAL_ENV="$AI/envs/indicmos" uv pip install -q "torch==2.4.1" "torchaudio==2.4.1" "s3prl==0.4.4" soundfile scipy huggingface_hub tqdm "numpy<2" && VIRTUAL_ENV="$AI/envs/indicmos" uv pip install -q --no-deps speechbrain==1.1.2 && VIRTUAL_ENV="$AI/envs/indicmos" uv pip install -q hyperpyyaml "ruamel.yaml==0.18.6" sentencepiece "joblib==1.4.2" requests
fi
# Node fetch (Studio: YouTube / Instagram APIs) must go through the cloud HTTPS proxy
grep -q NODE_USE_ENV_PROXY "$HOME/.bashrc" 2>/dev/null || echo "export NODE_USE_ENV_PROXY=1" >> "$HOME/.bashrc"
echo "setup done. CHROME=$CHROME. Next: bash setup/install-credentials.sh (needs the env vars, see MIGRATION-IPAD.md)"
