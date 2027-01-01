# Free emulation of the "calm-epic mythology narrator" style (10 Dec 2026)

Goal: the delivery of the reference video's voice (ElevenLabs "Shivank S", a licensed voice artist) with free models,
WITHOUT cloning that person: no audio from the video or the ElevenLabs preview is used as a reference, and candidates are
ranked on delivery (tools/voice_style.py: pitch level/range, rate, tilt, bandwidth), never on speaker similarity to him.

Target (research/voice-target-calm-epic.json): ~164 Hz median (bright mid-high baritone, not deep), ~10 st range,
5.4 syl/s, full band to ~15.6 kHz. Our svara narrator_hi today: 110-119 Hz, 7.4-7.7 st, 6.1-6.2 syl/s, ~12-13 kHz.

Stage 1 (kaggle/voice-design): VoxCPM2 voice design from text only, 6 descriptions x 2 seeds (design.json).
Stage 2 (kaggle/voice-design-svara): svara clone with the 4 closest designed refs as references, 2 takes each.
Blind A/B (5 voices, Day 7 L0-L2, -16 LUFS): KEY_dont_peek.json. Distances: stage1_rank.txt / stage2_rank.txt.
Designed reference clips kept here: ref_d5_s2.wav, ref_d5_s1.wav, ref_d4_s2.wav (our own designed voices, free to use).
Open: every candidate is faster than the target (6.0-6.9 vs 5.4 syl/s); slow in assembly (pauses / mild tempo) once a
voice is chosen. svara output stays 24 kHz (~12.9 kHz band); VoxCPM2 is 48 kHz full band.

## Round 2 (10 Dec 2026): owner said "deeper, higher quality / crisp, more natural pitch movement"

What changed:
- `tools/voice_polish.py --denoise 0.85 --tone research/voice-target-calm-epic.json` on every candidate. The tone EQ pulls the
  10-band long-term balance to the clean reference (more 2-3.5 kHz presence, less 400-1600 Hz box). All bands now within ~1-2 dB.
- New VoxCPM2 runs (kaggle/voice-design3): 25 diffusion steps (q) and an "expressive prompt" mode (e/e3).
  Lesson: with prompt_wav + prompt_text, VoxCPM2 **reads the parenthesised style text aloud** (20+ s of English before the line).
  Salvaged d4_s2 takes by cutting at the first Devanagari word (Whisper timestamps); d5_s1 prompt takes were unusable.
  Next time: no style prefix (or a 3-word one) when a prompt wav is given.
- Formant shift for "deeper" was tried and dropped (UTMOS 3.32 -> 2.44). Depth comes from the voice choice: c1/c3/c5 sit at
  153-158 Hz median F0, already a little below the reference (164 Hz).

| cand | median F0 | F0 range st | F0 sd | syl/s | style dist | UTMOS mean | readback CER L0/L1/L2 |
|---|---|---|---|---|---|---|---|
| c1 (C polished) | 153.8 | 10.4 | 3.81 | 6.54 | 4.25 | 3.30 | .07/.13/.01 |
| c2 (C + expand 1.3) | 169.7 | 13.0 | 4.64 | 6.41 | 4.75 | 3.23 | .05/.13/.01 |
| c3 (vox 25 steps) | 157.9 | 11.1 | 4.15 | 6.00 | 2.88 | 3.23 | .12/.10/.04 |
| c4 (vox expressive) | 205.3 | 13.9 | 4.42 | 7.54 | 10.34 | 2.65 | .11/.18/.01 |
| c5 (E polished) | 153.4 | 9.9 | 3.16 | 6.17 | 2.79 | 3.35 | .10/.13/.01 |
| c6 (vox d5_s1 25 st) | 194.9 | 11.1 | 3.37 | 7.22 | 7.26 | 2.85 | dropped |
| c7 (vox expressive cfg3) | 206.5 | 11.2 | 3.74 | 7.06 | 8.17 | 1.76 | dropped |
| reference | 163.9 | ~10 (under bed) | 3.2 | 5.39 | 0 | - | - |

All candidates are still faster than the reference (6.0-7.5 vs 5.4 syl/s); pace gets set in assembly once a voice is picked.
Blind files V-Z (lines 0-2 of Day 7 HI, -16 LUFS) + both references; key in KEY_round2_dont_peek.json.

## Round 3 (10 Dec 2026): owner "X Y Z all sound closely similar ... Z is less crisp and the quality seems low"

