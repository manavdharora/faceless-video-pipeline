# Itihas Day 6 · Valmiki Check #6: "चरण किसने छुए? / Who touched whose feet?" (Ahalya, 28 Nov 2026)

Delivered to Drive: `Itihas Untold/2026-11-28 · Day 6 Ahalya feet/` (HINDI.mp4, ENGLISH.mp4, captions + settings.txt from meta.json).
Post: 14:30-17:30 UK (20:00-23:00 IST), never two within an hour on one channel. Pin the comment (meta.json). Not posted yet (owner's call).

## Story (research/2026-11-28-itihas-d06-ahalya-research.md, 2 sources per claim)
- Valmiki Bala Kanda 1.48.29-32 (Gita Press; CE 1.47.29-30): many thousands of years unseen by all beings, living on air, lying on ash. No stone.
- 1.49.14 "a blazing flame veiled by smoke"; 1.49.17 "राघवौ तु ततस्तस्याः पादौ जगृहतुर्मुदा": the two brothers take hold of HER feet.
- Stone: earliest datable Kalidasa, Raghuvamsha 11.34 (~5th c.); Adhyatma (~15th c.), Tulsidas Doha 210; TV Ramayan (1987) Ep 5.
- Competitor check: Vivek Trivedi (83k subs) posted "Ahalya patthar nahi bani" on 24 Nov (929k views), so we lead with the feet reversal + Kalidasa.
- Verse numbers came from search hits (the IIT Kanpur pages are blocked from the cloud): worth a look on IITK before posting.

## Build (multi-agent)
- Research agent (claims + scout) · scene agent (art6.js, shots.js: v=clip TV hook / v=rec shadow hook, curse dissolve, flame reveal,
  feet with dais + verse plaque, shadow-screen stone + 5-row scorecard + Kalidasa plaque, end card "कल: वाल्मीकि चेक #7", loop bridge).
- Real TV clip: Sagar Ramayan Ep 5 via the Internet Archive (dli.ramayan.ep.05, 28:44-28:56; Ram's feet, the stone glows, Ahalya), 5.5 s in a 4:3 CRT,
  credit on screen, no deity face, own audio -12 dB under the voice. YouTube downloads are blocked (bot check) from cloud and Kaggle: see kaggle/clip-fetch2.
- Voice: tools/make_voice_kernels.py writes the Kaggle kernels from script.json. HI svara 2 x 3 takes (temp 0.4, P100), EN VoxCPM2 4 takes.
  Kaggle's T4 queue stalled ~1 h; owner cancelled, moved to P100.
- New: mix.py loudness step (-14 LUFS; EN first came out at -15.2 and failed look.py).

## Gates
| | EN | HI |
|---|---|---|
| Hindi review | n/a | FAIL 3.86 / min 3 (4 rounds; the reviewer reverses its own fixes, e.g. हवा पीकर vs हवा खाकर) |
| voice_qa | 0 FAIL (5 warn) | 0 FAIL (7 warn) |
| readback on final mix | WARN L5 0.144 (Whisper spelling of Kalidasa's Raghuvamsha; all 4 takes identical) | PASS (max 0.111) |
| babble | PASS | PASS |
| UTMOS (floor 3.5/3.1) | 4.37 / 4.19 | 3.66 / 3.23 |
| IndicMOS (floor 3.5/3.0) | n/a | 3.73 / 3.29 |
| speaker gate | PASS | PASS (min pair 0.70) |
| look.py, loudness | PASS -14.1 LUFS | PASS -14.1 LUFS |
| length | 47.4 s | 50.8 s |
| retention gate | PASS, motion 0.30 first 3 s / 0.44 overall | PASS, 0.30 / 0.47 |
By eye: 1 s sheets of both MP4s + every frame at 2 fps (en/review/fps2, hi/review/fps2).

## 29 Nov 2026: Hindi v2 (replaces v1 in Drive)
Owner: "the pronunciation of ahalya is wrong in the hindi, it seems sped up". Cause: svara swallowed अहल्या (hook: 0.28 s for 3 syllables,
1.50x its line's speed) and the HI tempo was 1.05. Fix: spelled अहिल्या (the spoken Hindi / TV form; captions "Ahilya"), tempo 1.0,
L0/L1/L3 re-voiced (2 kernels x 3 takes). New gate tools/rushed_words.py in voice_full_qa.sh (names > 1.35x their line's speed FAIL; Hindi only).
Names now 0.40-0.78 s. HI v2: 53.5 s · voice_qa 0 FAIL · rushed words PASS · readback PASS (max 0.111) · UTMOS 3.71/3.40 · IndicMOS 3.81/3.40 ·
speaker PASS · -14.1 LUFS · retention PASS (0.30 / 0.44) · Hindi review FAIL 3.86 (as before). By eye: all frames at 2 fps.
Also: a stale-render trap (an EN anchor still read 'ahalya', the HI boot failed, the chain carried on with old cues): render chains now stop on any error.

## 12 Dec 2026 · HI v3 in voice Q (owner's pick)
- Voice: VoxCPM2 voice design b5_s3 ("voice Q"; no human voice cloned), takes pinned t2/t4/t4/t18/t28/t3/t3, polish denoise 0.85 + tone EQ.
- Script: L4 comma before लक्ष्मण removed (the voice paused then rushed the name); hindi_lint PASS, hindi_review 4.86/4.
- Pauses: svara-era caps (pause_max 0.3, gap 0.12) squeezed Q's natural pauses (owner: "feels sped up"); now gap 0.5, pause_max 0.45, keep 0.42.
- Voice QA PASS: 53.0 s, CER 0.056, UTMOS 3.56/3.18, IndicMOS 3.68/3.34, speaker PASS (ref research/voice-emulation-2026-12-10/ref_b5_s3.wav via script speaker_ref), rushed PASS.
- Final gates: clear to post; retention gate PASS (4 warn, same as v2); 2 fps sheets checked by eye.
- Drive: HINDI.mp4 replaced by v3; v2 kept as "HINDI v2 (old svara voice).mp4". Local: renders/HINDI.v2.mp4, hi/data_v2_svara/, takes/*_v2_svara.
