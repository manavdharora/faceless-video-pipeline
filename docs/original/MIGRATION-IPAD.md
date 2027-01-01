# Running the pipeline from an iPad (M3)

## The short version
An iPad, even with an M3, can't run this pipeline by itself: iPadOS has no Node, no headless Chrome, no CUDA/PyTorch GPU, and
apps can't run background renders. So the iPad becomes the **controller**:

| Job | Runs on | How you drive it from the iPad |
|---|---|---|
| Writing, editing code, assembling, mixing, QA sheets | **Claude Code on the web** (claude.ai/code, a Linux cloud machine with this repo) | Safari or the Claude app |
| Voice takes (VoxCPM2), heavy renders | **Kaggle** (free T4 / P100, 2 sessions at a time) | Pushed from the cloud machine with the Kaggle CLI; watch at kaggle.com |
| Watching renders, reviewing, posting | **iPad** apps: Google Drive, YouTube Studio, Instagram, ManyChat, Meta Business Suite | Native apps |
| Handoff | **Google Drive** (the same `Faceless Shorts` folder) | rclone from the cloud machine → Drive app on the iPad |

## One-time setup
1. **Repo**: this private GitHub repo (`YOUR_KAGGLE_USERNAME/faceless-pipeline`). In claude.ai/code, connect GitHub and create an
   environment for it.
2. **Environment setup script**: point it at `setup/cloud-setup.sh` (installs ffmpeg, Chromium + its libraries, Node 22,
   Python packages, the Kaggle CLI, Earshot, rclone).
3. **Secrets as environment variables** in that environment (values come from the private Drive folder
   `Faceless Shorts/_PRIVATE credentials/`; never commit them):
   - `KAGGLE_ACCESS_TOKEN` = contents of `kaggle_access_token`
   - `YT_CLIENT_SECRET_B64` = base64 of `google_oauth_client_secret.json`
   - `YT_TOKENS_B64` = base64 of a zip of the `youtube_tokens/` folder
   - `IG_TOKENS_B64` = base64 of `instagram_tokens.txt`
   - `GEMINI_API_KEY` = the value in `gemini_api_key.env`
   (On the iPad, a-Shell can do the base64: `base64 -i file`. Or ask Claude in the cloud session to help once the files are uploaded
   to the session, then delete them.) `setup/install-credentials.sh` writes them to the paths the code expects.
4. **Drive** (working since 25 Dec 2026): `python3 tools/drive_up.py "Tech ki Tapri/<date · epNN Topic>" a.mp4 "b.mp4=Nice name.mp4"`
   from `faceless-shorts/`. It goes through the owner's own Apps Script web app (`setup/drive-uploader.gs`), any file size. In a new
   session, read the web app address from the Google Doc "cloud upload link" in Faceless Shorts (Drive connector) and write it to
   `~/.itihas-studio/drive_upload_url`; never print or commit it. The Drive connector itself stops at about 7 MB per file.
   `tools/to_drive.py` still needs an rclone remote, which is not set up.
5. **Gemini review** (`hindi_review.py`) used the Antigravity CLI on Windows. In the cloud, use the `GEMINI_API_KEY` with the
   Gemini API instead (small change to call `google-generativeai`), or paste the script into the Gemini app on the iPad and
   apply the suggestions by hand.

## What changes per stage
- **Voice**: unchanged. Kaggle kernels in `kaggle/` (copy `kaggle/tapri-render` or `kaggle/itihas-long2-<lang>`, embed the
  lines, push). Datasets `voice-refs` and `tapri-refs` are already on Kaggle.
- **Take picking / Whisper**: the cloud machine has no GPU, so faster-whisper runs on CPU (`WHISPER_DEVICE` unset,
  compute_type int8). Fine for Shorts; slower for long-form. Whisper does not work on the Kaggle image (libcublas/PyAV).
- **Frame capture** (`tools/capture.mjs`): set `CHROME=$(which chromium)` (the setup script exports it). Headless Chrome uses
  SwiftShader on a CPU box: expect several seconds per frame. For anything longer than a Short, render on Kaggle in chunks
  (`kaggle/long2-render/render.py` has a chunk JOB mode; it installs Node + Chrome for Testing + the apt libraries) and join the
  chunks with ffmpeg concat.
- **HIGH_GPU / NVENC**: Windows-only speed-ups; ignore them in the cloud (use libx264 -preset veryfast).
- **Studio** (`studio/server.mjs`): binds to 127.0.0.1, so it isn't reachable from the iPad in a cloud session. Optional now: post
  from the native apps using `meta.json` / the captions + settings text.
- **Posting checklist** (12 Dec 2026): every Drive folder's "captions + settings.txt" now ends with an UPLOAD CHECKLIST from
  `tools/to_drive.py`. It covers: private first and read Checks (song outros stay), YouTube altered/synthetic = YES, Instagram AI info ON,
  pinned citation, cover title inside the middle 3:4, and telling Claude the post time. `node faceless-shorts/studio/snapshot.mjs` logs
  every post at 48 h / 7 d / 28 d.

## Windows paths to update
These scripts still hard-code Windows locations (`~`, `~/ai`, `/e/ai`, the WinGet ffmpeg folder). See
`windows_paths.json` for the full list (28 files). The fixes are mechanical:
- ffmpeg PATH prefixes → delete them (ffmpeg is on PATH after setup).
- `~/ai/...` → `$HOME/ai/...` (bench scripts, Kaggle kernel folders, references).
- `~\antigravity env\tools\gemini.ps1` → the Gemini API call above.
- `Google Drive/...` → rclone.
Ask Claude in the cloud session to do this pass first ("replace the Windows paths listed in windows_paths.json").

## Not in this repo (on purpose)
- Renders, raw takes, WAV narration, big media (they stay on the old PC / Drive).
- Any credential (they're in the private Drive folder).
- Vendored third-party repos (re-clone if needed): bangtutorial/bang-motion, heygen-com/hyperframes,
  windyinwind/hyper-videocraft, Tejashmakwana/motionmaxxing, Leonxlnx/earshot, viettranx/3dviz-pro-max.
