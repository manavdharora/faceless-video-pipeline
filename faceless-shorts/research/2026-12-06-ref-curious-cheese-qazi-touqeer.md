# Reference breakdown: Curious Cheese, "Every Man MUST Study Qazi Touqeer" (6 Dec 2026)

Video: https://youtu.be/QEYl_s4gEp4 · channel @CuriousCheeseYT (523 subs) · uploaded 2 Dec 2026 · 14:54 · 1080p30
· 127k views / 2.5k likes / 114 comments in 4 days (a breakout on a tiny channel). Category Education, language Hindi
(the English and Bengali tracks are YouTube auto-dubs).

How it was studied: YouTube refuses video downloads from cloud machines (bot check here, 403 on media from Colab), so
this uses the info JSON (description, chapters, tags), the auto-captions (English dub transcript) and the 180-frame
storyboard (one frame every ~5 s, 320x180). Contact sheets: scratchpad ref_QEYl/contact_0..4.jpg (not kept).
Audio measured 10 Dec from the Kaggle download (see Audio).

## Story structure
- Title: "Every Man MUST Study Qazi Touqeer | Bigg Boss 20 Rockstar की असली कहानी" (English imperative + Hindi
  curiosity line). Thumbnail: "STUDY HIM." two words, huge white condensed sans on the left, photo-real face right,
  dark navy-to-blue glow. Topical: posted during the subject's Bigg Boss nomination week (voting closed 4 Dec).
- Cold open 0:00–1:26: present status quote ("many stars, only one rockstar", Salman Khan) → 21 years back (won a
  national singing show; Arijit Singh was in the same show) → "then, for nearly 20 years, almost nothing" → thesis
  question "why should everyone study him?" → one-line answer "he had every reason to break, and he didn't" →
  5 rapid obstacles → his own quote as the button → promise "six things he learned" → on-screen table of contents
  (SIX LESSONS 01–06) at 1:19.
- Spine: 6 numbered lessons + a closing chapter (description chapters: 1. Wounds Into Armour, 2. Eighty Times,
  3. Win With Grace, 4. Never Sell Yourself, 5. No Envy, 6. No Fear No Hate, 7. The Third Test). Each chapter =
  dated scene → his interview clip → "The Nth lesson:" one quotable line, shown as a "LESSON N / title" card over a
  desaturated interview frame.
- Proof rhythm: short interview excerpts after every key claim (7 podcasts/interviews listed in the description
  "for commentary"). Attribution is spoken ("according to Qazi", "reports say") AND printed on screen.
- 9:26 trust beat as the subscribe ask: "we went through 15+ interviews and old reports so the story reaches you
  in his own words" with a polaroid collage, then "IF YOU LIKE THE RESEARCH · More stories like this."
- Callbacks: the grandfather's "Sharjah, last ball, Miandad's six" (2:00) returns at 13:54; the "Take Off"
  clapperboard teased at 0:49 pays off at 7:46 ("NEVER RELEASED"); the blank-cheque envelope at 7:02 returns 13:14;
  his "two test matches, third not played yet" quote opens (0:56) and closes (14:00). Ends on a one-breath recap of
  all six lessons + emotional final clip + branded end card "STAY CURIOUS · There are more stories like this one."

## Visual system
- Mixed media, one grade: dark charcoal/navy, cool moonlight blue, warm lamp accents, film grain + floating dust,
  soft vignette. That grade is what makes AI stills, illustrations, real photos and archive footage feel like one film.
- Five layers, alternating every ~3–5 s:
  1. AI cinematic stills of places/objects, no faces: Srinagar lanes at night, an empty room, a lone walker on a
     poplar road, a mic stand + harmonium under a lamp, a radio, boxing gloves on a wall, a clapperboard.
  2. Recurring motif shots: a boy sitting on the floor in front of a CRT TV (seen from behind) is the visual anchor
     for "watching the dream"; the TV screen plays the real archive clip. Used ~10 times.
  3. Stylised cel-shaded illustrated portraits of the subject (comic look), for moments with no real footage.
  4. Real photos as tilted polaroid cards with drop shadow over a blurred background; newspaper clippings as cards
     ("THE TIMES OF INDIA · 26 NOV 2007 · 'Move over Hrithik, Qazi's here!'").
  5. Real interview clips in a rounded-corner frame, often black and white, lower third "HILLSIDE PODCAST · 2025".
