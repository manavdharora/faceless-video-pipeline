# Style brief: the shadow screen (Itihas Day 5 hook) for both channels (27 Nov 2026)

The owner on the Day 5 opening: "the animation at the start was good ... it looked very smooth", and asked for more of it on Tapri and Itihas.
Source: `itihas-d05-vibhishana` scene 1 (`src/shots.js` L72-88 `hookDraw`, `src/art5.js` L18-64). Renders measured: `renders/deliver/d05-{ENGLISH,HINDI}.mp4`.
Method: ffmpeg grey frames at 30 fps (180x320), per-frame mean absolute difference (0-255), the scout's motion metric (share of pixels
changing by more than 12 levels at ~4 fps), WCAG contrast of the palette, and the camera keys replayed through main.js's easing.

## 1. Why it reads as smooth (measured)
| Measure | Hook EN 0-3 s | Hook HI 0-3 s | Court scene (colour, 8-14 s) | Older Shorts |
|---|---|---|---|---|
| Retention-gate motion, first 3 s | 0.34 | 0.31 | | 0.04 (Day 2), 0.27 (Day 3) |
| Change per frame, mean / median | 8.8 / 4.9 | 8.0 / 7.4 | 5.8 / 4.8 | |
| Jerk spikes (>4x median), first 3 s | 12 | **0** | 4 | |
| Variation of change (std/mean) | 1.00 | **0.65** | 0.78 | |
| Fine detail (mean grey gradient) | 7.3 | 7.3 | 8.7 | |

1. **Motion comes in eased pulses, not a constant jitter.** HI per-0.1 s change: `4 6 10 14 17 18 15 10 6 3 2 3 6 12 19 18 11 3 ...`. Every beat
   accelerates, peaks and settles over 0.5-0.8 s, and nothing is ever fully still before the freeze. The colour court scene moves as much on
   average but as steady idle jitter, so it reads "busy", not "smooth". Pulses come from `K.poseAt` (puppet.js: back-ease with anticipation and
   overshoot, `dur` 0.24-0.3 in the hook) and from the camera's cubic `eio` between keys (`main.js` L56-63).
2. **The camera starts moving at frame 0 and stays within comfortable speeds.** It pulls out 1.75 to 1.2 in the first 1.9 s (`CAM0`, shots.js L74 and
   L87), makes two small "searching" moves, punches in 1.28 to 1.5 in 0.35 s after the kick, then creeps 1.40, 1.52, 1.58 under the freeze.
   HI peak: 4.1 % zoom and 41 px pan per frame. **EN peaks at 122 px per frame** (at 0.53 s): the early kick ("kick" at 1.16 s) squeezed five keys
   into 0.8 s through the `Math.min(..., kT - x)` caps. That one lurch is the 12 spikes in the table. The rule: keep camera keys at least 0.45 s apart.
3. **Big flat silhouettes, high contrast, no fine detail.** Ink `#1A1210` on the cloth: 12.6:1 at the hot spot (`#EFD29A`), 9.2:1 mid, 4.4:1
   at the edge. Grey p5/p95 19/200, with 37 % of the picture area dark. A gold rim (`#FFD58A`, offset 6/-5 px; epic.js `char` silhouette path) cuts
   the shapes off the cloth. With no faces, ornament or outlines, a move shifts a few large clean edges. Nothing shimmers, and H.264 stays clean.
4. **Many layers, few objects.** Two figures plus a crowd row, but about 11 things moving: lamp flicker (sin 7.1/13.7), hot-spot drift (70 px, sin 0.6 t),
   5 crawling flame patches (art5 L28-29), Ravan's menace and kick keys, the rig's `idle()` breathing, Vibhishan's continuous bow (|sin 3.1 t|), his slide
   on the hit (eio, 0.45 s), the crowd's drift (34 px/s) and sway (70 px, sin 1.9 t), per-head bob (shots L81, art5 L42-50), the camera, the impact flash,
   and the shake.
