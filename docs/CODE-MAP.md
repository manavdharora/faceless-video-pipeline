# Where the code is

Paths are inside `faceless-shorts/`. Most tools explain their options in their first lines.

## Mixers
| File | For |
|---|---|
| `itihas-u03-rath/tools/mix.py` | 3D Shorts: voice, music, effects tied to shots, -14 LUFS |
| `itihas-d08-kaikeyi/tools/mix.py` | 2D Shorts, and the library of effects made in code (whoosh, thud, sparkle, heartbeat and more) |
| `tapri-ep12-sim/tools/mix.py` | Tapri: beat, effects placed by their loudest point, song outro |
| `itihas-long04-markandeya/tools/mix_long.py`, `sfx.py` | Long-form: several tracks joined, quiet moments |
| `tapri-ep12-sim/tools/fit_music.mjs` | Cuts a track to fit the film |
| `tools/voice_polish.py`, `tapri-ep12-sim/tools/voice_chain.txt` | Cleaning up and shaping the voice |

## Quality checks, in the order we run them
| When | File | Checks |
|---|---|---|
| Script | `*/tools/hindi_lint.py`, `hindi_review.py` | Hindi that sounds translated |
| Voice | `itihas-d08-kaikeyi/tools/voice_full_qa.sh` | Runs all the voice checks below |
| | `voice_qa.py` | Right words, pace, pauses, cut-off endings |
| | `speaker_sim.py` | Same voice in every line |
| | `utmos.py`, `indicmos.py` | How natural it sounds |
| | `rushed_words.py` | Names said too fast |
| Scenes | `*/tools/capture.mjs check` | Every scene draws |
| | `tools/motion_lint.py` | Camera and text rules (2D engine) |
| | `itihas-u03-rath/tools/stills.sh`, `itihas-long04-markandeya/tools/qa_1s.sh` | Pictures to look at |
| | `lab/2026-11-30-upgrades/B-taste/GATE.md`, `frame_lint.py` | Looks machine-made |
| Sound | `tapri-ep12-sim/tools/sound_lint.py` | Late or too many effects |
| Final film | `tools/final_gates.py` | Everything again on the MP4: errors, black or frozen picture, flashing, loudness, words |
| | `tools/retention_gate.py` | Does the opening move and speak at once? |
| | `itihas-long04-markandeya/tools/qa_final.sh` | Long-form: every join |
| After posting | `studio/retention.mjs`, `snapshot.mjs` | How many stayed |

**By eye, every time:** one frame per second, every language. Captions off faces, nothing stuck, no cut-off heads, no washed-out glow, text spelled right, picture matches the words. **By ear, every time:** the whole film once.

## Voice
| File | For |
|---|---|
| `itihas-u03-rath/tools/voice_eleven.py`, `build_voice.py` | ElevenLabs recording and word timing |
| `*/tools/voice_local.py` | Free voice on your own machine |
| `tools/make_voice_kernels.py`, `../kaggle/` | Free voice on Kaggle |
| `itihas-long04-markandeya/tools/make_colab.py`, `../colab/` | Free voice on Colab |
| `*/tools/voice_assemble.py`, `trim_runaway.py`, `words_ml.py`, `fix_words.py` | Pick takes, trim, time the words |
| `../bench/longform/assemble.py` | Long-form narration with pauses and rooms |

## Picture
| Folder | What's in it |
|---|---|
| `itihas-u03-rath/src` | 3D: people, sets, cartoon look, shots |
| `_itihas-epic/src/core` | 2D: characters, poses, sets, props, shadow screen |
| `tapri-ep12-sim/src` | Tapri: 3D world, presenter, transitions, chalkboard look |
| `itihas-long04-markandeya/src` | Long-form: stage, galaxies, figures |

## Rendering and delivery
`tools/make_short.sh` · `*/tools/capture.mjs` · `itihas-long04-markandeya/tools/render_long.sh`, `make_srt.py`, `make_meta.py` · `tools/drive_up.py`
