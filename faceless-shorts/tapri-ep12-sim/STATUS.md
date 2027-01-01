# Tapri ep12: SIM binding (24 Dec 2026)

## v2 (owner: "the outro is too short", "add the song art too")
- 59.8 s: 9.1 s of song after the voice (was 5.8). Kept under 60 s because YouTube blocks Shorts over a minute that carry a Content ID claim.
- Official single cover (Apple artwork, media/imustknow_cover.jpg) on the song card and the record label. Outro cuts on the song's kicks:
  wide, close on the record, wide with the "SIM likho, checklist lo" chip. Only 44.0 s onward was re-rendered and joined at a keyframe.
- final_gates: L7 readback as below; G3 FAIL because the gate counts the whole last LINE as the final shot (25.6 % > 25 %); by real cuts it is 3.5 s, 6 %, PASS.

## v1

- 56.4 s; YOUTUBE cut (with ~6 s of Imustknow) and INSTAGRAM cut (last ~5 s silent, add the song in the app). Delivered in chat, not posted.
- Source: PIB PRID 2348812 (12 Dec 2026), 2348099, 2197146.
- Voice D, recorded on CPU here (Kaggle never left the queue). Picks from the trimmed takes; L5 pinned to t1. UTMOS 3.22 / 2.77, IndicMOS 4.07 / 3.64
  (ep11 3.04 / 2.54, 4.02 / 3.61), speaker PASS. Checked by transcript and scorers only, not by ear.
- final_gates: 2 FAIL, both L7 readback 0.295, judged a false alarm: Whisper writes "I Must Know" in Latin letters. With it in Devanagari the error is 0.08.
- rushed_words (an Itihas tool, not a Tapri gate) flags WhatsApp / account / logout / Ansh4sure at 1.35-1.67x: it counts letters, not syllables. Worth an ear check.
- Engine check OK, retention gate PASS (opening 0.41, overall 0.40; ep10 was 0.37 / 0.30), 2 fps sheets looked at.
- Lesson: the tapri mixer does not know the cues ding, tap, swipe, coin (silently skipped); use sparkle, tock, slide.

- In Drive: Tech ki Tapri/2026-12-25 · ep12 SIM binding (uploaded 25 Dec with tools/drive_up.py).