5. **No cuts inside the hook; the beats are "transitions".** It is one 7.4 s shot. The kick gets a 10 px deterministic shake (sin 83.1 t; 0.36 s
   window, shots L84), plus a cloth flash (L78). The freeze is a white flash (0.35 fading in 0.25 s), a glass crack growing over 0.3 s, and a stamp
   slamming 1.6x to 1x in 0.25 s (L85-86, L37-42). The figures run on `tf = min(t, vT)` while the cloth and crowd keep live `t`: a held beat that still breathes
   (about 1 grey level per frame, so the stamp reads). The exit is a whip with streaks (`tr: 'whip'`, 0.36 s). The last shot is a light-leak loop
   bridge that redraws `hookDraw(t - dur)` and ends the camera on `CAM0`, so the Short loops seamlessly (shots L189-191).

**Recipe:** full-frame silhouettes at scale 1.2-1.35, two figures maximum, a foreground row; a camera pull-out from frame 0; key poses that ease with
anticipation and land on caption words; something looping on every layer; keys at least 0.45 s apart (no pan faster than 60 px per frame);
then one hard freeze with a flash, a crack and a stamp.

## 2. Module plan
### Itihas: done, `_itihas-epic/src/core/shadow.js` (copied and generalised; Day 5 project untouched)
| Day 5 source | Kit export |
|---|---|
| art5 `screen` | `screen(g, t, {hot, drift, dim, blobs, cloth, frame, ledge})` |
| art5 `sil`, `fall` | `sil(...)`: deities are forced to the cream light form with a glow; a silhouette never has drawn features. `fall(...)`. |
| art5 `crowd` + shots L81 drift | `crowd(g, t, px, {y, n, bob})`, `crowdPx(t)` |
| shots `hookDraw` (freeze on a word) | `play(g, t, {freezeAt, figures, impactAt, dim, crowd})`: the hook in ~10 lines |
| shots L78, L85, art5 `cracks`, shots `stamp` | `impact`, `freeze`, `cracks`, `stamp(... {size, col, font})` |
| shots kick poses (L65-71, L80) | `STRIKE`, `strikeKeys(tHit, {pre})`, `hitKeys(tHit, before)`, `bowing(t)` |
| shots camK (L74, L87) + shake (L84) | `CAM0`, `pullOut`, `punch`, `creep`, `hookCam({hit, freeze, end})`, `thin(rows, 0.45)`, `camAt`, `camLint`, `shakeAt` |

- `camLint`: Day 5 HI 4.1 % / 41 px (ok), EN 4.8 % / 122 px (FAST). `hookCam` with the same voice timings gives EN 3.4 % / 36 px and HI 2.2 % / 35 px.
- `epic.js` in the template now carries Day 5's silhouette upgrades: `silCol`/`silRim`/`hold`, Ravan's ten heads in silhouette, and direct draw
  (the offscreen buffer stays only for `alpha < 1`). Colour sheets re-rendered identical (mean diff 0.3-0.5 grey levels, i.e. JPEG noise).
- Model sheets: `?sheet=shadow&p=0` rebuilds the Day 5 hook from the kit (motion 0.35 in the first 3 s, Day 5 0.31-0.34). `p=1` is a gallery
  (Ravan ink, Rama and Hanuman in light form). Saved in `_itihas-epic/sheets/shadow_p_0`, `shadow_p_1`.
- Not ported yet: Day 5 `main.js` transitions (whip/leak/zoom), the pinned HUD and the loop flag. Copy them per episode, or port them to the template next.
- Grammar stays: Valmiki in colour on the sets; popular or later versions on the shadow screen.

