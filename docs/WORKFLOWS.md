# Our workflows, step by step

These work for any topic. Where we say "Claude", use Claude Code or Codex: open the repo and ask in plain words; example requests are in *italics*.

## The 12 steps behind every video

| # | Step | How we do it | Don't go on until |
|---|---|---|---|
| 1 | **Scout** | `python3 faceless-shorts/tools/scout.py <name> "search 1" "search 2"` measures which Shorts on the topic are winning and how they open (needs yt-dlp; YouTube may refuse it on cloud machines) | You have 3 notes: winning title shape, first frame, length |
| 2 | **Research** | Two sources for every claim, opened and read. Save links, disagreements and a "don't say" list. Template: `docs/templates/research-brief.md` | Every line of the script can be sourced |
| 3 | **Angle** | One question or surprise. "Everyone thinks X. The source says Y" is our strongest shape | You can say it in one sentence |
| 4 | **Script** | One storyteller persona writes it. Hook at 0 seconds, conflict within 2, one idea per line, end on a question | You have read it out loud |
| 5 | **Language check** | `hindi_lint.py`, then `hindi_review.py` for Hindi and Hinglish. English: read aloud | Review average 4 or more, no line at 2 or below |
| 6 | **Voice** | ElevenLabs, or several free takes per line and keep the best | You have listened to all of it |
| 7 | **Timing** | Every word gets a start time, so pictures follow the voice | `data/lines.json` exists |
| 8 | **Scenes** | Art direction first, then one or two shots per line, tied to words and never to fixed seconds | Stills look right |
| 9 | **Sound** | Music under the voice, effects on the exact frame of the action, -14 LUFS | Effects never cover words |
| 10 | **Check every second** | One frame per second, in every language, looked at by eye | Nothing unreadable, cut off or stuck |
| 11 | **Render and gates** | Final MP4, then `final_gates.py` and `retention_gate.py` | Every FAIL is fixed or explained |
| 12 | **Post and learn** | Title, sources, pinned question, AI label. Read the numbers after 48 hours and 7 days | The lesson is written in the retention playbook |

*"Research the Bermuda Triangle for a 50-second Short. Two sources per claim, and list what we should not say."*
*"Write the script from that brief. Show it to me before you record anything."*

## Which engine for which topic

| Your topic | Use | Start from |
|---|---|---|
| Stories, history, myths, morals | 3D cartoon | `tools/new_short.sh` (copies `itihas-u03-rath`) |
| Myths or history with a painted, traditional look | 2D epic | `_itihas-epic`, `itihas-d08-kaikeyi` |
| Tech, apps, money, news, "how it works" | Tapri | `tapri-v2-test`, `tapri-ep12-sim` |
| "What happens if", body and science | `faceless-shorts` skill, Deep Dive 3D or Inside Out | the skill |
| Mystery and true crime | `faceless-shorts` skill, Night File 3D | the skill |
| Survival steps and life hacks | `faceless-shorts` skill, Stick Story | the skill |
| Historical events with maps | `faceless-shorts` skill, Paper Atlas | the skill |
| Funny true stories | `faceless-shorts` skill, Tall Tale 3D | the skill |
| Promo, title sequence, moving text | `bang-motion` skill | the skill |
| 7 to 10 minute documentary | Long-form | `itihas-long04-markandeya` |

The `faceless-shorts` skill has its own free English voice, so those styles need no account at all.

## Workflow A: 3D cartoon Short
Hands-on commands: [MAKING-A-VIDEO.md](MAKING-A-VIDEO.md). Read `itihas-u01-satyameva/STATUS.md` to see a whole build, including what went wrong.

## Workflow B: 2D epic Short
1. Copy `_itihas-epic` to a new folder. Its README lists the characters, poses, sets and props.
2. Write `hi/script.json` and `en/script.json`. Both share one shot list; only the word anchors differ.
3. Free voice: put the lines in a copy of `kaggle/itihas-d08-kk/render.py`, push it, download the takes.
4. `bash tools/voice_full_qa.sh hi <takes folder>` trims, scores, picks and times them in one go.
5. Write scenes in `src/shots.js`; new characters go in `src/core/cast.js`.
6. `LANG_KEY=hi node tools/capture.mjs cues`, `python3 tools/mix.py hi`, then `LANG_KEY=hi node tools/capture.mjs video renders/hi.mp4`. Each tool's first lines explain its options.
7. Steps 10 to 12 above.

## Workflow C: Tapri reel (Hinglish tech)
1. Brief from **official sources only**: company help pages, government releases, the product itself.
2. `script.json`: 8 or 9 lines, 35 to 50 seconds. Each line has `text` (Devanagari, for the voice) and `caps` (Latin letters, same number of words, for the captions).
3. Voice D is `voices/tapri-refs/design_3_ref.wav`. Record with `kaggle/tapri-render`, or on your own machine with `tools/voice_local.py`. Then `tools/voice_assemble.py`, `tools/words_ml.py`, `tools/mouth.py`.
4. The big picture is about the topic (phones, cards, charts). The presenter stays in a small window.
5. Close with a question and a comment keyword. ManyChat can send a link to people who comment it.
6. Outro: a few seconds of a song. Keep the whole video **under 60 seconds**, because YouTube blocks longer Shorts that carry a music claim. Upload privately first and read Checks.

## Workflow D: Long-form, 7 to 10 minutes
1. `research/sources.md`: a table of every claim, its source and how sure we are.
2. An "editor" pass plans the structure before any writing. Example: `itihas-long02-indrajit/research/editor_plan.md`.
3. `script_en.md` and a separately written `script_hi.md`. `tools/build_scenes.py` turns them into voice segments.
4. Voice: `tools/make_kernel.py` (Kaggle) or `tools/make_colab.py` (Colab), 2 or more takes per segment. Then `pick_takes.py`, `level_takes.py`, `pace_fix.py` and `bash tools/voice_build.sh`.
5. Shots in `src/film.js`, tied to phrases so both languages share them.
6. `tools/mix_long.py`, then `bash tools/render_long.sh` in short pieces. **Check the first piece before rendering the rest.**
7. `tools/make_meta.py` and `tools/make_srt.py` for chapters, description and subtitles; thumbnail at 1280×720.
8. Post the long video first, then a Short that links to it.

## Art direction before you draw
Ask Claude to read `faceless-shorts/lab/2026-11-30-upgrades/B-taste/ART-DIRECTION.md` and `GATE.md` first. They list what makes a video look machine-made and how we avoid it. In a blind comparison, the version made this way won.

*"Use the art-direction guide, then show me stills of all scenes before rendering."*

## Posting
- **YouTube:** not made for kids, altered or synthetic content ON, right category and language, sources in the description, your question pinned.
- **Instagram:** the same file without a watermark, AI label ON, cover text inside the middle of the frame.
- Make every video worth sending to one particular friend. Sends bring new viewers.
- After 48 hours ask: how many stayed past the first seconds, and how much did they watch? Write the answer in `faceless-shorts/research/retention-playbook.md`.
