# Retention playbook (research gate)

Started 2026-11-18. Update after every scout and every 48 h analytics pull. Evidence lives in `research/scout/` and `research/retention/`.

## The gate, per episode (both brands)

1. **Scout before scripting.**
   ```
   uv run --no-project --with faster-whisper --with numpy python tools/scout.py <slug> "q1" "q2" ... [--lang hi] [--top 8]
   ```
   - Search runs through the YouTube Data API (read-only Studio token): short videos ordered by views over the last 18 months.
   - Each video is ranked on views/day and on outlier = views ÷ subscribers. The outlier score finds formats that work for small channels.
   - The scout measures the top 8 openings and writes `report.md`, `scout.json` and `sheet.jpg`.
   - Read the sheet. Write 3 bullets in the episode's research note: winning title/question shape, what's on screen at frame 0, and length.
2. **Script against it.**
   - The first sentence is the claim or the question, spoken at 0.0 s.
   - Title = the same question.
   - No greeting, no logo, no "today we'll see".
3. **Gate the render before posting.**
   ```
   uv run --no-project --with faster-whisper --with numpy python tools/retention_gate.py <render.mp4> research/scout/<dir>/scout.json
   ```
   - Any FAIL is fixed before posting. Each WARN needs a one-line reason in meta.json.
4. **Pull results 48 h after posting** with `node studio/retention.mjs`, then add a line to the log below.

## What the evidence says (18 Nov 2026)

**Our own channels.** Proxy for "viewed vs swiped" = engaged views ÷ views. The benchmark is 70% to work, 80%+ strong.

| Short | Length | Stayed | Avg viewed |
|---|---|---|---|
| Lakshman Rekha (HI, EN) | 35–40 s | 49–55% | 74–76% |
| Kumbhakarna (HI, EN) | 73 s | 39–48% | 54–57% |
| Tapri UPI / Sliding Window | 37–39 s | 22–40% | 36–51% |

- Kumbhakarna's curve falls from 1.3 to 0.6 within the first quarter.
- **We lose about half the viewers at the first moment.** That is the problem to solve, not the middle of the video.

**Winners on our topics** (16 measured: `scout/2026-11-18-gta-history`, `scout/2026-11-18-ramayana-myths`):

- **Speech at 0.0 s in every one.** The first words are the claim or the question: "रावण मरने के बाद स्वर्ग गया या...", "When GTA V first launched...", "यदि सचमुच की सीता को रावण हाथ लगाता...".
- **The whole frame moves.** Share of the frame changing in the first 3 s: winners median about 0.37 (0.18–0.69), across the video about 0.56. Ours: 0.04–0.28 in the first 3 s and 0.14–0.18 across the video.
  - Our layout (a fixed stage, with footage in a 940×600 board) is about a third as alive as what wins the feed.
  - Hard cuts are not the trick. Winners' median first cut is about 3 s. They move through full-bleed footage, camera pushes and flying or walking subjects.
- **A topic header pinned at the top for the whole video**, e.g. "छाया सीता का सच", "Darkest Secrets of Ramayana", "GTA 6 NEW ZEALAND TRICK EXPLAINED". Anyone landing mid-scroll knows what it is. Big captions in the lower middle.
- **Our exact format is proven.**
  - "Sita Haran: What Does Valmiki Actually Say?": 4.8M views on a 9.7k-subscriber channel.
  - "What Happened to Mandodari After Ravan Died?": 834k views on 941 subscribers.
  - "Original Ramayana Is TOO Brutal to Adapt": 1.7M views on 1.2k subscribers.
  - "Sita Was Never Kidnapped? Chhaya Sita": 84M views. It is a single still with a provocative question, which shows the question can carry a static frame. That needs a stronger question than we've used.
- **Length.**
  - Ramayana winners run long (median 110 s, Hindi story narration).
  - GTA winners run 40 s.
  - Our own best retention is at 35–40 s. Keep Itihas at 40–60 s until the opening is fixed; length is not the bottleneck.
- **Titles.** The title is the question plus a promise of hidden truth: "...ka sach", "What does Valmiki actually say?", "Hidden truth", "😱".

## Rules this produces

1. **Frame 0 is full-bleed and moving.**
   - Footage, a painted scene with a camera push, or a moving subject, filling the whole 9:16 frame for at least the first 3 s.
   - The stage, presenter or board layout can come after.
   - Gate: share of frame moving in the first 3 s ≥ 0.25 is a FAIL rule; across the video ≥ 0.30 is a WARN.
2. **The first word is the hook, at ≤ 0.35 s.** It is a question or a contradiction the viewer already has an opinion on (gate FAIL).
3. **Persistent topic header at the top**: 2–5 words, the whole video. It replaces the small series badge as the main label.
4. **Something new on screen every 2–3 s**: footage swap, zoom, new prop, text slam. A 940×600 board alone doesn't count as screen change.
5. **No outro.** End on the question or loop back to line 1. The Tapri end card "Follow karo..." adds dead seconds; cut it or make it under 1 s.
6. **Itihas guardrails still apply.** No deity faces, so motion comes from landscapes, armies, fire, berries, shadows, the camera and text, not from faces.

