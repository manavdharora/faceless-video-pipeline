# Tapri ep09 "Student ho? Google AI Plus 1 saal FREE (31 Dec tak)": build log

## 25 Nov 2026: DELIVERED
Drive: `Tech ki Tapri/2026-11-25 · ep09 AI Plus students/` (YOUTUBE.mp4, INSTAGRAM.mp4, captions + settings.txt from meta.json).
62.8 s, 1080x1920 30 fps, 16 Mbps. YT −13.0 LUFS (with the Hood Talk outro clip), IG −13.0 LUFS (voice + SFX only). 0 decode errors.
Retention: speech at 0.0 s (checked with numpy-decoded Whisper; the gate's own auto-language pass misses Hindi), motion 0.41 in the
first 3 s and 0.33 across: PASS. Cut-count WARNs are expected (shader transitions inside one WebGL shot).

## Build
- Facts: Google's own pages only (gemini.google/in/students, Google India blog 20 Aug 2026, offer terms studentoffer8), see script.json sources.
- Script: hindi_lint PASS, hindi_review (agy) 6 rounds -> 4.75.
- Voice: kaggle/tapri-ep09 (VoxCPM2 voice D, 4 takes). L4 pinned to t1 (t2 had ~8 s of trailing babble).
- Visuals: src/scenes9.js (ID scan, perk gift box, 3 steps, month-13 wallet drain, reminder + auto-renew toggle, vote card),
  src/timeline.js; world.js price board / calendar parametrised; scenes2 CTA + turntable relabelled.
- QA fix after the 1 s sheet: icon tiles culled near the camera (a "+1" tile filled the frame at 1-2 s); opening re-rendered 0-3.5 s and spliced.
- Song: Hood Talk – YUNG DSA (prod. Starboi Beatz), clip = song 0-20 s, beat drop 8.38 s lands as the voice ends.
  Full song + clip in audio/ (not in git). Cover from the official thumbnail, cropped (media/hood_cover.jpg).
- Owner feedback (25 Nov): the outro stopped as soon as it started -> tail 4.6 -> 9.6 s (~9.9 s of Hood Talk after the drop), beat pulses for the whole tail, slow pull-back framing record + title + vote card; outro re-rendered 53 s-end and spliced.
