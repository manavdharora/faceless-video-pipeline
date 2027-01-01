#!/usr/bin/env bash
# Download repos from docs/SKILLS-AND-REPOS.md into ~/ai/repos.   bash setup/get-repos.sh owner/name [owner/name ...]
set -e
[ $# -gt 0 ] || { echo "Which one? e.g. bash setup/get-repos.sh xikhar/papercraft"; exit 1; }
O="$HOME/ai/repos"; mkdir -p "$O"
for r in "$@"; do d="$O/${r//\//__}"; if [ -d "$d" ]; then git -C "$d" pull -q --ff-only || true; else git clone -q --depth 1 "https://github.com/$r" "$d" || { echo "could not get $r"; continue; }; fi; echo "$d"; find "$d" -name SKILL.md -not -path '*/node_modules/*' | head -20; done
