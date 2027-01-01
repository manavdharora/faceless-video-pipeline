---
name: research-gate-competitors
description: Every Short (both brands) gets a competitor scout before scripting and a retention gate before posting; goal is an unskippable opening
metadata:
  node_type: memory
  type: feedback
  originSessionId: b9fd3723-75f6-479b-ac93-0b83cc93489f
  modified: 2026-11-18T12:51:52.008Z
---

From 2026-11-18 the user wants every post researched against what's already working on the same topic ("research well doing posts around the same topics as ours so we know whats working"). They say we still haven't made a "flow state reel you just cannot skip".

**Why:** On our own channels only about 50% of viewers stay past the first moment (engaged views ÷ views); the benchmark is 70%+. Winners on our topics have speech at 0.0 s and the whole frame moving: about 0.37 of the frame changing in the first 3 s, versus 0.04–0.28 for ours. Our fixed stage with a small board reads as static in the feed.

**How to apply:**
- Before scripting, run `tools/scout.py <slug> "queries"` from `~/faceless-shorts`. It uses YouTube Data API search through the Studio's read-only token.
- Read `sheet.jpg` and note 3 findings in the episode's research note.
- Before posting, run `tools/retention_gate.py <render> <scout.json>`. Any FAIL blocks the post.
- 48 h after posting, run `node studio/retention.mjs` and log the result in `research/retention-playbook.md`; that file holds the rules and evidence.
- Don't bulk-scan Instagram for this, because of the Meta block (see [[tech-ki-tapri]]).

Related: [[faceless-shorts-setup]], [[automation-goal]], [[hindi-script-naturalness]].

**Bang Motion (adopted 2026-11-18, the user said "go ahead"):** installed at `~/.claude/skills/bang-motion` (reviewed: MIT; local-only scripts; the After Effects/Higgsfield bridge is not used).
- `tools/motion_lint.py <project>` checks its rules in our shot code: keyframed camera (`camK`, zoom 1.08–1.95), text of at least 30 px, at most 2 text levels, and varied cuts.
- Itihas follows its "kartun panggung" camera rules: the camK keyframes in `itihas-d03-kailash/src/main.js` + shots.js are the template.
- We deliberately keep captions; Bang Motion's cartoon style drops them.

