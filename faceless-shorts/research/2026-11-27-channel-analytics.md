# Channel analytics review, 27 Nov 2026

Pulled 27 Nov 2026 at 15:01 UK (20:31 IST), read-only: YouTube Data + Analytics through `studio/youtube.mjs` (3 connected
channels) and Instagram Graph insights through `studio/instagram.mjs` (2 accounts). Raw numbers and derived fields are in
`research/analytics/2026-11-27.json`. UK time is GMT in November, so IST = UK + 5:30.

**Data freshness**
- YouTube public counters (views, likes, comments) are live.
- YouTube Analytics lags about 48 h. Daily rows end 24 Nov, so these have little or no analytics yet: Day 4 EN, Day 5 (both
  languages), long-form #2 and #3, and Tapri ep08–ep10. Day 4 HI has analytics for only 79 of its 1,186 views.
- Instagram insights are lifetime per reel.
- **Stayed** = engaged views ÷ views, the viewed-vs-swiped proxy. The playbook benchmark is 70% to work and 80%+ strong.
- **IG watch %** = average watch time ÷ our render length. It's approximate because Itihas IG uses the Hindi cut.

**What I couldn't read**
- Content ID claims: the Data API shows no `regionRestriction` on any video, but claims themselves are visible only in Studio.
- Tapri `subscribedStatus` breakdown: YouTube Analytics returned "An internal error has occurred."
- First attempt on both APIs: Node's built-in fetch ignores the session proxy, so every call failed with "fetch failed". It
  worked with `NODE_USE_ENV_PROXY=1`. Worth adding to the Studio start command in the cloud.

## 1. Per-channel snapshot

| Account | Subs / followers | Total views | 30-day views (Analytics, to 24 Nov) | Subs gained (30 d) |
|---|---|---|---|---|
| YT Itihas EN @ItihasUntoldEnglish | 15 | 8,459 | 7,216 (Shorts 6,715 · long 501) | 11 |
| YT Itihas HI @ItihaasUntoldHindi | 11 | 7,284 | 6,139 (Shorts 6,134 · long 5) | 11 |
| YT Tech Ki Tapri @techtitapri | 3 | 3,130 | 3,125 (all Shorts) | 3 |
| IG @itihasuntold | 1 (API value; please check in the app) | 16,463 across 7 reels | n/a | n/a |
| IG @techkitapri.exe | 5 | 3,267 across 9 reels | n/a | n/a |

YouTube, 30 days by content type:

| Channel | Format | Avg viewed | Avg watch | Stayed |
|---|---|---|---|---|
| Itihas EN | Shorts | 74% | 42 s | 43% |
| Itihas EN | Long-form | 26.7% | 150 s | 21% |
| Itihas HI | Shorts | 63.8% | 36 s | 56% |
| Tapri | Shorts | 45.4% | 22 s | 56% |

- **Traffic:** the Shorts feed brings 78–91% of views. YouTube search is second (EN 991, HI 770, Tapri 262).
- **Audience:** India is 79% of EN-channel views, 94% of HI and 82% of Tapri (Tapri also gets Pakistan 7%, Bangladesh 4%).
- **Engagement:** shares are effectively zero everywhere (1 per channel at most). Comments 0–2 per video. Like rate 1.3–2.6%
  for Itihas, 0.6–1.6% for Tapri.

### Uploads, last 17 days (public views live; analytics columns to 24 Nov)

