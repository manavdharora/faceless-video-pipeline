# Itihas Untold long-form #2: editor's production plan (Indrajit)

Written 20 Nov 2026, about 20:00 UK, for posting 21 Nov 12:30–15:30 UK (18:00–21:00 IST).
Inputs read: editor_brief.md, sources.md, script_en.md (v1), bang-motion SKILL.md plus explainer, techniques, anti-ppt and kartun-panggung references and the starters, the epic kit README, cast.js, sets.js, props and the model sheets, the retention playbook, long-form #1's meta.json and review sheet, mix_long.py, build_scenes.py and render_long.sh.

The short version:
1. **Keep Indrajit, but change the angle.** The draft is a biography. This version is a puzzle: how do you kill a man nobody can beat? The two answers everyone knows (the 14-year vow and "Meghnad's Shakti") are both missing from Valmiki.
2. **Cut to about 8:10 EN (about 9:00 HI), not 10.** Long-form #1 averaged about 30 s per view, so length isn't what's holding us back. A shorter cut also means fewer scenes to build tonight and leaves room to re-render.
3. **One visual idea runs the whole video.** Valmiki is shown in full colour on the epic kit. Every later telling (Uttara, Tulsidas, Purana, Telugu songs, Dutt) is shown in amber shadow-puppet silhouette. The fire is the motif, and on-screen text burns in and burns away.
4. **Build the whole video end to end with plain stages first, then add effects in priority order.** That way we have something we can ship by about 23:00 even if nothing else gets finished.

---

## A. Verdict on topic and angle

**Keep Indrajit.** Here's why, from the materials:
- The owner asked for "full production" and for a topic that shows it off. Indrajit's chapters are the most visual stretch of the Yuddha Kanda that we can source. He turns invisible, his arrows are serpents, there's the Brahmastra, a mountain gets ripped off, a false Sita is killed, there's a fire rite, and the duel is fought with divine weapons. None of the alternatives can use bang-motion like this. Urmila is mostly people talking, and the Short covers it anyway. Vibhishana's defection is politics.
- What wins on our channels is **"popular belief vs the text"**: Jatayu, the Lakshman Rekha, Kumbhakarna. Indrajit gives us two contradictions that hit the Hindi-belt audience hard. "Meghnad's Shakti" is a scene from the Manas and TV that people know well. The "only a man who never slept for 14 years" rule is common folk knowledge.
- YouTube's own idea list already suggests "the real fight between Indrajit and Lakshmana according to the original Sanskrit text", so there's search demand.

**What changes:** the draft runs as a chronological profile ("here's Indrajit, here's what he did"). The revised version is a **mystery with a payoff**. The hook promises one verse that gives the only condition for his death, and we read that verse at about 4:00. Before that, Indrajit wins round after round (a running tally), and the two famous myths get checked against Valmiki along the way. Last comes a twist ending: in 1861 Dutt turned the same scene upside down.

**One-sentence promise:** *"In Valmiki, the way to kill Indrajit is written in one verse, and it isn't the fourteen-years-without-sleep rule you grew up with. Watch him beat Ram twice before anyone finds it."*

The next long-form is already set up: Dutt's "Vibhishana opens the temple door" sets up "Vibhishana: traitor or dharma?" (YouTube rates that idea "very likely"). It isn't a line in the script, just a plan for the next video.

---

## B. Packaging

