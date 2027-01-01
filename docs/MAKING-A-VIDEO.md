# How to make a video

This is the route for a 3D cartoon Short, the newest engine. For other kinds of video see [WORKFLOWS.md](WORKFLOWS.md). With Claude Code you can ask for each step in plain words. Commands run from the repo's top folder unless it says otherwise.

## 1. Pick a topic and check it
Fill in `docs/templates/research-brief.md`: two sources for every claim, and where they disagree.

## 2. Start the episode
```bash
bash faceless-shorts/tools/new_short.sh ocean-churning
```

## 3. Write the script
`hi/script.json` and `en/script.json` hold the same story (one language is fine too). A blank one is in `docs/templates/script.example.json`. Each entry in `lines` has:
- `key`: a short name for the line
- `pace`: `brisk`, `normal`, `slow` or `faster`
- `text`: what is said. Put speech inside «these marks» so characters' mouths move.

`hook` is the big text in the first seconds. `voice` is the ElevenLabs voice.

- The first sentence is the question or the surprise. No greeting, no logo.
- Aim for 45 to 55 seconds: about 130 English words.
- End on a question people can answer in the comments.
- Write the Hindi as Hindi, never translated: see `faceless-shorts/research/hindi-style-guide.md`.

Check the Hindi, from inside the episode's folder:
```bash
python3 tools/hindi_lint.py hi        # common translation mistakes
python3 tools/hindi_review.py hi      # a second opinion from Gemini (needs GEMINI_API_KEY)
```

## 4. Record the voice
```bash
bash faceless-shorts/tools/record_voice.sh ocean-churning hi
bash faceless-shorts/tools/record_voice.sh ocean-churning en
```
This uses your own ElevenLabs plan and costs about one credit per letter. Listen before going on: a bad line is cheap to fix now and expensive later.

**Free voice instead:** `kaggle/voice-design` invents a narrator from a description, and `kaggle/tapri-render` records lines with it. Put your Kaggle username in `kernel-metadata.json` first. The 2D and long-form episodes use this route; `tools/voice_assemble.py` in those folders picks the best takes.

## 5. Build the scenes
`src/main.js` is a list of shots. Each shot says when it starts (tied to a spoken word), where the camera goes, and what moves. People are in `src/people.js`, places and props in `src/sets*.js`.

Look at stills before rendering, from inside the episode's folder:
```bash
LG=hi bash tools/stills.sh review/a.jpg "0.5,3,8,15" 4
```

**The first 3 seconds decide everything.** The whole picture has to move from the first frame. In `itihas-u03-rath` the opening was first a boy sitting still with his phone, and it failed the check. Reels flicking past on a full-screen phone fixed it.

## 6. Sound
`tools/mix.py` puts the voice, music and effects together and sets the loudness to -14 LUFS. Change the effects list to match your shots. Put your own music in `audio/bed_a.mp3`.

## 7. Render
```bash
bash faceless-shorts/tools/make_short.sh ocean-churning hi
```
This takes 10 minutes or more on a 4-core machine. Run one at a time. It also saves a picture with one frame per second: **look at all of it**.

## 8. Final checks
From inside the episode's folder:
```bash
python3 tools/voice_qa.py hi
python3 ../tools/final_gates.py hi renders/ocean-churning-hi.mp4 --short    # needs: setup/setup.sh --qa
python3 ../tools/retention_gate.py renders/ocean-churning-hi.mp4
```
The voice limits in `final_gates.py` were set for one of our narrators. With your voice, expect warnings until you set your own.

## 9. Post
Titles, descriptions and the pinned comment come from `tools/meta.py`; rewrite its text for your episode. Switch on the AI label on YouTube and Instagram.

## The other engines
- **2D painted (`_itihas-epic`, `itihas-d08-kaikeyi`) and Tapri (`tapri-v2-test`, `tapri-ep12-sim`):** each folder's `tools/capture.mjs` explains its commands at the top: `check`, `cues`, `sheet`, `video`.
- **Long-form (`itihas-long04-markandeya`):** the same tools, rendered in time ranges and joined with ffmpeg.
