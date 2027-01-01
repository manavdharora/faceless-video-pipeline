# Automation and analytics enhancements: publishing, the analytics feedback loop, and workflow automation (2025-2026)

Research method note (read first): WebFetch could not reach `developers.google.com` or `developers.facebook.com` from this
cloud session (DNS blocked by the session's network allowlist), so primary docs could not be opened in full. Findings below
come from WebSearch result summaries, which quote the official pages where possible, plus third-party developer blogs. Where a
claim rests only on third-party blogs (many of them SEO-style "2026 guide" pages from vendors selling posting tools), it is
flagged. **Several important 2025-2026 YouTube changes (upload quota cut, separate upload bucket, end of the private lock)
are reported only second-hand and must be verified against Google's revision history once `developers.google.com` is allowed
in the environment's network settings.**

Repo context (read only, nothing modified):
- `faceless-shorts/studio/youtube.mjs` already does OAuth (PKCE, offline refresh tokens, one per channel) with **read-only
  scopes** (`youtube.readonly`, `yt-analytics.readonly`); it pulls per-video stats and the retention curve via
  `dimensions=elapsedVideoTimeRatio`, `metrics=audienceWatchRatio,relativeRetentionPerformance`. Uploading would need a new
  scope (`youtube.upload` or `youtube`) and re-consent.
- `faceless-shorts/studio/retention.mjs` writes a daily JSON snapshot per public video (views, likes, comments, engagedViews,
  averageViewDuration/Percentage, subscribersGained, shares, curve) to `research/retention/`. This is the seed of the feedback
  loop; it is not yet scheduled or joined to script features (hook text, topic, length).
- `faceless-shorts/studio/instagram.mjs` already reads Reels insights and contains a **Reels publish flow** (container with
  `media_type=REELS`, `upload_type=resumable`, `share_to_feed`, `thumb_offset`, upload to rupload.facebook.com, poll, then
  `media_publish`) on a Development-mode Meta app with the owner as Instagram Tester; uses Graph API v25.0 / v27.0.
- `tools/scout.py` uses `yt-dlp` search and download for competitor research; `tools/yt_fetch.py` routes yt-dlp downloads
  through a Kaggle kernel because the cloud machine gets YouTube's bot check. `scout.py` also has an official-API path
  (`studio/ytsearch.mjs`, `search.list` with `videoDuration=short`).
- `tools/retention_gate.py` is a pre-publish heuristic gate (speech onset <= 0.35 s, motion in first 3 s, cuts, shot length,
  length). Its notes say ~50% stay past the first moment on the best Shorts; target 70%+; best retention so far at 35-40 s.

## 1. YouTube Data API v3: publishing, scheduling, Shorts, unverified-app restriction, captions

### Takeaway
Programmatic upload + scheduling is feasible on the free quota: upload with `privacyStatus=private` plus `status.publishAt`
and YouTube flips it public at that time. Upload quota was historically the bottleneck (1,600 units = ~6 uploads/day) but is
reported to have dropped sharply in Dec 2025 / Jun 2026; the "unverified projects are locked to private" rule is reported (third
party only) to have ended in Nov 2026. Both changes need primary-source confirmation. Captions cost 400 units each.

### Cited Findings
- Default project allocation is 10,000 units/day; Google's quota table historically listed `videos.insert` at 1,600 units
  per call. Search snippets of different doc versions also show "1 unit in the Video Uploads quota bucket" and "100 units",
  i.e. the docs have changed over time — [Google quota calculator](https://developers.google.com/youtube/v3/determine_quota_cost);
  [videos.insert reference](https://developers.google.com/youtube/v3/docs/videos/insert?authuser=1)
- Reported change: on 4 Dec 2025 Google cut `videos.insert` from ~1,600 to ~100 units, so 10,000 units covers ~100 uploads
  instead of ~6 (third-party, citing Google's revision history second-hand) — [timetopost.co](https://timetopost.co/blog/how-to-upload-videos-youtube-api/);
  [Blotato](https://www.blotato.com/blog/youtube-api-pricing)
- Reported follow-up: from 1 Jun 2026 `videos.insert` sits in its own bucket of 100 calls/day at 1 unit each; one source
  says every project now gets three default allocations (100 `videos.insert`, 100 `search.list`, 10,000 units for everything
  else). Sources differ on details — [DEV Community post](https://dev.to/aipredictions_dev/youtube-now-counts-uploads-in-their-own-bucket-100-a-day-one-unit-each-29gm);
  [Social Fetch](https://www.socialfetch.dev/blog/youtube-data-api-quota-limits); [Postzen](https://www.postzen.dev/blog/youtube-api-quota-exceeded)
- Long-standing rule (in Google's docs for years): "all videos uploaded via the videos.insert endpoint from unverified API
  projects created after 28 July 2020 will be restricted to private viewing mode"; lifting it requires passing an API
  audit. Another doc version in search results says uploads from unverified projects are "not restricted to private viewing
  mode" — [videos.insert reference](https://developers.google.com/youtube/v3/docs/videos/insert?authuser=1);
  [Quota and Compliance Audits](https://developers.google.com/youtube/v3/guides/quota_and_compliance_audits?authuser=6)
- Reported reversal: on 2 Nov 2026 Google ended the private lock for unverified API projects; if `privacyStatus` is omitted,
  uploads now default to public (channel defaults can still force private). Third-party only, could not be confirmed
  against Google's pages — [shipcontent.com](https://www.shipcontent.com/blog/youtube-api-uploads-no-longer-forced-private);
  older contrary guidance: [clipember.com](https://clipember.com/guides/youtube-upload-comes-out-private)
- The audit is still required for quota above default; unverified OAuth apps are capped at 100 users —
  [breakreach.com](https://www.breakreach.com/developers/youtube-api); [upload-post.com](https://www.upload-post.com/youtube-api/)
- OAuth "Testing" publishing status: "authorizations by a test user will expire seven days from the time of consent", and
  offline refresh tokens expire too; Testing projects are limited to 100 test users. Moving the project to "In production"
  stops the 7-day expiry (community/support answers; tokens minted in Testing may need re-generating) —
  [Google Cloud help: OAuth consent screen](https://support.google.com/cloud/answer/10311615?hl=nb);
  [Google Groups thread](https://groups.google.com/g/adwords-api/c/Z_kihrf6VCE)
- `status.publishAt` is a property of the Videos resource (scheduled publish); search results did not establish how it
  behaves for unverified projects — [Videos resource](https://developers.google.com/youtube/v3/docs/videos?authuser=7)
- Captions: `captions.insert` costs 400 units, `captions.update` 450, `captions.list` 50; max file 100 MB; accepted MIME
  `text/xml`, `application/octet-stream`, `*/*` (so SRT should be accepted though not named); `sync=true` makes YouTube
  re-time an untimed transcript; track name max 150 chars — [captions.insert](https://developers.google.cn/youtube/v3/docs/captions/insert?hl=en);
  [quota calculator](https://developers.google.com/youtube/v3/determine_quota_cost)
- Shorts detection: there is no "isShort" upload flag in the API; third-party upload guides treat a vertical/square video
  of <= 3 min as a Short (see [tryadeli.com](https://www.tryadeli.com/blog/youtube-api-upload-video);
  [postproxy.dev](https://postproxy.dev/blog/youtube-upload-api-guide/)). Not confirmed from Google's page in this session.

### Inferences
- For this operation (2 YT channels x Hindi/English + long-form, roughly 2-4 uploads/day) even the old 1,600-unit cost fits
  in 10,000 units/day if each channel's project only uploads (4 x 1,600 = 6,400), but adding captions (400 each) and
  `search.list` (100 each) for scouting pushes close to the cap. If the Dec 2025 / Jun 2026 changes are real, quota stops
  being a constraint. Either way, use one Google Cloud project for uploads and keep scouting/search on a separate project
  or on the per-method `search.list` bucket.
- The recommended pattern given the owner's "confirm before anything outward-facing" rule: the pipeline uploads as
  `private` with `publishAt` set to the planned IST slot (stored as UTC in RFC 3339), sends the owner a phone notification with
  the Studio link, and the owner approves by leaving it scheduled (or cancels). This keeps a human gate while removing manual
  upload work. If the private lock still applies to the project, `publishAt` cannot flip it public — the owner would have to
  flip it in Studio, so test this with one unlisted upload first.
- The existing OAuth client must be set to "In production" (not Testing) or every refresh token in `YT_TOKENS_B64` dies after
  7 days and unattended jobs will fail silently; "In production" with sensitive scopes shows an "unverified app" warning on
  consent but is usable by the owner for their own channels.
- Upload captions (hi/en SRT already produced for word-synced captions) via `captions.insert` for long-form; for Shorts the
  value is lower and 400 units each adds up.
- Use resumable uploads (the Studio's Node fetch code can do it without extra deps); set `categoryId` (Education=27),
  `defaultLanguage`/`defaultAudioLanguage`, `selfDeclaredMadeForKids=false`, and the `containsSyntheticMedia` /
  altered-or-synthetic disclosure if applicable (field existence not verified in this session).

### Gaps
- Primary confirmation of: the 4 Dec 2025 quota cut, the 1 Jun 2026 separate upload bucket, and the 2 Nov 2026 end of the
  private lock (all third-party only; `developers.google.com/youtube/v3/revision_history` must be read once the host is allowed).
- Whether `publishAt` works for unverified projects; exact Shorts classification rule in official docs (3-minute limit was
  introduced for Shorts in Oct 2024 per general knowledge, not verified here).
- Whether the altered/synthetic-content flag is settable via the Data API (not found in results).

## 2. YouTube Analytics API and Reporting API: retention curves, Shorts metrics, traffic sources, swipe-away

### Takeaway
Per-video retention curves (`elapsedVideoTimeRatio` + `audienceWatchRatio` / `relativeRetentionPerformance`), engaged views,
average view duration/percentage, subs gained, shares and traffic sources (filterable to Shorts with `creatorContentType`) are
all available. Since 31 Mar 2025 Shorts `views` counts every start/replay; `engagedViews` keeps the old method. The Studio's
"Viewed vs swiped away" / "Stayed to watch" metric was not found in any API documentation.

### Cited Findings
- From 31 Mar 2025 Shorts views count each start or replay (no minimum watch time); new metric `engagedViews` reflects the old
  counting and is available in all reports alongside `views`. Targeted queries updated by 30 Apr 2025, bulk reports by
  30 Jun 2025 (new report versions, e.g. `channel_basic_a2` -> `channel_basic_a3`); old report versions' deprecation was
  postponed from 30 Sep to 31 Oct 2025 — [YouTube Reporting API revision history](https://developers.google.com/youtube/reporting/revision_history?authuser=0);
  [Analytics API revision history](https://developers.google.cn/youtube/analytics/revision_history?authuser=4)
- Bulk Reports: `channel_basic_a3` (user activity by date/channel/video/country) and `channel_traffic_source_a3`,
  `channel_playback_location_a3`, `channel_device_os_a3`, `channel_combined_a3`, `channel_demographics_a1`,
  `channel_reach_basic_a1`; `engaged_views` is a core metric — [Reporting API channel reports](https://developers.google.com/youtube/reporting/v1/reports/channel_reports?authuser=2);
  [Reporting API metrics](https://developers.google.com/youtube/reporting/v1/reports/metrics?authuser=6)
- Traffic source queries: exactly one of `insightTrafficSourceType` / `insightTrafficSourceDetail` required; optional
  `creatorContentType` (values LIVE_STREAM, SHORTS, STORY, VIDEO_ON_DEMAND, UNSPECIFIED), `day`, `liveOrOnDemand`,
  `subscribedStatus`. Since 18 Nov 2024, traffic-source `reports.query` errors if videos x days > 50,000. Traffic source
  details were revised with additions such as Podcasts and Shorts — [Analytics dimensions](https://developers.google.com/youtube/analytics/dimensions);
  [Sample requests](https://developers.google.com/youtube/analytics/sample-requests?authuser=7);
  [CData connector doc (secondary)](https://cdn.cdata.com/help/BYM/py/pg_table-trafficsources.htm)
- The Reporting API supports audience retention reports for playlists that the Analytics API does not (search summary of the
  Reporting docs); a channel-level retention bulk report ID was not found — [Reporting API](https://developers.google.com/youtube/reporting/)
- "Viewed vs swiped away" in Studio is now labelled "Stayed to watch" ("How many chose to view"); YouTube guidance names
  "% of viewers who chose to view, avg. view duration and avg. % viewed" as ranking signals. No source said it is exposed via
  the API — [RipClip](https://ripclip.org/youtube-shorts-analytics-explained); [1of10](https://1of10.com/blog/youtube-shorts-analytics/);
  [ContentStudio](https://contentstudio.io/blog/youtube-shorts-analytics-guide)
- No official benchmark exists for viewed-vs-swiped; third-party ranges vary —
  [retensis.com](https://retensis.com/blog/youtube-shorts-viewed-vs-swiped-away)
- Looker Studio's YouTube Analytics connector: Google said "Engaged views" would be added "in the coming months" after the
  Mar 2025 change; age/gender dimensions are not exposed by the standard connector (forum answer suggests pulling via custom
  API query into BigQuery/Sheets); country data hidden below 10 viewers —
  [Looker Studio: Connect to YouTube Analytics](https://docs.cloud.google.com/looker/docs/studio/connect-to-youtube-analytics);
  [Google Developers forum](https://discuss.google.dev/t/missing-dimensions-in-youtube-analytics-integration/293413)

### Inferences
- The best available proxy for "stayed to watch" via API is the retention curve's first points: `audienceWatchRatio` at
  `elapsedVideoTimeRatio` 0.01-0.05, plus `engagedViews / views` (share of starts that passed the engaged threshold). Both
  are already fetched by `retention.mjs`; computing these ratios per video is a one-line addition.
- `relativeRetentionPerformance` (curve vs. similar-length YouTube videos) is a ready-made benchmark for a small channel
  that lacks its own baseline.
- Note that retention for Shorts > 100 % of length (rewatch) shows up as `audienceWatchRatio` > 1 at early points and
  `averageViewPercentage` > 100 — useful "rewatch" signal.
- For traffic sources, query `insightTrafficSourceType` with `filters=video==ID;creatorContentType==SHORTS` (or per channel)
  to see what fraction comes from the Shorts feed vs search vs browse; keep per-query video x day product under 50,000.
- Analytics data lags ~1-3 days; snapshot at fixed ages (e.g. 48 h, 7 d, 28 d after publish) rather than "last 28 days" so
  videos are compared at the same age.
- The Studio's "Stayed to watch" number can still be logged by hand from the YouTube Studio iPad app into the sheet if the
  owner wants it (30 s per video).

### Gaps
- Could not open the Analytics API metrics list to confirm exact Shorts-specific metric names beyond `engagedViews`, or a
  Shorts-feed traffic-source enum value (`SHORTS`); confirm once `developers.google.com` is reachable.
- Whether any API exposes "Stayed to watch" / swipe-away: none found; treat as Studio-only.
- Data latency figures and any 2026 Analytics API changes (search found nothing after Oct 2025).

## 3. Instagram Graph API: Reels publishing and Reels insights

### Takeaway
Reels can be published by API on a professional account via a container -> upload -> `media_publish` flow (already coded in
`instagram.mjs`); there is no scheduling parameter (containers expire after 24 h), so scheduling must be done by our own
job. Publishing cap is 50 or 100 per 24 h (sources disagree; query `content_publishing_limit`). Reels insights moved to a
unified `views` metric in 2025 (plays/impressions removed 21 Apr 2025), and Dec 2025 reportedly added `reels_skip_rate`,
`reposts`, `crossposted_views`, `facebook_views`.

### Cited Findings
- Permissions for Business Login for Instagram: `instagram_business_basic` + `instagram_business_content_publish`; publish
  endpoint `/<IG_ID>/media_publish`; resumable uploads documented —
  [Meta Content Publishing](https://developers.facebook.com/docs/instagram-platform/content-publishing/);
  [Resumable uploads](https://developers.facebook.com/documentation/instagram-platform/content-publishing/resumable-uploads)
- Account type: one third-party guide says API Reels publishing works only for Business accounts, not Creator accounts —
  [PostProxy](https://postproxy.dev/blog/instagram-reels-api-publishing-guide/). Not confirmed by Meta in this session; the
  repo's Studio notes say the owner's setup works with an Instagram User token on a Development-mode app with the owner as
  Instagram Tester (Standard Access, no App Review).
- Publishing limit: Meta's content publishing guide is cited as 100 posts per rolling 24 h, while its carousel section and the
  `content_publishing_limit` reference give 50; one source observed the endpoint reporting 100 in Oct 2026 —
  [jameschapman2c gist (Apr 2026 reference)](https://gist.github.com/jameschapman2c/65eff9f54a2d350b17a6ce5127b9fe42);
  [reeluploader.com](https://reeluploader.com/blog/instagram-api-publishing-limits); [kratly.ai](https://kratly.ai/blog/instagram-api-publishing/)
- No scheduling parameter: `media_publish` publishes immediately; an unpublished container expires after 24 h —
  [upload-post.com](https://www.upload-post.com/instagram-api/); [outstand.so](https://www.outstand.so/blog/instagram-reels-stories-api)
- Reels parameters: `cover_url` is "For Reels only" and must meet Reels cover specs; if both `cover_url` and `thumb_offset` are
  sent, third-party guides say `cover_url` wins; `collaborators` = "a list of up to 3 instagram usernames"; Meta documents an
  optional trial-reels parameter; a third-party source says collaborators cannot be added to trial reels —
  [IG User Media reference](https://developers.facebook.com/docs/instagram-platform/instagram-graph-api/reference/ig-user/media/);
  [outstand.so](https://www.outstand.so/instagram)
- Duration: Meta's Reels docs (Facebook Pages) list 3-90 s at 1080x1920; third-party guides say the IG API accepts up to 15 min
  but only 5-90 s, 9:16 videos appear in the Reels tab; H.264 (or HEVC) + AAC, MP4/MOV —
  [Meta Reels Publishing API](https://developers.facebook.com/docs/video-api/guides/reels-publishing);
  [Agorapulse](https://support.agorapulse.com/en/articles/8769640-technical-limits-of-instagram-direct-publishing);
  [PostProxy](https://postproxy.dev/blog/instagram-reels-api-publishing-guide/)
- Insights deprecations: `plays`, `clips_replays_count`, `ig_reels_aggregated_all_plays_count` and `impressions` deprecated in
  v22.0 and removed from all versions on 21 Apr 2025, replaced by `views` (FEED, STORY, REELS); for media created before
  2 Jul 2024 the old metrics kept returning — [Instagram Media Insights](https://developers.facebook.com/docs/instagram-platform/reference/instagram-media/insights/);
  [Instagram Platform changelog](https://developers.facebook.com/docs/instagram-platform/changelog);
  [Supermetrics](https://docs.supermetrics.com/docs/instagram-insights-field-changes-march-25-2025.md)
- Third-party tools say plays and views are the same measurement renamed —
  [Agorapulse](https://support.agorapulse.com/en/articles/10749883-instagram-metrics-deprecation-apr-2025);
  [Measure Studio](https://intercom.help/measurestudio/en/articles/11090039-deprecation-of-instagram-impressions-and-plays-metrics-introduction-of-new-metrics-what-you-need-to-know)
- Current Reels metrics include `ig_reels_avg_watch_time` (per initial view) and `ig_reels_video_view_total_time`
  (replays included); `reposts` (reposts minus deleted reposts); `reels_skip_rate` (share of initial views skipped within the
  first 3 s, estimated). A secondary blog dates a 3 Dec 2025 changelog entry adding `reels_skip_rate`, `reposts`,
  `crossposted_views`, `facebook_views`, and a 22 Apr 2026 entry adding `saved_count`, `shares_count`, `reposts_count` media
  fields (not confirmed against Meta) — [Instagram Media Insights](https://developers.facebook.com/documentation/instagram-platform/reference/instagram-media/insights);
  [postiz-app issue #2495](https://github.com/gitroomhq/postiz-app/issues/2495); [postzen.dev](https://www.postzen.dev/blog/instagram-insights-explained)
- Meta (Jan 2025) aligned the Instagram API and Marketing API integrations —
  [Meta developer blog](https://developers.facebook.com/blog/post/2025/01/21/making-it-easier-to-build-integrations-across-the-instagram-api-and-marketing-api/)

### Inferences
- `reels_skip_rate` is the Instagram equivalent of YouTube's swipe-away and, unlike YouTube's, appears to be API-readable;
  it should be the primary hook metric for IG in the feedback sheet (lower is better), alongside `ig_reels_avg_watch_time /
  duration` (an APV equivalent), `saved`, `shares`, `follows`.
- Scheduling on IG requires our own scheduler (cron job publishes at the slot). Because containers expire after 24 h, create
  the container no earlier than ~20 h before the slot, or create and publish in the same job at the slot time. Meta Business
  Suite's own scheduler (iPad app) remains the zero-code fallback.
- Keep IG Reels at <= 90 s for Reels-tab eligibility; Tapri reels already fit.
- Trial reels (shown first to non-followers) are a natural free A/B mechanism for hooks on IG — post variant B as a trial
  reel — but the API parameter name/behaviour must be verified in Meta's reference.
- The Development-mode app + Tester route avoids App Review but is tied to the owner's account; Instagram User tokens last
  60 days and must be refreshed (the Studio already does this when the token file is > 7 days old) — an unattended job must
  persist the refreshed token somewhere durable (not the ephemeral cloud container).
- Licensed music from Instagram's library cannot be attached via the API (noted in the repo's own `instagram.mjs` comment);
  the "coding ka soundtrack" outro clip is baked into the video, so Content ID-style claims on IG remain a risk the owner
  already accepts.

### Gaps
- Exact current publishing cap (50 vs 100) — check `GET /<IG_ID>/content_publishing_limit` on the owner's account.
- Trial reels API parameter name and eligibility; whether Creator (not Business) accounts can publish via Instagram Login
  in 2026 (conflicting/unconfirmed).
- Primary confirmation of the Dec 2025 / Apr 2026 metric additions (Meta changelog unreachable from this session).
- Insights retention window and minimum-follower thresholds for media insights (not found).

## 4. How small creators build a "learn from analytics" loop (metrics, sample sizes, statistics, tools)

### Takeaway
Track a fixed per-video row (hook text/type, topic, length, language, publish slot IST) joined to outcome metrics captured at
fixed ages (48 h / 7 d / 28 d): stayed-to-watch proxy, APV, rewatch, engaged views, subs per 1k engaged views, shares, saves,
IG skip rate. With 1-3 posts/day per channel, sample sizes are small, so compare medians across replicated matched videos
rather than declaring winners from single pairs. YouTube's native A/B (Test & Compare) covers titles/thumbnails, not Shorts
hooks.

### Cited Findings
- YouTube's native "Test & compare" A/B tests titles and thumbnails — [YouTube Help](https://support.google.com/youtube/answer/16391400?hl=en);
  [Tubefilter, Jul 2025](https://www.tubefilter.com/2025/07/16/youtube-feature-test-and-compare-titles-thumbnails/amp/);
  native thumbnail testing has historically focused on long-form — [faceless.so](https://faceless.so/blog/youtube-shorts-ab-testing-the-complete-guide-6)
- The Shorts feed cannot be told to split identical videos with different hooks across randomized halves; suggested method:
  use Hook A on several topics and Hook B on comparable topics, rotate order, compare medians; 3-5 matched pairs as a
  practical starting point; call a single small-margin win inconclusive (vendor blog, opinion not research) —
  [faceless.so practical guide](https://faceless.so/blog/youtube-shorts-ab-testing-practical-guide)
- Anecdote: same core video, one hook 12k views vs alternate 450k (single LinkedIn post, not controlled) —
  [LinkedIn](https://ca.linkedin.com/in/ailis)
- YouTube names % who chose to view, average view duration and average % viewed as signals informing Shorts ranking —
  [1of10](https://1of10.com/blog/youtube-shorts-analytics/)
- Looker Studio has a native YouTube Analytics connector (gaps: engaged views lagged, no age/gender); workaround is to pull via
  API into Sheets/BigQuery — [Looker Studio docs](https://docs.cloud.google.com/looker/docs/studio/connect-to-youtube-analytics);
  [Google Developers forum](https://discuss.google.dev/t/missing-dimensions-in-youtube-analytics-integration/293413)
- The owner's own data in the repo: best Shorts keep ~50% past the first moment (target 70%+), best retention at 35-40 s —
  `faceless-shorts/tools/retention_gate.py` (local file)

### Inferences
- Recommended per-video metrics (YouTube): `views`, `engagedViews`, engaged ratio (`engagedViews/views`), curve value at
  1-3 % and at 3 s (hook hold), `averageViewPercentage` (APV; > 100 % = rewatch), `averageViewDuration`, `subscribersGained`
  per 1,000 engaged views, `shares` per 1,000 engaged views, `relativeRetentionPerformance`, Shorts-feed share of traffic.
  Instagram: `views`, `reach`, `reels_skip_rate`, `ig_reels_avg_watch_time / duration`, `saved`, `shares`, `follows`,
  `reposts`.
- Features to log at script time (already mostly in each project's `meta.json` / script files): first-3-s line verbatim, hook
  type (question / shock fact / "kya aap jaante ho" / myth-bust / visual cold open), topic cluster, character/episode, length
  in s, language, retention_gate scores (onset, motion_3s, cuts, ASL), publish slot (IST and UTC), outro/CTA type.
- Statistics that suit n = 20-100 videos: medians and IQR per hook type; Mann-Whitney U or a simple bootstrap CI on the
  difference of medians; log-transform views before any regression; a small ridge/OLS regression of log(engaged views) and APV
  on 4-6 features once n >= ~40; treat channel/language as a blocking factor (compare Hindi to Hindi). Always compare at the
  same video age. Use a rolling "last 20 videos" baseline and flag outliers > 2x baseline median for qualitative review.
- Correlate retention_gate pre-publish scores with actual first-moment hold to recalibrate the gate thresholds (closing the
  loop on the gate itself).
- Feeding into scripts: a weekly job writes `research/insights/<date>.md` (top/bottom 3 hooks with curves, which hook types
  and lengths lead) that the script-writing step reads; keep it as advice plus evidence, not hard rules, given small n.
- Tooling, free: Google Sheets (via Sheets API from the job) + Looker Studio for a phone-viewable dashboard; or keep JSON in
  the repo and render a static HTML dashboard. The Studio already renders a Results tab but binds to 127.0.0.1 (not reachable
  from the iPad), so a static file on Drive/Sheets is more practical.

### Gaps
- No rigorous published study on minimum sample sizes or regression-to-the-mean for Shorts; guidance is practitioner opinion.
- No source quantified how much early (48 h) metrics predict 28-day outcomes for Shorts.
- Open-source creator analytics dashboards specifically for YouTube + IG were not researched in depth (time budget).

## 5. Trend/topic discovery (tech news, Google Trends India, mythology evergreen demand) without ToS-violating scraping

### Takeaway
For Tapri: official vendor RSS/blogs and changelogs plus the Google Trends "Trending now" CSV/RSS export (geo=IN) are
legitimate; the official Google Trends API is still invite-only alpha. For Itihas: evergreen demand is best measured with the
official YouTube Data API `search.list` (counts against quota) and Trends exports by hand. The current `scout.py` / `yt_fetch.py`
use of yt-dlp (and routing around the bot check via Kaggle) is the main ToS risk in the pipeline.

### Cited Findings
- Official Google Trends API was announced as an alpha on 24 Jul 2025 and, as of late 2026, remains application-only, no
  self-serve key, no published price; covers Search interest only with ~1,800-day rolling window and consistently scaled values
  (not 0-100) — [Medium overview](https://medium.com/@wordstotech/google-trends-api-in-2026-the-official-alpha-python-options-and-what-actually-works-95d50970cd46);
  [lilachbullock.com](https://www.lilachbullock.com/google-trends-api/); [gtm-tech-stack.com](https://gtm-tech-stack.com/blog/google-trends-api)
- Google Trends "Trending now" can be exported as CSV or an RSS feed for a selected country/timeframe —
  [Google Trends Help](https://support.google.com/trends/answer/3076011?hl=en); India page:
  [trends.google.com/trending?geo=IN](https://trends.google.com/trending?geo=IN). Exact RSS URL (believed
  `https://trends.google.com/trending/rss?geo=IN`) was not verified in this session.
- `scout.py` already has an official API path (`search.list` with `order=viewCount`, `videoDuration=short`) via the Studio's
  read-only token (local file `faceless-shorts/studio/ytsearch.mjs`); a reported 2026 change gives `search.list` its own daily
  allocation of 100 calls — [Social Fetch](https://www.socialfetch.dev/blog/youtube-data-api-quota-limits) (third-party).

### Inferences
- Tapri (official sources only, per channel rules): poll official RSS/Atom feeds and changelogs (e.g. vendor blogs, GitHub
  release feeds `https://github.com/<org>/<repo>/releases.atom`, PIB / government press releases, company newsrooms) on a
  schedule; dedupe by URL; score by recency + India relevance (match against Trends India RSS items); write a daily shortlist.
  All are published-for-syndication feeds, so polling them is within terms.
- Itihas: demand is evergreen; a monthly job can run a fixed list of character/episode queries through `search.list`
  (100 units each on the old pricing; ~1 call each in a dedicated bucket if the 2026 change is real) and record top-result
  view counts / upload dates per query as a demand-and-competition index. YouTube's autocomplete endpoint
  (suggestqueries) is undocumented/unofficial — avoid automating it; check suggestions by hand in the app if wanted.
- yt-dlp-based search and download in `scout.py` / `yt_fetch.py` automates access to YouTube outside the API, and routing
  through Kaggle to avoid the bot check strengthens the case that it circumvents YouTube's controls; this conflicts with the
  brief's "no scraping / no unofficial automation" constraint and could put the Kaggle or Google accounts at risk. Swap the
  discovery half to `search.list` + `videos.list` (stats, duration, `contentDetails`) and keep any downloads strictly to
  material the channel has rights to. (YouTube ToS text was not fetched in this session; this is an inference from the
  brief's constraint and common understanding of the ToS.)

### Gaps
- Could not verify the exact Trends RSS URL or its rate expectations; official Trends API terms unknown (alpha).
- Did not compile a verified list of Indian official tech-news RSS endpoints (PIB, MeitY, TRAI, etc.) — needs a separate check.
- YouTube Terms of Service wording on automated access was not fetched (host blocked/time budget).

## 6. Running automation without a laptop: scheduled cloud jobs, GitHub Actions, phone notifications

### Takeaway
GitHub Actions scheduled workflows (cron) on the private repo give 2,000 free Linux minutes/month on the Free plan, ample for
daily analytics pulls, trend polling and scheduled publishing of already-rendered files; secrets go in repository secrets, and
ntfy.sh (free, no sign-up) pushes alerts to the iPhone/iPad. Heavy rendering stays on Kaggle (pushable from Actions with the
Kaggle CLI). Claude Code on the web scheduled tasks are an alternative for jobs needing reasoning.

### Cited Findings
- GitHub-hosted runners: included minutes for private repos reported as 2,000/month (Free), 3,000 (Pro/Team), 50,000
  (Enterprise Cloud), standard runners only; hosted-runner prices cut by up to 39 % on 1 Jan 2026; the planned $0.002/min
  self-hosted runner fee (from 1 Mar 2026) was postponed —
  [GitHub changelog, 16 Dec 2025](https://blog.github.com/changelog/2025-12-16-coming-soon-simpler-pricing-and-a-better-experience-for-github-actions/);
  [GitHub: 2026 pricing changes](https://github.com/resources/insights/2026-pricing-changes-for-github-actions);
  [DEV Community](https://dev.to/kalemi/github-actions-pricing-changes-in-2026-4g0j)
- Single-source claim: from 1 Jun 2026 Copilot code review on private repos draws from Actions minutes —
  [DEV Community](https://dev.to/devopswithumar/github-actions-pricing-in-2026-what-changed-and-how-to-pay-less-25i3) (unverified)
- ntfy: send push notifications to phone/desktop from scripts via HTTP PUT/POST "without having to sign up or pay any fees";
  open-source Android/iOS apps; GitHub Actions integrations exist; topic names act as passwords and are logged on the public
  server, so never put secrets in messages; can be self-hosted; paid hosted tiers exist —
  [ntfy GitHub](https://github.com/binwiederhier/ntfy); [ntfy integrations](https://docs.ntfy.sh/integrations/)

### Inferences
- Budget estimate (inference): a daily analytics job (~2-3 min), a trends job (~1-2 min), and 2-4 publish jobs/day
  (download from Drive via rclone + upload, ~3-5 min each for 50-150 MB Shorts) total roughly 15-25 min/day = 450-750
  min/month, inside the 2,000 free minutes. Long-form uploads (larger files) cost more minutes; check file size.
- Caveats for GitHub cron: schedules run in UTC, can be delayed under load, and scheduled workflows on repos with no
  activity get disabled after ~60 days (general GitHub behaviour, not verified in this session) — so schedule publishing a
  few minutes early, or better, use YouTube's server-side `publishAt` so only the upload needs to run on time.
- Secrets: store the YouTube OAuth client + refresh tokens, IG token, rclone config and Kaggle token as GitHub Actions
  encrypted secrets (same base64 pattern as `setup/install-credentials.sh`). The IG token refresh (60-day) needs a write-back
  path: e.g. a monthly workflow that refreshes and updates the secret via the GitHub REST API (`gh api`), or keep the token in
  a private Drive file read by rclone.
- Suggested daily schedule (IST labels with UTC): 06:00 IST (00:30 UTC) trend + news poll -> shortlist note to Drive and an
  ntfy push; at render completion the pipeline uploads to YouTube as private with `publishAt` = planned IST slot and pushes
  "scheduled for 19:00 IST (13:30 UTC), cancel in Studio if needed"; IG job at the slot creates the container and publishes
  (only for videos the owner marked approved, e.g. an `approved: true` flag in `meta.json` committed from the iPad, to honour
  the confirm-before-posting rule); 03:00 IST (21:30 UTC) analytics snapshot -> Sheet/JSON; Sunday weekly insights report.
- Kaggle from Actions: the Kaggle CLI can push kernels and poll status from a runner, keeping within the "max 2 GPU
  sessions" rule if the workflow checks running kernels before pushing.
- Failure alerts: every workflow ends with an ntfy POST on failure (`if: failure()`), including OAuth `invalid_grant` (expired
  token) so the owner re-auths from the iPad.

### Gaps
- Did not verify GitHub's 60-day inactivity disable rule or cron delay figures from GitHub docs in this session.
- Did not research Claude Code on the web scheduled-task limits/costs or Google Cloud Scheduler/Cloud Run free tier as
  alternatives (time budget).
- ntfy.sh public server rate limits not checked.
