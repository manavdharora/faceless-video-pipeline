# Vivah Panchami special (sp01): build log

## 13 Dec 2026 (18:00 UK): DELIVERED to Drive
Drive: `Itihas Untold/2026-12-14 · Vivah Panchami special/` (HINDI.mp4 50.2 s, ENGLISH.mp4 51.5 s, captions + settings.txt from meta.json).
Post: Mon 14 Dec (Vivah Panchami), before 23:00 IST (17:30 UK), owner's go-ahead only.

- Voice: Kaggle GPU slots stayed full all day (2-session limit), so the takes were made on this machine's CPU
  (tools/voice_local.py: same model, refs, prompts, seeds and steps as kaggle/itihas-sp01-vp; about 70 s per HI take, 100 s per EN take).
- HI (voice Q, b5_s3): pins t9,t2,t2,t1,t9,t5,t5 chosen for IndicMOS. t9 = the take with लक्ष्मण slowed 1.25x by tools/slow_word.py
  (L0 from t2, L4 from t1; the rushed-word gate had them at 1.42x / 1.41x). Gates: UTMOS 3.53/3.35, IndicMOS 3.61/3.23, speaker PASS,
  rushed words PASS, hindi review 4.71.
- EN (narrator_en): 2 takes per line plus 4 more for L6 and 2 for L2 (speaker gate pairs). Pins L2 t3, L6 t5. UTMOS 4.33/3.92, speaker PASS.
- final_gates: hi and en both "clear to post". Retention gate PASS both (motion 0.26 / 0.25 in the first 3 s, 0.41 / 0.40 overall).
- 2 fps sheets (hi/review/fps2, en/review/fps2) viewed in both languages: TV hook (drawn, labelled illustration), Mithila + 5,000 haulers,
  bow snap with verse 1.67.17, mandap and dowry, Parashurama on the road (1.74), Vishnu bow (1.75-1.76), "Lakshman: 0" chip, Tulsi shadow
  screen with NCERT plaque, split CTA, end card, loop back to the TV. Deities only as light (no drawn faces).
- meta.json rewritten for this episode (it still held Day 7's Sushen copy): neutral on Tulsidas, verse numbers in descriptions and pinned comments.
