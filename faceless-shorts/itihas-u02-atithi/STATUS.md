# Upanishads ep 2: Death bows to a hungry child (Hindi 64.1 s, English 61.4 s)
- Sources: Katha 1.1.1-10 and Taittiriya 1.11 (both opened). Death being away is from Shankara on 1.1.7; the verses call the guest a Brahmana guest: both in the pinned comment.
- Script: Gemini review PASS 4.67. Trimmed before voicing: the government-campaign sentence became "you may have heard it in the tourism ads".
- Voice: ElevenLabs Viraj, Hindi and English. Whisper readback matches; not listened to by ear.
- Picture: `src/main.js` 28 shots, Yama is light only (`NOINK` layer: no ink lines through lit things). `LG=hi|en tools/render.sh`, `tools/mix.py`, `tools/meta.py`.
- Music: the channel score bed_a.mp3, as in ep 1.
## Final, 29 Dec 2026
- 1 s check of every scene, both languages: clean.
- Hindi gates PASS: Hindi, decode, picture, meta, loudness (-14.0 LUFS), readback, babble. voice_qa 4 pass / 5 warn / 0 fail. Retention PASS, 4 warn (length, first cut 3.1 s, one 5.2 s shot, opening changes).
- Hindi final_gates says BLOCKED: UTMOS 3.25 / 2.69 and IndicMOS 3.21 / 2.30 against floors set for the old narrator; speaker compared with the old narrator (a different voice on purpose, lines match each other); length over 55 s. Floors not changed. Lowest IndicMOS line: L4 (Hindi 0:24-0:31, Nachiketa reaches Death's house, three nights hungry); lowest UTMOS L7 (0:49).
- Drive: "Itihas Untold/Upanishad 02 Atithi Devo Bhava". Nothing posted.
- English gates PASS: decode, picture, meta, loudness (-14.0 LUFS), readback, babble, UTMOS 4.07 / 3.59. voice_qa 2 pass / 7 warn / 0 fail. Retention PASS, 4 warn. BLOCKED on length (61.4 s) and speaker: old narrator reference, plus three line pairs just under 0.52 (L0-L3 0.49, L3-L4 0.50, L3-L7 0.45). Owner to listen to L3 (English 0:19-0:22, the father snaps "Go! I give you to Death!").