| Video | Post time | Len | EN views / stayed / avg % | HI views / stayed / avg % |
|---|---|---|---|---|
| Kumbhakarna | 11 Nov 23:10 IST | 73 s | 1,405 / 39% / 57% | 1,102 / 48% / 54% |
| Lakshman Rekha (long-form #1 trailer S1) | 14 Nov 20:35 IST | 35–40 s | 1,274 / 52% / 75% | 1,284 / 59% / 74% |
| Shraap (S2, posted 4–6 min after S1) | 14 Nov 20:40 IST | 40–46 s | 56 / 46% / 50% | 51 / 27% / 43% |
| Long-form #1 Sita Haran | 14 Nov 20:31 IST | 9.4 min | 501 / 20% / 27% | 7 / – / 27% |
| Day 1 Jatayu (Movie vs Valmiki) | 17 Nov 22:00 IST | 52–60 s | 1,596 / 44% / 67% | **37** / 38% / 59% |
| Day 2 Shabari's berries (TV Ramayan vs Valmiki) | 18 Nov 18:15 IST | 54–60 s | 974 / 42% / 56% | **2,217** / 56% / 59% |
| Day 3 Shiv Tandav / Kailash | 20 Nov 23:05 IST | 61–64 s | 1,439 / 39% / **115%** | 1,390 / **63%** / 73% |
| Day 4 Lakshman's 14 years without sleep | EN 25 Nov 23:17, HI 25 Nov **03:31** IST | 51–58 s | 1,144 / pending | 1,186 / (51% on first 79) |
| Long-form #2 Indrajit | 25 Nov 03:21–03:41 IST | 7.4 min | 4 | 3 |
| Long-form #3 Vibhishana | 25 Nov 22:47–23:15 IST | 7.4–8.4 min | 80 | 21 |
| Day 5 Vibhishan kick | 27 Nov 20:20 IST | 55–62 s | 0 (posted ~10 min before the pull) | 2 |

| Tapri (YouTube) | Post time | Len | Views | Stayed | Avg % | IG views / skip / avg watch |
|---|---|---|---|---|---|---|
| ep01 UPI | 14 Nov 18:24 IST | 39 s | 50 | 44% | 52% | **1,541** / 39% / 11.0 s (28%) |
| ep02 Sliding Window (DSA) | 14 Nov 23:51 IST | 37 s | 51 | 24% | 41% | 157 / 66% / 6.7 s |
| ep03 Google Flow free | 17 Nov 18:55 IST | 39 s | 897 | 46% | 41% | 140 / 53% / 8.3 s |
| ep04 GTA history | 18 Nov 18:06 IST | 70 s | 859 | **68%** | 39% | 802 / 37% / 14.6 s (21%) |
| ep06 GTA 6 tonight, 5 things (first song outro) | 18 Nov 19:51 IST | 40 s | **1,239** | 57% | 57% | 150 / 50% / 12.1 s (30%) |
| ep07 RAM prices (song) | 20 Nov 23:03 IST | 59 s | 21 | 52% | 51% | 166 / 52% / 8.1 s |
| ep08 YouTube views (song) | 25 Nov 02:53 IST | 50 s | 13 | 13% | 48% | 169 / 58% / 9.1 s |
| ep09 Google AI Plus (song) | 25 Nov 20:32 IST | 63 s | **0: YouTube still shows "uploaded / processing" after ~48 h** | – | – | 135 / 67% / 5.3 s (8%) |
| ep10 Bigg Boss (song) | 27 Nov 19:49 IST | 110 s | 10 (posted ~40 min before the pull) | – | – | 7 (too new) |

Itihas Instagram, views / skip rate / average watch / saves / shares:

| Reel | Views | Skip | Avg watch | Saves | Shares |
|---|---|---|---|---|---|
| Kumbhakarna | 185 | 46% | 24.8 s | 1 | 0 |
| Lakshman Rekha S1 | **9,081** | 34% | 18.2 s (52%) | 11 | 9 |
| Shraap S2 | 1,475 | 41% | 14.2 s | 0 | 1 |
| Day 1 | 1,750 | 29% | 29.0 s (56%) | 0 | 0 |
| Day 2 | 1,315 | 33% | 21.5 s | 2 | 0 |
| Day 3 | 1,249 | 28% | 24.5 s | 2 | 0 |
| Day 4 (posted 04:28 IST) | 1,408 | **21.5%** (best yet) | 21.5 s | 1 | 0 |
| Day 5 | 0 (just posted) | | | | |

## 2. Top and bottom 3 (videos at least 48 h old)

- **Itihas EN, top**
  - Jatayu D1 (1,596): film tie-in plus myth-bust, "Movie vs Valmiki".
  - Kailash D3 (1,439): best retention we have, 115% avg viewed with the curve above 1.0 to the midpoint. People rewatch;
    a famous stotram plus a curse question.
  - Kumbhakarna (1,405): 481 of its views came from YouTube search, because the name is in the title.
- **Itihas EN, bottom:** Indrajit long-form (4 views, posted 03:41 IST); Shraap S2 (56: the feed never tested it, 8 Shorts-feed
  views, likely because it went up 6 min after S1); Vibhishana long-form (80).
- **Itihas HI, top**
  - Shabari D2 (2,217, 56% stayed): a TV Ramayan scene everyone remembers, posted 18:11 IST, the earliest Itihas slot.
  - Kailash D3 (1,390): **63% stayed, our highest on YouTube**.
  - Rekha S1 (1,284, 74% viewed at 35 s).
- **Itihas HI, bottom:** long-form #2 (3), long-form #1 (7), long-form #3 (21). Among Shorts, Jatayu D1 got 37 views (22 from
  the Shorts feed: not tested, cause unknown; the same video got 1,596 on EN and 1,750 on IG) and Shraap S2 got 51.
- **Tapri YT, top:** GTA 6 5 things (1,239, release-day tie-in, 40 s); Flow (897, "free AI video", 152 search views); GTA history
  (859, 68% stayed but only 39% viewed at 70 s).
