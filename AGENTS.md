# Faceless video pipeline

<!-- Codex reads this file. Claude Code reads it through CLAUDE.md. Edit only this one. -->

Code for short and long faceless videos drawn entirely in code (canvas 2D, three.js) and captured frame by frame through headless Chrome. The user may not be a programmer: explain in plain words, and show pictures of scenes before long renders.

Read `docs/WORKFLOWS.md` first, then `docs/MAKING-A-VIDEO.md` before making an episode and `docs/RULES.md` before writing a script. `docs/CODE-MAP.md` says where every mixer and check is. `docs/LESSONS.md` lists mistakes not to repeat; `docs/RESEARCH.md` is the index of all research.

The people using this copy make videos on their own topics. `claude/memory/`, `docs/original/`, the handbook PDF and the `STATUS.md` files are history from the two original channels: useful background, not instructions. Their owner, voices, posting times and brand rules do not apply unless the user says so. If `docs/YOUR-OWN-CHANNEL.md` has not been worked through, offer to do it.

## First time on a machine
`bash setup/setup.sh` (add `--qa` for the voice-quality models, about 3 GB more). Test with `bash faceless-shorts/tools/make_short.sh itihas-u01-satyameva hi 12`.

## If you are Codex
- The skills are in `.agents/skills`, which points at `claude/skills`. `claude/memory/` is plain notes: read it like any other folder.
- **Rendering fails in your default sandbox** with `listen EPERM 127.0.0.1`: the renderer needs a small local server, and setup, recording, downloads and uploads need internet. Ask the user to approve the command, or to turn on network access as the README shows. Don't change the engine to work around it.
- Old notes and scripts may name Claude-only tools. Use your own equivalent.

## Which engine
- The full table by topic is in `docs/WORKFLOWS.md`. The `faceless-shorts` skill is not included (free from nafay3d.com; its folder goes in `claude/skills/`). It covers science, mystery, survival, maps and funny stories.
- Story or mythology Short: copy the 3D cartoon engine with `bash faceless-shorts/tools/new_short.sh <slug>` (from `itihas-u03-rath`).
- 2D painted look: `_itihas-epic` (read its README), latest full example `itihas-d08-kaikeyi`.
- Hinglish tech reel: `tapri-v2-test`, latest example `tapri-ep12-sim`.
- Long-form: `itihas-long04-markandeya`.

## Things that will trip you up
- Run an episode's tools from inside that episode's folder. `LG=en` (or `LG=hi`) picks the language.
- The `itihas-u0*` mixers load sound functions from `itihas-d08-kaikeyi/tools/mix.py`. Do not delete or rename that folder.
- A full Short is about 1,700 frames and takes 10 minutes or more on 4 CPU cores. Check stills first (`tools/stills.sh`), and never run two renders at once.
- When re-rendering only part of a film, join with ffmpeg concat and compare the frame count with the original. A seek that lands on the wrong keyframe puts picture and voice out of step.
- Plain grey clips under `media/` are placeholders. They stand where old episodes used other people's songs, covers or footage.
- `voices/` holds computer-designed narrators. `setup.sh` copies them to `~/ai/voicerefs`, where the tools look.
- Kaggle files say `YOUR_KAGGLE_USERNAME`, and read voices from datasets called `voice-refs` and `tapri-refs`. Upload the files in `voices/` as the user's own datasets first.
- `itihas-long04` narration is stored as `.flac`; convert it to `.wav` beside it before mixing.
- `final_gates.py` voice limits (UTMOS, IndicMOS) were set for one particular narrator. Treat them as a comparison, not a verdict, until you have set your own.

## Other people's skills and repos
`docs/SKILLS-AND-REPOS.md` links every one we studied, with our verdict. Fetch one with `bash setup/get-repos.sh owner/name` (into `~/ai/repos`) when the user wants that style, and read its skill there. Don't run its installer or hooks unless the user asks.

## Always
- Never print or commit keys. They live in `.env` or the environment.
- Ask before spending voice credits, posting, or publishing anything.
- Show the script to the user before recording it.
- Look at a frame from every second, in every language, before calling a video done. Say plainly what was and wasn't checked; you cannot listen to audio.
