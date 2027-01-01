---
name: drive-handoff
description: "Finished episodes go to Google Drive (Drive for desktop, G:) so the user can post from the phone; Inbox folder for raw files from the phone"
metadata:
  node_type: memory
  type: project
  originSessionId: b9fd3723-75f6-479b-ac93-0b83cc93489f
  modified: 2026-11-20T17:54:12.885Z
---

From 2026-11-20 the user posts from the phone using Google Drive ("it'll be easier for me to upload the raw files with my phone"; 2 TB plan).

- **Google Drive for desktop** is installed and signed in, mounted as `G:`. Folder: `Google Drive/Faceless Shorts/` (web: https://drive.google.com/drive/folders/YOUR_FOLDER), with:
  - `Tech ki Tapri/<YYYY-MM-DD · epNN Topic>/`
  - `Itihas Untold/<YYYY-MM-DD · Day N Topic>/`
  - `Inbox (from phone)/`, where the user drops raw clips for me to use.
- After every final render, run `python tools/to_drive.py <tapri|itihas> <project> "<date · name>" youtube=… instagram=…` (Itihas: `hindi=… english=…`). It copies `<name> · YOUTUBE.mp4` etc. plus `<name> · captions + settings.txt` built from meta.json, and makes a lighter copy of anything over 200 MB.
- Gotcha: the claude.ai Google Drive connector can't upload local files by reference, so videos have to go through G:. On G:, use `shutil.copyfile`, not `copy2`: CopyFile2 fails with WinError 3 on the Drive virtual drive.
- v2 Tapri renders come out around 500 MB (about 70 Mbps, mostly grain). Use the capped copies: YouTube about 20 Mbps, Instagram 6–8 Mbps. The Studio's Instagram API uploader failed 4/4 on an 89 MB file (Meta rupload ProcessingFailedError); 36 MB worked on the 4th try.

Related: [[tech-ki-tapri]], [[itihas-epic-kit]], [[user-timezone-uk]].
