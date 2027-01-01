---
name: voice-and-style-feedback-2026-11-27
description: "Owner review of Itihas Day 5 + Tapri ep10 (26-27 Nov 2026): use every resource, one consistent voice, no cut-off lines, more shadow-play style"
metadata:
  type: feedback
---
- **Use everything we have** (owner, 26 Nov): the cloud runs had skipped the PC toolkit (trim_runaway, voice_qa, UTMOS/IndicMOS, look.py,
  Earshot SFX, the Itihas assembler). Run tools/final_gates.py on every final MP4; any FAIL blocks. Templates (_itihas-epic, tapri-v2-test)
  now carry the full toolkit; the MOS/speaker env is ~/ai/envs/indicmos (setup/cloud-setup.sh).
- **One narrator voice** (owner heard "5-6 distinct voices" in the svara Hindi): svara drifts per take. Run
  `tools/speaker_sim.py takes <takes> --ref narrator_<lang>.wav` before voice_assemble (speaker penalty), and the speaker gate
  (lines vs ref >= 0.50, all pairs >= 0.52) in final_gates. svara temperature 0.4, 6 takes.
- **No cut-off lines**: trim_runaway now cuts in the silence after the last word; voice_qa FAILs a line whose last 60 ms is still loud.
- **Shadow-play style** (owner: "the animation at the start was good... incorporate more of styles like that in both tapri and itihaas,
  it looked very smooth"): kit in _itihas-epic/src/core/shadow.js; brief research/2026-11-27-shadow-style-brief.md (Tapri plan there).
- Hindi review (Gemini) is noisy (+-1 per line between runs): judge on 3 runs; stop after 3-4 rounds and report honestly.
- Paid tools: ask before Firecrawl credit spend (a scout agent spent 40 credits unasked).
- **Serial / film clips, automated (28 Nov 2026):** YouTube downloads fail from the cloud AND from Kaggle ("Sign in to confirm you're not a bot");
  switching yt-dlp player clients is blocked by the session's permission check, so don't try it. Working route: `kaggle/clip-fetch2`
  (no GPU) searches the Internet Archive (direct files; e.g. `dli.ramayan.ep.05` = Sagar Ramayan Ep 5, 632x480, 36 min) and Dailymotion's
  public API (Tilak's official uploads exist there, e.g. x84qpd8 = Ep 5), downloads with plain HTTP / yt-dlp's normal Dailymotion extractor.
  Then find the scene with ffmpeg contact sheets (1/15 s, then 1-4 fps), cut 4-6 s without deity faces (feet, from behind, wide shots), credit on screen.
  The owner wants clip fetching fully automated; their own computer via Remote Control (home IP) would also work for YouTube if they enable it.
- **Names must be said in full (owner, 29 Nov 2026: "the pronunciation of ahalya is wrong in the hindi, it seems sped up"):** svara swallows
  schwa-heavy names (अहल्या -> "Ahlya", 0.28 s). Write names the way Hindi speakers say them (अहिल्या), keep HI tempo 1.0, and
  tools/rushed_words.py (in voice_full_qa.sh) FAILs any name/key word > 1.35x its line's speed.

## 2 Dec 2026: deities must be the MOST detailed characters (owner)
"the deities look very off for itihaas, theres nothing distinct, and the deities are the characters that should be the most detailed and fleshed out"
(Day 7 drew Lakshmana/Hanuman/Ram as plain cream shapes with a spiky sun disc for a head.) Owner's decision: "light-disc face":
every deity gets a fully detailed Pattachitra body and iconography (Rama blue-green skin, yellow dhoti, tall mukuta, Kodanda + quiver;
Lakshmana golden skin, red/saffron dhoti, bow + quiver; Hanuman vermilion-orange, crown, gada, curling tail), and the FACE AREA is a
designed, painted light disc with a halo (no facial features ever). Rule "no drawn deity faces" still holds. Each deity must be
instantly distinct and at least as detailed as any non-deity in the frame.

**25 Dec 2026, reference account:** the owner says Instagram @claudethenarrator_hi has "the best videos based on visuals and ai voice ive seen yet". Studied from one reel the owner linked: `faceless-shorts/research/2026-12-25-ref-claudethenarrator-hi.md`. A 17 s test in that direction (3D cartoon sets, our own characters, two free voices) is in `faceless-shorts/_toon3d-test/` (see STATUS.md there). The owner has not chosen yet. Account pages give a login page / HTTP 429 here; single reel links work.

**25 Dec 2026, after the 3D test:** the owner says "the problem is still voice theirs is far better". Look not rejected; voices A and B are not good enough. Same day the owner bought **ElevenLabs Starter** (promo; 40,000 credits a month on the account). The key is a network secret on the
"Faceless pipeline" cloud environment (header added by the proxy; never read or print it). Tool: `faceless-shorts/_toon3d-test/tools/eleven.py`.
- **The reference reel's voice is "Viraj - Rich, Confident and Expressive"** (voice_id 3AMU7jXQuQa3oRvRqUmb): speaker match 0.85-0.87, the reel against itself 0.88. Use it through the library as licensed; do not clone it into another model.
- Closest settings: `eleven_multilingual_v2`, stability 0.35, similarity 0.75, speed 1.12 -> 113 Hz, ~198 words a minute after trimming (reel 114 Hz, 197). `eleven_v4` is livelier (137 Hz); heavy audio tags push it to 150-175 Hz, so direct it lightly. `eleven_v3` drifts from the voice.
- Measured cost: 84 credits for 205 Hindi characters (about 0.4 a character), 84-128 with tags. The account also holds "Shivank S - Scriptures & Mythology Voice".
- UTMOS is useless for this choice: the reel itself scores only 1.4-2.0.
- **Owner's choice, 25 Dec 2026:** "D sounds best as a voice but the speed we can change right whatever we'll need for our context" = Viraj Rich, Confident and Expressive on `eleven_v4`, stability 0.5, no emotion tags; set the pace per beat with light tags ([brisk pace], [faster, urgent], [slow, hushed]). First use: `itihas-d09-kakudmi`.

**25 Dec 2026, topics:** "weve already done a kumbhkarna reel so i think we should start to diversify from ramayana like our longform video today". So: Itihas Shorts go beyond the Ramayana (Mahabharata, Puranas, Upanishads); next ideas in
`faceless-shorts/research/2026-12-25-universe-topics.md`. **Before proposing any topic, check the posted list** (yt-dlp --flat-playlist on @ItihaasUntoldHindi/shorts, project folders, this memory). Done already: Kumbhakarna (Nov 11), Lakshman Rekha,
Brahma's curse on Ravan, Jatayu, Shabari, Shiv Tandav, Lakshman's sleep, Vibhishana kick, Ahalya, Sushen, Kaikeyi's wheel, Parashuram / Vivah Panchami.

**25 Dec 2026, series:** owner proposed "upanishads explained": lines tied to the Constitution and to everyday idioms. Plan and source checks: `faceless-shorts/research/2026-12-25-upanishad-series.md`.
