# 3D cartoon look test (25 Dec 2026) - not for posting
17 s vertical scene, "Ravana's army tries to wake Kumbhakarna", made to compare a real-3D cartoon look with our current Shorts.

- `src/toon.js` the kit: stepped light, ink edges from depth + surface direction, thick outlines on characters, fog bands. `src/world.js` hall, giant, crowd (instanced). `src/main.js` shots, light per beat, captions.
- `bash tools/render.sh` = 513-520 frames in 4 parts, about 3 min 20 s on the 4-core cloud machine. `python3 tools/build_voice.py A|B`, `python3 tools/mix.py A|B`.
- Picture is timed from `data/lines.json` (copy `lines_A.json` or `lines_B.json` over it first).

| | A: our voice Q, told to be livelier | B: new designed voice | Reference reel |
|---|---|---|---|
| Pitch / range | 98 Hz / 14.4 st | 145 Hz / 10.4 st | 114 Hz / ~14 st |
| UTMOS naturalness | 3.58 (first takes) | 3.15 | not scored |
| Read-back | "Kumbhakarna ne" runs together ("kumb karne") in all 4 takes | every word right | |

**Finished clips (sent to the owner 25 Dec):** A 17.3 s, B 17.1 s, both -14.1 LUFS, decode clean, viewed at 2 frames a second. Movement (scout.motion) A 0.56 first 3 s / 0.48 overall, B 0.55 / 0.47;
reference reel 0.51 / 0.75; our Kaikeyi Short 0.43 / 0.40. Waiting for the owner's pick of look and voice.

Known limits: "still asleep" shots are quiet by design; characters have one face each (no expression changes yet); Kumbhakarna facts rest on one translation (Shastri, Yuddha Kanda 60),
so a real episode needs a second source. Water coming out of the other ear is a visual joke, not in the text.

## ElevenLabs round (25 Dec 2026)
Owner: "the problem is still voice theirs is far better", then bought ElevenLabs Starter. 20 takes, 5 voices, 3 models, about 1,900 credits (`tools/eleven.py`), then `tools/split.py` -> `build_voice.py` -> `mix.py`.
- **C** = Viraj Rich, Confident and Expressive, Multilingual v2, speed 1.12: 113 Hz, 11.8 st, 0.85 like the reel. **D** = same voice, Eleven v4, no tags: 137 Hz, 14.8 st, 0.86.
- `takes/` is not in git; the recipe is.
