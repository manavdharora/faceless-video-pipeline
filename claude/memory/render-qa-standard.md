---
name: render-qa-standard
description: "Before calling a video done, QA every scene at ~1 s spacing in BOTH languages; 2 s contact sheets missed real bugs the user caught"
metadata:
  node_type: memory
  type: feedback
  originSessionId: b9fd3723-75f6-479b-ac93-0b83cc93489f
  modified: 2026-11-21T00:25:47.264Z
---

On 2026-11-21 (Indrajit long-form), the user asked: "did you QA all the scenes in the render, some scenes look buggy, like you can't follow what's on the frame". I had only checked 2 s contact sheets, and those hid real bugs:
- flash transitions washing the frame grey or white (grade shader did `c += uFlash`)
- deity light-form glow (aura + halo + white face disc) blowing out to white blobs in group shots
- shadow-puppet silhouettes reading as cats (crown side wings looked like ears; a hanging bow looked like a tail)
- the Brahmastra orb drawn on Indrajit's face; a character half off-frame; 9–12 s holds where nothing changes
- Hindi only: a source card stuck on screen for 6 minutes (the anchor phrase occurred earlier in the Hindi text), and kinetic text split per character, which breaks Devanagari conjuncts

**Why:** the user watches the actual render. Anything unreadable on screen, or a frame they can't follow, is a defect, even when the code "passes".

**How to apply:**
- After the shots are built and before rendering, make a 1 s sheet of the full film: `capture.mjs sheet <out> 1 6`, cut into 54-frame parts, and look at every part. Do the same for the second language (2 s spacing is OK there, but look at every text card).
- Check specifically: transitions, glow and bloom on light-form characters, silhouettes (does it read as a person?), framing (is the subject in frame?), holds over ~6 s with nothing new, overlaps between HUD text and characters, and cards or labels that never leave the screen.
- Keep a `tools/qa_tile.sh <lang> "t1,t2,..." out.jpg` helper to re-check the exact problem moments after each fix.
- Also QA the rendered mp4 chunks at 2 fps, not only browser frames.
- Tell the user honestly what was and wasn't checked.

Related: [[parallel-compute]], [[itihas-epic-kit]], [[research-gate-competitors]].
