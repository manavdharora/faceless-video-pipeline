# Tech ki Tapri ep11 (2 Dec 2026): topic scout

Brief: a news-of-the-day topic, 40-60 s, with a real number in the hook (see `2026-11-27-channel-analytics.md`: event-of-the-day
reels were the only 800+ view posts; DSA and explainers without a hook flopped). Post window: 18:00-20:00 IST (12:30-14:30 UK).
Searched 2 Dec 2026 using free web search plus the Studio read-only YouTube Data API (`studio/ytsearch.mjs`, the same call
`tools/scout.py` uses). Raw API output is in the scratchpad only, not saved here.

**Source caveat.** This session's network blocks direct fetches of trai.gov.in, newsroom.spotify.com, npci.org.in and rbi.org.in.
The official quotes below come from search-engine extracts of those official pages, not from pages I opened myself. Open each URL
(on the iPad is fine) and check the wording before it's voiced. Lines marked (para.) are paraphrases.

## Candidate 1 (PICK): Spotify Wrapped 2026 dropped today, and the tech behind it
- **Hook:** "Tumhara Wrapped **15 November** ko hi band ho gaya." The Wrapped data window is 1 Jan to 15 Nov 2026, so the last
  **17 days** of listening (16 Nov to 2 Dec) don't count, and neither will the rest of December.