- **Tapri YT, bottom:** ep09 (0, stuck processing); ep08 (13, posted 02:53 IST); ep07 (21, 23:03 IST). ep01 and ep02 (50–51)
  were the channel's first day.
- **IG Itihas:** top Rekha 9,081, Day 1 1,750, Shraap 1,475. Bottom Kumbhakarna 185 (46% skip); the others sit at 1.2–1.4k.
- **IG Tapri:** top UPI 1,541 and GTA history 802, the only two with skip under 40%. The other six sit at 135–169 views with
  skip of 50–67%.

## 3. Cross-channel patterns

- **Itihas Hindi vs English.**
  - On the 7 Short pairs, EN totals 7,888 views and HI 7,267. Leave out the Jatayu anomaly and HI leads, 7,230 to 6,292.
  - HI holds viewers better on the same visuals: stayed 48–63% on the four comparable pairs vs EN 39–52%.
  - EN wins subscribers (15 vs 11) and long-form views (501 vs 7). Long-form #1's EN views came from Browse features
    (home/subscription feed: 458).
  - Verdict: keep both. HI is the better Shorts feed, EN the better long-form/search home.
- **Shorts vs long-form.** Three long-forms brought 585 EN and 31 HI views in total, at about 27% viewed (2.5 min of 9.4).
  Shorts brought about 14.6k across the two channels. Long-form is roughly 4% of Itihas views for the most build time.
- **YouTube vs Instagram.**
  - Itihas IG (16.5k views) out-pulls either YouTube channel. Tapri IG ≈ Tapri YT (3.3k vs 3.1k).
  - IG skip rate predicts reach (n = 15 reels):
    - every reel with skip ≤ 41% got ≥ 800 views (8 of 8);
    - every reel with skip ≥ 45.9% got ≤ 185 views (7 of 7).
  - Tapri's IG average watch is 5–15 s (8–30%), against 16–26 s average views on YouTube. The Tapri open loses IG viewers fast.
- **Length vs retention** (small n, confounded by topic).
  - Itihas: 35–40 s Rekha gets 74–75% viewed; 52–64 s Shorts get 53–73% (Kailash is the outlier at 115% EN); 73 s Kumbhakarna
    gets 54–57%.
  - Tapri: 37–40 s gets 41–57%; 70 s gets 39%.
  - Average watch time is what YouTube rewards, and it was highest on the 61–64 s Kailash (46–69 s). Length isn't the bottleneck.
- **Film/TV tie-ins.** On YouTube, Jatayu (film) was top EN and Shabari (TV serial) top HI. Rekha (9k IG) is not a film clip,
  but the 14 Nov notes put its IG lift down to interest in the Ramayana film. Tapri's two GTA 6 release-day reels plus Flow are its only YouTube posts over
  25 views. Bigg Boss (ep10) is the next test.
- **Myth-bust "Valmiki says no" hooks** are now every Itihas post. They work when the myth is one everyone holds: Rekha 9k IG,
  Shabari 2.2k HI, Lakshman's sleep 1.4k IG. They flop when the "myth" is obscure: the Shraap curse got 51–56 on YouTube.
- **Tapri song outros** (ep06–ep10).
  - ep06 (first song outro) was Tapri's best YouTube Short.
  - ep07 and ep08 got 21 and 13 views. ep09 is stuck processing; ep10 is too new.
  - The IG cuts carry no song and stayed flat at around 150, so the IG drop isn't the song.
  - On YouTube the song can't be ruled out. A claim isn't visible through the API, and the outro tail (about 10 s, roughly 16%
    of a 60 s reel) sits where the curves are at 0.07–0.29.
  - Confounded by late-night posting (below). Sample too small to call.
- **Posting time** (UK = GMT; IST = UK + 5:30).
  - Tapri YouTube: inside 18:00–20:00 IST (12:30–14:30 UK), 3 of 4 posts got 859–1,239 views. Late night, 23:00–03:00 IST
    (17:30–21:30 UK), 3 of 3 got 13–51.
  - Itihas shows no clear time effect: Day 4 HI at 03:31 IST still got 1,186, and IG Day 4 at 04:28 IST had the best skip rate.
  - The long-forms posted at 03:21–03:41 IST got 3–4 views.
- **Spacing.** Both "never tested" Itihas Shorts (Shraap S2 on both channels) went up 4–6 minutes after another Short on the same
  channel.

## 4. Trend over time and follower conversion

- **Itihas Day 1 → Day 4 views**
  - YT EN: 1,596 → 974 → 1,439 → 1,144.
  - YT HI: 37 → 2,217 → 1,390 → 1,186.
  - IG: 1,750 → 1,315 → 1,249 → 1,408.
  - Flat: every Short gets one Shorts-feed test batch of about 1–1.6k and then stops. No video has broken out since Rekha.
