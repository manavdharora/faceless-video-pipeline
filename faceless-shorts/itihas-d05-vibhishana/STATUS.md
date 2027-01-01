# Itihas Day 5 · Valmiki Check #5: "Ravan ne laat maari?" (27 Nov 2026)

Delivered to Drive: `Itihas Untold/2026-11-27 · Day 5 Vibhishan kick/` (HINDI.mp4, ENGLISH.mp4, captions + settings.txt from meta.json).
Post 14:00 UK (19:30 IST); Related video = the Vibhishana long-form (posted 25 Nov); pin the comment.

## Story
Valmiki Yuddha Kanda 6.16.16-17: words only ("dhik kulapamsanam"), Vibhishan rises with a mace and four companions. The kick is Tulsidas
(Ramcharitmanas, Sundar Kand, before Doha 41). Griffith: the Bengal recension has a kick, so never "Valmiki never". Crowned before the war
(6.19.24-26). Sources: itihas-long03-vibhishana/research (2 src each). CTA: ग़द्दार या धर्मात्मा? / traitor or righteous?

## Build (multi-agent)
- Scout sub-agent: research/2026-11-27-itihas-d05-kick-scout.md (103 Shorts; a channel posted the same claim on 25 Nov, 63k views,
  but only at ~27 s and with no verse; Firecrawl transcripts cost 40 credits).
- Scene sub-agent: src/shots.js + src/art5.js, ported from long-form #3 (shore, flight with four companions, sea-water crowning,
  scorecard, amber screen), Canvas2D transitions (whip-pan, zoom-through, light-leak), split-flap scorecard, long-form promo clip
  (media/lf_crown_<lang>.mp4) in a CRT frame, loop bridge back to frame 0.
- Voice: EN kaggle/itihas-render (VoxCPM2, 4 takes), HI kaggle/itihas-clone (svara clone, 4 takes). trim_runaway on all takes (svara ran on
  in every take), UTMOS-weighted picks with the accuracy guard. HI L1 pinned to t0 (picked take stuttered on "Vibhishan").
- Mix: Earshot SFX (audio/sfx; Itihas mix.py now loads them), no tanh soft-clip, -14 LUFS with a -1.5 dBFS limiter.

## Gates
| | EN | HI |
|---|---|---|
| Hindi review (3 runs) | n/a | FAIL 3.86 / 3.86 / 3.71 (4 rounds; reviewer then marked down its own rewrites) |
| voice_qa | 0 FAIL | 0 FAIL |
| mean CER (picks) | 0.019 | 0.078 (mostly Whisper spelling) |
| readback on final mix | PASS, max 0.052 | WARN, L1 0.19 (धिकार/रावन spellings) |
| babble | PASS | PASS |
| UTMOS (floor 3.5/3.1) | 4.38 / 4.29 | 3.57 / 3.36 |
| IndicMOS | n/a | 3.84 / 3.46 |
| look.py, loudness | PASS, -14.0 LUFS | PASS, -14.1 LUFS |
| length | 54.9 s | 64.2 s (svara slower; tempo above 1.05 dropped UTMOS below the floor; L5's "new video" sentence cut) |
| retention gate | PASS, motion 0.34 open / 0.44 overall | PASS, 0.31 / 0.40 |
By eye: 1 s sheets with the real voice + every frame of both MP4s at 2 fps.

## 27 Nov 2026 (~01:00 UK): Hindi v2 delivered (replaces v1; v1 renamed "OLD v1 (don't post)" in Drive)
Owner on v1: lines 2-4 to tighten; lines cut off; "5-6 distinct voices" in the Hindi. Causes found: trim_runaway's fixed +0.25 s cut landed
inside the next (runaway) word (L5 chopped mid-word, L1 clipped); svara samples a different speaker per take (ECAPA: two clusters, min pair 0.47).
Fixes: trim_runaway cuts in the silence after the last word; voice_qa end-of-line completeness check; tools/speaker_sim.py + speaker gate
(lines vs narrator_hi >= 0.50, all pairs >= 0.52) + picker speaker penalty; svara temperature 0.6 -> 0.4, 6 takes (2 kernels), L3 re-voiced
alone (6 takes, temp 0.35); L1 pinned t1 (t4 had a 2 s gap), L4 pinned t6. Runner: tools/voice_full_qa.sh.
Gates on renders/deliver/d05-HINDI.mp4: voice_qa 0 FAIL (all lines end clean) · speaker PASS (min pair 0.68) · UTMOS 3.71/3.32 · IndicMOS
3.85/3.66 · readback WARN (L1 0.137, Whisper spelling) · babble PASS · look PASS -14.1 LUFS · retention PASS (0.31 open / 0.38 overall) ·
61.5 s · Hindi review FAIL 3.86/3 (rounds: 3.43-3.86; reviewer contradicts itself between runs). By eye: 1 s sheet + all frames at 2 fps.
English re-checked with the new gates: completeness PASS, speaker PASS (min pair 0.59).
