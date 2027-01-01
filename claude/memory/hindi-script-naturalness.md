---
name: hindi-script-naturalness
description: "Hindi scripts/titles must be written as native spoken Hindi, not translated from English; checklist of the translation tells the user caught"
metadata:
  node_type: memory
  type: feedback
  originSessionId: b9fd3723-75f6-479b-ac93-0b83cc93489f
  modified: 2026-11-17T20:31:09.679Z
---

The user flagged a Hindi title as wrong: "Ram ne Shabari ke joothe ber khaaye the?" should be "**Kya** Ram ne Shabari ke joothe ber khaaye the?". They said our Hindi scripts "sometimes seem off" because of things like this (2026-11-17).

**Why:** I had been drafting English and then translating line by line, so the Hindi carried English structure. That made the narration sound off even when the voice was fine, and it may be part of why Hindi YouTube underperforms (see [[faceless-shorts-setup]]).

**How to apply:** write the Hindi first, as spoken Hindi, then check every line against these tells:
- **Yes/no questions** start with क्या (titles too).
- **No telegraphic fragments** copied from English beats ("ना बेर, ना चखना" → "न बेर का ज़िक्र, न चखने का").
- **No translated metaphors** ("सबसे पुराना बीज" → "पहला इशारा").
- **Keep the connectors:** कि, तो, ही, फिर ("लिखा था कि…", "है ही नहीं").
- **Idiomatic and devotional words:** दर्शन, सत्कार, अग्नि में प्रवेश.
- **Familiar names:** रामचरितमानस.
- **One register:** तुम throughout (the channel tone).
- **Read-aloud test:** would a Hindi storyteller actually say this?

English captions and titles can stay punchy; Hindi needs its own rhythm, even if that costs a few seconds.

**Gate built (2026-11-17):** the guide is at ~/faceless-shorts/research/hindi-style-guide.md. Canonical tools (copy them into new episodes) are in itihas-d02-shabari/tools:
- **hindi_lint.py:** rules + hindi_calques.json; FAIL blocks.
- **hindi_review.py:** Gemini native review via `~\antigravity env\tools\gemini.ps1`. Gate: mean ≥ 4, no line ≤ 2. Max 2–3 rounds, because the reviewer can flip-flop. The PowerShell output arrives as UTF-8 read as cp437, and the script repairs it.

Run both BEFORE pushing lines to Kaggle. Day 2 Hindi went from 2.6 to 4.1+ in two rounds.
