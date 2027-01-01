#!/usr/bin/env bash
# Everything needed to render: ffmpeg, Node 22, Chrome, Python packages.  bash setup/setup.sh [--qa] [--kaggle]
#   --qa      also the voice-quality models used by final_gates.py (about 3 GB)
#   --kaggle  also the Kaggle command line, for free GPU voice jobs
# Linux (Ubuntu/Debian) or Mac with Homebrew. Safe to run again.
set -e
QA=; KG=; for a in "$@"; do case $a in --qa) QA=1;; --kaggle) KG=1;; esac; done
cd "$(dirname "$0")/.."; SUDO=$([ "$(id -u)" = 0 ] || command -v sudo || true); have() { command -v "$1" >/dev/null 2>&1; }
RC="$HOME/.bashrc"; [ "$(uname)" = Darwin ] && RC="$HOME/.zshrc"; touch "$RC"
addrc() { grep -qxF "$1" "$RC" || echo "$1" >> "$RC"; }
if [ "$(uname)" = Darwin ]; then
  have brew || { echo "Install Homebrew first: https://brew.sh"; exit 1; }
  have ffmpeg || brew install ffmpeg; have node || brew install node; have python3 || brew install python
else
  NEED=; for p in ffmpeg git curl unzip xz-utils python3-pip python3-venv; do dpkg -s $p >/dev/null 2>&1 || NEED="$NEED $p"; done
  [ -z "$NEED" ] || { $SUDO apt-get update -qq || true; $SUDO apt-get install -y -qq $NEED; }
fi
if ! have node || [ "$(node -v | tr -d v | cut -d. -f1)" -lt 22 ]; then
  [ "$(uname)" = Linux ] || { echo "Node 22 or newer is needed: brew upgrade node"; exit 1; }
  A=$([ "$(uname -m)" = aarch64 ] && echo arm64 || echo x64); curl -fsSL "https://nodejs.org/dist/v22.11.0/node-v22.11.0-linux-$A.tar.xz" | tar xJ -C "$HOME"
  export PATH="$HOME/node-v22.11.0-linux-$A/bin:$PATH"; addrc "export PATH=\"\$HOME/node-v22.11.0-linux-$A/bin:\$PATH\""
fi
# Chrome: one that is already here, else Google's Chrome for Testing
CH=${CHROME:-}; [ -n "$CH" ] || CH=$(ls -d /opt/pw-browsers/chromium-*/chrome-linux*/chrome 2>/dev/null | sort -V | tail -1 || true)
[ -n "$CH" ] || for c in "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" "$(command -v google-chrome || true)" "$(command -v chromium || true)" "$HOME/chrome-linux64/chrome"; do [ -n "$c" ] && "$c" --version >/dev/null 2>&1 && { CH=$c; break; }; done
if [ -z "$CH" ]; then
  [ "$(uname)-$(uname -m)" = Linux-x86_64 ] || { echo "Please install Google Chrome, then run this again"; exit 1; }
  for p in libnss3 libatk1.0-0 libatk-bridge2.0-0 libgbm1 libxkbcommon0 libxcomposite1 libxdamage1 libxrandr2 libxfixes3 libasound2 libpango-1.0-0 libcairo2 libcups2; do $SUDO apt-get install -y -qq $p >/dev/null 2>&1 || $SUDO apt-get install -y -qq ${p}t64 >/dev/null 2>&1 || echo "skipped $p"; done
  U=$(curl -fsS https://googlechromelabs.github.io/chrome-for-testing/last-known-good-versions-with-downloads.json | python3 -c "import json,sys;print([x['url'] for x in json.load(sys.stdin)['channels']['Stable']['downloads']['chrome'] if x['platform']=='linux64'][0])")
  T=$(mktemp -d); curl -fsSL -o "$T/c.zip" "$U"; unzip -q -o "$T/c.zip" -d "$HOME"; rm -rf "$T"; CH="$HOME/chrome-linux64/chrome"
fi
addrc "export CHROME=\"$CH\""; export CHROME="$CH"
PIP="python3 -m pip install -q"; $PIP --help >/dev/null 2>&1; python3 -m pip install -q --dry-run numpy >/dev/null 2>&1 || PIP="$PIP --break-system-packages --user"
$PIP numpy scipy soundfile pyworld librosa pillow requests faster-whisper
mkdir -p "$HOME/ai/voicerefs"
for d in .claude .agents; do [ -e $d/skills/bang-motion/SKILL.md ] || { mkdir -p $d; rm -f $d/skills; cp -R claude/skills $d/skills; }; done   # where git could not make the links
[ -d voices ] && cp voices/*/*.wav "$HOME/ai/voicerefs/"
[ -f .env ] || cp .env.example .env
if [ -n "$KG" ]; then $PIP kaggle; echo "Kaggle: put your token in ~/.kaggle (kaggle.com > Settings > API)"; fi
if [ -n "$QA" ]; then
  [ -d ~/ai/motionmaxxing ] || GIT_LFS_SKIP_SMUDGE=1 git clone -q --depth 1 https://github.com/Tejashmakwana/motionmaxxing ~/ai/motionmaxxing
  [ -d ~/ai/speechmos ] || git clone -q --depth 1 --branch v1.2.0 https://github.com/tarepan/SpeechMOS ~/ai/speechmos
  [ -d ~/ai/indicmos ] || git clone -q --depth 1 https://github.com/bloodraven66/IndicMOS ~/ai/indicmos
  E=~/ai/envs/indicmos; if [ ! -x $E/bin/python ]; then
    have uv || $PIP uv; UV=$(command -v uv || echo "python3 -m uv"); $UV python install 3.10 >/dev/null; $UV venv -q -p 3.10 $E
    VIRTUAL_ENV=$E $UV pip install -q torch==2.4.1 torchaudio==2.4.1 s3prl==0.4.4 soundfile scipy huggingface_hub tqdm "numpy<2"; VIRTUAL_ENV=$E $UV pip install -q --no-deps speechbrain==1.1.2
    VIRTUAL_ENV=$E $UV pip install -q hyperpyyaml "ruamel.yaml==0.18.6" sentencepiece "joblib==1.4.2" requests
  fi
fi
echo "Ready. Browser: $CH"; echo "Try: bash faceless-shorts/tools/make_short.sh itihas-u01-satyameva hi 12"
