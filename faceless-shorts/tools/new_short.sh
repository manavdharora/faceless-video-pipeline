#!/usr/bin/env bash
# Start a new 3D cartoon Short from the latest one.  bash tools/new_short.sh <folder-name>
set -e
cd "$(dirname "$0")/.."; N=${1:?give a folder name, e.g. ocean-churning}; [ ! -e "$N" ] || { echo "$N already exists"; exit 1; }
mkdir "$N"; (cd itihas-u03-rath; tar cf - --exclude=renders --exclude=review --exclude=takes --exclude=data --exclude='POST-*' --exclude=meta.json .) | tar xf - -C "$N"; mkdir -p "$N"/{data,takes,renders,review}
echo "$N is ready. Rewrite hi/script.json and en/script.json, record the voice, then replace the shots in src/main.js."
echo "tools/mix.py, tools/meta.py and src/main.js still describe the chariot episode."