- **Why 18-30 year-olds in India care:** it's the event of the day; everybody's Instagram stories fill with Wrapped cards tonight.
  Spotify's global list has Arijit Singh at **#9** (press). India's own lists (Arijit reported #1 for an 8th year, Banjaare's
  "Bairan" reported as the #1 song in India) so far come only from Beloud, not from Spotify. **Don't state them** until Spotify India posts them.
- **Official sources (Spotify newsroom, 2 Dec 2026):**
  - https://newsroom.spotify.com/2026-12-02/wrapped-explained-listening-receipts/ : the data window is January 1 through
    November 15, 2026. To get a personal Wrapped you need **at least 30 unique tracks streamed for more than 30 seconds each**
    (not in private mode) and **at least 5 unique artists**. The new **Listening Receipts** feature shows a month-by-month
    breakdown for up to your top 20 in each category. Artist trading cards show a **"Listening Power" score from 1 to 1,000** and
    your percentile among that artist's global listeners, **based on total minutes** (para.).
  - https://newsroom.spotify.com/2026-12-02/2026-wrapped-for-artists-creators-authors-advertisers/ : "super listeners" are
    fans who streamed an artist **15+ times in a 28-day period**. Also new: City Favorites and a Top Collaborators list for songwriters (para.).
  - https://newsroom.spotify.com/2026-12-02/2026-wrapped-party-how-to/ : invited friends get **24 hours** to join a Wrapped Party.
  - https://support.spotify.com/us/article/spotify-wrapped/ : confirms the same window and rules. It also says Wrapped data is
    included in the account data export (top artists, top tracks, total milliseconds listened). Check this one on the page; it's the least certain.
  - https://newsroom.spotify.com/2025-12-03/how-your-wrapped-is-made/ (last year): explains the cutoff. It gives the team time to
    check the data before launch.
- **Already covered?** In the 29 Nov to 2 Dec search there are **no Hindi or Hinglish Wrapped Shorts** in the results. The top
  results are English: "how to see your Wrapped" tutorials (GuideZone 16.5k, Tutorial River 4.3k), fan reaction clips (Kaeli
  Dance 88k) and Spotify's own teasers. Nobody explains **how** it's built or why it cuts off on 15 Nov. That angle is open.
- **Visuals we can use legally:** a screen recording of our own Wrapped (our account, used for commentary), screenshots of the
  newsroom pages, and our own animation of a "stream log → filter (30 s) → count → cut-off 15 Nov → cards" pipeline. Don't use
  Spotify's promo videos or ad creative. The logo is fine for editorial use only, and nothing should look like a Spotify ad.
- **Timing risk:** coverage says Wrapped went live on 2 Dec. One small channel guesses the Asia drop at "probably 6:30 pm IST",
  which isn't verified. Before posting, open the Spotify app and confirm Wrapped is live in India, then post around 19:00 IST.

## Candidate 2: TRAI's new outage rule (network down for more than 24 h means a rebate or extra validity)
- **Hook:** "Network **24 ghante** se zyada gaya? 1 Jan 2027 se Jio/Airtel/Vi ko compensate karna padega. Aur **12 ghante**
  se zyada down = poora ek din count."
- **Why they care:** every prepaid user is affected, the compensation is real money (extra validity), and the same notification
  forces telcos to publish **4G and 5G "typical speed" separately** in their tariffs.
- **Official sources:**
  - TRAI home page, "What's New", 1 Dec 2026: "TRAI releases The Standards of Quality of Service of Access (Wireline and Wireless)
    and Broadband (Wireline and Wireless) Service (Amendment) Regulations, 2026". The QoS page (https://trai.gov.in/telecom/qos)
    lists it under 30/11/2026.
  - The draft text, TRAI consultation paper of 5 Aug 2026 (https://www.trai.gov.in/sites/default/files/2026-08/CP_05082026.pdf,
    press release No. 112/2026): outages beyond 24 h earn postpaid users a proportional rent rebate on the next bill and prepaid
    users a validity extension equal to the outage days; more than 12 h in a calendar day counts as one day (para.).
  - Press on the final rules: Business Standard, 1 Dec ("Trai notifies QoS norms for 5G slicing, mandates rebates for long
    outages"); Communications Today. The extra trigger reported is more than 10% of a circle's cells down for over 4 hours. Most
    provisions start 1 Jan 2027, some on 1 Apr 2027.
- **Accuracy risk:** a district-outage rebate for outages over 24 h **already existed in the 2024 QoS rules** (in force since
  Oct 2024). What's new in 2026 is a wider trigger, broadband coverage and the 4G/5G speed disclosure. Pitching it as "first
  time ever" would be wrong. Read the final PDF before scripting.
- **Already covered:** yes. DLS News (23.4M subs, Hindi) "1 Jan 2027 se 5 naye niyam" got 15k views today; VaasuTechVlogs
  (Telugu) got 20k; several small Hindi news Shorts sit under 200 views. The angle is crowded and news-anchor style.
- **Visuals:** TRAI PDF and home page screenshots (government documents), plus our own animation of an outage clock with a
  validity counter.

## Candidate 3: TRAI's quarterly report says the average Indian uses 29.38 GB a month, at ₹6.95 a GB
- **Hook:** "Ek average Indian har mahine **29.38 GB** data use karta hai, aur telco ko 1 GB ke milte hain sirf **₹6.95**."
  This is the same kind of hook as ep01's "₹10 UPI", which did well on IG.
- **Why they care:** their own recharge, the coming tariff hike talk (analysts expect 12-20%; **no telco has announced one**,
  so treat it only as context), and a "tum kitna use karte ho?" comparison.
- **Official source:** TRAI Indian Telecom Services Performance Indicator Report, Jul-Sep 2026, released 1 Dec 2026:
  https://www.trai.gov.in/sites/default/files/2026-12/QPIR_01122026.pdf . Extract: "Average Wireless Data Usage per wireless data
  subscriber per month | 29.38 GB", up 3.49% on the quarter (28.39 GB in Apr-Jun). Revenue per GB fell 2.55% to **₹6.95** from
  ₹7.13 (as reported by Tribune and TelecomTalk; find the line in the PDF). Internet subscribers: **1,133.54 million**. Wireless
  data in the quarter: 88,785 PB. A second official source is still needed: look for TRAI's press release for the PIR, or a PIB note.
- **Already covered:** barely. One Bengali Short (41 views) and some generic "price of 1 GB around the world" clips. No
  Hindi/Hinglish explainer.
- **Visuals:** TRAI PDF table screenshots, plus our own bar animation (GB per month, ₹ per GB).
- Weaker than #1 because it isn't an "event" for viewers. Keep it as a backup for a slow day this week (it stays valid until the next PIR).

Also checked and rejected: the Honda ALPHA EV unveiled today in India (press reports ₹18.99 lakh, or ₹10.89 lakh with battery
rental; Honda's own release with the price wasn't found; a car, so off-pillar); iQOO 16 India (no date, global 8 Dec); a Jio/Airtel
tariff hike (rumour only); NPCI's UPI 30% cap (a possible deferral, not decided); AI labs (no model launches 24 Nov to 1 Dec;
policy essays aren't for this audience).

## Recommendation: Candidate 1, Spotify Wrapped
Reasons: it's today's event; the hook number comes straight from Spotify's own newsroom; the Hindi-language lane is empty; and the
song-of-the-day outro fits naturally. Beat outline, about 45-50 s (Latin Hinglish; the main session writes the Devanagari):

1. **0 s hook:** "Tumhara Spotify Wrapped aa gaya, par ek baat jaante ho? Ye **15 November** ko hi band ho gaya tha. Pichhle 17
   din ka ek bhi gaana count nahi hua." (on screen: a calendar with 16 Nov-31 Dec crossed out)
2. **Beat 1, the rule:** "Wrapped milne ke liye kam se kam 30 alag gaane, har ek 30 second se zyada, aur 5 artists. Private mode
   wala sunna? Gina hi nahi jaata."
3. **Beat 2, the pipeline:** "Har stream ek log line hai: kaunsa gaana, kitni der. 15 Nov pe cut-off isliye, taaki team data check
   kar sake launch se pehle." (our animation: logs → filter → count → cards)
4. **Beat 3, the new number:** "Is saal naya: 'Listening Power', 1 se 1000 tak. Ye tumhare total minutes ko us artist ke duniya bhar
   ke listeners se compare karta hai, yaani tum kitne percent fans se aage ho."
5. **Beat 4, the receipt:** "Aur 'Listening Receipts' mein month-by-month hisaab: kis mahine kis gaane pe atke the."
6. **Question:** "Toh batao, tumhare top artist pe tumhara Listening Power kitna aaya, 1000 mein se?"
7. **CTA plus outro:** "Comment karo **WRAPPED** aur apna top artist likho." Then the coding ka soundtrack outro with a short
   clip of the song of the day. Warn once about Content ID.

## Risks
- Every quote must be checked on the official pages; this session couldn't open them directly (see the caveat at the top).
- India lists (Arijit #1, "Bairan") are unofficial until Spotify India publishes them. Leave them out of the voice, or verify by 18:00 IST.
- Wrapped may not be live in India before the window. Check the app first; if it isn't live, fall back to Candidate 3.
- Spotify trademark and UI: show only our own Wrapped recording and newsroom screenshots, with commentary; no ad creative.
- The song outro carries Content ID risk (see the analytics review, recommendation 3).