- Why Z can't be crisp: svara decodes through the 24 kHz SNAC codec, so nothing above ~12-13 kHz (reference ~15.6 kHz). VoxCPM2 is 48 kHz.
- Voice X on all 7 Day 7 lines (kaggle/itihas-d07-vox-hi, polish, full voice QA in a scratch copy): read-back mean CER 0.053 (better than
  svara), speaker consistent, but BLOCKED: UTMOS 3.04 / IndicMOS 3.28 below floors, Lakshman rushed in L4, 49.5 s (fast).
- Enhancement (kaggle/voice-enhance): ClearerVoice MossFormer2_SR_48K rebuilds the top band to 24 kHz (overshoots; tone EQ pulls it
  back), UTMOS slightly down (Z 3.40 -> 3.27). MossFormer2_SE_48K: no audible change. Resemble Enhance: pip install fails on Kaggle (old pins).
- Casting (kaggle/voice-casting): 6 new VoxCPM2 descriptions x 3 seeds, see casting_designs.json. Raw UTMOS best: b1_s3 3.88,
  b3_s3 3.58, b5_s3 3.52, b4_s3 3.47, b6_s3 3.44 (round-1 X was 3.29; Day 7 HI v2 svara narration 3.73). The polish chain costs
  ~0.3 UTMOS on b1_s3 (3.58), so round 3 includes b1_s3 raw and polished.
- Indic Parler-TTS (kaggle/voice-casting-parler): ai4bharat/indic-parler-tts is a gated Hugging Face repo (401). Needs the owner to accept
  its terms on HF and a token as a Kaggle secret; not done.
- Lesson: slowing a take with rubberband (tempo 0.88-0.97, formant preserved) wrecks it (UTMOS 3.6 -> 1.9). Pace must come from the
  model (style text "slow, measured pace") and from longer phrase pauses in assembly, never from time-stretch.
- Read-back CER L0/L1/L2: b1_s3 .05/.12/.06, b5_s3 .07/.10/.01, b6_s3 .05/.10/.00, b1_s2 .08/.12/.01.

## Full Day 7 HI in the owner's round-3 picks M (b6_s3) and Q (b5_s3), 11 Dec 2026

kaggle/itihas-d07-mq-hi: 7 lines x 6 takes per voice (t1-3 picked description, t4-6 + "slow and measured" clause, which only
slowed delivery ~2%). Polish: denoise 0.85 + tone EQ. Full voice_full_qa in scratch copies (Day 7 HI v2 untouched).

| | M (b6_s3) | Q (b5_s3) | Day 7 HI v2 (svara) |
|---|---|---|---|
| duration | 51.2 s | 47.9 s | 54.5 s |
| mean read-back CER | 0.055 | 0.061 | |
| UTMOS mean / min | 3.49 / 3.23 (floor 3.5 / 3.1) | 3.52 / 3.17 | 3.73 / 3.17 |
| IndicMOS mean / min | 3.86 / 3.68 | 3.55 / 3.21 | 3.70 / 3.33 |
| speaker gate | PASS | PASS | PASS |
| voice_qa | 0 fail, 7 warn | 0 fail, 7 warn | |
| rushed words | FAIL L4 Lakshman 0.32 s | FAIL L3 + L4 Lakshman 0.30 s | PASS (name stretched) |

- tools/stretch_word.py (new): stretches only one word in a take. On VoxCPM2 takes it costs too much: M L4 UTMOS 3.63 -> 2.75 for
  x1.39 on the name. Not used; re-takes instead (kaggle/itihas-d07-mq-fix: style clause "says the name Lakshman slowly", 8 takes
  of L3/L4 per voice, 6 more of M L0).

### Lakshman fix and QA result (11 Dec 2026)
- Re-takes with "says the name Lakshman slowly" fixed L3 in both voices. L4 kept failing (~0.3 s) right after the comma in
  "पीसकर, लक्ष्मण": the voice pauses and then rushes into the name. Without that comma (hindi_lint PASS, hindi_review 5/5) 7 of 16
  takes pass the gate (kaggle/itihas-d07-mq-l4). Per-take gating = pin the take, voice_assemble + words_ml + fix_words + rushed_words (~3 min).
- Pinned L4: M t24, Q t28. Full voice_full_qa:
  - **Q: VOICE QA PASS.** 48.4 s, CER 0.057, UTMOS 3.54/3.18, IndicMOS 3.53/3.20, speaker PASS, rushed PASS.
  - **M: BLOCKED only by UTMOS mean 3.49 (floor 3.5)**. 51.6 s, CER 0.054, IndicMOS 3.92/3.60 (best of any voice), speaker PASS, rushed PASS.
- Day 7 script change needed when adopting either voice: L4 text without the comma before लक्ष्मण.
