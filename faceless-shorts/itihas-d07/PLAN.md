# Itihas Day 6 · Valmiki Check #6: "Was Ahalya turned to stone?" (plan, 28 Nov 2026)

## Why this topic (from the 27 Nov analytics)
- Myth-busts work when *everyone* holds the myth: Rekha 9k IG, Shabari 2.2k HI, Lakshman's sleep 1.4k IG. The obscure Shraap curse got 51–56.
  The stone Ahalya, brought back to life by Ram's foot, is among the best-known Ramayana images.
- "TV Ramayan vs Valmiki" (Shabari) was the best Hindi Short. The TV stone scene is that tie-in again, recreated by us on the shadow screen.
  No TV footage.
- The famous name goes in the title, which also brings search views (Kumbhakarna: 481 search views).
- A reversal that makes people rewatch, as Kailash did (115% average viewed). In Valmiki, Ram's foot does not touch her. **Ram and Lakshman touch HER feet.**

## Production upgrades over Day 5
| Area | Day 5 | Day 6 |
|---|---|---|
| Hook | Shadow kick, then freeze. One camera lurch on EN (122 px/frame) | Shadow-kit `hookCam` with `thin(0.45)`. **camLint on every shot**: no pan over 60 px per frame. The payoff is the stone cracking and the woman rising, then a freeze on "Valmiki?" |
| First frame | Motion at 0 s | Motion at 0 s, the question spoken at 0 s, header pinned. Target retention-gate motion of at least 0.30 in the first 3 s, and IG skip at or under 41% |
| Hero visual | Flight with four companions | Two new effects. **Unseen Ahalya**: heat shimmer, ash and wind, with no figure. **"A flame veiled in smoke"**: the reveal. Then the feet-touching reversal at about 60% of the runtime |
| Proof | Cite chips, Griffith desk, scorecard | Verse plaque (Sanskrit), with the scorecard "Which text has the stone?" kept as the strongest proof device |
| Follow reason | none | Spoken "next myth tomorrow", plus an end card "Valmiki Check · Day 7 tomorrow" (Itihas IG: 0.06 follows per 1k views) |
| Loop | Loop bridge | Kept: the last shot redraws the hook's frame 0 |
| Voice | HI v1 had cut-offs and 5–6 voices, fixed in v2 | Starts at the v2 standard: svara temp 0.4, 6 takes over 2 kernels, trim_runaway, speaker penalty and gate, completeness check, `voice_full_qa.sh` |
| Length | EN 54.9 s, HI 61.5 s | 50–58 s in both. Lines are kept short from the start, so nothing gets cut late |
| Titles | Day 4 EN title was Hinglish | The EN title is in English and the HI title in Hindi. Both name Ahalya and "TV Ramayan" |

## Pipeline (multi-agent)
1. **Research agent** (running): two sources per claim, a check of the stone across Valmiki recensions, the earliest stone source, the TV episode, and a competitor scout.
2. Script HI and EN (written natively) → hindi_lint → hindi_review (3 runs).
3. In parallel:
   - **Kaggle voice**: HI svara in 2 kernels × 3 takes, and EN VoxCPM2 with 4 takes. Never more than 2 GPU sessions.
   - **Scene agent** builds the shots on placeholder timings (tools/voice_placeholder.py), with the shadow hook and the new art.
4. `voice_full_qa.sh` per language → render → `final_gates.py` → retention gate → 1 s sheets + 2 fps check in both languages → Drive.

## Posting (IST; UK = IST − 5:30)
- Best Itihas slot so far: Shabari at 18:11 IST. The aim is 18:00–20:00 IST (12:30–14:30 UK). If the build runs late, post as soon as it is
  ready, but before 23:00 IST. Itihas shows weak time effects, and quality comes first.
- One Short per channel per day. EN and HI go on separate channels, IG the same day, never two within an hour on one account.
