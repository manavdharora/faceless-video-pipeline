# Raw materials for the editor: Itihas Untold long-form #2 + its companion Short

## The channel
- **Itihas Untold:** the Ramayana as Valmiki wrote it, with every claim cited, in original animation. Two YouTube channels (English @ItihasUntoldEnglish, Hindi @ItihaasUntoldHindi) and Instagram @itihasuntold. Started 10 Nov 2026.
- **Daily Short series:** "Valmiki Check #N", which is popular belief vs the text.
- **One previous long-form:** "Did Ravana Touch Sita? 5 Ramayanas, 5 Answers" (EN 9:52 / HI ~10:45). It was shadow-puppet animation with VoxCPM2 narration and Suno music beds, and its chapters are in the description.

### Analytics, 28 days (EN channel, from YouTube Studio, pasted by the owner 20 Nov)
- Totals: 5,542 views, 26.6 h watch time, +9 subscribers, 6,641 impressions, 2.61% CTR, 38 s average view duration.
- Top 5 videos:

  | Video | Views | Watch time |
  |---|---|---|
  | Ramayana Movie vs Valmiki: Did Jatayu Actually Beat Ravana? | 1,528 | 6.9 h |
  | Kumbhakarna Told Ravan He Was Wrong, Then Fought Anyway | 1,362 | 6.5 h |
  | There's No Lakshman Rekha in Valmiki. One Ramayana Has Seven. | 1,269 | 5.7 h |
  | Did Ram Really Eat Shabari's Tasted Berries? Valmiki Check #2 | 836 | 3.2 h |
  | Did Ravana Touch Sita? 5 Ramayanas, 5 Answers (long-form) | 493 | 4.1 h |

- YouTube's own idea list suggested: Urmila's 14-year sleep (very likely), Vibhishana's defection in Valmiki vs Tulsidas (very likely), and "The real fight between Indrajit and Lakshmana according to the original Sanskrit text" (somewhat likely).
- Context: Nitesh Tiwari's film *Ramayana: Part One* opened 5 Nov 2026. Search interest is high and the film debate drives views.
- The Hindi channel has fewer views on the same topics, apart from Shabari (HI 1,916 vs EN 866).

## The owner's brief (20 Nov)
- "For long form I want **full production with our bang-motion repo**. If anything good is still there that we're not using, we should be using that too, if it means the video will look more professional and engaging, **and the topic should reflect that**."
- One long-form plus one Short that goes with it, both in EN and HI.
- **Posting window:** tomorrow (21 Nov), 12:30–15:30 UK (18:00–21:00 IST). It's now about 19:30 UK on 20 Nov.

## Topic chosen (can be challenged)
- **Long-form:** Indrajit in Valmiki. It covers the serpent arrows, the Brahmastra and the first mountain, the illusory Sita, the Nikumbhila rite, and the three-chapter duel. It includes two myth checks:
  - Whose Shakti hit Lakshman? Valmiki says Ravan's, twice. Tulsidas says Meghnad's.
  - Was there a "14 years without sleep" condition? Not in Valmiki: at 2.56.1 Ram wakes a sleeping Lakshman.

  It also covers Dutt's 1861 counter-epic.
- **Short:** "Valmiki Check #4: Did Lakshman really not sleep for 14 years?" It covers the Urmila sleep legend, and its hook is "In Valmiki, Ram has to wake him up."
- **Competition:** Story Studio's "Did Urmila REALLY sleep for 14 years?" (7:05, 10 Nov, 1.4K views) tells the folk story and doesn't cite 2.56.1.
- **Sources:** all verified, in `research/sources.md`.
- **Draft scripts:**
  - Long-form: `script_en.md` (1,149 words, ~9.5 min) and `script_hi.md` (native Hindi, 1,365 words). These are a first draft and can be rewritten freely.
  - Short: the line list is in this brief's "Short draft" section below.

## Hard constraints
- Valmiki is the spine. Every other version is labelled by name, and every claim has a verse card. Use no film footage or stills.
- **Deities** (Rama, Lakshmana, Sita, Hanuman, Garuda, Shiva, Nidra Devi, Brahma, Indra) are drawn only in the "light form": costume plus aura, halo and radiant face, with no drawn facial features. Rakshasas, vanaras who aren't worshipped (Angad, Sugriva) and humans get full drawn faces. Indrajit, Ravan and Vibhishana have faces.
- **Costs:** free and local tools only, with no paid APIs. Voice runs on a Kaggle T4 (free GPU), at about 30 min per language for 10 min of audio with 2 takes per line.
- **Render budget:** frames are captured headless (Chrome + CDP screenshot) at 30 fps. 10 min at 1920×1080 is 18,000 frames per language. The epic 2D canvas draws a busy frame in about 46 ms, and the Three.js post chain adds about 50–150 ms. Total overnight capacity is roughly 6–8 h of rendering for both languages.
- Narration is an AI voice, disclosed in the description.

