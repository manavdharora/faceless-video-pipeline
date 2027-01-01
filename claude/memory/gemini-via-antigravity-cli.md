---
name: gemini-via-antigravity-cli
description: "How Claude can call Gemini models from this workspace — tools/gemini.ps1 wrapping the Antigravity CLI (agy); what works and what doesn't"
metadata:
  node_type: memory
  type: reference
  originSessionId: 33aee432-1aad-4ea1-b5b9-334658faff2f
  modified: 2026-10-17T12:22:49.787Z
---

Call Gemini with `powershell -NoProfile -ExecutionPolicy Bypass -File tools\gemini.ps1 -Prompt "..." [-File ctx.txt] [-Model gemini-3.8-flash-high]`.
It wraps `%LOCALAPPDATA%\agy\bin\agy.exe` (Antigravity CLI), signed in with the user's Google AI Pro account — no API cost.

- Models (`agy models`): gemini-3.8-flash-high/medium/low (also Claude Sonnet/Opus 4.6, GPT-OSS). No Gemini Pro.
- Run via PowerShell — Bash gets empty stdout. Pass prompts as `"-p=$Prompt"` (PS 5.1 drops empty args; `-p` then eats `--model`).
- Print mode soft-denies shell commands; long context (>~32k chars, Windows cmd-line cap) goes in as a file Gemini reads with its viewer — the wrapper does this and tells it not to run commands.
- **No native YouTube/video understanding** via agy. For speech-heavy videos use captions: `youtube-transcript-api` in .venv (see active/video-actions/). The free-tier AI Studio key in .env can't handle long videos (250k tokens/min, Pro quota 0).
- Gemini CLI (`@google/gemini-cli`) sign-in is dead for individuals (Oct 2026: "migrate to Antigravity").

Related: [[resume-tailoring-setup]]
