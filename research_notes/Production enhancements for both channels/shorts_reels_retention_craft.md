# YouTube Shorts and Instagram Reels: distribution, retention and craft levers (India / Hindi / Hinglish focus), researched 12 Dec 2026

How this was researched, and its limits:
- I used WebSearch only. **WebFetch could not reach any site I tried** from this session: outlierkit.com, socialmediatoday.com, techcrunch.com, support.google.com, creators.instagram.com and about.fb.com all failed DNS, outside the allowed network domains.
- So every citation below rests on search-engine summaries of the linked page, not on a full read. Quotes are as the search tool reported them; I could not check their exact wording.
- Confidence labels:
  - **High**: platform's own page or several reputable outlets agree.
  - **Medium**: one reputable outlet, or the platform's page as summarised.
  - **Low**: vendor or marketing blog, or secondhand.
- I used no Firecrawl tools. No channel names or private details went into any query.
- Where it matters, I compare the findings with the repo's existing evidence: `faceless-shorts/research/retention-playbook.md` (18 Nov 2026), `2026-11-27-channel-analytics.md` and `2026-11-21-tapri-ep08-views.md`.

## 1. What YouTube and Instagram officially say about ranking signals (2025–2026)

### Takeaway
- **YouTube** publishes no ranking weights. It confirms three things:
  - Shorts are tested on a seed audience; when those viewers watch, the Short is shown to more people, and when they swipe, traffic tapers.
  - Studio's "viewed vs swiped away" metric exists.
  - Since 31 Mar 2025, Shorts "views" count every play and replay, while YPP pay and analytics stay on the old metric, now called "engaged views".
- **Instagram** (Adam Mosseri, Jan 2025) names watch time, likes per reach and sends per reach as the top three signals. Sends matter most for reaching non-followers.
- **Both platforms tightened originality rules in 2026**: Instagram on 30 Apr 2026, YouTube Shorts on about 1 Oct 2026. Reach now goes to original or meaningfully transformed content over reposts.

### Cited Findings

