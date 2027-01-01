# Upanishads ep 3: the chariot and the phone (Hindi 57.4 s, English 50.9 s)
- Sources: Katha 1.1.20-27 and 1.3.3-9 (opened). The verses do not say "five horses"; the phone is our own example.
- Script: Gemini review PASS mean 4.56, min 3; its rewrites for hook, chariot and reins applied after the review.
- Voice: ElevenLabs Viraj, Hindi and English. Whisper readback matches; not listened to by ear. Voiced before the owner had seen the full script; shown to them 29 Dec.
- Picture: `src/main.js`, `src/sets3.js` (horse, chariot, reins, road, phone, room, elephant, hourglass, leaking pot).
- Music: the channel score bed_a.mp3, as in ep 1.
## 29 Dec 2026
- First Hindi render FAILED the retention gate (0.16 of the frame moving in the first 3 s, target 0.25). New opening shot `flick`: a phone fills the frame and five reels flick past, then a cut to the room at 1.1 s. English label "Forever?" changed to "As you like?" (the verse: as many years as you like). Changed parts rendered again and spliced.
- FINAL (both languages): 1 s check clean; decode, picture, meta, loudness, readback, babble PASS; retention PASS (0.50 moving; Hindi 1 warn for length, English none).
- final_gates still says BLOCKED. Hindi: UTMOS 3.17 / 2.64 (L6, 0:37), IndicMOS 3.23 / 2.40 (L6), speaker vs the old narrator (lines match each other), length 57.4 s. English: UTMOS PASS 4.06 / 3.50; speaker vs the old narrator, and L3 (0:19, "Nachiketa said...") is a little off lines 2, 6, 7. Floors not changed.
- Splicing a part into silent_*.mp4 with -c copy: seek slightly PAST the part boundary (+0.02 s), or it lands on the previous keyframe; always compare frame counts.
- Drive: "Itihas Untold/Upanishad 03 Man ki Lagaam", files "POST THIS - Hindi / English". "FINAL Hindi" there is the superseded first render. Nothing posted.
