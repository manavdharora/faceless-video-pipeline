# Faceless video pipeline

Everything used to make two faceless channels, **Itihas Untold** (Hindi + English mythology) and **Tech ki Tapri** (Hinglish tech reels): the animation engines, the finished episodes' code, scripts, sound, voice tools and quality checks. Videos are drawn in code, without AI video. Use it to make videos on **any topic**.

You don't need to code. The normal way to use this is to open the folder in **Claude Code** or **Codex** and say what you want: *"make a 50-second Short about the churning of the ocean, Hindi and English"*. Both read `AGENTS.md`, which explains how the pipeline works.

## Start here

**Easiest, in the browser:** with Claude, go to [claude.ai/code](https://claude.ai/code), connect GitHub, pick your copy of this repo, and say *"run setup/setup.sh, then render the example"*.

**With Codex:** open the folder in Codex and say the same thing. Codex blocks network use until you allow it, and rendering needs it too. Either say yes each time it asks, or allow it for good by adding this to `~/.codex/config.toml`:

```toml
sandbox_mode = "workspace-write"
[sandbox_workspace_write]
network_access = true
```

**On your own computer** (Mac or Linux; on Windows use WSL):

```bash
git clone <this repo> && cd <folder>
bash setup/setup.sh                                                   # ffmpeg, Node 22, Chrome, Python packages
bash faceless-shorts/tools/make_short.sh itihas-u01-satyameva hi 12    # first 12 seconds of a finished episode
bash faceless-shorts/tools/make_short.sh itihas-u01-satyameva hi       # the whole episode: 10 minutes or more
```

The video lands in `faceless-shorts/itihas-u01-satyameva/renders/`. This one episode includes its narration, so it renders with **no accounts and no keys**. 

## Then read

1. **[Our workflows, step by step](docs/WORKFLOWS.md)**: the 12 steps, and which engine suits which topic
2. **[Start your own channel](docs/YOUR-OWN-CHANNEL.md)**: topic, rules, voice, look and a first-week plan
3. **[Making a video](docs/MAKING-A-VIDEO.md)**: the exact commands
4. [What went wrong and what we do now](docs/LESSONS.md) · [Our research](docs/RESEARCH.md) · **[Where the code is: mixers, checks, voice](docs/CODE-MAP.md)** · **[Every skill and repo we studied, with links](docs/SKILLS-AND-REPOS.md)** · [Tools](docs/TOOLS.md) · [Rules](docs/RULES.md) · [Third-party parts](docs/THIRD-PARTY.md)

The original 13-page handbook is `docs/How-we-make-videos-handbook.pdf`.

## What's inside

| Folder | What it is |
|---|---|
| `claude/skills` | The `bang-motion` skill in full; Claude Code and Codex both find it on their own. Our second skill, `faceless-shorts`, is a free download from [nafay3d.com](https://nafay3d.com): put its folder here |
| `AGENTS.md` | The instructions both assistants follow. Edit this one; `CLAUDE.md` just points to it |
| `claude/memory` | The assistant's own notes: decisions, feedback, lessons |
| `faceless-shorts/itihas-u01` to `u05` | **Newest engine: 3D cartoon Shorts.** 1 to 3 are finished, 4 and 5 are scripts |
| `faceless-shorts/_itihas-epic`, `itihas-d04` to `d09`, `itihas-sp01` | 2D "epic" engine: character rig, 26 characters, painted sets |
| `faceless-shorts/itihas-long01` to `long04` | Long-form videos, 7 minutes and up |
| `faceless-shorts/tapri-*` | Tech ki Tapri reels. `tapri-v2-test` is the template |
| `faceless-shorts/research`, `lab`, `reports`, `research_notes` | All the research and experiments |
| `faceless-shorts/tools` | Shared tools: start, record, render, check, upload |
| `faceless-shorts/studio` | Optional dashboard on your own computer (`node faceless-shorts/studio/server.mjs`) |
| `faceless-shorts/brand`, `tapri-brand` | The two channels' logos, fonts and music |
| `voices` | Our computer-designed narrator voices, for the free voice tools |
| `kaggle`, `colab`, `bench` | GPU jobs and scripts for free AI voices |

## Accounts

Only the voice needs one. Put keys in a file called `.env` (copy `.env.example`). Never commit it.

| For | Service | Needed? |
|---|---|---|
| Voice, best quality | ElevenLabs, your own paid plan | One of these |
| Voice, free | VoxCPM2 on a Kaggle or Colab GPU, or slowly on your own machine | One of these |
| Voice, free, English | The `faceless-shorts` skill's built-in voice | One of these |
| A second opinion on Hindi | Gemini API key from Google AI Studio | Optional |
| Uploading to Google Drive | Your own Apps Script, `setup/drive-uploader.gs` | Optional |
| The dashboard's statistics | Your own Google and Meta API access | Optional |

## What is not here

- **Passwords, keys and tokens.** Use your own.
- **Finished videos.** Render them from the code.
- **Some clips.** Footage that was never saved with the code is a plain grey placeholder. Narration is included for `itihas-u01` to `u03`, `itihas-d08`, `tapri-ep12` and `itihas-long04`; record the rest again.

## Using this

The animation code, guides and research are here to learn from and build on. Some parts come with their own terms: see [Third-party parts](docs/THIRD-PARTY.md).

- **Please don't reuse** the two channels' names, logos, mascot or narration on your own channel. The music was made with Suno and Gemini for these channels; your own will stand out more.
- Songs, album covers, TV clips and other channels' pictures are not included. Old episodes that used them show a plain grey picture or play silence there.
- No passwords or keys are included. Put your own in `.env`, which git ignores.