**YouTube**
- **Seed-audience test** (2023, older; still the clearest official explanation). Todd Sherman, then Shorts product lead, said each Short is tested on a seed audience: if they watch, traffic expands; if they swipe away, it tapers. — [TechCrunch, 25 Aug 2023](https://techcrunch.com/2023/08/25/youtube-demystifies-the-shorts-algorithm-views-and-answers-other-creator-questions/); [Search Engine Journal](https://searchenginejournal.com/youtube-explains-how-shorts-algorithm-works/494953). Confidence: medium-high, but older.
- **"Viewed vs swiped away"** ("How many chose to view") is defined in YouTube Help as the share of times viewers watched a Short instead of swiping away. YouTube has never said this exact number is a ranking input or what threshold matters. — summarised via [vidIQ, 2026](https://vidiq.com/blog/post/youtube-shorts-algorithm/) and [Metricool](https://metricool.com/youtube-shorts-algorithm). Confidence: high that the metric exists; low for any "X% threshold" claim.
- **Todd Beaupré** (YouTube director of discovery) is reported as saying no single metric decides ranking: clicks, absolute and relative watch time, likes, comments and survey responses are weighted per viewer and per device. The search tool flagged this source's date as questionable. — via [vidIQ](https://vidiq.com/blog/post/youtube-shorts-algorithm/). Confidence: low-medium.

**YouTube view counting**
- **31 Mar 2025 change.** Shorts views count every start or replay, with no minimum watch time. The old metric continues as "engaged views", in YouTube Analytics Advanced Mode. YPP eligibility and revenue still use engaged views, and YouTube said "Views may be higher moving forward." — [TechCrunch, 26 Mar 2025](https://techcrunch.com/2025/03/26/youtube-is-changing-how-youtube-shorts-views-are-counted); [Tubefilter](https://www.tubefilter.com/2025/03/26/youtube-shorts-views-counting-stats/); [Search Engine Journal](https://www.searchenginejournal.com/youtube-changes-shorts-view-counts-no-change-to-monetization/543005/). Confidence: high.
- YouTube advises comparing pre-31 Mar 2025 content on engaged views. Creators expected lower RPM per (now inflated) view. — [Digiday](https://digiday.com/media/youtube-shorts-view-count-update-wins-over-brands-but-creators-arent-sold/). Confidence: medium.
- **24 Aug 2026 extension.** The repo's own ep08 research (from blog.youtube, 19 Aug 2026) says first-frame counting now covers all formats, and recommendations did not change. — `faceless-shorts/research/2026-11-21-tapri-ep08-views.md`, citing [YouTube Official Blog](https://blog.youtube/inside-youtube/engaged-views-youtube-explained/). Not re-verified here.

**YouTube Shorts length and music claims**
- **3-minute Shorts** have existed since Oct 2024 (older). — [quso.ai](https://quso.ai/research/youtube-shorts-length). Confidence: high.
- **Content ID block rule.** YouTube Help says any Short over one minute with an active Content ID claim of any type, manual claims included, "will be blocked globally on YouTube". Shorts of one minute or less are unaffected by this rule. — [YouTube Help 15424877, "Understand three-minute YouTube Shorts"](https://support.google.com/youtube/answer/15424877?hl=en). Confidence: high.
- The official Traditional Chinese version says a blocked Short cannot be played or recommended. — same page ([zh-Hant](https://support.google.com/youtube/answer/15424877?hl=zh-Hant)).
- **Audio library songs.** A song added from the Shorts audio library with YouTube's tools creates a special, invisible, undisputable claim. Most songs can run up to 90 s in a 3-minute Short; some are capped at 60 or 30 s. — [YouTube Help 13486873, Music eligibility for Shorts](https://support.google.com/youtube/answer/13486873?hl=en). Confidence: high.

**YouTube originality and monetisation policy**
- **Shorts originality update (about 1 Oct 2026).** YouTube said it is "updating our recommendation systems to further prioritize original content and reduce the reach of content re-uploaded from other creators". This is not a ban on clipping. Commentary, storytelling or unique editing counts as transformation; minor technical tweaks or template changes do not. — [Social Media Today](https://www.socialmediatoday.com/news/youtube-updates-shorts-algorithm-to-put-more-focus-on-original-content/831976/); [MediaPost, 5 Oct 2026](https://www.mediapost.com/publications/article/418466/youtube-alters-shorts-algorithm-for-originality.html?edition=144047); [Uppbeat](https://uppbeat.io/blog/creator-news/youtubes-shorts-algorithm-now-favors-original-content-over-reposted-clips). Confidence: medium-high.
- **"Mass-produced and repetitious" content (15 Jul 2025, YPP only).** YouTube said this is not aimed at reaction/commentary channels or at "entirely faceless" channels, and channels "using AI to improve their content" still qualify. — [TechCrunch, 9 Jul 2025](https://techcrunch.com/2025/07/09/youtube-prepares-crackdown-on-mass-produced-and-repetitive-videos-as-concern-over-ai-slop-grows); [Plagiarism Today](https://www.plagiarismtoday.com/2025/07/08/youtube-targets-inauthentic-content/). Confidence: high.
- **Renamed "inauthentic content" (Jul 2026).** Three categories: generic or repetitive content; unsatisfying or off-putting content; AI personas on sensitive topics. YouTube says the rules did not change. — [TechCrunch, 20 Jul 2026](https://techcrunch.com/2026/07/20/youtube-clarifies-policies-around-ai-slop-and-upsetting-videos/); [Tubefilter, 13 Jul 2026](https://www.tubefilter.com/2026/07/13/youtube-inauthentic-content-monetization-policy-update/amp/). Confidence: high.
- **Spam policy** separately lists "automated or synthetic mass production" of high volumes of similar content with minimal changes. — [YouTube Help 2801973](https://support.google.com/youtube/answer/2801973).

**Instagram ranking signals**
- **Jan 2025, Mosseri.** "The top three signals that matter most for ranking are watch time, likes and sends… pay close attention to average watch time, likes per reach, and sends per reach." — [Social Media Today, Jan 2025](https://www.socialmediatoday.com/news/instagram-shares-algorithm-2025/738034/). Confidence: high (widely repeated).
- **Likes vs sends by audience.** "Likes are slightly more important for connected content, and sends are slightly more important for unconnected content." Connected means followers; unconnected means recommendations. — same source and [Search Engine Journal](https://searchenginejournal.com/instagram-algorithm-shift-why-sends-matter-more-than-ever/521389). Confidence: high.
- **Sends per reach** is defined as, of everyone who saw the post, how many sent it to a friend in a DM. Mosseri called it one of the most important ranking signals and said rates matter more than raw counts. — [Social Media Today](https://www.socialmediatoday.com/news/instagram-chief-post-share-rates-key-driver-reach/716540/?utm_id=0); [t3n](https://t3n.de/news/instagram-chef-mosseri-warum-viele-reels-views-kein-zeichen-fuer-erfolg-sind-1744320/). Confidence: medium-high.
- **Unsourced weights.** Third-party claims that DM sends weigh "3–5x" likes, or that replay rate was added as a signal, are not traceable to Mosseri. — flagged in [dev.to summary](https://dev.to/stklen/instagram-reels-algorithm-2026-the-3-official-ranking-factors-mme) and [SocialPilot](https://www.socialpilot.co/blog/instagram-reels-algorithm). Confidence: low; don't rely on them.
- **No confirmed Reels ranking change in Aug–Sep 2026.** Mosseri's September comments defended the existing ranking. — [SocialPilot, Sep 2026](https://www.socialpilot.co/blog/instagram-reels-algorithm). Confidence: low-medium (blog).
- **Popular audio isn't penalised (secondhand).** At a July 2026 AMA, Mosseri reportedly said using audio that other creators also use doesn't reduce reach. — [Kontentino](https://www.kontentino.com/q-and-a/trending-audio-instagram-reach/). Confidence: low (no transcript found).

**Instagram skip rate and retention metrics**
- **Skip rate** is the share of views where people swiped away in the first 3 seconds. It replaced the old "view rate" and arrived alongside a Retention chart in Reels insights (coverage dated about 25 Aug 2025). — [Marketing4ecommerce](https://marketing4ecommerce.net/en/retention-and-skip-rate-reels/); [Exchange4media](https://www.exchange4media.com/influence-zone-news/instagram-introduces-skip-rate-new-metric-to-make-brandcreator-conversations-tougher-146829.html); [Social Media Today](https://www.socialmediatoday.com/news/instagram-adds-retention-insights-reels/758464/). Confidence: high.
- **API definition.** Meta's Dec 2025 API update lists Reels Skip Rate as a standard insights field: views skipped in the first 3 s divided by initial plays. Replays are excluded from the denominator. — [Meta for Developers, 3 Dec 2025](https://developers.facebook.com/blog/post/2025/12/03/instragram-api-updates/); [Metricool](https://metricool.com/instagram-reel-analytics/). Confidence: medium-high.

**Instagram originality**
- **30 Apr 2026.** Accounts that mostly share content they didn't create or meaningfully transform won't be recommended to non-followers. This now covers Reels, photos and carousels. Followers still see them. Eligibility returns when most posts in a 30-day window are original. Standing shows in Account Status. — [TechCrunch, 30 Apr 2026](https://techcrunch.com/2026/04/30/instagram-restricts-reach-of-content-aggregators-in-new-crackdown/); [Tubefilter](https://tubefilter.com/2026/04/30/instagram-removes-algorithm-recommendations-repost-content-aggregator); [PetaPixel](https://petapixel.com/2026/04/30/new-instagram-policies-target-reposted-content/). Confidence: high.
- **Duplicates.** "When we find two or more identical pieces of content on Instagram, we will only recommend the original one." — [Instagram Creators blog](https://creators.instagram.com/blog/rewarding-original-creators-on-instagram). Confidence: high.

**Instagram formats and tools**
- **Trial Reels** are shown only to non-followers, stay off the grid unless shared later, and return metrics after about 24 h. — [TechCrunch](https://techcrunch.com/?p=2787261); [Express Tribune](https://tribune.com.pk/story/2515314/entertainment). Confidence: high.
- **Early Access Reels** (test from Jan 2026): new Reels shown only to followers for the first 24 h. — [SocialPilot](https://www.socialpilot.co/blog/instagram-reels-algorithm). Confidence: low-medium.
- **3-minute Reels.** Reels up to 3 minutes are eligible for recommendation; previously only reels up to 90 s were. — [Instagram Creators blog](https://creators.instagram.com/blog/the-latest-with-instagram?). Confidence: medium-high.
- **Long-form shift (Oct 2026).** Mosseri said he had long opposed long-form because shorter content drives more shares and DMs. Instagram then began testing long horizontal videos ("Features", up to 90 min), with up to eight short clips linkable to them. — [TechCrunch, 26 Oct 2026](https://techcrunch.com/2026/10/26/watch-out-youtube-instagram-goes-from-short-form-to-90-minute-videos/); [ABC27](https://www.abc27.com/national/instagram-now-testing-videos-up-to-90-minutes-long-in-major-shift/amp/). Confidence: medium.
- **Meta AI translation.**
  - Translate, dub and lip-sync Reels between Hindi and English, free, for all public Instagram accounts where Meta AI is available, with a visible badge; viewers can turn it off. — [Meta newsroom, Oct 2025](https://about.fb.com/news/2025/10/translate-dub-and-lip-sync-your-reels-between-hindi-and-english-now-on-instagram-and-facebook/); [TechCrunch, 9 Oct 2025](https://techcrunch.com/2025/10/09/meta-adds-hindi-and-portuguese-support-for-its-ai-translation-feature-for-reels).
  - Extended on 16 Jan 2026 to Bengali, Tamil, Telugu, Kannada and Marathi. — [Instagram Creators blog](https://creators.instagram.com/blog/meta-ai-translations); [Deccan Herald](https://www.deccanherald.com/amp/story/technology%2Fartificial-intelligence%2Finstagram-facebook-reels-creators-get-ai-powered-indian-languages-dubbing-feature-3867181). Confidence: high.

### Inferences

**Your "stayed" proxy**
- The repo's "stayed" (engaged views ÷ views) is still a sound stand-in for viewed vs swiped. Studio's own "chose to view" figure is the direct number and should be logged as well.
- The playbook's "70% to work, 80% strong" benchmark has no official source; YouTube publishes no thresholds. Treat it as a house target, not a platform rule.

**Tapri song outros (new, and the most important finding for Tapri)**
- On YouTube, a Short **over 60 s** with a real song clip that Content ID matches is blocked worldwide, and per the zh-Hant help page cannot be recommended.
- Tapri ep09 (63 s, song outro, stuck "uploaded / processing", 0 views after ~48 h) and ep10 (110 s, song outro) both fall in that zone. A global block would explain ep09 better than "processing" does.
- **Rule:** any Tapri Short with a real song clip must be **≤ 60 s total**. Otherwise add the song through the Shorts audio library (special claim, allowed up to 60–90 s), or drop the clip from the YouTube cut.
- This upgrades the analytics note's "song can't be ruled out" to a **concrete mechanism for over-60 s cuts**.
- For ≤ 60 s Shorts, a claim normally affects revenue, not playback, so the poor ep07/ep08 results more likely come from late-night posting.

**Originality (2026)**
- Itihas is fully original animation, so it is safe.
- Tapri's playbook rule "full-bleed trailer or brand footage every line" is the exposed part. Keep the footage transformed: narration over it, own avatar cut-in, overlays and graphics, under a third of runtime as raw third-party footage.
- Never post another creator's clip near-untouched. On Instagram, too many low-originality posts can switch off recommendations for the whole account for 30 days.

**Sends per reach**
- This is IG's main signal for reaching non-followers, and the repo's analytics show shares are effectively zero on every account. This is the biggest unaddressed lever in the existing playbook, which is built around retention only. See the craft levers in section 2.

**Instagram tools**
- Trial Reels are a free A/B tool for hooks with non-followers and fit a small account. Early Access Reels (followers first) does not help an account with 1–5 followers.
- Meta AI Hindi↔English dubbing could put Itihas's single IG account in front of both language audiences without a second account. Caveat: it voice-clones the narration, which may clash with the "one voice" rule. Test it on one reel.

### Gaps
- No primary YouTube statement (Creator Insider or Creator Liaison) on how much "viewed vs swiped" or engaged views weigh in ranking. I could not fetch Creator Insider pages, and the search returned only third-party summaries.
- I couldn't confirm whether YouTube's Oct 2026 originality announcement came via Rene Ritchie or Creator Insider; only one low-authority site claims it.
- No official statement on whether loops or replays count as a positive ranking signal on either platform.
- I couldn't verify the exact text of Mosseri's July 2026 AMA on popular audio.
- I couldn't confirm a 2026 YouTube Shorts multi-language audio or auto-dub lip-sync status; sources conflict.

## 2. Evidence-backed craft levers: hook, length, pacing, captions, loops, audio (data vs folklore)

### Takeaway
Hard public data on craft levers is thin:
- Most "X% lift" figures are vendor marketing.
- The strongest evidence is the platform metric definitions (IG skip = swipe in the first 3 s; YouTube viewed vs swiped) and length benchmarks from large brand datasets (Socialinsider: 45–60 s Reels lead on views; long Reels fall off steeply).
- **The repo's own scout measurements are better evidence than anything published.** Those are speech at 0.0 s and frame-change share about 0.37 in the first 3 s among winners.
- The craft gap the existing playbook leaves open is **shareability (sends) and loops**, not the opening.

### Cited Findings

**Hook (first 1–3 s)**
- Both platforms measure the opening explicitly. Instagram's skip rate counts swipes in the first 3 s. — [Meta for Developers](https://developers.facebook.com/blog/post/2025/12/03/instragram-api-updates/). YouTube's viewed vs swiped is the Shorts equivalent. — [vidIQ](https://vidiq.com/blog/post/youtube-shorts-algorithm/). Confidence: high.
- **Vendor figures** (Zebracat, 2025): a "19% retention gain" from a hook in the first 2 s, and a "60% lower swipe rate" for clips that hold past 5 s. They are the vendors' own data with unclear method. — via [RedHub](https://blog.redhub.ai/first-3-seconds-of-a-video); [GreenFrog Labs](https://greenfroglabs.com/blog/video-hooks-scroll-stopping-2026). Confidence: low.
- **"65% of people who watch 3 s watch 10 s"** is widely attributed to Meta, but no primary source was found. — [search summary of hook blogs](https://www.go-viral.app/blog/hook-first-3-seconds/). Confidence: low; treat as folklore.
- **Hook A/B testing** cut skip rate by 35% on average, per a vendor claim. — [Virvid.ai](https://virvid.ai/blog/first-3-seconds-hook-faceless-shorts-2026). Confidence: low.
- **Academic paper (2026)** on opening strategies admits a limited sample. — [JAAFR](https://rjwave.org/jaafr/papers/JAAFR2604815.pdf). Confidence: low.
- **Repo data.** In-house measurement of 16 winners found:
  - speech at 0.0 s in every one;
  - median frame-change share 0.37 in the first 3 s (ours 0.04–0.28);
  - median first hard cut about 3 s.
  - IG skip ≤ 41% → ≥ 800 views on 8 of 8 reels; skip ≥ 45.9% → ≤ 185 views on 7 of 7.
  - — `faceless-shorts/research/retention-playbook.md`; `2026-11-27-channel-analytics.md`. Confidence: medium (small n, but your own feed).

**Length**
- **Socialinsider (6M Instagram Reels, brand accounts):** 45–60 s Reels led on engagement and views. Median views:
  - under 30 s: 4,700;
  - 45–60 s: 10,374;
  - over 3 min: 4,428.
  - Engagement 0.35% at 45–60 s vs 0.15% above 3 min, with a "steep" fall-off past 3 min. A second Socialinsider page also names 120–180 s as a strong band.
  - — [Socialinsider, video statistics](https://www.socialinsider.io/social-media-benchmarks/social-media-video-statistics); [Socialinsider Reels guide](https://www.socialinsider.io/blog/instagram-reels-analytics-guide/). Confidence: medium (brand accounts; length is confounded with content type, as [Ethos Engine](https://ethosengine.io/insights/reel-tiktok-video-length-views-vs-watch-time) notes).
- **YouTube Shorts length, conflicting vendor data:**
  - OpusClip: 15–30 s Shorts retain best, "often above 80%". — [OpusClip](https://www.opus.pro/blog/ideal-youtube-shorts-length-format-retention). Confidence: low-medium.
  - Inflow Network, cited secondhand (5,400 Shorts, 2025): 50–60 s Shorts got about 22× the views of under-10 s ones. — via [Piktochart](https://piktochart.com/blog/how-long-youtube-shorts/). Confidence: low-medium.
  - quso.ai (108k matured Shorts): 11–20 s had the highest median views (901); under 10 s got 514; over 90 s got 51. — [quso.ai](https://quso.ai/research/youtube-shorts-length). Confidence: medium (largest sample found, but a vendor).
- **Third-party retention targets** by length: over 60% for under 15 s, over 50% for 15–30 s, over 40% for 30–60 s. — [gofaceless.ai](https://www.gofaceless.ai/en/blog/youtube-shorts-retention-rate-benchmarks). Confidence: low.
- **Completion vs length (secondhand):** 72% completion for very short Reels vs 46% or lower after 60 s, from a separate study of viral Reels. — via [Socialinsider search summary](https://www.socialinsider.io/blog/instagram-reels-analytics-guide/). Confidence: low.

**Captions and on-screen text**
- **Sound-off folklore.** "85% watch on mute" traces back to Facebook feed video (old), not Shorts or Reels. Verizon/Publicis reported 92% of mobile viewers with sound off (older study). — [Kapwing subtitle statistics](https://kapwing.com/resources/subtitle-statistics); [3Play Media](https://www.3playmedia.com/blog/studies-find-captions-improve-engagement). Confidence: low for short-form today.
- **Older caption figures:**
  - Meta internal: captions raised view time about 12% on average (Facebook feed ads, older);
  - Verizon/Publicis: 80% more likely to finish a video with subtitles (older).
  - One sponsored study found no notable difference in average watch time.
  - — [Vimeo](https://vimeo.com/blog/post/subtitles-increase-traffic-and-conversion-rates/); [TechRadar, sponsored by Veed](https://www.techradar.com/pro/why-you-need-to-add-subtitles-to-your-online-videos-and-its-not-just-because-69-percent-of-viewers-watch-on-mute). Confidence: low-medium, old.
- **Word-by-word highlighted captions** are claimed to lift watch time 18–23% vs static captions. — [dev.to vendor post](https://dev.to/clamper_ai/how-ai-caption-styles-affect-watch-time-and-engagement-409i). Confidence: low.
- **India, 2025: non-verbal Shorts did well.** Tubefilter reports Indian viewers "really digging non-verbal Shorts", and Epidemic Sound's 2026 predictions list non-verbal Shorts as a breakout route. — [Tubefilter, 15 Dec 2025](https://www.tubefilter.com/2025/12/15/youtube-2025-culture-and-trends/amp/); [Epidemic Sound](https://www.epidemicsound.com/blog/youtube-trends-2026/). Confidence: medium.

**Loops and rewatches**
- **Average percentage viewed above 100%** comes from replays. Shorts auto-replay, and replays count toward watch time. — [vidIQ](https://vidiq.com/blog/post/double-youtube-watch-time-looping-shorts); [ContentStudio](https://contentstudio.io/blog/youtube-shorts-analytics-guide). Confidence: high on the mechanism.
- **Case study.** One animator's average viewed went from 96.8% (Jan 2021) to 187.1% (Apr 2021) after making seamless-loop Shorts. One creator, before and after, 2021, so old. — [vidIQ](https://vidiq.com/blog/post/double-youtube-watch-time-looping-shorts). Confidence: low-medium.
- **No official confirmation** that loops boost distribution, and APV above 100% doesn't prove completion. — [CapCut explainer](https://www.capcut.com/create/short-form-video-loop-count). Confidence: medium on the caveat.
- **Instagram skip rate excludes replays** from its denominator, so loops don't flatter the skip metric. — [Metricool](https://metricool.com/instagram-reel-analytics/).
- **Repo data.** Kailash D3 EN reached 115% average viewed, with the curve above 1.0 to the midpoint (famous stotram plus a curse question). It is the best-retaining Itihas Short. — `2026-11-27-channel-analytics.md`.

**Audio**
- **Trending audio:** not penalised per Mosseri, secondhand (see section 1). Third-party claims that trending audio grows reach and original audio converts followers are opinion. A Manychat sample found trending audio on 36.7% of the Reels it reviewed (one creator's dataset). — [Kontentino](https://www.kontentino.com/q-and-a/trending-audio-instagram-reach/); [Chartlex](https://www.chartlex.com/blog/marketing/trending-audio-instagram-reels-algorithm-2026); [Manychat](https://manychat.com/blog/?p=18241). Confidence: low.
- **Top Shorts audio in India, 2025:** "Passo Bem Solto (Slowed)" by Atlax was the most-used song on Shorts in India in 2025. — [Tubefilter](https://www.tubefilter.com/2025/12/15/youtube-2025-culture-and-trends/amp/). Confidence: medium.
- **Royalty-free audio** from the YouTube Audio Library gets no Content ID claim. — [YouTube Help 13486873](https://support.google.com/youtube/answer/13486873?hl=en). Confidence: high.

**Pacing and cut frequency**
- I found no credible public dataset on cut frequency for Shorts or Reels. The repo scout's "frame-change share" metric is the best available evidence. — `retention-playbook.md`.

**Human effort**
- YouTube's global 2025 trends report says viewers increasingly place "a premium on substantial human effort amid AI-driven production". — [Tubefilter](https://www.tubefilter.com/2025/12/15/youtube-2025-culture-and-trends/amp/). Confidence: medium.

### Inferences
Each lever below gives the evidence, a confidence level, then (a) Itihas, 45–60 s Hindi/English myth vs Valmiki with the 2D rig, and (b) Tapri, 30–60 s Hinglish tech-news. "New" marks what the existing playbook doesn't already cover.

**L1. Hook at 0.0 s plus full-bleed motion.** Already in the playbook; the evidence confirms it.
- **Evidence:** both platforms judge the first ~3 s (high). In-house winners all speak at 0.0 s (medium). The vendor lift numbers are low confidence. Keep the gate.
- **(a) Itihas:**
  - Open on the myth as a belief the viewer already holds, spoken over a full-frame moving set, e.g. "Sabko lagta hai Lakshman Rekha…". Then deny it in sentence 2 ("Valmiki mein aisi koi rekha nahi").
  - Your data shows myth-busts only work when the myth is widely held (Rekha 9k IG vs Shraap 51). Add a "is this myth famous?" check at the topic stage, e.g. YouTube search autocomplete or scout views.
- **(b) Tapri:**
  - Open with the number or consequence ("₹0 mein Google ka AI Plus — par ek catch hai") over full-bleed footage.
  - IG average watch for Tapri is 5–15 s, so the IG cut needs an even harder first second than the YouTube cut: text slam plus voice on frame 0.

**L2. Design for sends** (new; the biggest gap). Sends per reach is IG's main signal for non-follower reach (high), and your shares are ~0.
- **(a) Itihas:**
  - Build one "did you know this?" fact per episode that people want to forward to family, or to the friend who believes the TV version.
  - End on a question that invites sending without asking for it, e.g. "Ghar mein kisko lagta hai ki Lakshman Rekha Valmiki mein hai?".
  - Put the myth vs source verdict as a still, screenshot-able end card (≤ 1 s), so a DM preview makes sense.
- **(b) Tapri:**
  - Practical, money or job-relevant facts (free tools, price drops, scams) are the forwardable genre in India. Close with "Us dost ko bhejo jo abhi bhi ₹… de raha hai", kept short.
  - The comment-keyword CTA from the standing rules remains, but sends beat comments for non-follower reach.
- **Risk:** keep it natural. I did not verify Meta's current engagement-bait rules, so avoid literal "tag 3 friends" lines.

**L3. Length: keep 40–60 s.** The playbook's view stands; the sources add nuance.
- **Evidence:** IG brand data favours 45–60 s for views (medium). YouTube vendor data is split: short for % retained, ~50–60 s for raw views. Your best % viewed was 35–40 s, while average watch time was best at 61–64 s (Kailash).
- **(a) Itihas:** 45–55 s. Over 60 s only if the story genuinely needs it, and never with a claimed music bed.
- **(b) Tapri:** **hard cap 60 s on any cut that carries a real song clip** (Content ID block, high confidence). Otherwise 35–50 s; Tapri curves sag after ~40 s.

**L4. Loops** (new as a deliberate technique).
- **Evidence:** replays lift APV above 100% (high); a distribution boost is unconfirmed (low).
- **(a) Itihas:** write the last line so it flows into line 1. For example, end "…aur isiliye Valmiki kehte hain —" and cut back to the cold open "Lakshman Rekha kabhi thi hi nahi". Match the last frame to frame 0 (same set and camera). A known chant or stotram motif (Kailash 115%) invites rewatching.
- **(b) Tapri:** loops conflict with the "coding ka soundtrack" outro. Consider a 1–2 s song sting that ends on a visual matching frame 0, or a loop only in the IG cut, which has no song.

**L5. Captions and pinned header.** Already in the playbook; keep them.
- **Evidence:** weak and old for lift numbers (low-medium). India's appetite for non-verbal Shorts (medium) argues for visuals that read with sound off.
- **(a) Itihas:** the pinned question header plus big lower-middle captions in both languages. Devanagari for the HI cut; check readability at phone size (≥ 30 px rule already in place).
- **(b) Tapri:** word-synced Hinglish captions in Roman script. English tech nouns stay English. Highlight numbers and rupee figures.

**L6. Audio.**
- **Evidence:** trending audio is not penalised (low); originality matters more (high). Royalty-free YouTube Audio Library tracks are claim-free (high).
- **(a) Itihas:** keep original or royalty-free beds. Recognisable chants or stotrams correlate with your best retention, but use self-performed or public-domain renditions only; a label recording on a 60+ s Short risks a block.
- **(b) Tapri:**
  - On the IG cut, adding the song of the day from Instagram's own music library (rather than baking it in) is the low-risk route.
  - On YouTube, add it via the Shorts audio library, or keep the Short ≤ 60 s.

**L7. Originality hygiene** (new).
- **(a) Itihas:** safe.
- **(b) Tapri:**
  - Keep raw third-party trailer or brand footage a minority of screen time, always under narration and graphics.
  - Never re-post a vertical clip from another creator.
  - Vary the template enough episode to episode that it isn't "generic or repetitive" under YPP's inauthentic-content rule.

**L8. Trial Reels as the hook-test bench** (new).
- Post the HI and an alternate-hook version as a Trial Reel to non-followers. Compare skip rate and 24 h views, then promote the winner.
- This replaces guessing and stays within "free / local tools".

**L9. Meta AI Hindi↔English dubbing on IG** (new, test only).
- One account could serve both language audiences. Check that the cloned voice is acceptable under the one-voice rule, and that captions still match the dubbed audio. Burned-in captions are in one language, which is a real conflict.

### Gaps
- No credible dataset on cut frequency or visual pacing, voice energy or words-per-second vs retention. The repo's own scout data (3.3 words/s median for Hinglish winners) stays the best reference.
- No 2025–2026 independent study isolating caption style, or burned-in vs auto captions, on Shorts or Reels.
- No data on whether ending on a question raises comments or retention on Shorts specifically.
- Vendor length studies conflict and none uses YouTube's own data.

## 3. What is different for Indian audiences

### Takeaway
- India is YouTube Shorts' largest audience: 650M+ monthly logged-in Shorts viewers in June 2025, 700M+ per Brandcast India on 10 Dec 2026. Reels is reported as India's top short-video platform (Meta-commissioned).
- The audiences only partly overlap: 44% of Shorts users don't use Reels. **Posting to both is right.**
- Regional and translated content is rising.
- Reliable hour-by-hour IST usage data was not found. Your own data (18:00–20:00 IST worked for Tapri; late night failed) is the best guide.

### Cited Findings

**Scale**
- **Shorts viewers:** more than 650 million monthly logged-in Shorts viewers in India as of June 2025 (Google internal data, Brandcast 2025). — [Google India blog, Brandcast 2025](https://blog.google/intl/en-in/brandcast-2025-ctv-shorts-and-youtube-as-indias-new-tv/); [Storyboard18](https://www.storyboard18.com/digital/as-indias-viewing-habits-shift-youtube-arms-advertisers-with-ai-and-new-targeting-81008.htm). Confidence: high.
- **Brandcast 2026** (Google India blog, dated 10 Dec 2026, as summarised by search): over 700 million monthly logged-in Shorts viewers, and over 120 million adults on connected TV in India. — [Google India blog, Brandcast 2026](https://blog.google/intl/en-in/products/platforms/brandcast-2026-welcome-to-the-new-era-of-youtube). Confidence: medium (not read in full).
- **Overlap:** a GWI survey cited at Brandcast 2025 found 44% of Shorts users don't use Instagram Reels. In a Google/Material survey, 72% said Shorts ads introduced them to new brands. — [Free Press Journal](https://www.freepressjournal.in/tech/87-indians-prefer-youtube-over-traditional-tv-watch-72-minutes-of-it-daily); [Google Brandcast 2025](https://blog.google/intl/en-in/brandcast-2025-ctv-shorts-and-youtube-as-indias-new-tv/). Confidence: medium (platform-commissioned).
- **Earlier milestones (older):** Shorts had a trillion+ cumulative views in India by 2024 (Neal Mohan, Brandcast 2024) and 3.5B daily views in India in Jan 2021, during beta. — [Tubefilter, 8 Aug 2024](https://www.tubefilter.com/2024/08/08/india-youtube-shorts-one-trillion-views/); [Exchange4media](https://www.exchange4media.com/digital-news/youtube-shorts-garnering-35-billion-daily-views-in-india-susan-wojcicki-110505.html).
- **Connected TV:** reached 75M+ adults in India in April 2025 and is YouTube's fastest-growing screen in India. — [Afaqs](https://www.afaqs.com/news/digital/youtubes-new-ad-solutions-urban-rural-targeting-immersive-ctv-mastheads-10451996); [Exchange4media](https://www.exchange4media.com/digital-news/connected-tv-has-emerged-as-the-fastest-growing-screen-for-youtube-in-5-yrs-google-india-130076.html). Confidence: high. Whether Shorts are watched much on TV is unknown.

**Reels in India (Meta-commissioned)**
- **Sep 2025 Meta/Ipsos study** (3,500+ people, 33 centres): Reels is India's leading short-form video platform, ahead of TV, YouTube and others surveyed. — [Meta newsroom, Sep 2025](https://about.fb.com/news/2025/09/five-years-on-reels-reigns-as-indias-top-short-form-video-platform/). Confidence: medium (sponsored).
- **Jun 2026 Meta/Ipsos study** (4,000+ respondents, 23 locations including Tier II/III and rural):
  - daily engagement 98% urban, 94% rural;
  - 89% of Gen Z engage with Reels daily;
  - Reels drive product discovery for 81%.
  - — [Meta newsroom, Jun 2026](https://about.fb.com/news/2026/06/reels-is-shaping-indias-video-first-future-across-gen-z-women-bharat/); [FoneArena](https://www.fonearena.com/blog/484311/india-reels-usage-among-gen-z-report.html); [PPC Land](https://ppc.land/metas-reels-now-drives-81-product-discovery-across-india-study-finds/). Confidence: medium (sponsored).

**Language and culture**
- **Translated content:** Google's 2025 India recap says language is no longer a barrier, citing MrBeast in fluent Telugu. A survey figure that 77% of Indian Gen Z watch translated content appears in secondary reports but not in Google's text. — [Google India, 2025 trends](https://blog.google/intl/en-in/products/platforms/2025s-biggest-trends-on-youtube-that-gave-india-a-new-shared-vernacular/); [TechnoSports](https://technosports.co.in/youtube-2025-trends-reveal-india-new-language/?amp=1). Confidence: medium for the trend, low for the 77%.
- **Indic preference:** a Google document says about 93% of YouTube viewers in India prefer Indic-language content. It is undated and covers YouTube overall, not Shorts. — [Google, "Architects of a parallel frontier"](https://services.google.com/fh/files/blogs/architects_of_a_parallel_frontier_how_the_ingenuity_of_indian_creators_and_fans_is_shaping_a_new_digital_video_wave.pdf). Confidence: low-medium.
- **Regional languages** are surging after Hindi and English, with Tamil, Telugu and Kannada dominant (Meta-Ormax micro-drama report). — via [search summary of Meta/Indian Television coverage](https://indiantelevision.com/iworld/reels-now-drives-discovery-culture-and-commerce-across-india-meta-study/). Confidence: low-medium.
- **2025 India trends** included AI-generated meme characters made local ("Tung Tung Tung Sahur"), Kumbh Mela among the top trends, and Shorts AI tools (Inspiration tab, Edit with AI, Auto Dubbing). — [Google India blog](https://blog.google/intl/en-in/products/platforms/2025s-biggest-trends-on-youtube-that-gave-india-a-new-shared-vernacular/); [Business Today](https://www.businesstoday.in/technology/news/story/youtubes-biggest-trends-of-2025-kumbh-mela-labubu-doll-squid-game-among-top-hits-506441-2025-12-12). Confidence: medium-high.

**Time spent and posting windows**
- **Time spent:** about 1.2 h a day on short-form video for the average user (Redseer, 2023, older). — [Business Insider India](https://www.businessinsider.in/tech/news/one-in-six-indians-spends-1-2-hours-a-day-scrolling-through-shorts-reels-more-such/articleshow/105070572.cms). Confidence: medium, dated.
- **Posting windows:** an unsourced guide suggests 8–9 AM, 12–1 PM and 7–10 PM IST, and 12 PM and 7 PM IST for Reels. — [FluxNote](https://fluxnote.io/guides/best-time-to-post-social-media-india-2026). Confidence: low.
- **Repo data:**
  - Tapri YouTube posts at 18:00–20:00 IST (12:30–14:30 UK, GMT) got 859–1,239 views on 3 of 4; posts at 23:00–03:00 IST got 13–51 on 3 of 3.
  - Itihas HI holds viewers better than EN on the same visuals (stayed 48–63% vs 39–52%).
  - India is 79–94% of views.
  - Shorts posted 4–6 min after another Short on the same channel were "never tested".
  - — `2026-11-27-channel-analytics.md`.

### Inferences
- **Two platforms.** Since 44% of Indian Shorts users don't use Reels, the two-platform approach reaches genuinely different people. Keep posting native cuts to both: the IG cut without a baked-in claimed song, the YouTube cut ≤ 60 s if it has one.
- **Hindi first for Itihas.** Hindi is the stronger Shorts feed for Itihas (your data), and the Indic-preference evidence agrees. Meta AI dubbing to Bengali, Tamil, Telugu, Kannada and Marathi on IG is a free reach test for Itihas, where Ramayana stories travel across languages. Watch the one-voice rule and caption mismatch.
- **Posting time.** Without platform hourly data, keep using your own windows: 18:00–20:00 IST is 12:30–14:30 UK in winter (GMT), or 13:30–15:30 UK from 29 Mar 2027 when the UK moves to BST.
- **Spacing.** Space same-channel Shorts by hours, not minutes.
- **Data use.** Mobile-data cost wasn't evidenced in 2025–26 sources, but short 40–60 s runtimes and legible, sound-optional visuals suit the "non-verbal Shorts" trend.

### Gaps
- No 2025–2026 breakdown of YouTube Shorts viewing by Indian language (Hindi vs English vs regional).
- No reliable hour-by-hour IST usage curve for Shorts or Reels; I couldn't open the Statista and DataReportal charts.
- No data on how much Shorts viewing happens on connected TV in India.
- No 2025–26 evidence on mobile-data habits affecting short-video length or quality choices.

## 4. What retention-focused faceless mythology/history and tech-news Shorts channels do

### Takeaway
- Public, measured evidence on what makes niche faceless mythology or tech-news Shorts work is almost non-existent. The web offers channel stat pages and anecdotes.
- The repo's own scout (Whisper transcripts plus frame-motion measurement of top Ramayana and GTA Shorts) is stronger than anything found externally and should stay the primary method.

### Cited Findings
- **Large animated Hindi mythology channels exist at scale.** One listed channel shows about 1.28M subscribers and about 1.2M average views per video over 397 uploads (third-party estimate). — [Nexlev stats page](https://www.nexlev.io/youtube-stats/@kahaniyaan). Confidence: low (estimates; the channel name was surfaced by search, not queried).
- **Big studios are moving animated mythology onto YouTube:**
  - Zee-backed "Lord Tirupati Balaji – The Film" premiered on YouTube from 20 Feb 2025. — [Indian Television](https://indiantelevision.com/?p=229318).
  - An animated Hanuman project's first trailer passed 300k views in 48 h. — [Outlook Respawn](https://respawn.outlookindia.com/amp/story/pop-culture/pop-culture-news/bal-hanuman-success-points-to-new-era-for-indian-animation).
  - Confidence: medium.
- **AI devotional content is being funded.** A devotional label launched revenue-sharing for AI devotional creators. — [Indian Television](https://wordpress.indiantelevision.com/?p=20680). Confidence: low-medium. Implication: the mythology niche is getting more crowded with AI output, which raises the value of visible craft and sourcing.
- **Mass-produced AI channels** are a known phenomenon; one AI animal channel was reported earning ₹38 crore a year. — [Siasat](https://www.siasat.com/this-ai-monkey-channel-is-earning-rs-38-crore-a-year-on-youtube-3318906/). Confidence: low.
- **Repo scout findings on proven winners in your exact format:**
  - "What does Valmiki actually say?": 4.8M views on a 9.7k-subscriber channel.
  - A single-still "Chhaya Sita" Short: 84M.
  - Ramayana winners run long (median 110 s, Hindi narration).
  - GTA winners run 40 s.
  - Winning Hinglish tech or gaming reels speak at 2.7–4.5 words/s (median 3.3), use "tum", "number + scene" items of about 4 s, and end on a question.
  - — `retention-playbook.md`; `hinglish-reel-language.md`. Confidence: medium.

### Inferences
- **The single-still result** (84M views on a static frame with a provocative question) and India's appetite for non-verbal Shorts both say the same thing: in mythology, **the question carries more than the animation**. Topic and question selection (a famous belief, a contradiction) is probably a bigger lever than more motion once the motion gate passes.
- **Visible sourcing as a differentiator** (Itihas). As AI devotional content floods the niche and YouTube rewards "human effort", show the source on screen: a canto or sarga reference card, e.g. "Valmiki Ramayana, Aranya Kanda 45". Two sources per claim is already a rule; surfacing it is cheap and builds trust.
- **Topical tie-ins** (Tapri). Release-day relevance drove its only breakouts (GTA 6), so news-pegged, practical topics posted in the 18:00–20:00 IST window are the repeatable pattern.

### Gaps
- No public, measured study of faceless mythology or history Shorts or Hinglish tech-news Shorts retention (hooks, length, pacing). The niche's best practices are known only through creator anecdote and in-house scouting.
- No data on how Content ID treats Indian label songs in YouTube Shorts beyond the general rules. A per-song check (Shorts audio library availability and per-track cap) is needed each episode.

## Where this differs from or adds to the existing repo playbooks
Per the brief, this list collects changes against `faceless-shorts/research/retention-playbook.md` and `2026-11-27-channel-analytics.md`:
- **Adds Content ID mechanics.** Over-60 s Shorts with a claim are blocked globally. This likely explains Tapri ep09 (63 s, 0 views) and threatens ep10 (110 s). New rule: song-outro Shorts ≤ 60 s on YouTube, or use the Shorts audio library.
- **Adds sends per reach** as Instagram's key non-follower signal. The current playbook optimises retention only, and shares are ~0.
- **Adds originality risk** (YouTube about 1 Oct 2026, Instagram 30 Apr 2026, YPP "inauthentic content") for Tapri's footage-heavy full-bleed style.
- **Adds loops** as a deliberate script and edit technique, a new lever beyond "no outro".
- **Adds Trial Reels** (hook A/B with non-followers) and **Meta AI Hindi↔English and regional dubbing** as free tests.
- **Qualifies the "70% / 80% stayed" benchmark:** a house target, not a YouTube-published threshold.
- **Confirms:** hook at 0 s, full-bleed motion, persistent header, captions, 40–60 s length, no outro, and posting at 18:00–20:00 IST rather than late night.
- **Length nuance.** The Socialinsider IG data (45–60 s best for views) mildly supports staying near 45–55 s, not dropping to 35 s.
