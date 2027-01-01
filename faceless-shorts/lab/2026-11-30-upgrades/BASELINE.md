# Baseline (production as of 30 Nov 2026) — what any upgrade test must beat

## Machine-measured (same tools for baseline and test)
| Metric (tool) | Itihas Day 6 EN | Itihas Day 6 HI v2 | Tapri ep10 YT v3 |
|---|---|---|---|
| Motion, first 3 s (retention_gate.py; winners median 0.37, target >= 0.25) | 0.30 | 0.30 | 0.36 |
| Motion overall (target >= 0.30) | 0.44 | 0.44 | ~0.30 |
| Speech starts | 0.0 s | 0.0 s | 0.0 s |
| Length | 47.4 s | 53.5 s | 109.9 s (WARN) |
| Loudness / look.py G0-G3 | -14.1 LUFS, PASS | -14.1 LUFS, PASS | -14.0 LUFS, PASS |
| Voice MOS | UTMOS 4.37 | UTMOS 3.71 / IndicMOS 3.81 | UTMOS 2.88 / IndicMOS 3.78 |
| camLint worst (px/frame at 30 fps; limit 60) | hook 3.7 (clip) / 22 (shadow) | same | n/a |
| TV clip resolution | 632x480 (upscaled in CRT) | same | n/a |

## Audience (real, research/2026-11-27-channel-analytics.md; the true target)
- Itihas YT stayed past opening 39-63% (target 70%); IG skip 21.5-46% (<= 41% => 800+ views); follows per 1k views 0.06-1.8.
- Day 6 posting results to be read at 48 h (YouTube Analytics lag) and compared once available.

## By-eye baseline (frames to compare against)
- itihas-d06-ahalya/review/en_final_1s.jpg, hi_final_1s.jpg; en/review/fps2/, hi/review/fps2/.
- Evaluator B (taste) adds an "AI-look tells" list for these frames: the test must remove those tells, not add new ones.

## Test protocol
Same script, same voice and timings (Day 6 HI or EN), same 10-15 s segment (hook + one scene), rendered with and without the chosen upgrades;
compare: retention_gate motion, camLint, look.py, an AI-look checklist score (from evaluator B's gate), render time, and side-by-side sheets.
