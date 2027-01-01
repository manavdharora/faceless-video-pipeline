#!/usr/bin/env bash
# Writes the API credentials from environment variables to the paths the code expects. Never commit the results.
#   KAGGLE_ACCESS_TOKEN   -> ~/.kaggle/access_token
#   YT_CLIENT_SECRET_B64  -> ~/.itihas-studio/client_secret.json
#   YT_TOKENS_B64         -> ~/.itihas-studio/tokens/*.json   (base64 of a zip of the youtube_tokens folder)
#   IG_TOKENS_B64         -> ~/.itihas-studio/ig_tokens.txt
#   GEMINI_API_KEY        -> ./.env (GEMINI_API_KEY=...)
set -e
umask 077
if [ -n "$KAGGLE_ACCESS_TOKEN" ]; then mkdir -p ~/.kaggle && printf '%s' "$KAGGLE_ACCESS_TOKEN" > ~/.kaggle/access_token && echo "kaggle token installed"; fi
mkdir -p ~/.itihas-studio/tokens
if [ -n "$YT_CLIENT_SECRET_B64" ]; then echo "$YT_CLIENT_SECRET_B64" | base64 -d > ~/.itihas-studio/client_secret.json && echo "youtube client installed"; fi
if [ -n "$YT_TOKENS_B64" ]; then echo "$YT_TOKENS_B64" | base64 -d > /tmp/ytt.zip && unzip -q -o -j /tmp/ytt.zip '*.json' -d ~/.itihas-studio/tokens && rm /tmp/ytt.zip && echo "youtube tokens installed"; fi
if [ -n "$IG_TOKENS_B64" ]; then echo "$IG_TOKENS_B64" | base64 -d > ~/.itihas-studio/ig_tokens.txt && echo "instagram tokens installed"; fi
if [ -n "$GEMINI_API_KEY" ]; then grep -q '^GEMINI_API_KEY=' .env 2>/dev/null || echo "GEMINI_API_KEY=$GEMINI_API_KEY" >> .env; echo "gemini key in .env"; fi
kaggle kernels list -m --page-size 1 >/dev/null 2>&1 && echo "kaggle CLI works" || echo "kaggle CLI not working yet (check the token)"
