#!/usr/bin/env bash
# Record a 3D Short's script with ElevenLabs and time every word.  bash tools/record_voice.sh <episode folder> [hi|en] [take number]
# Costs about one credit per letter on your own ElevenLabs plan. A take that already exists is not paid for again.
set -e
HERE="$(cd "$(dirname "$0")" && pwd)"; [ -f "$HERE/../../.env" ] && { set -a; . "$HERE/../../.env"; set +a; }
cd "$HERE/../$1"; export LG=${2:-hi}; S=${3:-7}; SX=$([ "$LG" = hi ] && echo "" || echo "_$LG"); mkdir -p data takes "$LG/data"
python3 tools/voice_eleven.py "$S"; python3 tools/build_voice.py "$S"
cp "data/lines$SX.json" "$LG/data/lines.json"; cp "data/voice$SX.wav" "$LG/data/narration.wav"; cp "data/voice$SX.wav" "$LG/data/narration_raw.wav"   # where the checks look
echo "Saved data/voice$SX.wav and data/lines$SX.json. Listen to it before you build the scenes."
