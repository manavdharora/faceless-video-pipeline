---
name: itihas-epic-kit
description: "Itihas Shorts moved from shadow puppets to \"epic 2D\" (Nov 2026); template ~/faceless-shorts/_itihas-epic; deities as light form with aura, not black shadows"
metadata:
  node_type: memory
  type: project
  originSessionId: b9fd3723-75f6-479b-ac93-0b83cc93489f
  modified: 2026-11-18T21:22:29.453Z
---

On 18 Nov 2026 the user approved moving Itihas Untold from the lamp-and-leather puppets to **epic 2D animation** ("we're good to go with this model"). They picked the "Epic 2D" look with faces drawn in code, not AI-generated heads.

The template is `~/faceless-shorts/_itihas-epic/` (README inside):
- `epic.js`: jointed rig, 3/4 faces, expressions, outfits, held props.
- `cast.js`: 26 characters and 16 poses.
- `sets.js`: 8 cached painted sets.
- `props2d.js`.
- `sheet.js`: model sheets, rendered to `sheets/`.

Copy the template for each new episode. Day 3 (Kailash) was the last puppet episode. The test scenes are in `~/faceless-shorts/itihas-anim-test/`.

**Deity rule changed (user, 18 Nov 2026):** "the deities don't have to be black shadows, you can have like auras for them". Deities now have `divine: true`: full-colour costume, aura, halo, sparkles, and the face washed out in radiant light. There are still no drawn deity facial features. The user didn't ask for faces, so check with them before ever drawing deity faces. Vanaras who aren't worshipped (Sugriva, Bali, Angad) are drawn in colour with faces.

**Why:** retention. Puppet frames read as static. The epic 2D test scene reached 0.44 motion (puppet: 0.26–0.39).

**How to apply:**
- Every scene follows the kit rules: eased poses through `poseAt`, a camK camera, at least 10 moving things.
- Avoid `ctx.filter` (it made the first test about 10x slower).
- Add new characters to `cast.js` and render the sheets again for consistency.

Related: [[research-gate-competitors]], [[faceless-shorts-setup]], [[hindi-script-naturalness]].