### Tapri: plan only (Three.js engine: `tapri-ep10-biggboss/src/world.js`, template `tapri-v2-test`)
- **A. Canvas texture on a plane (recommended first).** A `shadow.js` copy draws into a 720x1280 canvas each frame. It goes on a `basic(canvas)`
  plane (world.js L31-33) with `texture.needsUpdate = true`, updated from a `WD.hooks.push(update)` callback. That is the same pattern as
  `scenes10.js` L177 and the presenter canvas. Put the plane at its own x slot like the scenes10 rooms (e.g. x=620). GSAP tweens new `state`
  fields (`shO`, `shK`); the 3D camera (`camX/camZ/fov`) does the pull-out and punch, and the canvas camera stays still. Bloom (0.75 at 0.66) makes
  the amber hot spot glow; FinalShader adds grain, scanlines and the vignette for free. Tapri's `epic.js` copy is the old one (no `silCol`, no
  heads in silhouette), so port the same silhouette block first.
- **B. 2.5D layers (second step).** The cloth and figures on one plane, and the crowd row on its own transparent canvas plane 2-3 units nearer
  the camera, so every camera move gives true parallax. A backlit cloth shader (radial amber gradient, flicker uniform) replaces the drawn
  gradient. Real shadow-mapping of cut-outs is not worth it: the shapes are 2D anyway.
- **Keeping Tapri's identity:** one shadow beat per reel, at most 4 s, never the whole reel. Frame it inside the world (a cloth screen hung on
  the stall or on the TV prop): the camera dollies from the neon world into the cloth and back out. Tapri palette: cloth in chai and kulhad
  (`#E8B07A`, `#C8673A`, edge `#17110D`) with a cyan rim (`#5FE3FF`). Replace the rubber stamp with a neon `T2.label('MYTH' | 'FACT')` in Bungee,
  and the glass crack with the existing `glitch` or `chromatic-split` transition (`transitions.js`). Use Tapri cast silhouettes
  (bhaiya, dev, student, uncle). Never use Itihas characters or deities. Captions, the Hinglish "tum" register, the question ending and the
  soundtrack outro are unchanged.
- **Where Tapri uses it:** (1) story-shaped hooks ("2019 mein ek engineer ne..."): a shadow vignette at 0 s, then a light-leak cut into
  the 3D world; (2) myth vs fact: the shadow play acts out the myth, freezes on the busting word with a glitch and a MYTH label, then a whip-pan
  into the 3D fact; (3) history beats (ep04 GTA lineage, ep10's 1999 Big Brother rail): 2-3 s silhouettes of the origin moment before the neon timeline.

## 3. Upcoming beats where it fits best
1. **Itihas, Valmiki Check #6 hook (any popular-vs-Valmiki myth).** Strongest candidate from `research/scout/2026-11-18-ramayana-myths` and the
   Day 5 scout: "Ram's arrow to Ravan's navel nectar" (Purana Untold, 116k on 221 subs). Ravan in ink and Rama as a light-form silhouette shoot
   the popular version, then freeze on "Valmiki?". Needs the usual two sources per claim before scripting.
2. **Itihas, Lakshman Rekha (if it is chosen).** Sita (light form) at the drawn line, Ravan in ink as the mendicant. The line glows as the
   one coloured element and cracks on the reveal. It also tests the deity light-form rule on a female deity.
3. **Itihas long-form, "later tellings" chapter openers** (like long-form #3's amber screen): 4-6 s shadow openers per version, with
   `hookCam` keys spaced. Landscape projects need their own `PW`/`PH` from puppet.js.
4. **Tapri ep08 "Views ka asli hisaab" (unfinished).** Myth vs fact: "view tab gina jaata hai jab 30 second dekho?" The crowd row is literally the audience.
   One silhouette scrolls past (impression), one stops (view from frame 0, since 24 Aug 2026; YouTube Official Blog). Freeze, glitch, MYTH, then whip into the 3D counter.
5. **Tapri, next history reel opener.** A 3 s silhouette of the origin moment (a founder at a desk, a launch crowd), then a dolly back out of
   the cloth into the neon timeline rail. Official sources only, as always.
