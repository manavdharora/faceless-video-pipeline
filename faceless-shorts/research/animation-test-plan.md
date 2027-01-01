# Animation upgrade: small test first (agreed 18 Nov 2026)

The user approved a **small test** of Bang Motion's character and object animation rules before any full rollout. The camera rules (camK) are already done on Itihas Day 3. This plan covers *animation*.

## Source rules
Bang Motion, installed at `~/.claude/skills/bang-motion`, clone at `~/ai/ref/vendor/bang-motion`.
- `references/kartun-panggung.md`, Laws 3–5: rig, idle, walk, gestures, expressions, at least 10 moving objects.
- `references/explainer.md`, "Aset harus terasa hidup" (assets must feel alive) and "Satu adegan = 3–5 elemen" (one scene = 3–5 elements).

## Gaps in our engines
- **Itihas puppets** (`src/core/puppet.js`): poses `sh/el/lean` only. Idle motion is a ±1.6 px bob. No blink. Poses snap between states.
- **Tapri presenter** (`src/core/tapri.js` avatar): mouth flaps and occasional happy eyes only. No idle sway, no word-timed gestures.
- **Props**: mostly static.

## The test (one scene, before/after)
Scene: Itihas Day 3 **n1** (Nandi; Ravan bursts out laughing), working on a copy of `itihas-d03-kailash` → `itihas-anim-test/`. Keep the Day 3 renders untouched; they're scheduled for tomorrow.

1. **Idle loop in `K.puppet`.** Per-character phase from x:
   - torso ±1.1° every 1.7 s, head ±1.7° every 2.3 s, arms ±1–1.5° every 1.9 s.
   - Replace the ±1.6 px bob with these rotations around the joint pivots.
2. **Blink.** Every ~3.5 s for 0.13 s, offset per character (eyelid shape over the eyes).
3. **Pose tweening.** `poseAt(t, [[t0, poseA], [t1, poseB]...])` eases sh/el/lean over 0.35–0.6 s. Enter slow, exit fast. No snapping.
4. **Word-timed gesture.** On "hans" (HI) or "burst" (EN): a laugh shake with the head tilted back, shoulders bouncing for 1.2 s, then settling.
5. **Contact shadow** under each puppet: an ellipse, opacity 0.13.
6. **Nandi**: a slow staff sway and breathing.
7. **Background life to reach at least 10 moving things**: drifting clouds, a bird or two crossing, snow blowing off the peak, swaying grass tufts, lamp flicker.
8. **Render** n1 only, about 6 s, for both versions (old vs new). Make a side-by-side contact sheet and a short side-by-side MP4 for the user. Measure motion with `scout.motion`.

## Then
If the user likes it: port to all Itihas scenes (Day 4), apply the Tapri presenter idle loop plus a gesture on each `*` caption word, and add "≥10 moving things" and "no snapped poses" checks to `tools/motion_lint.py`.

## Result (18 Nov 2026, built in `itihas-anim-test/`)
- Rig in `src/core/puppet.js`: `idle()` (torso/head/arms/breath/staff/blink), `poseAt()` (eased with a small anticipation and overshoot), `gesture: {type:'laugh', t0, dur}`, contact shadow. `anim: false` gives the old rig.
- n1 scene: clouds ×3, birds ×2, snow plume, mist, grass tufts, Nandi's glow pulse, plus the existing lamp flicker and toran. The laugh starts on "zor" in Hindi ("hans" lands only 0.6 s before the cut), and the camera now moves to Ravan at "zor".
- Motion over n1 (14.0–19.55 s): first 3 s 0.14 → 0.17; whole clip 0.26 → 0.39.
- Files: `renders/n1-before-after.mp4`, `renders/n1-before-after-sheet.jpg`, `renders/n1-old.mp4`, `renders/n1-new.mp4`.
- Waiting on the user's verdict before porting.

## Step 2: epic 2D (user: "go up from puppet structure to actual 2D animation"; chose Epic 2D, faces drawn in code)
- New kit `itihas-anim-test/src/core/epic.js`:
  - Jointed rig per Bang Motion Law 4: thigh/shin/foot, upper arm/forearm/fist, torso on a pelvis pivot, head on a neck pivot. It reuses `idle()` and `poseAt()` from puppet.js.
  - 3/4-view faces with expressions: neutral, smirk, angry, shock, laugh, plus blink.
  - Ravan's other nine heads sit in a row behind his head.
  - Silhouettes with a rim light for deities and ganas (Nandi: monkey-like profile and tail, per Valmiki 7.16).
  - Painted dusk Kailash: sky, sun glow, far range, cel-shaded peak with snow, hills, ground, foreground rocks, clouds, birds, plume, mist, grass.
- The laugh pose points at Nandi with the other hand on the belly. Both hands on the belly read as boxing.
- Motion over n1: 0.20 in the first 3 s, 0.44 across the clip (today 0.14 / 0.26; puppet+ 0.17 / 0.39).
- Render speed: about 15 s per second of video (82 s for 5.5 s), so about 15 min per 60 s language. Optimise later: cache the dimmed small heads, avoid canvas filters.
- Files: `renders/n1-epic.mp4`, `renders/n1-three-way.mp4` (today | puppet+ | epic 2D).