- **Itihas quality is improving**
  - HI stayed: 38% → 56% → 63% (Day 4: 51% on early data).
  - IG skip: 29% → 33% → 28% → 21.5%.
  - Still under the 70% stayed benchmark everywhere.
- **Back catalogue doesn't carry.** Daily views go back to near zero between uploads (EN 21–24 Nov: 130, 240, 36, 19; HI:
  180, 63, 8, 83). The 4-day gap between Day 3 and Day 4 (21–24 Nov) cost both channels their momentum.
- **Tapri ep01 → ep10**
  - YT: 50, 51, 897, 859, 1,239, 21, 13, 0, 10.
  - IG: 1,541, 157, 140, 802, 150, 166, 169, 135, 7.
  - The channel peaked on 18 Nov (2,086 views that day) and has had under 100 views a day since.
- **Follower conversion** (subscribers per 1,000 views)

  | Account | Subs per 1,000 views |
  |---|---|
  | Itihas EN | 1.8 |
  | Itihas HI | 1.5 |
  | Tapri YT | 1.0 |
  | Tapri IG | 1.5 |
  | Itihas IG | 0.06 (1 follower on 16.5k views, per the API) |

  - Best single Shorts: 3 subs each (Kumbhakarna, Shabari, Kailash HI).
  - On 18 Nov the counts were EN 7 and HI 4 subscribers, so +8 and +7 in nine days.

## 5. Recommendations for 28 Nov – 4 Dec

1. **Fix Tapri ep09 on YouTube today.** It has sat in "uploaded / processing" for about 48 h with 0 views. Check it in the
   Studio app. If it's still stuck, delete it and re-upload in the window (owner action; outward-facing).
2. **Tapri: post only 18:00–20:00 IST (12:30–14:30 UK).** In-window posts got 859–1,239 views; late-night ones got 13–51
   (n = 7, confounded by topic). Itihas can stay at 18:00–21:00 IST, but no more 03:00 IST uploads (long-forms got 3–4 views
   there).
3. **Tapri song outro: check, then test.** Open Studio → Content → Copyright for ep07, ep08 and ep10 to see whether there are
   claims. Then post one in-window reel without the real-song clip on YouTube and compare it with the next one that has it.
   This is a test against the standing outro rule, so it's the owner's call. Also keep the outro short: about 10 s of tail
   sits where retention is already 0.07–0.29.
4. **Tapri topics: ride the event of the day.** GTA 6 release day, the free-AI-video hook and "₹10 UPI in 2 seconds" are the
   only Tapri posts that reached 800+ views (Flow did it on YouTube, UPI on IG). Evergreen DSA (Sliding Window, 51 on YouTube,
   157 on IG) and explainers without a hook (RAM, views counting) didn't. Watch ep10 Bigg Boss at 48 h (Sun 29 Nov, 14:19 UK)
   as the tie-in test.
5. **Itihas: pick myths everybody already believes.** Use TV/film scenes people remember (Shabari's berries, the Lakshman Rekha,
   Lakshman never sleeping), not obscure curses (Shraap: 51–56). Put the famous name in the title, which is also what earns
   search views (Kumbhakarna: 481/536 from search). Next-week candidates still go through the usual two-source research gate:
   Agni Pariksha, the golden deer, Sanjeevani mountain, Ahalya (left out of the film).
6. **One Short per channel per day, every day, and never two within an hour on one channel.** Two Shorts posted 4–6 minutes apart
   got 56/51 views against 1.27k for the first one. The 21–24 Nov gap took daily views from about 1.5k to 8–240.
7. **Pause new long-forms, especially Hindi.** Three long-forms got 616 views (HI 31) at about 27% viewed, against about 1.2k per
   Short. Cut the existing long-form research into Shorts instead. Upload EN long-form only with a Short that points to it.
8. **Work on the first seconds and the follow reason, not length.**
   - Stayed is 39–63% against the 70% target, and IG skip only falls below 25% on Day 4. Study Day 4's opening (IG skip 21.5%)
     and Kailash's (115% EN avg viewed, people rewatch) and repeat them.
   - For Itihas IG (1 follower on 16.5k views), give viewers a series reason to follow: "Valmiki Check Day N, the next myth
     tomorrow" spoken and on screen, plus the pinned debate question.

**Data issues to tidy (owner, in Studio; not changed by me)**
- The Day 4 EN title on the English channel is Hinglish and starts with a stray "· Day 4.".
- Private duplicates: the HI long-form #1 copy on the EN channel and "ep04 gta final" on Tapri.
