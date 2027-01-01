# Upgrade evaluation brief (30 Nov 2026) — shared by all evaluator agents

Goal: decide which of the 26 repos from @woodxbt's two lists (research/2026-11-30-animation-repos-reel.md) should become part of the
production of our two faceless channels. We may adopt many or none. Only the final decision matters, so be concrete and evidence-based.

## Our production today (read these to understand what you'd be changing)
- Itihas Untold (Ramayana myth-busts, HI + EN Shorts, ~50 s): Canvas2D engine in faceless-shorts/itihas-d06-ahalya (src/main.js, src/shots.js,
  src/art6.js, src/core/*.js incl. shadow.js shadow-play kit, epic.js 2D puppet rig), rendered frame-exact by tools/capture.mjs (headless Chrome,
  30 fps), voices from Kaggle, tools/mix.py, gates tools/final_gates.py + tools/retention_gate.py. Latest delivery: renders/d06-*.mp4
  (STATUS.md has the numbers). Style rules: deities only in light form (no drawn deity faces), Valmiki in colour, later versions on the shadow screen.
- Tech ki Tapri (Hinglish tech reels): Three.js + GSAP engine, template faceless-shorts/tapri-v2-test, latest faceless-shorts/tapri-ep10-biggboss.
- Analytics (research/2026-11-27-channel-analytics.md): retention is the bottleneck (stayed 39-63% vs 70% target; IG skip <=41% => 800+ views).
  The first 3 s and "doesn't look AI-generated" matter most. Owner loved the smooth Day 5 shadow-play hook.
- Constraints: cloud Linux box (4 CPU, 15 GB RAM, no GPU; Chromium + Playwright preinstalled; Node 22, Python 3.12), Kaggle for GPU (2 sessions,
  free). Free/open tools only. Network: github.com clone works (git clone, not archive URLs), PyPI/npm work; most other hosts are blocked.

## Rules for every agent
- Work only inside faceless-shorts/lab/2026-11-30-upgrades/<your-group>/ (clone repos there, build prototypes there). Do not edit project
  folders, templates, tools/ or claude/; do not commit or push; no paid tools (no Firecrawl); never print secrets; no Kaggle pushes.
- Prefer evidence over README claims: read SKILL.md / code, and where cheap, actually run it on our material (e.g. a frame from our renders,
  or a 3-5 s test scene at 1080x1920) and look at the output yourself.
- Licence matters (we monetise): note GPL/CC-BY/custom licences.

## Report format (≤ 60 lines, end of your final message)
For each repo: verdict ADOPT / TRIAL / SKIP, one-line why, how it plugs into our pipeline (file / step), effort (hours), risk, licence.
Then your top 3 recommendations ranked by expected effect on retention + "doesn't look AI", with the evidence (paths to any test outputs).
