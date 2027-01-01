# AI-look gate on rendered frames (draft, lab only, 30 Nov 2026)

Three parts, cheapest first. Tiers from hallmark: FLOOR = a defect, never ships; REFLEX = a generated-look default, fix or
waive in STATUS.md with a reason tied to this episode; FINISH = craft note, answered, never blocks.

## A. Measured (automatic, ~5-10 s per video on the 4-CPU box, no GPU)
`gate/frame_lint.py <frames_dir>` on the 1 fps frames we already extract for the by-eye QA
(`ffmpeg -i X.mp4 -vf fps=1,scale=540:-1 -q:v 4 frames/f%03d.jpg`). Pure numpy/scipy/PIL.

| Check | Tier | Rule (first-guess threshold) | d06 EN | d06 HI | ep10 YT v3 |
|---|---|---|---|---|---|
| violet ground | REFLEX | hue 255-320, S>.3 > 15% of frame | 0/47 | 0/53 | **107/110 s** (median 44% of pixels) |
| glow / bloom | REFLEX | gradual falloff around bright cores > 1.4% of frame | 10/47 (7-8, 19, 23, 25, 29, 32-33, 45-46 s) | 9/53 (7-8, 11-12, 28, 34, 36, 40, 52 s) | 32/110 (9-12, 25-27, 65-66, 72-73, 78-83, 90-97, 102-108 s) |
| neon (glow on dark) | REFLEX | same, frame median luma < .35 | 0 | 0 | 32/110 (same spans) |
| cream named look | REFLEX | pale warm paper > 35% of frame | **29/47** (7-23, 28-33, 41-46 s) | **36/53** | 0 |
| centred | REFLEX if > 60% of shots | visual-weight centroid within 4% of centre | 34/47, x-spread .039 | 39/53, .046 | 47/110, .032 |
| permanent chrome | REFLEX if > 1% | never-changing pixels with edges | 2.2% (title plaque) | 1.2% | 0.3% (HUD row) |
| holds / repeats | REFLEX | >= 3 still seconds / reused composition | 0 / 0 | 0 / 0 | 0 / 0 |
| banding | FINISH, experimental | smooth blocks with too few levels | 8 (13, 20-21, 36-40 s) | 5 | 0 (not confirmed by eye at 4x contrast) |
| palette | FINISH | 5-bit colours for 90% of pixels | median 197 | 216 | 478 |
Outputs: results/lint_{en,hi,tapri}.txt/.json, results/chrome_*.png (mask of the permanent chrome).
Calibration: glow threshold set between known clean frames (<= .009) and known bloom frames (.015-.04); centred and
banding are weak signals and only add to the vision reviewer's list, they never fail a video alone.

## B. Source lint (automatic, add to tools/motion_lint.py, seconds)
Counts on today's src (d06 / ep10): middle-dot strings 32 / 51 · stamp() calls 5 / 8 · shadowBlur 6 / 58 · unique hex
literals 335 / 310 · tracked caps (letterSpacing + uppercase) 9 / 2 · ambient particle systems 4 / 1 · scramble 0 / 1.
Rules: WARN on > 1 stamp per video, > 1 ambient layer, any violet hex in PAL, shadowBlur on text/chrome, colours outside PAL,
fonts on the stock list without a Direction line naming them, letterSpacing > 1 px on labels under 40 px.
FLOOR: caption active-word scale without reserved width (captions.js: scale 1.09 vs gap 0.27em: the measured collapses).

## C. Vision reviewer (semi-automatic, fresh context, ~2 min per language)
A subagent that did not build the video gets ONLY: the 1 s contact sheets (6 columns, timestamp on each tile, see
gate/sheet.py), the episode's five-line Direction, and this checklist. It must not read the code or the build log.
Prompt: "Read GATE.md section C and follow it. First line: ship or fix. Then at most 8 findings, worst first, each
`<timestamp(s)> <check id> <what> <fix>`. Then one line: does the Direction describe these frames? Do not fix anything."
Checklist (ids):
- F1 text collides: words run together, captions overlap plaques, faces or each other, text painted under another element.
- F2 empty or broken frame: blank plaque/box, a subject that is only a limb at the edge, a blown-out flash frame.
- F3 unreadable text: under ~30 px at 1080 wide, low contrast against its ground, scrambled glyphs left on screen.
- R1 violet/purple/neon ground, purple-blue gradient, cyan on dark.
- R2 glow outside the Direction's budget: lens-flare orbs, sunburst rays, bloom on chips/bars/titles, neon tubes.
- R3 the named look: cream paper + serif + clay haze over everything (allowed only when the Direction argues for it).
- R4 template chrome: tracked-caps plaques and chips, middle-dot strings, HUD/timecode/"LIVE" decoration, persistent title.
- R5 stamp and sticker spam: more than one rubber stamp, exclamation stamps, emoji used as icons.
- R6 ambient clutter: particles, petals, confetti, notes, "+1" floaters with no story reason; text-scramble effects.
- R7 centred everything: the same centred single-figure composition for most shots; no change of shot scale.
- R8 stock "subject" imagery: server racks, glowing brains, circuit rings, synthwave grid floors, generic landscapes.
- R9 seen before: the frame would fit another channel's video if the name were swapped (mirror test).
Score for A/B tests: number of distinct REFLEX ids present (0-9) plus FLOOR count; lower is better, FLOOR must be 0.

