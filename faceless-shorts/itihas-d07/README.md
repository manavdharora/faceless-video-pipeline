# Itihas Untold: epic 2D kit (template)

Starting point for every Itihas Short from Day 4 on. Approved 18 Nov 2026: "Epic 2D", faces drawn in code. Deities are shown as a light form, not as black shadows.

## Start a new episode
```
cp -r ~/faceless-shorts/_itihas-epic ~/faceless-shorts/itihas-dNN-slug
```
1. Add `hi/script.json` and `en/script.json`, then voice them and add `hi/data` and `en/data`, as in Day 3.
2. Replace the two example scenes in `src/shots.js`, one scene per script line.
3. Run `node tools/capture.mjs check`, then `cues`, `tools/mix.py`, `video`, then `tools/retention_gate.py`, then `tools/motion_lint.py`.

## What's here
| File | What it holds |
|---|---|
| `src/core/epic.js` | Character rig: `E.char(g, x, y, s, {who, pose, face, t, gesture, talk, glow})`. Joints, 3/4 faces, 10 expressions plus blink and talk, outfits, held props (staff, sword, mace, trishul, spear, bow, kamandal), tails, quivers, Ravan's ten heads (cached bitmaps), the divine light form (aura, halo, sparkles, radiant face), and silhouettes (`sil: true`). |
| `src/core/cast.js` | 26 frozen designs (`CAST`) and 16 poses (`POSES`). Add new characters here and render the sheets again. |
| `src/core/sets.js` | 8 sets: `S.back(g, name, t)` and `S.front(g, name, t)`. Each is a static painting cached at 1.5x plus at least 5 moving layers. The pieces (`kailash`, `cloud`, `bird`, `flag`, `flame`, `smoke`, `rays`, `stars`, `tree`, `hut`...) are exported too. |
| `src/core/props2d.js` | Epic-style props: vimana (Pushpaka), golden deer (running), scroll card ("Valmiki says"), arrow with trail, diya, book. |
| `src/core/puppet.js` | Shared helpers: `idle()` loop, `poseAt()` easing, `board`, `cite`, `PW`/`PH`/`FLOOR`. Its old leather puppets still work. |
| `src/core/props.js`, `jatayu.js` | Old leather props: maps, timelines, scorecards, Jatayu. They still need epic versions. |
| `src/sheet.js` | Model sheets, listed below. |

## Model sheets (check designs and keep them on-model)
```
QS="&sheet=cast&p=0" node tools/capture.mjs frames sheets/cast_p_0 "1.3"      # p=0..2
QS="&sheet=expr&who=ravan" ...   QS="&sheet=poses&who=rama" ...   QS="&sheet=sets" ...   QS="&sheet=props" ...
QS="&sheet=bench&set=lanka" node tools/capture.mjs eval "..."               # timing
```
Current sheets are in `sheets/`.

## Rules
- **Deities** (Rama, Lakshmana, Sita, Hanuman, Shiva, Nandi): set `divine: true`. They get a full-colour costume, an aura, and a halo. The face is washed out in radiant light, so there are no drawn deity features. Black shadows are no longer used for deities.
- Vanaras who aren't worshipped as deities (Sugriva, Bali, Angad) are drawn in colour with faces.
- Use poses through `K.poseAt(t, [[t0, POSE], [t1, POSE]], {dur})`. Never snap from one pose to another.
- Every scene needs a `camK` camera (zoom 1.08–1.95, a close-up of at least 1.35 on the beat), at least 10 moving things, and at most 2 text levels.
- Speed: a busy frame (Lanka set, Ravan talking, Rama with aura) draws in about 46 ms. Day 3's puppets took about 88 ms; the first epic test took about 510 ms because of canvas filters. Avoid `ctx.filter` and full-frame blurs.

## Gaps (build as needed)
- Epic versions of Jatayu, maps and timelines.
- More sets: Kishkindha, Ashoka grove, the bridge, the Lanka gate.
- Seated and flying poses.
- Lip-sync is a simple flap (`talk`), not phoneme shapes.