## Toolset (what we can actually build with)
1. **bang-motion skill** (`~/.claude/skills/bang-motion/`; read SKILL.md and `references/*.md`). It's a law set and recipe book for motion graphics that move like video, not slides. What it gives us:
   - **Laws:** anti-PPT rules, determinism (everything is a function of timeline time), shot-size camera grammar (wide, medium close-up and close-up via `frameOn`), and text rules (sentence case, at most 2 text levels).
   - **Transition menu:** 3D push-through, rotateY card, object-through-lens, light leak, mask reveal through a shape, whip with directional blur, rack focus, and overlapping choreography.
   - **Background motion menu:** see `techniques.md` §7c.
   - **Surface menu:** see §7d, including grainy gradient.
   - **Render-style families:** see §7e.
   - **Kinetic type:** per-character split with directional motion blur, and a 3D pan along a sentence.
   - **Video-as-footage layer:** `clip()`.
   - **Starters:**
     - `starter-explainer-sketsa` (vintage sepia engraving paper, Playfair/Garamond/Cinzel, rust and gold).
     - `starter-explainer-jurnalisme` (black, grain, document cards, highlighter, source tags).
     - `starter-explainer-katalog` (slam stamps, date blocks, multiply grids).
     - `starter-explainer` (continuous action: flowing world, map view, whip).
     - `starter-explainer-panggung` (stage cartoon: one stage per scene, jointed rigs, camera zoom 1.08–1.95).
   - **Scripts:** `snap.mjs` (contact sheets) and `export-frames.mjs`.
2. **Epic 2D character kit** (`~/faceless-shorts/_itihas-epic/`; see README.md and the sheets in `sheets/`).
   - A canvas-2D jointed rig with 3/4 faces, 10 expressions, blink and talk.
   - 26 characters, including ravan, indrajit, vibhishana, kumbhakarna, mandodari, angad, sugriva, sage and valmiki, plus rama, lakshmana, sita, hanuman and shiva in light form.
   - 16 poses (including drawBow, swordUp, kneel, crushed, shock and angry), held weapons, and props (vimana, arrow with trail, scroll card, diya).
   - 8 painted sets: kailash, lanka, forest, shore, battle, night, palace and ashram. These are portrait 1080×1920, so 16:9 needs new or adapted sets.
   - Missing pieces: Jambavan, Garuda, Guha, Urmila, Nidra Devi, a Himalaya herb mountain, maps, and seated/flying poses.
3. **Three.js 0.161 + GSAP 3.12.5 production pipeline**, proven on Tech ki Tapri v2 (`~/faceless-shorts/tapri-v2-test/`).
   - **Post chain:** EffectComposer → UnrealBloom → a custom final shader (chromatic glitch, scanlines, vignette, grain) → OutputPass.
   - **Rendering:** CanvasTexture screens (a 2D canvas inside 3D), instanced meshes, custom GLSL (nebula, flow fields, emissive masks), and a camera rig flying between "scenes" laid out along X.
   - **Overlay:** an HTML/CSS overlay for kinetic type.
   - **Capture:** frame-exact via `OP.seek(t)` and CDP capture.
4. **Voice.**
   - VoxCPM2 (Kaggle): narrator_en and narrator_hi reference voices. It can also take a style prompt per line and design extra character voices from a text description. The first long-form used a separate Ravan voice for one line.
   - svara-tts voiceclone for Hindi Shorts (the owner's blind-test pick).
5. **Audio.**
   - Suno music beds already licensed for the channel (`itihas-long01-sita-haran/audio/bed_a/b/c.mp3`).
   - `mix_long.py`: ducking under the voice, a hush on reveal lines, mastering to −14 LUFS.
   - `mix.py`: sound cue types (whoosh, hit, riser, etc.) for Shorts.
6. **Gates.**
   - `retention_gate.py`: a speech gap of 0.35 s or less, and first-3-second motion of at least 0.25.
   - `motion_lint.py`, `scout.py` (a competitor scout), and Hindi lint plus a Gemini naturalness review.
   - A retention playbook: `~/faceless-shorts/research/retention-playbook.md`.
7. **Delivery.** `to_drive.py` puts files in Google Drive, the owner posts from the phone, and SRT captions are uploaded separately.

## Short draft (EN; HI mirrors it natively)
1. Lakshman never slept for fourteen years. That's what we grew up hearing. But in Valmiki, Ram has to wake him up.
2. On the first nights of exile, Lakshman does keep watch, by the Tamasa river and again at the Ganga, refusing to rest.
3. Then, a few days later, Valmiki writes: when the night was over, Ram gently woke Lakshman, who was asleep.
4. An old Sanskrit commentator stopped at this exact verse. The belief that Lakshman never slept, he wrote, is laid to rest right here.
5. So where does Urmila's fourteen-year sleep come from? Telugu women's songs, where the goddess of sleep gives Lakshman's share to his wife.
6. And the rule that only a sleepless man could kill Indrajit? That's from a Purana. In Valmiki, the condition is simpler: stop his fire ritual.
7. The full Indrajit story, in Valmiki's own words, is on our channel now.
8. Did you grow up with the Urmila story? Comment yes or no.
