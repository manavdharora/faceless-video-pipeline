---
name: upload-playbook-2026-12
description: "12 Dec 2026 owner decisions after the production research: keep real-song outros, AI disclosure on, sensitive-topic protocol, sends + Trial Reels, length/loop rules, fixed-age analytics"
metadata:
  node_type: memory
  type: project
  modified: 2026-12-12T00:00:00.000Z
---
Owner, 12 Dec 2026: "songs should be fine but incorporate these things and plan next uploads for both channels".

**Owner decisions (don't reopen):**
- Real-song outros stay on Tapri. Mitigation that keeps the song: upload PRIVATE first and read Checks. If a Short is over 60 s AND has a claim, it won't be recommended, so offer a 59 s cut. Tapri length discipline (35-50 s of narration plus about 8 s of song) keeps most cuts under 60 s anyway.
- Itihas narrator: voice Q (VoxCPM2 design b5_s3). Its speaker ref is set in script.json `speaker_ref`.

**Rules now built into the pipeline:**
- AI disclosure: YouTube "altered or synthetic content" YES on both brands (AI narrator voice). Instagram "AI info" label ON. to_drive.py adds an UPLOAD CHECKLIST to every "captions + settings.txt"; the final_gates `meta` gate WARNs when upload_settings has no disclosure.
- Titles: the final_gates `meta` gate FAILs on a doubled phrase, leading punctuation, file-name words, or more than 100 chars. Two live titles had these faults: Tapri GTA "5 cheezein", and the English-channel Day 4 starting "· Day 4.".
- Picture: the final_gates `picture` gate FAILs on black longer than 0.4 s (except a fade in the last 0.5 s), a freeze longer than 5 s, or more than 3 flashes a second. It WARNs on a hold longer than 2.5 s.
- Sensitive-topic protocol (Itihas; BNS 299 risk): flag it at research. Neutral hook ("Serial mein X dikhaya. Valmiki mein Y."), never "you were lied to". Verse card on screen. Label other versions. Pinned citation comment (kanda + sarga + second source).
- Design for sends: one forwardable fact per Reel and an end line worth sending ("jis dost ko ye pata hona chahiye, bhejo"). Post an alternate-hook Trial Reel on IG when there is a real alternative (meta.json "trial_reel": {hook, file}). Keep the cover title inside the middle 3:4.
- Length/loop: Itihas 45-55 s, Tapri 35-50 s of narration, last line flowing back into the first.
- Analytics: `node studio/snapshot.mjs` writes research/analytics/<date>.json and logs each video once at 48 h / 7 d / 28 d (within 1.5x of that age) to research/analytics/age-log.csv. Run it at every session start.

**Still the owner's call (from the report):** scheduled private uploads (needs OAuth app "In production" plus an upload scope), yt-dlp vs the official API for scouting, Meta dubbing vs one voice, a Parler blind test, paid tools, and Mahabharata topics (e.g. Gita Jayanti) under the Valmiki-only rule.

Plan file: faceless-shorts/research/2026-12-12-upload-plan.md.
