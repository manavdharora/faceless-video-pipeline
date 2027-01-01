---
name: art-direction
description: Pre-build art direction for Itihas Untold and Tech ki Tapri scene agents. Run it before writing or changing any scene code (shots.js, art*.js, Three.js scenes) for a new episode, and whenever a frame "looks AI-made". Produces a five-line direction, a palette and type card, a one-frame-per-scene still pass and a budget of effects that the frame gate (GATE.md) later checks.
---

# Art direction (draft, lab only, 30 Nov 2026)

Distilled from four skills, translated from web UI to 9:16 motion frames: Nutlope/hallmark (MIT: the Floor/Reflex
tiers, the named looks, the mirror test, the fresh-context reviewer), heydamir/unslop (CC BY 4.0, credit: Damir Sokolovsky,
@heydamir: the five-line direction, "one bright element, quiet chrome", the signs list), Leonxlnx/taste-skill (MIT: "why it
moves" for every motion, never violet, deal-with-history so episodes differ), nexu-io/open-design motion-design (Apache-2.0:
one representative frame first, primary/secondary/ambient layers, defect-to-decision table) and its vendored
huashu-art-motion card 34_shadowpuppet (MIT, alchaincyf: shadow-puppet craft numbers).
Web-only rules (hover, focus rings, fold, forms, 80 words a screen, contrast APCA) are left out on purpose.

## 0. When
Before the scene agent writes code, after the script and timings are locked. Output goes at the top of the episode's
PLAN.md as the "Direction" block; the gate reads it.

## 1. Five lines (write them, then stop and show them)
- **Subject**: what this episode shows, in one plain sentence with its own nouns (Ahalya, her feet, Kalidasa's stone).
- **Character**: two or three concrete words. Banned: cinematic, premium, epic, modern, clean, sleek, vibrant.
- **World / material**: ONE material logic the whole video is made of, with its light, edges and texture.
  Itihas: Valmiki scenes = a named Indian painting tradition, flat pigment (e.g. Pahari/Mewar miniature: indigo, vermilion,
  malachite, yellow ochre, lamp black, a hard-edged ground, no haze); later versions = the shadow screen (leather, oil lamp).
  Tapri: the tapri itself (night stall: tin sheet, chalkboard green, steel glass, tube light, kerosene orange), not "tech".
- **Moment**: per scene, the one bright element that carries colour and craft (the flame that is Ahalya, the verse on a
  palm-leaf strip, the real Hotstar screen). Everything else is quiet.
- **Signature**: one recurring detail only this channel has (Itihas: the incised palm-leaf verse strip; Tapri: chalk
  handwriting on the board). One, used consistently, never five.
Mirror test (hallmark): swap the channel name. If the frame would fit another channel's video unchanged, change one
decision and say which. Deletion test: remove an element; if nothing factual is lost, it was decoration.

## 2. Palette and type card (tokens, not literals)
- One palette object per episode (PAL): ground, ink, 3 neutrals tinted to the world, ONE accent, plus the moment's colours.
  Scene code uses PAL names only (today: 335 unique hex literals in d06 src, 310 in ep10 src: drift is guaranteed).
- Never: violet/purple/magenta grounds or purple-to-blue/pink gradients; cyan-or-neon-on-dark; the cream-paper + serif +
  clay "named look" unless the five lines argue for it (Itihas d06 sits in it 29/47 s); a peach haze over everything.
- Type: one display face + one text face per language (Devanagari face that is drawn for Hindi). Chrome labels in sentence
  case, untracked; no tracked capitals for plaques, chips or HUDs; no middle-dot strings ("A · B · C"); mono only for real
  numbers or code. Retire stock "epic"/"arcade" defaults for chrome (Cinzel tracked caps, Bungee pills, JetBrains Mono labels)
  unless the direction names them.

## 3. One frame per scene first (open-design / huashu)
Render one still per scene at 1080x1920 (capture.mjs at the scene's key time) and put them on one sheet before any motion
work. Judge hierarchy, crop, palette, focal object. A weak still is not rescued by particles, glow or camera shake.

## 4. Composition
- Visual weight off the centre line in at least half the shots (third lines, a figure entering the frame with room ahead);
  vary shot scale (wide / medium / close) scene to scene; the centred single figure is for one shot, not the ending.
- No frame whose subject is only a limb at the edge, no empty landscape longer than 1 s without a reason.
- Persistent chrome (title plaque, series tag, HUD, timecode) is decoration after the hook: show it for the first 3 s,
  then drop it or shrink it to the series tag. Captions and on-screen plaques never overlap each other or a face.
- At most two text levels on screen (caption + one plaque), as motion_lint already says.

## 5. Light and effects budget (per video)
- Glow only where light is a story fact (Valmiki 1.49.14: "a blazing flame veiled by smoke" earns the flame). One sunburst
  per video at most. No lens-flare bloom on chrome, chips, bars or titles; no neon tubes, glowing pills or glowing bars.
- Deities in light form: a designed solar disc in the rig's own line and pattern language (incised rays, a halo ring with
  carved dots), not a gaussian white blob with a flare; same size and treatment every appearance.
- Ambient layer: one per video at most (dust in the lamp beam, OR petals at the reveal), and only where it means something.
  No confetti + petals + motes + music notes + "+1" floaters stacked.
- Rubber stamps ("REVERSED!", "NOT IN VALMIKI", "BAS JHUT!"): once per video, no exclamation mark.
- No text-scramble/decode effect, no strobe or onion-skin transitions, no blown-out white flash frames.

## 6. Motion (every move has a reason, written in one line in PLAN.md)
- Layers: primary action carries the idea, secondary shows weight or cause, ambient only when the scene needs life.
- Text chrome: ease-out arrivals, no overshoot; captions change colour on the spoken word without scaling into neighbours
  (d06 captions.js scales the active word 1.09x around its centre with a 0.27em gap and an 11 px stroke: long words
  swallow the space, "thehermitage" 23 s, "Valmiki'sRamayana" 5 s, "InValmiki" 9 s).
- Shadow-play (huashu 34_shadowpuppet): leather pieces carved with destination-out patterns (dots, flowers, cloud spirals,
  lattice) and a 2x edge rim so carving never cuts the outline; pieces printed with multiply onto the screen after a soft
  offset copy (blur 6 px, offset 7,5, alpha .28); lamp flicker from two noise octaves stepped at 15 fps with a drifting
  hot spot; limbs on rivets, small swings (body +-0.012 rad, head +-0.06); hand actions stepped at 10 fps so it reads as
  hand-operated; rods from joints to the bottom edge, never crossing another figure; white areas cut out, not painted.

## 7. Hand-off
PLAN.md gets: the five lines, PAL and type card, the effects budget actually used (glows, stamps, ambient layer, sunbursts),
and one "why it moves" line per scene. The gate (GATE.md) checks the render against exactly this.