### Titles (EN)
| # | Title | Why |
|---|---|---|
| **1 (ship)** | **The Only Way to Kill Indrajit (It Wasn't 14 Years Without Sleep)** | It's a curiosity gap plus a belief the viewer already holds, and it's the same promise the hook makes at 0.0 s. 63 characters. |
| 2 | Meghnad Never Threw the Shakti: Lakshman vs Indrajit in Valmiki | It's the sharpest contradiction, but that payoff lands at 3:20, so after it there's a risk of "got it, leaving". |
| 3 | The Real Fight Between Lakshman and Indrajit, in the Original Sanskrit | This matches YouTube's suggestion and search, but it's a weaker hook. Use it as the HI/EN description's first line instead. |

### Hindi titles (natural Hindi; use मेघनाद, which is the name Hindi viewers know from the Manas and TV)
| # | Title |
|---|---|
| **1 (ship)** | **क्या मेघनाद को वही मार सकता था जो 14 साल न सोया हो? वाल्मीकि का जवाब** |
| 2 | क्या लक्ष्मण को शक्ति मेघनाद ने मारी थी? वाल्मीकि कुछ और कहते हैं |
| 3 | लक्ष्मण और मेघनाद की असली लड़ाई: वाल्मीकि रामायण में क्या लिखा है |

HI #1 uses the क्या-question form, like long-form #1's "क्या रावण ने सीता को छुआ था?". That form keeps the Hindi reading naturally.

### Thumbnail concept 1 (ship): "HIS ONLY WEAKNESS"
- **Build:** a `?thumb=1` route in the long-form page at 1280×720, using the same draw calls as the hook scene, with the text in the HTML overlay. Capture one frame with capture.mjs.
- **Composition:**
  - Indrajit, chest-up, fills the right 45% of the frame. He's in 3/4 view facing left, with the `angry` expression (its strong brows still read at 168 px wide). He wears his crown and purple armour.
  - His bow arm dissolves into a purple shimmer at the edge of his silhouette, which reads as invisibility.
  - Left of centre is the sacrificial fire on its altar. It's big, with bloom and rising embers.
  - The background is the night grove in near-black indigo, with an orange horizon glow behind him for rim light.
- **Text:** "HIS ONLY / WEAKNESS" on two lines, top-left, Rozha One at about 150 px, cream #F6E7C8 on a dark pocket. "ONLY" is in fire orange #F2762E. A small gold "VALMIKI" seal sits bottom-left, as a series badge.
- **HI version:** "इकलौती कमज़ोरी". Rozha One has Devanagari, so it's the same font, layout and art.
- **Why it works:** the face and the fire read in 0.2 s, and the words make you ask "what weakness?". The title answers half of that question ("not 14 years without sleep"), and the video answers the rest.

### Thumbnail concept 2 (alternative package with title 2): "NOT MEGHNAD"
- **Composition:**
  - Ravan in full colour fills the left 50%. His ten heads fan out, he's `angry`, and his arm is pulled back mid-throw with the spear, whose tip glows like fire.
  - On the right, behind him, Indrajit appears as an amber shadow-puppet silhouette in the same throwing pose. That's the "version" people credit him with.
  - A red stamp angled −8° slams across the silhouette: "NOT MEGHNAD".
  - The same small "VALMIKI" seal.
- **Text:** only the stamp, 2 words. **HI:** "मेघनाद नहीं".
- No deities appear at all, and no Lakshman. We don't show a deity being harmed in a thumbnail.
- **When to use it:** if Studio's *Test & Compare* is available, test concept 1 against a variant of concept 1 whose text says "NOT SLEEP". Keep concept 2 together with title 2 as a swap if the CTR after 48 h is under about 3%.

### Metadata notes
- **Description first line:** "The real fight between Lakshman and Indrajit, in Valmiki's own words, with every verse cited." Then chapters (section D), then sources (copy from sources.md), then "Original animation · AI narration".
- **Tags:** indrajit, meghnad, meghnad vadh, lakshman meghnad yudh, valmiki ramayana, ramcharitmanas, lakshman shakti, hanuman sanjeevani, nikumbhila, brahmastra, urmila, lakshman 14 years sleep, meghnad badh kavya, itihas untold.

---

## C. The first 45 seconds, shot by shot

These rules come from the playbook:
- Speech starts at 0.0 s.
- The frame is full-bleed and moving from frame 0, with moving share ≥ 0.25 in the first 3 s.
- The first sentence is the belief the viewer holds, and the second is the contradiction.
- No greeting and no logo. The title arrives at 36 s and is carried by the fire.

Times are estimates at the narrator's pace. Every beat is keyed to a line or word in `data/lines_en.json`, never to fixed seconds, so the HI version retimes itself. Use 0.35 s pauses between the hook paragraphs, not 0.7: hand-edit `pause` in `data/scene_en.json` after running build_scenes.

| Time (est.) | Exact narration | Exact visual | Sound |
|---|---|---|---|
| 0.00–3.4 | "You've probably heard that only a man who hadn't slept for fourteen years…" | **Frame 0:** an extreme close-up of the sacrificial fire in the Nikumbhila grove, filling the frame, with embers rising. The camera pulls back on a log curve from 1.95 to 1.5. Through the heat haze, the words "14 years without sleep" burn into the left third (support font, cream, 64 px). | Fire crackle pre-rolls at −0.2 s, under a low drone. No music yet. |
| 3.4–5.3 | "…could kill Indrajit." | The pull-back continues to 1.35 and reveals Indrajit kneeling (the `kneel` pose stands in for sitting) at the altar. His eyes are closed, firelight flickers on his face, and purple smoke curls past. A world label reads "Indrajit · Meghnad" (34 px). | |
| 5.4–7.3 | "Valmiki never says that." | A red "Not in Valmiki" seal slams onto the "14 years" text. The camera shakes 6 px for 0.25 s, and the text burns away into embers that rise out of frame. | Slam + braam. Hush. |
| 7.6–11.2 | "In Valmiki, the condition for his death is written in a single verse." | **Push-through into the fire** (the video's one camThrough, 0.6 s, power2.in). The flame fills the lens, and a 6-frame bloom whiteout covers the cut. We come out at 1.6 and settle to 1.0 over a palm-leaf manuscript on dark cloth, lit by a diya. One leaf glows gold. | Whoosh into the fire. The bed starts soft. |
| 11.2–13.6 | "We're going to read it." | Close-up at 1.6 on the glowing leaf. The reference "Yuddha Kanda 6.85" burns in sharp. The verse lines stay blurred behind a gold bar, so it's literally hidden: the open loop. | Single low bell or hit. |
| 13.9–16.0 | "But first, Indrajit brought down Ram and Lakshman." | Hard cut on the beat to the battlefield at night, wide at 1.12. Ram and Lakshman (light form, `drawBow`) stand under an empty dark sky. Arrows with purple trails rain down, and the brothers go down (poseAt to `fallen`). A purple pennant on a rampart gets one notch. | Arrow whistles, a war-drum boom. |
| 16.0–17.6 | "Twice." | A whip with directional blur (0.3 s, to the right) lands on the same field, bleached white by the Brahmastra flash. The two auras lie side by side, and the pennant gets its second notch. "Twice" slams in, split per character with vertical blur (Rozha One, 150 px). | A second boom, then a short hush. |
| 17.9–20.0 | "And the Shakti that nearly killed Lakshman?" | An orange light leak covers 50% of the frame. **Render-family switch:** the amber shadow screen. Meghnad's silhouette hurls a spear at Lakshman, drawn as a light silhouette. The screen frame carries the label "Tulsidas". | Lamp *whumpf*. |
| 20.0–21.9 | "In Valmiki, Meghnad never threw it." | The spear freezes mid-air. **Rack focus:** the screen blurs back and shrinks to 0.92, and the colour layer in front comes sharp. | Tape-stop on the bed. |
| 21.9–23.5 | "Ravan did." | Ravan in full colour (ten heads, `angry`) steps in from the right holding the same spear, in a medium close-up at 1.6. A gold label reads "Valmiki". | Slam. |
| 23.8–26.0 | "This is the prince who turned invisible," | Back to the night battlefield. Indrajit, on the rampart, dissolves upward from his feet into a purple chromatic shimmer (the glitch pass, set to his colour). | A reversed whoosh. |
| 26.0–28.6 | "struck down an army with Brahma's own weapon," | A white-gold orb rises and detonates. A shockwave ring spreads, and vanara silhouettes topple outward in waves. The camera shakes. | Boom + debris. |
| 28.6–31.0 | "and made Hanuman watch Sita die." | A grey dawn. Hanuman (light form) is seen over the shoulder in the left foreground. Across the field, Indrajit (`swordUp`) stands beside a light-form Sita figure whose aura is faintly purple, the tell. **Cut on the raise, before any blow,** to Hanuman in close-up at 1.7, his aura flaring. | Heartbeat ×2. |
| 31.2–33.0 | "Except it wasn't Sita." | The figure glitches (RGB split) and breaks apart into smoke that drifts upward. Hold 0.6 s. | Full silence: hush plus a held breath. |
| 33.6–35.6 | "Keep your eye on the fire." | The smoke drifts across the lens (object wipe) and reveals the grove again. Indrajit's eyes **open** (blink, then `angry`). The camera pushes from 1.4 to 1.85 onto the flame between him and us. | Crackle swells, then a riser. |
| 35.8–38.6 | (no VO) | **Title:** the flame flares and "The only way to kill Indrajit" burns in at the left of the fire (Rozha One, 112 px), with the label "in Valmiki's words" (Mukta 34 px). It burns away in 0.4 s. | Riser into a boom. The bed comes up. |
| 38.8–45.0 | "He was born Meghanada. In the last book of the Ramayana, the young prince captures Indra, king of the gods…" | A lamp flare, then the shadow screen ("Uttara" world). The young Meghanada silhouette leads a bound Indra, drawn as a glowing light silhouette with crown and aura and no features, across drifting cloud cut-outs. The camera tracks in a medium close-up from 1.45 to 1.2. A card burns in at lower left: "Uttara Kanda 7.30 · often seen as a later addition". | The bed takes over (A). |

What this opening does differently from the draft:
- It names a belief the viewer holds at 0 s and contradicts it at 5 s.
- It promises a reveal we can deliver (one verse, read at about 4:00).
- It shows the stakes ("Twice").
- It lands a second contradiction (Ravan's spear) by 23 s.
- It ends on a single image to watch for (the fire).

The draft hook spent its first 20 s on "you've probably heard" lists, with no visual payoff until after 30 s.

---

## D. Structure and runtime

**Runtime: about 8:10 EN, about 9:00 HI.** That's 970 spoken words, plus about 5 s of deliberate silence in the duel and two 1.2 s check stingers. It beats 10 minutes for three reasons:
1. Long-form #1's 28-day numbers (493 views, 4.1 h of watch time) work out to about 30 s per view. The loss is at the start, not the length.
2. The channel isn't monetised, so there's no reason to reach 8+ minutes for mid-roll ads.
3. Every extra minute is about 6 more beats to build tonight.

**Render math:**
- EN is 8:10 × 30 fps ≈ 14,700 frames, and HI is 9:00 ≈ 16,200, so about 30,900 frames in total.
- With the epic canvas (about 46 ms), the Three.js post chain (50–150 ms) and CDP capture, figure 0.2–0.35 s per frame. That's **about 1.7–3.0 h for both languages,** inside the 6–8 h window with room for a full re-render.
- Long-form #1 ran at 55 ms per frame (3,000 frames in 165 s per chunk), so the capture overhead is small.
- Benchmark 10 s of the duel before launching. If it's over 0.4 s per frame, turn bloom off outside the three FX chapters.

### Chapters (EN estimates; regenerate the timestamps from lines_en.json after the voice is done)
| Start | YouTube chapter | Content | Likely dip and the device used there |
|---|---|---|---|
| 0:00 | One verse, one way to kill him | Cold open | The 0–30 s drop-off. Belief, then contradiction, at 0 s and 5 s, plus the hidden verse (open loop) and a second contradiction by 23 s. |
| 0:39 | The boy who beat Indra | Uttara backstory, kept to 29 s | **Dip 1 (0:40–1:10):** exposition after the hook. The render-family switch to the shadow screen is a pattern interrupt, the scene opens on action (Indra dragged in chains), and it ends on the loop "Remember that fire". |
| 1:08 | Round one: the invisible archer | 6.45–6.50 | The section runs long (55 s), so it changes stage three times (field, sky, field) and ends on the **round tally** ("Round one goes to Indrajit"). |
| 2:03 | Round two: the Brahmastra | 6.73–6.74, map, mountain | The map is a change of viewpoint (bang-motion "instrument"), and the mountain lift is the second-biggest spectacle. The close is a planted loop: "first mountain. Yes, first. Hold that thought." |
| 2:45 | Valmiki check: whose Shakti? | Tulsidas vs Valmiki | The stinger (leaf flip and stamp) is a pattern interrupt. This payoff was promised in the hook. |
| 3:33 | The Sita who wasn't | 6.81–6.84 | Short (25 s), opens in darkness (the lamp blows out), with heartbeat sound design. |
| 3:58 | The one verse | 6.85 | **Dip 2 (just after the reveal):** viewers who came for the answer leave. Within 25 s comes a **new loop:** "the scene a Bengali poet would turn upside down in 1861. We'll get there." The music also drops out under the verse, which focuses attention. |
| 4:44 | Valmiki check: 14 years awake? | 2.46, 2.51, 2.56.1, Tilaka, Purana, Telugu, Bala 1.71 | **Dip 3 (the longest section, 86 s):** split into five stages (river at night, dawn wake, manuscripts, shadow screen, wedding), with a hush on "who was asleep" and a card plug for the Short. |
| 6:10 | The duel | 6.88–6.90 | Climax. **The special moment** (3D pan along the oath), silence, the crown. |
| 7:04 | The other Meghnad | Dutt 1861 | **Dip 4 (after the climax):** the biggest natural drop. It's paid off by the loop planted at 4:25, and the shadow screen is the visible "other version" grammar. |
| 7:36 | Who do you believe? | Recap, scoreboard, question | Short (34 s). The end screen covers the last 20 s, so the composition keeps the left and right thirds clear. |

Recurring devices: the **round tally** (a purple pennant with notches) at 2:00 and 2:20; **Valmiki check stingers** at 2:45 and 4:44; the **version scoreboard** at 3:30, 4:20, 7:30 and 7:56; **hush beats** (music cut to silence) at 0:06, 0:32, 3:20, 4:08, 5:10, 6:38 and 6:52. That's roughly one strong change every 30–40 s at the macro level and every 2–3 s at the beat level.

---

## E. Script edits (line level)

### E1. Fact audit: draft lines that are NOT in sources.md (cut or rewritten)
| Draft line (v1) | Status | What replaces it |
|---|---|---|
| "Meghanada, the one who roars like thunder" | Gloss not in sources.md. **Needs verification** (low risk) | "He was born Meghanada." |
| "rides into the war between Lanka and the gods… carries him off to Lanka"; "Brahma comes to buy Indra's freedom" | Not in sources | "captures Indra… and Brahma gives him a new name" (Uttara 7.30 row) |
| "Before every battle, Indrajit must complete his fire rite. As long as he does, he cannot be beaten." | Overclaims the "boon tied to his fire rite" row | "With the name comes a boon. And the boon is tied to his fire rite." |
| "Angada smashes Indrajit's chariot and kills his horses" | Not in sources (6.44 isn't listed) | Cut |
| "He rises into the sky, hidden by his own magic" | Only "invisible" is sourced | "He becomes invisible." |
| "Sugriva is in tears, and Vibhishana has to steady him" | Not in sources | Cut |
| "Ravan is so sure that he has Sita flown…" | Sources don't say who ordered it | "Sita is flown over the battlefield in the Pushpaka and shown the fallen brothers." |
| "The vimana would not carry a widow." | Not in sources. **Needs verification** (6.48) | Cut. Optional insert if verified: "The Pushpaka, she says, would never carry a widow." |
| "Garuda, king of the birds… the serpents flee at the sight of him… healed" | Only "Garuda frees them" is sourced | "saved by Garuda, who comes down from the sky and frees them from the serpents" |
| "invisible again"; "in a single night" (Brahmastra) | Not in sources | Cut |
| "only two are left standing: Vibhishana and Hanuman… torches… Jambavan… can't even see… asks: is Hanuman alive?" | Not in sources. **Needs verification** (6.74). This is the best emotional beat we're losing, so check it first. | Cut. Optional insert if verified (goes before the Jambavan line): "That night, Vibhishana and Hanuman search the field with torches, and find old Jambavan barely alive. His first question: is Hanuman alive?" |
| "Himalaya"; "glowing herbs"; "the herbs hide from him"; "The smell of the herbs alone wakes the army." | Not in sources | "a mountain of herbs between the Rishabha peak and Kailasa"; "he uproots the whole peak and brings it back". Glowing herbs stay as art only. |
| "In front of Hanuman and the whole army, he draws his sword… Hanuman pulls back in despair… Ram collapses" | Only "kills an illusory Sita before Hanuman" is sourced | "And in front of Hanuman, he kills her." (No weapon is narrated, and none is shown landing.) |
| "If he finishes it, no one in this world can stop him." | The converse of 6.85, not stated | Cut. 6.85 is quoted directly instead. |
| "the version most of North India knows" | A demographic claim | "the version many of us grew up with" |
| "The famous scene is two Valmiki episodes, merged into one, with the villain swapped." | Asserts Tulsidas's intent | "looks like two of Valmiki's episodes folded into one, with a different hand on the spear" |
| "two nights in a row"; "a few days later" | Not stated | "On the first night of the exile…"; "five chapters later" (2.51 to 2.56, worked out from the refs themselves) |
| "with Vibhishana at his side, and they break the rite before it's complete" | Not stated in the Valmiki rows. **Needs verification** | "So Lakshman goes to Nikumbhila, to reach Indrajit before the fire is fed." |
| Indrajit's taunt to Vibhishana ("You were born in this family…") | Not in sources | Cut |
| "They shatter each other's bows. Lakshman kills the charioteer."; "drenched in blood" | Not in sources | Cut |
| "Indrajit fires the weapon of Rudra; Lakshman answers with Maheshvara" | Sources don't say who fired which | "the weapon of Rudra against the weapon of Maheshvara" |
| "And the sky over Lanka clears." | Not in sources | Cut |
| "He nearly broke Hanuman with an illusion." | Inference | "He fought with magic, with Brahma's weapon, and with a false Sita." |
| Card "Yuddha Kanda 6.87 to 6.90" | sources.md lists 6.88–90 | "Yuddha Kanda 6.88 to 6.90". "Three whole chapters" means sargas 88, 89 and 90. **Never say "three days"** (that's on the unverified list). |

Low-risk inferences I kept, flagged here so the owner knows:
- "Vibhishana repeats what Brahma told Indrajit": the 6.84 row is Vibhishana speaking and 6.85 follows it, and the owner's draft said the same.
- "brings it back": 6.74, implied by "first mountain".
- "Indra, king of the gods": identification, not a story claim.
- Urmila sleeping "in his place": supported by the Vasishtha Ramayana row (Lakshmana sends Nidra to Urmila).

### E2. Structural changes
1. **New hook.** Belief, then contradiction, then the promise of one verse, then the stakes, then the second contradiction, then the motif.
2. **"The real condition" becomes "The one verse",** placed right after the false Sita, so the reveal follows the false Sita's "he's gone to Nikumbhila" with no gap. It now ends with the **Dutt open loop.**
3. **Rounds framing:** "Round one goes to Indrajit." / "Round two goes to Indrajit too." Simple, sporty escalation for the tally device.
4. **Planted loop for Valmiki check 1:** "That's Hanuman's first mountain. Yes, first. Hold that thought."
5. **The check sections are renamed "Valmiki check"** to match the daily Shorts series ("Valmiki Check #N").
6. **New Urmila bridge:** "Urmila is in Valmiki: her father Janaka offers her to Lakshman in the very first book. Her sleep is not. We've made a short about her." It uses the new Bala 1.71.21–22 row and plugs the Short.
7. **Dutt's last line is rewritten** to a sourced contrast: "In Valmiki, Vibhishana reveals the secret of the fire. In Dutt, he opens the temple door." The old line ("Valmiki calls it strategy. Dutt calls it betrayal.") put words in Valmiki's mouth.
8. **Close:** the "slept, got woken by his brother, and kept going" line was the best line in the draft, so it's kept. The final question now names Meghnad (the Hindi-familiar name) to invite comments.

### E3. Section status, to help the Hindi patch (HI is rewritten natively from this EN)
| Section | Status vs v1 |
|---|---|
| HOOK | New |
| THE BOY WHO BEAT INDRA | Trimmed (name gloss, abduction and "before every battle" removed) |
| ROUND ONE | Trimmed (Angad, sky, Sugriva and widow line removed; Garuda reworded) plus a new tally line |
| ROUND TWO | Middle rewritten (torch search and Jambavan's question out; herb location; new closing loop) |
| VALMIKI CHECK ONE | Two sentences softened |
| THE FALSE SITA | Trimmed |
| THE ONE VERSE | Renamed from THE REAL CONDITION; new opening line and Dutt teaser |
| VALMIKI CHECK TWO | Edited (first night, five chapters later) plus a new Urmila/Valmiki line and the Short plug |
| THE DUEL | Heavily cut |
| THE OTHER MEGHNAD | Last line rewritten |
| CLOSE | First line rewritten |

**Pronunciation risks for VoxCPM2:** Nikumbhila, Brahmastra, Maheshvara, Brahmavaivarta, Rishabha, Meghanada (the birth name) vs Meghnad (Tulsidas and Dutt). Listen to both takes for these lines. If one is mangled, respell it in scene json only (e.g. "Ni-koom-bhi-la"), never in the script.

Paragraph pauses to hand-set in `data/scene_en.json` after build_scenes:
- Hook paragraphs: 0.35 s.
- After "he makes a vow.": 1.2 s.
- After the oath: 1.5 s.
- After "shining like gold.": 2.0 s.
- After the 6.85 quote: 1.0 s.

The revised full script is at the end of this file (section K).

---

## F. Visual system

### F1. How bang-motion, the epic rig and Three.js fit together
- **The rig and grammar come from kartun panggung.** Use the epic kit (`E.char`, `S.back/S.front`, `camK`), not the SVG panggung starter: the kit is already a better jointed rig with faces. Apply its laws as they are:
  - one stage per place;
  - zoom 1.08–1.95, never wider;
  - hold, then one move per VO beat, then hold;
  - at least 10 moving things per stage;
  - cuts or 96/72 px slides between stages;
  - enter slow (0.7–1.3 s), exit fast (0.35–0.55 s);
  - poses always eased with `poseAt`.
- **Deliberate deviation:** we show **verse cards and two-level labels.** Kartun panggung says zero captions, but the channel's promise is "every claim has a verse card". Cards are treated as objects: at most 3 short lines on a palm leaf.
- **Layer stack, back to front:**
  1. **Three.js scene.** Plane A is the epic 2D canvas as a `CanvasTexture`, updated every frame (Tapri v2's proven pattern). On top of it go Three.js layers that are **only light:** embers, dust, astra projectiles, shockwave rings, the whiteout. In 4 hero shots the canvas splits into 3 planes (set back / characters / set front) at z = −6 / −3 / 0 for real **multiplane parallax**. `S.back` and `S.front` are already separate calls, so this is mostly plumbing.
  2. **Post chain:**
     - UnrealBloom at strength 0.8, radius 0.6, **threshold 0.62**, so only fire, auras and astras bloom, never the sky.
     - The final shader with grain 0.05 (this also dithers away banding on YouTube's encode of dark gradients), vignette 0.35, and **chromatic glitch set to 0 except on maya beats** (invisibility, false Sita).
     - Scanlines off; they belong to Tapri, not us.
  3. **HTML overlay:** kinetic type (chapter titles, "Twice", the oath pan) using bang-motion's `inUp`/`inLeft` with SVG directional blur. Cards and the scoreboard are drawn in a 2D canvas with the burn dissolve, so they don't depend on WebGL.
- **Fallback:** if the Three.js wrapper isn't stable by 22:00, render the epic canvas directly, the way Day 3 did. The kit already has `glow()`, `embers()` and `rays()`. The video still ships; it just looks flatter.

### F2. Style brief (Law #3)
- **Theme:** Valmiki's war at night, about a fire that decides everything. **Feelings:** ominous, sacred, exact.
- **Structure fingerprint:**
  - It's a mystery in rounds.
  - Two render families carry meaning: colour means Valmiki, shadow means later tellings.
  - It opens on the fire and closes on the dead fire.
  - The same grove appears four times (hook, the one verse, duel, Dutt mirror).
- **Palette:**

| Role | Hex | Source / reason |
|---|---|---|
| Background (night base) | `#14101E` | Derived: Lanka at night. Every key event here happens in darkness, and it gives ≤ 25% luminance text pockets. |
| Main / signature | `#F2762E` (sacrificial-fire orange) | Derived from the story's key object, the fire rite. It's the only colour allowed to mean "the condition", so text emphasis uses it too. |
| Accent 1 (Valmiki) | `#F0B83A` (gold) | From the kit: the pitambar and crown gold in cast.js and the "Valmiki says" scroll. It marks Valmiki labels and the verse-card frame. |
| Accent 2 (Indrajit) | `#6B2A6E` (purple) | From the kit: Indrajit's armour top in cast.js. It's used for his invisibility shimmer, his arrow trails and his tally pennant, so he owns a colour. |
| Card / screen light | `#EAD9B0` (palm-leaf cream) | From the kit's sheet background. It's the verse-card leaf and the lit shadow screen. |
| Verdict red | `#B8322A` | From the kit: Ravan's red. It's the "Not in Valmiki" stamp. |
| Divine light | `#FFF4D6` | From the kit's aura core. It's for deity light form and light silhouettes in shadow mode. |

- **Fonts:**
  - **Display: Rozha One** (Google Fonts, OFL). It's a high-contrast dramatic serif with matching **Devanagari**, so EN and HI get the same identity and the thumbnails match.
  - **Support: Mukta** 500/600, also Latin plus Devanagari, readable at 34 px, for labels and references.
  - **Verse quotes** use Tiro Devanagari Hindi italic (it has Latin too). It's the card object's "book" face, not a third text level.
  - Download the TTFs into `fonts/` and don't load them from the CDN at render time.
  - This is deliberately not long-form #1's Cinzel-style caps.
- **Text emphasis:** a single form, `color`. The key word turns fire orange. No pills, no underlines.
- **Punctuation:** none on on-screen lines, except `?` on real questions ("After the Shakti?", "14 years awake?").
- **Background motion (§7c):** **#7, particles rising.**
  - Embers and ash in colour stages: battlefield, grove, Brahmastra.
  - Motes rising through a lamp beam on the map and manuscript stages.
  - On the shadow screen it's **#1:** textured screen plus lamp flicker plus breathing camera.
  - Long-form #1 used a still lit screen and swinging boards, so this is new. There are no horizontal streaks anywhere.
- **Surface (§7d):**
  - Colour stages use **(a) horizon glow** in fire orange at the horizon line over the indigo base, plus **(f) grain** from the final shader.
  - Shadow mode uses **(d) spotlight + tint:** amber lamp hot-spot on the cream screen with dark edges, plus the kit's paper texture.
  - Each has at least 2 layers, and none is flat.
- **Render family (§7e):** "flat character illustration" (the epic kit) for Valmiki. Shadow-puppet silhouettes (epic chars with `sil:true`) for later tellings.
  - Two families is allowed because **every switch is made a moment.** It always passes through a lamp flare or the fire, and it always means "a different telling".
  - Deities in shadow mode are **light silhouettes**: fill `#FFF4D6` with aura and no features, never black.
- **Signature motion: burn-in / burn-away.**
  - Text, verse cards, stamps and scoreboard cells arrive along an ember edge: a noise-threshold dissolve with a glowing orange rim.
  - They leave by burning into embers that rise and join the background particles.
  - It's the fire motif applied to type. Build it once and use it everywhere.
- **Transitions per boundary:**

| Boundary | Transition | Menu ref | Why |
|---|---|---|---|
| Fire → manuscript (0:07) | Push-through into the flame | §4c #1 (the one push-through) | Motivated: we dive into the fire that holds the secret |
| Title → Ch1 (Uttara) | Lamp flare covering 50% of the frame, render-family switch behind it | #4 + #9 | Grammar: "later telling" always enters through a lamp |
| Ch1 → Round one | Rack focus: the shadow screen blurs back and the colour field sharpens | #7 | Valmiki comes forward |
| Inside round one | Cuts; one 72 px vertical slide (sky to field) | kartun panggung | Place changes |
| Round one → round two | Whip with directional blur, to the right, following Garuda's exit | #6 | Energy, motivated by motion |
| Battlefield → map | Match cut: horizon line becomes coastline | object-carried | Change of viewpoint |
| Map → mountain | Push on the Hanuman marker (a camera move, not a transition) | §3b | Close-up on the beat |
| Round two → check 1 | **Leaf-flip stinger** (palm leaf rotates 180° on Y, 0.5 s) | #2 | Check grammar |
| Check 1 → false Sita | Lamp blows out, cut to black on a hit, fade up in mist | hard cut | Shock, darkness |
| False Sita → one verse | Maya smoke drifts across the lens and reveals the manuscript | #3 | The object carries the cut |
| One verse → check 2 | Leaf-flip stinger | #2 | Check grammar |
| Check 2 → duel | **Match cut:** Ram's waking touch on Lakshman's shoulder becomes Lakshman's hand drawing the bowstring, same screen position | object-carried | "The man who slept wakes and goes" |
| Duel → Dutt | The Aindra whiteout settles into the lamp behind the shadow screen | #4 + #9 | The light of Valmiki's ending becomes Dutt's lamp |
| Book → Dutt screen | Mask reveal through the book's rectangle | #5 | Entering the 1861 book |
| Dutt → close | Rack focus back to colour | #7 | Back to Valmiki |

- **The one special moment** (the most expensive effect, used once): **Lakshman's oath at 6:36.**
  - It's the §4 "3D pan along a sentence". The oath is set wider than the frame along the Aindra arrow's shaft (CSS 3D, perspective 1400, rotateY swinging 10° to −10° over the line).
  - The camera dollies along it. Each word sits at 20% opacity until passed, then goes full. "dharma" and "true to his word" turn fire orange.
  - Bloom ramps up over the line, and the music is silent apart from fire crackle (and the designed Lakshman voice, if used).
  - Then the release: an arrow streak, a 10-frame whiteout, and a fade up on a gold crown rolling to rest beside the dying fire. "Shining like gold" is shown through the crown, never a body or a head.

### F3. Recurring devices
- **Verse cards:**
  - A palm-leaf strip (restyle props2d `scroll()` to 16:9: about 900×150, gold frame `#F0B83A`, leaf `#EAD9B0`).
  - Fixed at lower left, above the bottom 12%, so YouTube's progress bar and captions don't cover it.
  - Reference line in Mukta 600 at 36 px, optional quote in Tiro italic at 44 px, at most 3 lines.
  - It burns in 0.3 s after the claim is spoken, holds at least 2.5 s, then burns away.
  - The **6.85 card is the hero card:** the same leaf as the hook, centred, with the full quote.
- **Valmiki-check stamp and stinger:**
  - The stinger is the 0.5 s leaf flip, with "Valmiki check" in Rozha One 120 px and the number in fire orange, plus braam.
  - The stamp is a red `#B8322A` rectangular seal at −8° reading "Not in Valmiki", or a variant such as "Valmiki: Ravan". It uses the katalog starter's `slam` timing: scale 1.6 to 1, back.out, ink-splat ring, and a 6 px camera kick.
  - Five uses: hook, check 1, the one verse, check 2, close.
- **Version scoreboard ("Who says what"):**
  - A dark carved board with 3 rows and 4 columns. Each cell is 1–3 words, and a cell burns in as its row is answered.
  - **Rows:** "Who threw the Shakti?" (Valmiki: Ravan · Tulsidas: Meghnad); "How could he die?" (Valmiki: strike before the fire rite · Purana: 14 years awake); "Who brought Lakshman in?" (Valmiki: Vibhishana reveals the fire · Dutt: Vibhishana opens the door).
  - The Valmiki column is gold on colour, and the other columns are amber, matching the render-family meaning.
  - It appears at 3:30 (row 1), 4:20 (row 2), 7:30 (row 3), and in full at 7:56.
  - It's dense, but allowed because it reads as an image, like a board.
- **Round tally:** diegetic. A purple pennant (sets.js `flag()`, col `#6B2A6E`) on the Lanka rampart gets a notch and a small "Indrajit 1" / "Indrajit 2" label. No separate HUD scoreboard.
- **Map:** one stage.
  - Parchment ink map on dark cloth, colour mode: the subcontinent's coast and Lanka, Himalaya glyphs, and labels "Lanka", "Rishabha", "Kailasa" only.
  - The route is drawn as a gold dotted line (clip reveal). The marker is a tiny Hanuman glyph with an orange aura trail.
  - The camera starts at 2.0 on Lanka, follows the marker (the starter-explainer view-3 logic: point at fraction of the path, rotate to the tangent) and loosens to 1.15.
  - On the way back the marker carries a mountain glyph and a "1" stamp. No distances and no claims, only the two named peaks.

### F4. Repo tools we aren't using yet, and what each adds
| Tool / technique | Where | What it buys us |
|---|---|---|
| Three.js post chain on the epic canvas (bloom, grain, vignette, chromatic glitch) | Whole video | Real glow on auras, fire and astras. Grain prevents banding in night scenes. Glitch gives maya a visible signature, motivated by the story. |
| Multiplane `CanvasTexture` planes (3 layers) | Hook frame 0, Garuda, mountain lift, duel two-shot | Parallax depth in the hero shots. |
| Dissolve shader / canvas threshold mask | All cards, stamps and titles | The signature motion. |
| §4 3D pan along a sentence | The oath | The one special moment. |
| §4c #7 rack focus | Every version comparison | It shows the comparison instead of splitting the screen (split panels read as a template). |
| starter-explainer view 3 (map route) | Round two | A change of viewpoint, the cheapest cure for sameness. |
| Katalog `slam` / `block` and the multiply grid | Stamps; the Tilaka manuscript multiplying | Evidence objects. |
| Kinetic type with SVG directional blur (§1–2) | Chapter titles, "Twice", "14 years awake?" | The motion-blur law; it stops type looking like a web page. |
| mix.py FX synths (crackle, braam, boom, riser, wind, heartbeat, inhale, swell, whoosh, slam) in the **long-form** mix | Whole video | Long-form #1 had no SFX at all. Port the FX functions into a cue layer in mix_long.py, driven by `OP.cues()` exported from the timeline (as Tapri's main.js does). |
| VoxCPM2 designed voices | Vibhishana (6.84–85), Lakshman (6.90) | Character in the key quotes. |
| `snap.mjs` contact sheets plus `motion_lint.py` before the full render | Every chapter | Catches stage frames that read as slides, wide shots under 1.08, and clipped text, before we spend render hours. |
| `voice_placeholder.py` (epic tools) | Tonight | Build against estimated line timings while Kaggle runs, then retime. |
| `retention_gate.py` (first 3 s motion, onset) | Long-form opening and the Short | Same gate for long-form, so the opening is checked by numbers, not by eye. |

Not using, on purpose:
- `clip()` and footage: no film footage, and generated video isn't free.
- The jurnalisme photo look: no photos.
- The sketsa sepia look: it clashes with the kit.
- The AE bridge.

---

## G. Scene-by-scene treatment (EN timing estimates)

Shot sizes are wide 1.08–1.15, MCU (medium close-up) 1.35–1.6, and CU (close-up) 1.7–1.95. "Shadow" means the amber shadow-screen family; everything else is colour. Text is never more than 2 levels: one line plus one label. Cards are objects.

| # | Time | Narration beat | World / stage | Characters + poses | Camera | FX | On-screen text | Out |
|---|---|---|---|---|---|---|---|---|
| H1–H16 | 0:00–0:39 | Hook | Grove, manuscript, battlefield, shadow screen, title | See section C | See C | See C | See C | Lamp flare |
| 1 | 0:39–0:47 | Born Meghanada, captures Indra | Shadow: Uttara clouds | Meghanada sil (`indrajit`, scale 0.9) walking and leading; Indra as a light silhouette, bound | MCU 1.45 tracking to 1.2 | Lamp flicker, dust in the beam, clouds drifting | Card: Uttara 7.30 · later addition | Hold |
| 2 | 0:47–0:55 | Brahma names him Indrajit | Same | Brahma only as a radiant lotus with aura above (props.js `lotus()` restyled; no figure) | Push 1.2 to 1.6 on the name | Lotus light rays | "Indrajit" (Rozha, fire orange) + "conqueror of Indra" | Hold |
| 3 | 0:55–1:02 | Boon tied to his fire rite | Same | Meghanada sil kneels; a small flame at his feet | Hold, then CU 1.8 on the flame | The flame is the **only colour element** on the amber screen | None | |
| 4 | 1:02–1:08 | "Remember that fire…" | Same | | CU 1.8 | The flame grows to fill the frame | | Rack focus to colour |
| 5 | 1:08–1:16 | War begins; he becomes invisible | **Battlefield night** (battle set, 16:9, night tint) | Indrajit on the rampart, `drawBow`, then dissolves; rakshasa guards; distant vanara silhouettes | MCU 1.5 on Indrajit, hold | Embers rising, smoke, flags, pennant, purple shimmer dissolve | Label "Lanka · night one" | Cut |
| 6 | 1:16–1:25 | Arrows from nowhere; serpents | Same, low angle (rocks big in front) | Ram, Lakshman (light) `guard` to `shock` | Start high on the empty sky at 1.3, tilt down to the brothers | Purple arrow trails that curl into serpents (sinuous path plus head glyph) | None | |
| 7 | 1:25–1:36 | Bound; "like two porcupines" | Same | Serpent coils, then `crushed` to `fallen`; auras dim | MCU 1.6 on both | Coils spiral around the bodies; arrows stand out as silhouettes, no blood | Quote card: "like two porcupines · 6.50" | 72 px slide up |
| 8 | 1:36–1:46 | Sita in the Pushpaka; Trijata | **Night sky** (sky gradient, cloud sea, stars) | Vimana prop flying left to right; Sita (light, `kneel`); Trijata (new design or silhouette, `talk`, hand on shoulder) | Pan following the vimana, MCU 1.45 | Clouds in parallax, stars twinkling | Label "Pushpaka" | 72 px slide down |
| 9 | 1:46–1:56 | Garuda frees them | Battlefield | Garuda as **light wings plus aura, no body or face**, filling the top 60%; serpents recoil; brothers `fallen` to `stand` | Wide 1.1, then push 1.4 | Bloom, feather-light particles, coils unwinding | None | |
| 10 | 1:56–2:03 | "Round one goes to Indrajit." | Rampart | Indrajit visible again, smirk, notches the pennant | CU 1.75 on his face, then the pennant | Pennant notch | "Indrajit 1" + card 6.45 · 6.47–48 · 6.50 | Whip right |
| 11 | 2:03–2:10 | Brahmastra | Battlefield pre-dawn (cold blue tint) | Indrajit raises a white-gold orb | CU 1.7 on the orb | Three.js orb with emissive light, bloom pulse | Label "Brahmastra" | |
| 12 | 2:10–2:18 | 67 crore struck down; brothers unconscious | Same | Hundreds of vanara silhouettes topple in waves outward (cached sprite, 300–600 instances); brothers `fallen` side by side | Wide 1.1, shake | Shockwave ring, dust, embers | "67 crore" counting up from 0 (tabular nums) + label "6.73" | |
| 13 | 2:18–2:22 | Round two to Indrajit | Rampart | Indrajit `laugh`, second notch | MCU 1.5 | | "Indrajit 2" | Cut |
| 14 | 2:22–2:30 | Jambavan sends Hanuman north | Quick insert (1.5 s) on the field, then the **map** | Jambavan (new design or backlit silhouette) `point`s north; Hanuman (light) | Insert MCU, then map CU 2.0 on Lanka following the marker, loosening to 1.15 | Gold route drawing, labels popping, motes in the lamp beam | "Rishabha" · "Kailasa" (map labels) | Push on marker |
| 15 | 2:30–2:40 | Uproots the whole peak | **Herb mountain** (kailash set, 16:9, green peak with glowing herb dots) | Hanuman (light) `lift`; the exported `kailash()` piece rises | Low at 1.3, push to 1.6 as the peak rises | Rock debris, snow plume, cloud ring, bloom on herbs | None | Cut |
| 16 | 2:40–2:45 | "First mountain. Yes, first." | Map | Marker returns south carrying a mountain glyph | MCU 1.4 | "1" stamp at the route | "Mountain 1" + card 6.73–74 | **Leaf-flip stinger** |
| 17 | 2:45–2:51 | Valmiki check 1; "after the Shakti?" | **Check stage:** amber screen behind, palm leaf and scoreboard in front | | Wide 1.12 | Stinger, scoreboard frame burns in empty | "Valmiki check 1" then "After the Shakti?" | |
| 18 | 2:51–3:05 | Tulsidas: Meghnad's Shakti, Sushen, Sanjeevani | Shadow screen in focus | Meghnad sil throws; Lakshman light sil falls; Sushen (`sage` sil) points; Hanuman light sil flies with a mountain | Pan left to right along the screen, MCU 1.3 | Lamp flicker, fiery spear tip | Label on the screen frame: "Tulsidas · Ramcharitmanas" | Rack focus forward |
| 19 | 3:05–3:20 | Valmiki: Ravan, twice; two mountains | Colour foreground | Ravan (10 heads) `point`, throw ×2 (counter 1, 2); then a mini route with two mountain glyphs | MCU 1.5 on Ravan, then wide 1.15 | Spear streaks ×2 | "Twice" small + labels "after the Brahmastra" / "after Ravan's spear" | |
| 20 | 3:20–3:33 | "Two episodes folded into one" | Both | The two colour vignettes fold together like a palm-leaf book, and the folded leaf matches the shadow image | Wide 1.12 | Fold (rotateY), **stamp "Valmiki: Ravan"** | Scoreboard row 1 + card 6.59 · 6.74 · 6.101 · Manas Lanka 53–54 | Lamp blows out (black) |
| 21 | 3:33–3:38 | "Next weapon isn't an arrow" | **Battlefield dawn** (grey-pink mist, Lanka walls) | Indrajit walks out of the gate with the maya Sita (light costume, aura faintly purple) | Wide 1.15 | Mist drifting, crows, smoke | None | |
| 22 | 3:38–3:45 | Kills her before Hanuman | Same | Hanuman (light) over the shoulder in the foreground; Indrajit `swordUp`; **cut on the raise** | Over the shoulder at 1.3, cut to Hanuman CU 1.7 | Aura flare; the figure gone when we cut back, only smoke | None | |
| 23 | 3:45–3:58 | Vibhishana: it was maya; he's gone to Nikumbhila | Camp at night by a fire (battle set plus campfire) | Vibhishana (face) `think` to `talk` to `point` | MCU 1.5; insert of far grove smoke on the horizon | Replay: smoke re-forms into the figure, then shatters into purple particles (glitch) | Label "Nikumbhila" + card 6.81 · 6.84 | Smoke across the lens |
| 24 | 3:58–4:05 | "The verse we promised you" | **Manuscript** (the hook leaf) | | CU 1.6 | Gold redaction bar slides away | "Yuddha Kanda 6.85" | Hold |
| 25 | 4:05–4:16 | The 6.85 quote | Same | (Optional: Vibhishana voice) | Slow push 1.0 to 1.12 (sine) | Quote burns in line by line, "Nikumbhila" and "sacred fire" in orange; **music silent** | Full quote (the hero card) | |
| 26 | 4:16–4:25 | "Not a man who never slept. Reach him before the fire is fed." | Manuscript, then **grove** | The ghost "14 years without sleep" returns and gets the stamp again; grove with an empty seat at the fire, Indrajit walking to it through the trees | Wide 1.12 to MCU 1.4 | Stamp; fire being fed | Scoreboard row 2 | |
| 27 | 4:25–4:44 | Dutt teaser: "turn upside down in 1861" | Grove | Same | Hold | The image flips 180° (page-turn) and flashes the shadow version for 0.5 s with "1861" | "1861" | **Leaf-flip stinger** |
| 28 | 4:44–4:52 | Valmiki check 2: "14 years awake?" | **River at night** (night set, 16:9) | | Wide 1.12 | Moon, fireflies, river ripple | "Valmiki check 2" then "14 years awake?" | |
| 29 | 4:52–5:05 | Tamasa watch; Ganga, Guha, refuses | Same, plus campfire | Lakshman (light) `guard`; Ram and Sita (light) lying asleep; Guha (new or firelit silhouette) `talk`; Lakshman shakes his head | Wide, then MCU 1.45 on Lakshman | Fireflies, fire, water | Labels "Tamasa" then "Ganga" | Light sweep |
| 30 | 5:05–5:13 | "Ram gently woke Lakshman, who was asleep" | **Forest at dawn** (forest set, 16:9) | Lakshman `fallen` (calm, asleep); Ram (light) `kneel`, hand on his shoulder | CU 1.7 on the touch | **Dawn light sweep** (§7c #5, the only one), birds starting; hush | Card: "Ayodhya 2.56.1 · 'Rama gently woke Lakshmana, who was asleep'" | Cut |
| 31 | 5:13–5:28 | The Tilaka commentary | **Manuscript 2** (paper, marginal note) | | CU 1.6 on the note, then MCU | **Stamp "Not in Valmiki"** | Label "Tilaka · 18th century" | |
| 32 | 5:28–5:33 | "Already famous, already being corrected" | Same | | Pull back to wide 1.12 | The manuscript multiplies into a grid (katalog `multiply`) | None | Lamp flare |
| 33 | 5:33–5:52 | Brahmavaivarta; Telugu songs, Urmila | Shadow screen | Lakshman light sil awake under 14 suns arcing across the screen; Nidra Devi light sil drifts to Urmila sil asleep at a window | Pan along the screen, MCU 1.3 | Lamp flicker, suns arcing | Screen labels "Brahmavaivarta Purana" then "Telugu songs"; scoreboard row 2 update | Rack focus forward |
| 34 | 5:52–6:10 | Urmila is in Valmiki; Janaka offers her; Short plug | **Palace** (palace set, 16:9) | Janaka (cast entry from `dasharatha` with new colours) `bless`; Urmila (new design, **with face**, not a deity) `namaste`; Lakshman (light); then Urmila sitting awake by a diya | MCU 1.45 | Diya flicker, light rays; a 9:16 frame of the Short slides in at the right | Card: "Bala Kanda 1.71.21–22" (plus a YouTube info card) | **Match cut** (touch to bowstring) |
| 35 | 6:10–6:18 | Lakshman goes to Nikumbhila; three chapters | **Grove** | Lakshman (light) `drawBow` enters through banyan roots; Indrajit at the fire looks up, `kneel` to `stand` to `drawBow`, `angry` | Wide 1.12, then CU 1.75 on Indrajit's eyes | Fire flares and sputters, embers, fireflies, leaves | Label "Nikumbhila" + three leaf tabs "6.88 · 6.89 · 6.90" stacking | Cut |
| 36 | 6:18–6:28 | Rudra vs Maheshvara | Grove clearing (wider) | Both `drawBow`, alternating | Two-shot wide 1.12, alternating MCU 1.6 | Two Three.js astras (blue-white, orange) collide; shockwave; shake | Labels "Rudra" / "Maheshvara" at the projectiles | |
| 37 | 6:28–6:36 | Lakshman fits Indra's weapon; vow | Same | Lakshman `drawBow`; arrow tip ignites | CU 1.85 on bow and arrow | Inhale; **music to silence**; 1.2 s pause | None | |
| 38 | 6:36–6:46 | **The oath (special moment)** | Along the arrow shaft | (Lakshman voice, optional) | Dolly along the line (CSS 3D pan) | Words light as passed, bloom ramping | The oath text itself | Whiteout |
| 39 | 6:46–6:54 | Arrow flies; head falls "shining like gold" | Grove floor | No body shown; a **gold crown rolls to rest** by the dying fire | CU 1.9 | Arrow streak, 10-frame whiteout, gold glints; 2 s silence | None | |
| 40 | 6:54–7:04 | "The conqueror of Indra, brought down by the weapon of Indra" | Grove | Lakshman's aura far off, lowering the bow; pennant falls | Pull back from CU 1.9 to wide 1.15 | The fire dies, smoke rises | Card 6.88–90 | Whiteout becomes the lamp |
| 41 | 7:04–7:12 | Dutt, 1861 | Dark table, then shadow screen | Book prop (`book()`, "Meghnad Badh Kavya · 1861") | Push on the book | **Mask reveal** through the book rectangle | Book cover (an object) | |
| 42 | 7:12–7:24 | Vibhishana leads Lakshman in; Meghnad unarmed | Shadow: the same grove, **mirrored** | Meghnad sil `namaste` at prayer, no bow; Vibhishana sil opens a temple door; Lakshman light sil enters | Pan, MCU 1.3 | Lamp flicker | Screen label "Dutt · 1861" | Rack focus |
| 43 | 7:24–7:36 | "Same grove. Same uncle." | Colour Vibhishana (from #23) in front, shadow Vibhishana behind | Vibhishana `talk` / sil at the door | Focus pulls front to back | | Scoreboard row 3 + card Dutt 1861 | Cut |
| 44 | 7:36–7:46 | Recap | Three inserts at 1.5 s each (re-run #5, #11, #22 at offset t) | | | | None | |
| 45 | 7:46–7:56 | "Slept, got woken… kept going" | Dawn forest (from #30), then he rises | Lakshman `fallen` to `stand`, picks up his bow, walks out of frame | MCU 1.4 | Dawn light, birds | None | Cut |
| 46 | 7:56–8:10 | "Whose Meghnad do you believe?" | Check stage | | Wide 1.12; the board sits in the **centre 40%** | Full scoreboard; embers | Full board | End screen (left: long-form #1; right: subscribe) |

### New assets, ranked by impact (cut from the bottom)
| Rank | Asset | Used in | Est. build | If cut |
|---|---|---|---|---|
| 1 | **16:9 stage support:** make `PW/PH/FLOOR` configurable (`?ar=16x9` gives 1920×1080, FLOOR ≈ 860); re-lay battle, night, forest, palace, kailash | Everything | 60–75 min | Can't cut |
| 2 | **Nikumbhila grove set:** night base, banyan `tree()`s, an altar (vedi) shape, `flame()`, `embers()`, `fireflies()` | Hook, one verse, duel, Dutt mirror | 40 min | Can't cut |
| 3 | **Verse card 16:9 plus burn dissolve** (canvas noise-threshold mask with an orange rim) | ~14 cards, titles, stamps | 40 min | Plain fade (loses the signature) |
| 4 | **`fallen` pose:** root rotated about −90° at the feet, slack limbs, aura on the ground; `calm` variant for sleep | Hook, round one, round two, check 2, close | 20 min | Can't cut |
| 5 | **Stamp plus leaf-flip stinger** | 5 + 2 uses | 25 min | Can't cut |
| 6 | **Serpent arrows** (props2d `arrow()` with a sinuous trail, head glyph, coil spiral) | Hook, round one | 30 min | Straight purple arrows |
| 7 | **Astras** (Three.js emissive orb, collision, Aindra streak, whiteout) | Hook, round two, duel | 45 min | 2D radial glows plus a white flash |
| 8 | **Oath 3D pan** (HTML/CSS) | Duel | 30 min | Burn-in text, centred, slow push |
| 9 | **Shadow mode 16:9:** puppet.js `screen()` with epic chars `sil:true`, plus a `silCol` option for light silhouettes on deities | Ch1, hook, check 1, check 2, Dutt | 35 min | Can't cut (it's the semantic system) |
| 10 | **Maya glitch dissolve:** light-form Sita plus RGB split plus smoke particles | Hook, false Sita | 25 min | Alpha fade into smoke |
| 11 | **Herb peak lift:** `kailash()` piece retinted, herb dots, debris | Round two | 30 min | Hanuman `lift` with a still peak plus shake |
| 12 | **Version scoreboard** | Check 1, one verse, Dutt, close | 30 min | Close only |
| 13 | **Map route** | Round two | 45–60 min | Whip north, then a world label on the mountain stage |
| 14 | **Vanara mass fall** (cached sprite instances) | Hook, round two | 25 min | 40 sprites |
| 15 | **Garuda light wings** | Round one | 20 min | Golden light sweep from the top, coils recoil |
| 16 | **Pushpaka sky stage** plus Trijata | Round one | 30 min | Vimana crossing the top of the battlefield frame, Sita alone |
| 17 | **Crown prop** (separate from the head) | Duel | 10 min | Can't cut (cheap, essential taste choice) |
| 18 | Cast entries: Trijata, Guha, Jambavan, Janaka, Urmila (5–10 min each) | Various | 40 min | Backlit silhouettes |
| 19 | **Multiplane parallax** (3 canvases as 3 planes) | 4 hero shots | 45 min | Single plane |
| 20 | `fly` pose | Round two map/mountain | 20 min | `lift` rotated −70° |

---

## H. Sound design

**Beds** (licensed Suno: bed_a, bed_b, bed_c from long-form #1; mix_long.py handles chaining, ducking, hush and −14 LUFS):

| Section | Bed | Notes |
|---|---|---|
| 0:00–0:07 | **None**: fire crackle and a low drone (mix.py `crackle` + `swell`) | The opening is sound design, not music. It's more intimate and makes the first hush land. |
| 0:07–6:10 | A to B chain (as long-form #1) | Duck −4 dB under speech. Bed at −17 dB relative to the voice. |
| 6:10 (duel) onwards | **SWITCH to bed_c**: EN `r'^So Lakshman goes to Nikumbhila'`, HI regex for the matching line | bed_c came in "from its soft opening in the pause" last time, which suits a rising duel. If, listening, A or B is the more driving bed, swap them. |
| 7:56 onwards | bed_c tail, 6 s fade | |

**Hush list** (music to silence from just before the phrase until 1.2 s after the line). These go in mix_long.py `HUSH['en']`; the HI patterns are whatever phrases carry the same beats:
`r'Valmiki never says that'`, `r"Except it wasn't Sita"`, `r'Ravan did'`, `r'That enemy of yours'`, `r'who was asleep'`, `r'If Ram, son of Dasharatha'`, `r'shining like gold'`.
That's seven hushes in 8 min, about one per 70 s, which is a deliberate pattern-interrupt rhythm.

**SFX cue layer.** Port the FX functions from `_itihas-epic/tools/mix.py` into mix_long and read cues from `OP.cues()`. About 45 cues; levels from mix.py's `LEVEL`.

| Where | Cues |
|---|---|
| Every grove / fire scene | `crackle` bed −21 dB, continuous |
| Stamps (5) | `slam` + `braam` |
| Check stingers (2) | `whoosh` (leaf flip) + `braam` |
| Arrows / serpents | `whoosh` ×3 (short), `sizzle` on the coil |
| Brothers fall (×3) | `boom` (low) |
| Garuda, Hanuman flight, mountain | `wind`, `swell`; `boom` + rumble on the peak tearing |
| Brahmastra / astras | `riser` 1.5 s, then `boom`; shockwave `whoosh` |
| False Sita | `heartbeat` ×2 under "watch Sita die"; then silence |
| Lamp flares (render-family switches) | Short `swell` + soft `whoosh` (the lamp "whumpf") |
| Before the oath | `inhale` at −15 |
| Aindra release | `whoosh` (long) then `boom`, then 2 s of nothing but crackle |
| Map marker | `zip` (soft) when the route draws |

**Designed character voices (VoxCPM2).** Keep the script narrator-safe (the clean script below reads fine as pure narration). Swap in these segments only if the voices pass voice_qa, the same way as long-form #1's Ravan line:

| Who | Line (EN) | Voice description | Notes |
|---|---|---|---|
| **Vibhishana** (rakshasa, drawn with a face) | "That was not Sita. It was maya." (drop "he says") and the full 6.85 quote, "That enemy of yours who strikes…" | "A man in his fifties, low and grave, calm but urgent, quiet as if telling a dangerous secret, slight rasp, measured pace." | It's his secret that kills his nephew, so a voice that sounds like a secret fits. For HI, the same description and his Hindi lines. |
| **Lakshman** (deity; voice only, the visual stays light form) | The oath: "If Ram, son of Dasharatha, is devoted to dharma, true to his word, and unrivalled in valour, destroy this Indrajit." | "A young man around twenty-five, clear and resonant, firm and controlled, slow and deliberate like taking a vow, never shouting, a little room echo." | Restraint matters: an over-acted AI voice on a revered figure will draw negative comments. Fallback: narrator with the style prompt "slow, solemn, almost whispered". |

No Indrajit dialogue: sources.md has none (the taunt to Vibhishana was cut). A wordless laugh was tempting for the invisible-archer beat, but the quality is too uncertain, so skip it.

---

## I. The Short: "Valmiki Check #4: Did Lakshman really not sleep for 14 years?"

### What changes from the draft
- Line 1 now asks the question and gives the contradiction in the same breath, and the visual of the contradiction (Ram waking him) is on screen at frame 0.
- Line 5's "gives Lakshman's share" is softened to what sources.md says.
- The narrated "full story is on our channel" is cut down to a 2-second clause, and the link is carried by the Related-video pill, the pinned comment and an on-screen arrow.
- It still ends on the question, with no outro.
- Target is about 44 s (EN). Speech gaps ≤ 0.35 s (gate).

**EN script** (HI rewritten natively, voiced with svara-tts):
1. "Lakshman never slept for fourteen years? In Valmiki, Ram has to wake him up."
2. "Yes, on the first night of exile he stays awake by the Tamasa. And at the Ganga, he refuses to sleep while Ram lies on the ground."
3. "But five chapters later, Valmiki writes: Ram gently woke Lakshman, who was asleep."
4. "An eighteenth-century commentary stops at this exact verse. The belief that Lakshman never slept, it says, is laid to rest right here."
5. "So where does Urmila's fourteen-year sleep come from? Telugu women's songs, about Nidra Devi, the goddess of sleep."
6. "And the rule that only a sleepless man could kill Indrajit? That's a Purana. Valmiki's condition is simpler: reach him before his fire rite is done. That fight is in our new video."
7. "Did you grow up with the Urmila story? Yes or no?"

### Look (9:16, epic kit, native portrait sets; no adaptation needed)
- **Header pinned at the top, the whole time:** "Lakshman slept?" (HI "लक्ष्मण सोए थे?"). Big word captions in the lower middle, as on Day 3.
- **Frame 0:** forest set at dawn, full-bleed. The camera pushes from 1.6 to 1.3 onto Ram (light form, `kneel`) gently shaking a sleeping Lakshman (`fallen` calm). Mist drifts and birds cross. This is the long-form's #30 scene, re-framed.
- **Line 2:** night set with Lakshman on `guard` by the river, fireflies, then Guha as a firelit silhouette offering to keep watch.
- **Line 3:** the 2.56.1 verse card slams in, with a dawn light sweep.
- **Line 4:** the Tilaka manuscript in close-up, then the stamp "Not in Valmiki".
- **Line 5:** shadow mode (same grammar as the long-form). Nidra Devi as a light silhouette drifts from Lakshman to Urmila asleep. Label "Telugu songs".
- **Line 6:** the Nikumbhila fire and Indrajit (long-form grove, portrait framing). On "new video" an arrow points down to the Related-video pill area, with text "Full story".
- **Line 7:** Indrajit's eyes open, the fire flares, and the comment icon pulses.
- **Gates:** retention_gate (first 3 s ≥ 0.25, onset ≤ 0.35 s) and motion_lint.

### Driving viewers to the long-form
- **Posting order:** long-form EN and HI at 12:30 UK (18:00 IST). The Short EN and HI at 14:00 UK (19:30 IST), with **Related video** set to the matching long-form (it must already be public).
- **Pinned comment (Short, EN):** "Valmiki, Ayodhya Kanda 2.56.1: 'Rama gently woke Lakshmana, who was asleep.' How Lakshman actually beat Indrajit, verse by verse, is in the full video: [link]".
- **Pinned comment (Short, HI):** "वाल्मीकि, अयोध्या कांड 2.56.1: 'राम ने सोए हुए लक्ष्मण को धीरे से जगाया।' लक्ष्मण ने मेघनाद को असल में कैसे हराया, पूरा वीडियो यहाँ: [link]".
- **Long-form pinned comment:** "Valmiki, Tulsidas or Dutt: whose Meghnad do you believe? The one verse is Yuddha Kanda 6.85, and every reference is in the description. Our short on Lakshman's 14-year sleep: [link]".
- **Long-form info card** at "We've made a short about her" (about 6:05), pointing to the Short. Add it after 14:00. If Studio won't take a Short as a card target, rely on the pinned comment and the description.
- **Long-form end screen** (last 20 s): left, "Did Ravana Touch Sita?" (long-form #1; a long video holds the session best). Right, subscribe. The close composition keeps those thirds clear.

---

## J. Build order for tonight (UK times)

The idea: **play the whole video end to end first, then make it pretty.** Every tier ends in something we can ship.

| When | Do | Checkpoint |
|---|---|---|
| 20:00–20:20 | Owner approves the EN script (section K). Replace `script_en.md` with it, run `build_scenes.py en`, and hand-set the pauses (section E). | EN locked |
| 20:20 | **Kaggle EN voice** (about 30 min, 2 takes per line) plus Vibhishana/Lakshman designs. Meanwhile the owner rewrites the HI natively from the EN, keeping the hush beats. | |
| 20:20–21:20 | **Tier 0, infrastructure:** 16:9 sets (rank 1), the timeline keyed to line keys and words, fonts in `fonts/`, the Three.js wrapper (one CanvasTexture plane plus the post chain), and `voice_placeholder.py` timings until the real voice lands. | One stage renders through Three.js at 1920×1080 |
| ~21:20 | **Kaggle HI voice** plus the Short voices (EN narrator, HI svara-tts). | |
| 21:20–22:45 | **Tier 1, every stage with characters, poses, camera and cards, no FX:** grove, battlefield (3 tints), shadow screen, manuscript, river night, forest dawn, palace, plus the stamp, stinger and burn dissolve (ranks 2–5, 9). Retime to the real lines JSON as it arrives. | **The whole video plays end to end.** This is the shippable floor. |
| 22:45–00:15 | **Tier 2, FX in impact order:** astras and oath pan (special moment), then serpents, maya glitch, mountain, scoreboard, map, vanara mass, Garuda, Pushpaka (ranks 6–16). Stop wherever 00:15 lands. | |
| 00:15–00:45 | **QA:** `snap.mjs` contact sheet per chapter (look for wide shots under 1.08, clipped text, frames that read as slides, deity faces: there must be none), `motion_lint.py`, retention_gate on the first 3 s. Benchmark 10 s of the duel for frame time. | Go / no-go |
| 00:45 | `bash tools/render_long.sh en … && bash tools/render_long.sh hi …` (chunked, resumable). About 1.7–3 h. Run mix_long for both languages first, so the join muxes the final audio. | |
| 07:30–09:00 | Watch both renders at 1.5×, and re-render only broken chunks. Make the thumbnails (`?thumb=1`, EN and HI). Write meta.json from the real chapter times. | |
| 09:00–11:00 | **The Short:** reuse stages in portrait (sets are native 9:16), captions and header, render EN and HI (about 10 min), gates. | |
| 11:00–12:15 | `to_drive.py`, SRTs, descriptions, pinned comments ready on the phone. | |
| 12:30 / 14:00 | Post the long-form / post the Short, set Related video, add the info card. | |

### What to cut first if time runs out (in this order)
1. Multiplane parallax (single plane is fine).
2. Map. Replace it with a whip north and a world label on the mountain stage.
3. The Pushpaka sky stage. The vimana crosses the top of the battlefield frame instead.
4. Garuda's wings. Use a golden light sweep and recoiling serpents.
5. New character designs (Trijata, Guha, Jambavan, Janaka, Urmila). Use backlit silhouettes.
6. Mid-video scoreboard rows. Keep only the closing board.
7. The vanara mass. Drop to 40 sprites.
8. Designed voices. Use the narrator with style prompts.
9. The Three.js post chain. Use the kit's 2D glow and grain.
10. If it's 00:30 and Tier 1 still isn't end to end: render what exists and cut chapters 7 (Dutt) and the recap rather than ship broken frames. That gives about 7:20, and the 4:25 teaser line must then be deleted too.

**Never cut:**
- the hook as specified;
- the fire motif;
- verse cards;
- the Valmiki-check stamps and stingers;
- the 6.85 reveal;
- the oath moment (its fallback is a CSS-only version, which doesn't need WebGL);
- the crown in place of violence.

---

## K. Revised full EN script (drop-in for `script_en.md`; build_scenes.py-compatible)

```markdown
# The Only Way to Kill Indrajit: Valmiki's Version (English narration v2)

[Lines in brackets are on-screen cards, not spoken. Vulgate numbering.]

## HOOK
You've probably heard that only a man who hadn't slept for fourteen years could kill Indrajit. Valmiki never says that.
In Valmiki, the condition for his death is written in a single verse. We're going to read it.
But first, Indrajit brought down Ram and Lakshman. Twice.
And the Shakti that nearly killed Lakshman? In Valmiki, Meghnad never threw it. Ravan did.
This is the prince who turned invisible, struck down an army with Brahma's own weapon, and made Hanuman watch Sita die. Except it wasn't Sita.
Keep your eye on the fire.
[Card: Yuddha Kanda 6.85 (shown blurred, the verse hidden)]

## THE BOY WHO BEAT INDRA
He was born Meghanada. In the last book of the Ramayana, the young prince captures Indra, king of the gods, and Brahma gives him a new name: Indrajit, the conqueror of Indra.
With the name comes a boon. And the boon is tied to his fire rite.
[Card: Uttara Kanda 7.30 · many scholars treat the Uttara Kanda as a later addition]
Remember that fire. The whole war will turn on it.

## ROUND ONE: THE INVISIBLE ARCHER
The war for Sita has begun, and Indrajit fights the way no one else in Lanka can. He becomes invisible.
From somewhere no one can see, his arrows fall on Ram and Lakshman. And they aren't ordinary arrows. They are serpents.
The serpent arrows bind the two brothers, and they fall. Valmiki's image is brutal: the princes lie on the earth like two porcupines.
Then Sita is flown over the battlefield in the Pushpaka and shown the fallen brothers. It's the rakshasi Trijata who comforts her.
The brothers are saved by Garuda, who comes down from the sky and frees them from the serpents.
Round one goes to Indrajit.
[Card: Yuddha Kanda 6.45 · 6.47 to 6.48 · 6.50]

## ROUND TWO: THE BRAHMASTRA
When he comes back, he carries the Brahmastra, the weapon of Brahma himself.
Valmiki gives a number: sixty-seven crore monkeys struck down. Ram and Lakshman fall unconscious, side by side.
Round two goes to Indrajit too.
Now Jambavan sends Hanuman north, to a mountain of herbs between the Rishabha peak and Kailasa.
Hanuman doesn't come back with a herb. He comes back with the mountain: he uproots the whole peak and brings it back.
That's Hanuman's first mountain. Yes, first. Hold that thought.
[Card: Yuddha Kanda 6.73 to 6.74]

## VALMIKI CHECK ONE: WHOSE SHAKTI
Wait. Isn't the mountain supposed to come after the Shakti?
In the Ramcharitmanas of Tulsidas, the version many of us grew up with, it's Meghnad who hurls the deadly Shakti into Lakshman's chest. Sushen names the herb, and Hanuman brings the Sanjeevani.
In Valmiki, the man who throws the spear at Lakshman is Ravan. Not once, but twice. And Hanuman flies for a mountain twice: first after Indrajit's Brahmastra, then after Ravan's second spear.
Tulsidas's famous scene looks like two of Valmiki's episodes folded into one, with a different hand on the spear.
[Card: Valmiki 6.59 · 6.74 · 6.101 · Ramcharitmanas, Lanka Kand 53 to 54]

## THE FALSE SITA
Indrajit's next weapon isn't an arrow at all.
He brings out a woman who looks exactly like Sita. And in front of Hanuman, he kills her.
It's Vibhishana who sees through it. That was not Sita, he says. It was maya, an illusion. And Indrajit has gone to Nikumbhila.
[Card: Yuddha Kanda 6.81 · 6.84]

## THE ONE VERSE
This is the verse we promised you. Vibhishana repeats what Brahma told Indrajit when he gave him the boon.
That enemy of yours who strikes while you have not arrived at Nikumbhila, or have not offered oblations to the sacred fire, will be the cause of your killing.
That's the whole condition. Not a man who never slept. Reach him before the fire is fed.
[Card: Yuddha Kanda 6.85]
And this exact scene, the grove and the fire, is the one a Bengali poet would turn upside down in 1861. We'll get there.

## VALMIKI CHECK TWO: FOURTEEN YEARS AWAKE
So where does the fourteen years without sleep come from?
Not from Valmiki. On the first night of the exile, by the Tamasa river, Lakshman stays awake. At the Ganga, when Guha offers to keep watch, Lakshman refuses to sleep while Ram lies on the ground.
But five chapters later, Valmiki writes: Ram gently woke Lakshman, who was asleep.
An eighteenth-century commentary, the Tilaka, stops at this exact verse. The popular belief that Lakshman never ate or slept for fourteen years, it says, is laid to rest by this verse.
So the legend was already famous back then, and already being corrected.
The fourteen-year condition does exist, in a Purana. The Brahmavaivarta says only a man who had not slept or eaten for fourteen years could kill Meghanada. And in Telugu women's songs, Urmila, Lakshman's wife, sleeps for fourteen years in his place.
Urmila is in Valmiki: her father Janaka offers her to Lakshman in the very first book. Her sleep is not. We've made a short about her.
[Card: Ayodhya Kanda 2.46 · 2.51 · 2.56.1 · Tilaka commentary · Brahmavaivarta Purana, Krishna Janma Khanda 116 · Bala Kanda 1.71.21 to 22]

## THE DUEL
So Lakshman goes to Nikumbhila, to reach Indrajit before the fire is fed. And Valmiki gives their duel three whole chapters.
Weapon meets weapon: the weapon of Rudra against the weapon of Maheshvara.
Finally, Lakshman fits the weapon of Indra to his bow. And before he lets it go, he makes a vow.
If Ram, son of Dasharatha, is devoted to dharma, true to his word, and unrivalled in valour, destroy this Indrajit.
The arrow flies. And Indrajit's head falls to the earth, shining like gold.
The conqueror of Indra, brought down by the weapon of Indra.
[Card: Yuddha Kanda 6.88 to 6.90]

## THE OTHER MEGHNAD
Not everyone accepted that ending.
In 1861, the Bengali poet Michael Madhusudan Dutt wrote an entire epic, the Meghnad Badh Kavya, with Meghnad as its tragic hero.
In Dutt's version, Vibhishana leads Lakshman into the Nikumbhila temple, and Lakshman kills Meghnad there, unarmed.
Same grove. Same uncle. In Valmiki, Vibhishana reveals the secret of the fire. In Dutt, he opens the temple door.
[Card: Michael Madhusudan Dutt, Meghnad Badh Kavya (1861)]

## CLOSE
So here is Valmiki's Indrajit. He brought Ram and Lakshman down twice. He fought with magic, with Brahma's weapon, and with a false Sita.
And the Lakshman who finally stopped him wasn't a man who hadn't slept for fourteen years. He was a man who slept, got woken by his brother, and kept going.
Valmiki, Tulsidas or Dutt: whose Meghnad do you believe? Tell us in the comments.
```

970 spoken words, about 8:00 at the v1 narrator pace, plus duel silences and stingers, so about 8:10.

**Optional inserts, only if verified tonight against sanskritdocuments** (each adds about 5–8 s):
- 6.74, placed before "Now Jambavan sends Hanuman north…": "That night, Vibhishana and Hanuman search the field with torches, and find old Jambavan barely alive. His first question: is Hanuman alive?"
- 6.48, placed after "…Trijata who comforts her.": "The Pushpaka, she says, would never carry a widow."