## Where it plugs in
1. After the "one frame per scene" stills (ART-DIRECTION.md section 3): run C on the stills sheet (cheap, catches R1-R4, R7).
2. After the hook render (first 3 s at 2 fps): C on that sheet.
3. Final: tools/final_gates.py runs A and B (fail on FLOOR, list REFLEX with waivers from STATUS.md), then C on the final
   1 s sheets of every language; the result line goes in STATUS.md next to the retention gate.

## Baseline AI-look tells (by eye on the 1 s sheets + A/B above; sheets in sheets/)
Itihas d06 EN (HI matches at shifted times):
- FLOOR F1 caption word gaps collapse on the scaled active word: 5 s "Valmiki'sRamayana", 9 s "InValmiki", 23 s "thehermitage";
  HI 6 s "ValmikiRamayan", 14-15 s "Gautam rishi Ahilya ko", 18 s "saalyahin". Root cause captions.js (scale 1.09, gap 0.27em, 11 px stroke).
- FLOOR F1/F2 44-46 s EN caption smeared double print over the cream ground; HI 39 s transition shows stacked offset copies
  (strobe/onion skin) of the previous scene; HI 24 s and EN 20 s an empty plaque box.
- R3 cream/peach haze named look 29/47 s; R2 sunburst rays 7-8, 26-33, 41-46 s and soft bloom 7-8, 25-27 s (flame earned,
  rays not); deity light-orbs read as lens-flare blobs 7-8, 22-24, 29-33 s.
- R4 tracked-caps Cinzel title plaque "WHO TOUCHED WHOSE FEET?" on all 47 s; "VALMIKI CHECK · DAY 6" footer; middle-dot
  credit and verse labels; "VALMIKI SAYS / INVISIBLE · NOT STONE" plaque 20-21 s; pill chips "STONE?" "INVISIBLE?" 41-46 s.
- R5 three rubber stamps with "!" ("REVERSED!" 6-7 s, "NOT IN VALMIKI" 32-33 s, crack + "VALMIKI?" 5 s).
- R6 floating motes 14-19 s, confetti/petals 31-33, 41-46 s; scramble text in the scorecard 36-40 s ("RAKUAZ", "ABGCY").
- R7 centred single figure 28-33 s and the whole ending 41-46 s; Gautama cut to an arm at the edge 16-19 s.
- Least AI-looking: the TV hook 0-5 s and the shadow screen 34-40 s (real material, real light logic).
Tapri ep10 YT v3:
- R1 purple smoke/nebula ground 107/110 s with a synthwave perspective grid floor; R2/R8 neon pills and glowing bars
  (6.58 CR, 20 SAAL 3-6 s; green bars 18-28 s; 2.73/3.50 ARAB 66-68 s; 5.9 CR 72-74 s), blooming neon sign "BAS JHUT"
  90-108 s, white-out frame 89 s, circuit-ring "FORMULA" diagram 76-83 s, glowing ring graphic 44-47 s, server-rack field 69-75 s.
- R4 "REC · TECH KI TAPRI" + running timecode HUD all video, "TAPRI CAM · LIVE" tag, tracked Bungee chips on every section,
  small pill repeating the big heading (echo), mono labels.
- R5/R6 stamps "VIRAL KAISE?" 6 s, "TROLLS KI CLASS" 28 s, "PRANK!" 43 s, "BAS JHUT!" 99-101 s; floating "+1"/icons, music
  notes 100-109 s, magenta/cyan equaliser 100-109 s; 👇 emoji in the comment mock 85-88 s.
- F1/F2 text under the presenter tag (6.58 CR 3-5 s, SOCIAL PAIN 45-47 s); chart labels under the caption 13-16 s; near-empty
  frames 29-31 s; 21 unreadable micro tiles 32-35 s.
