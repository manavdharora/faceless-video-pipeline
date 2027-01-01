# Upgrade decision (30 Nov 2026) — from 4 evaluator reports (A-styles, B-taste, C-engines, D-media)

Principle: adopt what fixes measured defects or clearly removes "AI look", inside our engines (no engine switch: C measured none faster or better here).

## ADOPT (in priority order)
| # | Upgrade | Source | Fixes (evidence) | Where | Effort |
|---|---|---|---|---|---|
| 1 | Caption fix: active word highlighted by colour, no scale (or width reserved) | B | words merge ("InValmiki", "thehermitage") on most spoken seconds, HI/EN and Tapri | src/captions.js (both engines) | 0.5 h |
| 2 | SFX placed by their PEAK (impact on contact frame, whoosh peaks 2-3 frames before the cut, riser ends on cue) + sound budget gate | C (cinecode sound.md) | peaks land late: whoosh +27 fr, sparkle +22, swell +74; Day 6 5.1 whooshes/30 s (norm 2) | tools/mix.py, final_gates.py | 3 h |
| 3 | Art-direction step before every scene build + frame_lint gate + fresh-context vision review of the 1 s sheet | B (hallmark/unslop/taste rules, adapted) | baseline tells list (GATE.md) | claude/skills (ART-DIRECTION), final_gates.py | 3-4 h |
| 4 | Shot direction in the scene-agent brief: a camera line per shot, beat types, cut on the fastest frame, 3-5 transitions each caused by the picture, hyperframes' motion tells; scene_check "action" as WARN | C (cinecode, hyperframes motion.md) | camera-led stretches (5.9-9.9 s, 11.8-13.8 s Day 6) | scene-agent brief, retention_gate | 2-3 h |
| 5 | Itihas tells cleanup: header plaque only in the first ~3 s, max 1 stamp per Short, no confetti/motes/sunburst rays, deities as a designed light disc (not lens-flare orbs), no centred-only ending | B | glow 10/47 s, 3 stamps, persistent tracked-caps plaque, centred end | shots.js/art*.js template | 2 h |
| 6 | Itihas Valmiki scenes in a Pattachitra-inspired folk look (huashu-art-motion libs: self-drawing ink line, flat colour floods, motif border; deities only as light) — TV hook and shadow screen stay | A (huashu, MIT) | cream/peach "named look" 29/47 s; prototype frame-exact at ~0.1 s/frame | vendor/huashu + art layer in the template | 6-10 h |
| 7 | Music fitted to the cut: huashu-motion arranger for Tapri beds (bar-aligned joins, the track's own ending on the CTA, cuts snapped to downbeats); Itihas: frame-integer tempo, cuts on beats | C | loop-and-fade beds | tools/fit_music.mjs, mix.py | 3-4 h |
| 8 | Tapri: re-skin away from purple-neon synthwave (one accent, real product screens, no REC HUD/stamp spam) + three.quarks particles (budgeted: 1 effect per beat) + GSAP 3.15 | B, D, C | violet 107/110 s, glow 32/110 s; quarks proven seek-deterministic | tapri-v2-test | 6-10 h |

## TRIAL later
anidoodle "made in the order of the medium" hook (Kalamkari/block-print) · papercraft for a Tapri opener (needs Kaggle GPU: 4.6 s/frame here) ·
sakuga-vfx core hit effects (Tapri UI beats, no katakana) · Manim for Tapri DSA inserts · mg-styles-15 line-boil layer · huashu 34_shadowpuppet craft
numbers for core/shadow.js (the style the owner loved) · Real-ESRGAN general-x4v3 on Kaggle only if a clip goes full-screen.

## SKIP
taste-skill install (adds a Stop hook) · hallmark tooling (its install-hook writes .claude/settings.json; rules adopted instead) · open-design app ·
Remotion (+skills) · HyperFrames as engine (keep its motion tells) · EffectCraft (alpha) · Lottie · Blender MCP · ComfyUI · rembg ·
line-art-animation (not time-seekable) · code-animation-prompts (reference only; licence) · WebGL-Fluid (not deterministic, digital look).

## Test (per BASELINE.md)
Itihas Day 6 EN, 0-15 s (TV hook + reversal + curse start), same voice/timings: baseline render vs upgrades 1-6 (+ Itihas tempo note of 7).
Compare retention_gate motion, camLint, frame_lint, sound_lint, look.py loudness, render time, side-by-side sheets, and a blind fresh-context
vision review (which looks less AI-generated, and why). Tapri test (#8) follows as a second run.

## Test results (1 Dec 2026)
Both upgrades WON blind reviews with HIGH confidence (fresh agents saw only unlabelled X/Y sheets; keys confirmed afterwards).
- Itihas (E-test-itihas): upgraded = X. Late SFX peaks 7 -> 0, whooshes/30 s 5.1 -> 1.9, repeats 5 -> 0, cream look 8/15 -> 0, halo 1 -> 0, merged
  captions -> none, stamps 2 -> 1, first-3-s motion 0.30 -> 0.31, render +21%. Reviewer also caught that the baseline put Ahalya on a stone-like slab.
- Tapri (F-test-tapri): upgraded = X. Purple 15/15 -> 0, glow 4 -> 0, SFX peak error 3.7/5.8 fr -> 0, whooshes/30 s 12 -> 2, repeats 3 -> 0,
  first-3-s motion 0.36 -> 0.33 (PASS), merged captions -> none; full-bleed footage + live view counter at 0-3.5 s judged a stronger hook.
Rollout fixes from the reviews: Itihas framing (heads/sun clipped at the top), replace the near-black TV-off frame, open the hook on the wide shot,
refine the kneeling light figures; Tapri safe margins for credits/logo, fill the empty 7 s beat, clean two transitions, lift brightness a little.
