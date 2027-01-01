# Upanishads ep 1: सत्यमेव जयते (Hindi, 3D cartoon, Viraj voice), planned Sat 26 Dec 2026 before 23:00 IST (17:30 UK)
- Script: owner said "its good" (25 Dec). Lint WARN only; Gemini review PASS mean 4.70, min 4.
- Voice: ElevenLabs Viraj, one take (seed 7), 440 credits. Whisper readback matches; not listened to by ear.
- Picture: `src/main.js` 29 shots, `src/people.js` reusable cast, `src/sets.js` reusable sets. Render `tools/render.sh` (~7 min), sound `tools/mix.py`.
- First full render (25 Dec) had captions over option D, fireflies over faces, a late first cut: fixed, rendered again.
- Pinned comment carries the line the script leaves out (Chandogya 4.4.5, "none but a Brahmana").
- Posting text: `meta.json`. Nothing posted.
## Final gates, second render (25 Dec, 67.2 s)
- PASS: Hindi, decode, picture, meta, loudness (-14.0 LUFS, -1.7 dBFS), babble, retention gate (1 warn: length). WARN: voice_qa (6 lines), readback (line 3, 0.13).
- final_gates says BLOCKED on utmos and indicmos. Their floors were set for the old narrator, not Viraj. Approved Viraj clip D vs this episode: UTMOS mean 3.28 vs 3.35, min 2.98 vs 2.76; IndicMOS mean 3.02 vs 3.53, min 2.70 vs 2.95. Line L5 (36 s, "और गुरु ने पहला सवाल") is below clip D's lowest UTMOS: owner to listen. Floors NOT changed.
- Speaker: PASS against clip D (0.74-0.87), run by hand after the gates.
## English version (owner asked 26 Dec)
- `en/script.json`, 197 words, Viraj reads it (495 credits). Also a George take (British) for the owner to compare: `takes/`. Same shots, cut on English words (`TR` in main.js); `LG=en` for every tool, `?lang=en` on the page.
- Gates on the first English render: UTMOS PASS 4.08 / 3.26, readback PASS, picture, meta, loudness PASS. BLOCKED on voice_qa line L6 (uneven pace x1.92: quick "Instead he said", slow hushed quote, as directed) and speaker (compared with the old narrator_en, a different voice on purpose; lines match each other).
- 26 Dec: coin glow no longer bleaches the student's hair at 2-3 s, "Citizenship" stays in frame. Both languages rendered again.
- Music: the channel score `audio/bed_a.mp3` (owner, 26 Dec: "use the original score we use"), same settings as Day 8. The synthesised raag bed was rejected as weird and is removed. Drive: "FINAL Hindi / English - original score.mp4"; earlier files there are superseded.
- Both final renders 26 Dec 12:02 UTC: 1 s check clean; gates as before (voice gates only). On Drive as 'POST THIS - Hindi / English (26 Dec)'; the first Hindi upload of 25 Dec is superseded.