### Added 12 Dec 2026 (production research, `reports/Production enhancements for both channels.md`)

7. **Design for sends.** Shares are about 0 on every post so far. Each Reel carries one fact worth forwarding, and the last line gives a reason to send it ("jis dost ko ye pata hona chahiye, use bhejo"). Instagram ranks on watch time, likes per reach and sends per reach.
8. **Trial Reels for hooks.** When a script has two real hook options, post the second as an Instagram Trial Reel (shown to non-followers only). Keep the one with more sends per reach. Record it in meta.json `"trial_reel": {"hook", "file"}`.
9. **Length and loop.** Itihas 45-55 s; Tapri 35-50 s of narration plus the song outro (the outro stays, owner 12 Dec). The last line should flow back into the first.
10. **Sensitive-topic protocol (Itihas).** Flag the topic at research. Use a neutral hook ("Serial mein X dikhaya. Valmiki mein Y likha hai."), a verse card on screen, labels on other versions, and a pinned citation comment. Never "tumse jhooth bola gaya". Tapri's version: no fear-bait "illegal / jurmana" hooks unless an official notification says so.
11. **Covers.** The title stays inside the middle 3:4 (1080x1440) because the Instagram grid crops to it.
12. **Demand first.** A myth-bust works only when the myth is widely held: Lakshman Rekha got 9.1k on Instagram, the Shraap Short got 51. Tie topics to dates people search: Vivah Panchami 14 Dec, Gita Jayanti 20 Dec, Ram Navami 15 Apr 2027, Ramayana Part 2 around Diwali 2027. Tapri does better with money and how-to topics than with launch news.

Gates added to `tools/final_gates.py`: `picture` (black, freeze and flash) and `meta` (title faults, AI disclosure). Analytics: `node studio/snapshot.mjs` logs each post once at 48 h / 7 d / 28 d into `research/analytics/age-log.csv`.

## Engine work this implies (next builds)

- **Tapri**
  - A `fullbleed(id)` scene mode: footage covers 1080×1920 behind captions, with the presenter as a small corner cut-in. Use it for the hook and every footage beat.
  - A persistent header strip.
  - Drop the end card.
- **Itihas**
  - A slow push or zoom on every scene.
  - Full-frame painted or Flow backgrounds for the hook (the 5 Flow prompts in the Day 2 plan).
  - A persistent question header.

## Bang Motion rules (adopted 18 Nov 2026)

Bang Motion is installed at `~/.claude/skills/bang-motion` (MIT; reviewed: local-only scripts, GSAP from a CDN; the After Effects/Higgsfield bridge is not used). Its anti-slideshow rules are now part of the gate. Run this before the render:

```
python tools/motion_lint.py <project>
```

- **Camera with real shot sizes.** Itihas uses its "kartun panggung" (cartoon stage) rules:
  - keyframed camera `camK` per scene, zoom 1.08–1.95 and never wider;
  - characters fill 55–65% of the frame height in close-ups and about 35% in wides;
  - close-ups on the story beats (a laugh, a scream, a stamp), wides for context.
  - A "breathing" zoom of a few percent is invisible.
- **Background always moving**, with any colour change triggered by something visible (debris, light, sky, particles).
- **At most two text levels per scene**: one big line plus one label. A board, a plaque and a stamp together is a slide.
- **No text under 30 px** on the 1080-wide frame.
- **Vary the cuts**: hard cut, slide, object wipe. The same crossfade everywhere is a template.
- **Enter slow, exit fast**: in 0.7–1.3 s, out 0.35–0.55 s.
- **One or two special moments per video**, not effects everywhere.
- **Gut check per frame**: could it be a corporate slide? Does the eye know where to look within 0.2 s?

**Deliberate deviation:** we keep captions (Bang Motion's cartoon stage says none), because Shorts data favours them. Close-ups push the stage behind them, which removes the static caption band.

## Results log

| Date | Post | Gate (3 s motion / all / onset) | 48 h stayed % | Avg viewed % | Note |
|---|---|---|---|---|---|
| 2026-11-18 | Tapri ep04 GTA history | 0.15 / 0.14 / 0.0 s, FAIL | | | posted before the gate existed |
| 2026-11-18 | Itihas Day 2 Shabari HI | 0.04 / 0.15, FAIL | | | posted before the gate existed |
| 2026-11-18 | Tapri ep05 RAGE (Part 2) | SCRAPPED by the user before posting | | | |
| 2026-11-18 | Tapri ep06 GTA 6 "5 cheezein" | 0.31 / 0.69 / 0.0 s, PASS | | | first reel fully on the playbook: full-bleed trailer footage every line, header, overlays via shot.over(), no end card, 39.5 s |
| 2026-11-19 (made 18th) | Tapri ep07 RAM prices | 0.50 / 0.69 / 0.0 s, PASS | | | chip-maker footage full-bleed + Mehsoos outro |
| 2026-11-19 (made 18th) | Itihas Day 3 Kailash HI/EN | 0.27 / 0.28, PASS | | | first Bang Motion camera (camK close-ups); was 0.21 / 0.19 before |