- Typography (very consistent): small tracked caps kicker + serif headline. Quote card: "SALMAN KHAN · SEPT 2026 /
  'Many stars in this house. Only one rockstar.'". Location/date tag bottom-left with an em-dash: "— KHANYAR,
  SRINAGAR", "— FINALE · 20 OCT 2005". Paper-strip label for claims only he makes: "2008 · HIS ACCOUNT / Bigg Boss,
  Season 2". Stat cards: "REPORTEDLY / ~10 TIMES IN THE DANGER ZONE / SAVED BY PUBLIC VOTE", "REPORTS SAID / CRORES
  OF SMS VOTES" with floating "SMS" particles, "THE PRIZE / ₹50 LAKH". Year-scrubber card "2005 —— 2019 —— 2025".
- Hook montage (0:00–0:54) flashes images from across the film (Bigg Boss set, TV room, clapperboard, timeline,
  lesson list), so the viewer has already seen the "trailer".

## Audio (measured 10 Dec 2026, from the Kaggle download: tools/yt_fetch.py, Hindi original track)
- Voice: **ElevenLabs library voice "Shivank S – Scriptures & Mythology Voice"** (voice_id 3zfVMgyQmfzZpm8pYvD2, male,
  middle-aged, narrative; the voice owner pitches it for Ramayana/Mahabharata content). Method: ECAPA speaker embeddings
  over the 400 s of narration (interview clips separated out by speaker), against the Hindi previews of 356 of the 600
  most-used ElevenLabs Hindi library voices. Shivank S scores 0.81 (the narrator against itself scores 0.905; median of
  the 356 voices 0.25; our svara narrator 0.34). The next three are the same artist's other Shivank voices (0.60–0.68);
  the best non-Shivank voice is 0.54. 148 previews were not checked (served from api.us.elevenlabs.io, not allowed).
- Supporting evidence: speech-driven energy up to ~15–16 kHz then a steep drop, which is the ElevenLabs
  mp3_44100_128 signature; it rules out 22–24 kHz models (svara, Chirp 3 HD, Bulbul, XTTS).
- Delivery: F0 mostly 100–220 Hz (median ~165), ~18 semitone range (very expressive), ~5.4 syllables/s; the script is
  Hindi with English words in Latin script ("line", "Bigg Boss", "study"), the usual way to write for ElevenLabs.
- Model (v2 / v3 / v4) not determined: test generation needs a paid plan (free accounts cannot use library voices
  through the API).
- Mix: integrated loudness -19.1 LUFS (whole video), "Curious Cheese original score" bed under the voice almost
  everywhere (it fills most pauses), interview audio inserted raw.
- Use for us: needs at least ElevenLabs Starter (paid, owner decision). Do not clone this voice into svara or any other
  model: it is a real voice artist's licensed voice.

## Description / packaging
- Hindi description with chapters, interview source links ("उनकी अपनी आवाज़ … commentary के लिए"), dated press
  sources, and a transparency line: some things (blank cheque, Kalam meeting, votes) are his own statements and the
  film says them that way. Tags: name variants incl. Devanagari and misspellings.

## What to take
Itihas (Shorts + long-form)
1. On-screen attribution as design: tracked-caps kickers that say whose version it is: "VALMIKI · YUDDHA 6.101",
   "TULSIDAS · LATER VERSION", "TV SERIAL · 1987", "REPORTEDLY". It is exactly our "other versions labelled" rule,
   made visible. Paper-strip label for single-source claims.
2. Location/verse tag bottom-left with an em-dash on scene changes: "— PANCHAVATI · VALMIKI 3.46".
3. Long-form: numbered-lesson/chapter spine with an on-screen table of contents in the cold open, "CHAPTER N" cards,
   a planted object that returns at the end (callback), a hook montage of later shots, and a 1-line research-trust beat
   ("we checked three versions of the Ramayana for this") as the subscribe ask.
4. Stat cards with particle motion for numbers ("14 YEARS", "4 HERBS").
5. Thumbnail: 2-word imperative + one big character (non-deity, or a deity in light-disc form), dark glow background.
6. Description: chapters + sources + a transparency line (we mostly do this already).
Tapri
1. Quote cards with a tracked kicker for official statements ("SUNDAR PICHAI · DEC 2026"), official blog posts as
   tilted clipping cards, a "CLAIMED" paper-strip for anything that is not an official source.
2. Stat cards with motion for numbers.
3. Short keynote/interview clips in a framed, desaturated window with a lower third ("GOOGLE I/O · 2026").
Both
- One unifying grade (grain + dust + vignette) over every layer; a recurring motif shot per episode; a hook that
  previews later images; an end card with a branded line.
