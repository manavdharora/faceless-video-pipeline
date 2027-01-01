# Every skill and repo we studied, with links

`bang-motion` is included in full in `claude/skills/`. `faceless-shorts` is a free download from [nafay3d.com](https://nafay3d.com). For the rest, open the link, or download any of them with `bash setup/get-repos.sh owner/name`.

To use one, tell Claude or Codex: *"Download xikhar/papercraft with setup/get-repos.sh, read its skill, and make my opening in that style."* To install a skill for every session, copy the folder holding its `SKILL.md` into `~/.claude/skills/` (Claude Code) or `~/.agents/skills/` (Codex). Read what a repo does before you run its installer.

**Adopted** = in our pipeline. **Ideas** = we took rules or parts. **Try** = promising, not built in. **Skip** = tested or read, not for us.

## Skills: styles and motion
| Repo | What it is | Our verdict | Licence |
|---|---|---|---|
| [bangtutorial/bang-motion](https://github.com/bangtutorial/bang-motion) | Camera and motion rules | **Adopted**, base of every engine | MIT |
| [alchaincyf/huashu-art-motion](https://github.com/alchaincyf/huashu-art-motion) | 35 art styles that move | **Adopted** in our 2D Shorts | MIT |
| [alchaincyf/huashu-motion](https://github.com/alchaincyf/huashu-motion) | Launch films that fit music to the cut | **Adopted** its music arranger | MIT |
| [sarpstar/cinecode](https://github.com/sarpstar/cinecode) | Films made with code | **Ideas**: shot and sound rules | MIT |
| [windyinwind/hyper-videocraft](https://github.com/windyinwind/hyper-videocraft) | 157 shot recipes | **Ideas**: rolling counter | Apache-2.0 |
| [heygen-com/hyperframes](https://github.com/heygen-com/hyperframes) | HTML to video | **Ideas**: six transitions | Apache-2.0 |
| [heygen-com/hyperframes-launches](https://github.com/heygen-com/hyperframes-launches) | Example launch films | Reference | Apache-2.0 |
| [alexgreensh/anidoodle](https://github.com/alexgreensh/anidoodle) | Drawings that draw themselves | **Try**: looked the least machine-made | Apache-2.0 |
| [xikhar/papercraft](https://github.com/xikhar/papercraft) | Pop-up paper scenes | **Try**: lovely, slow to render without a GPU | MIT |
| [Vincentwei1021/mg-styles-15](https://github.com/Vincentwei1021/mg-styles-15) | 15 motion styles with prompts | **Try** | MIT |
| [finktheartist/sakuga-vfx](https://github.com/finktheartist/sakuga-vfx) | Anime-style effects | **Try**, a few effects only | MIT |
| [viettranx/3dviz-pro-max](https://github.com/viettranx/3dviz-pro-max) | Building 3D worlds | **Try** | MIT |
| [LottieFiles/motion-design-skill](https://github.com/LottieFiles/motion-design-skill) | Timing and easing rules | Not tested | MIT |
| [iart-ai/motion-skills](https://github.com/iart-ai/motion-skills) | Ten motion-graphics skills | Not tested | MIT |
| [remotion-dev/skills](https://github.com/remotion-dev/skills) | Skills for Remotion | Skip: needs a rebuild in React | Remotion licence: free for individuals and small companies |
| [JDhruv14/line-art-animation](https://github.com/JDhruv14/line-art-animation) | Walking ink figures | Skip: can't jump to a frame | MIT |
| [XiaoyeCodes/code-animation-prompts](https://github.com/XiaoyeCodes/code-animation-prompts) | 341 style prompts | Reference | Own terms: share free, never sell |
| [hassancs91/claude-faceless-shorts-creator](https://github.com/hassancs91/claude-faceless-shorts-creator) | Another faceless Shorts kit | Skip: needs two paid services | MIT |
| [arjun988/blender-skills](https://github.com/arjun988/blender-skills), [ahujasid/mcp-for-blender](https://github.com/ahujasid/mcp-for-blender) | Claude driving Blender | Skip: needs Blender on a computer | MIT, GPL-3.0 |
| [storytold/effectcraft](https://github.com/storytold/effectcraft) | Video effects | Skip: early version | Apache-2.0 |

## Skills: making it look less like AI
| Repo | Our verdict | Licence |
|---|---|---|
| [Leonxlnx/taste-skill](https://github.com/Leonxlnx/taste-skill) | **Ideas** in our art-direction guide. Don't install: it adds a hook that runs in every session | MIT |
| [Nutlope/hallmark](https://github.com/Nutlope/hallmark) | **Ideas** in our checks. Don't run its `install-hook.mjs` | MIT |
| [heydamir/unslop](https://github.com/heydamir/unslop) | **Ideas**. Credit: Damir Sokolovsky | CC BY 4.0 |
| [nexu-io/open-design](https://github.com/nexu-io/open-design) | **Ideas** from its motion skill | Apache-2.0 |

## Picture, sound, voice and checking
| Repo | Our verdict | Licence |
|---|---|---|
| [Leonxlnx/earshot](https://github.com/Leonxlnx/earshot) | **Adopted**: sound effects from words | MIT |
| [Alchemist0823/three.quarks](https://github.com/Alchemist0823/three.quarks) | **Adopted** in Tapri: particles | MIT |
| [Tejashmakwana/motionmaxxing](https://github.com/Tejashmakwana/motionmaxxing) | **Adopted**: inspects the final film | Apache-2.0 |
| [OpenBMB/VoxCPM](https://github.com/OpenBMB/VoxCPM) | **Adopted**: free voice | Apache-2.0 |
| [Kenpath/svara-tts-inference](https://github.com/Kenpath/svara-tts-inference) | **Adopted**, later replaced: Hindi voice | Apache-2.0 |
| [tarepan/SpeechMOS](https://github.com/tarepan/SpeechMOS) | **Adopted**: voice score | MIT |
| [bloodraven66/IndicMOS](https://github.com/bloodraven66/IndicMOS) | **Adopted**: Hindi voice score | none given |
| [harrrshall/hinglish-tts](https://github.com/harrrshall/hinglish-tts) | Reference | Apache-2.0 |
| [Ashutosh-Vijay/valmiki_ramayan_dataset](https://github.com/Ashutosh-Vijay/valmiki_ramayan_dataset) | Used for verse checks | MIT |
| [ManimCommunity/manim](https://github.com/ManimCommunity/manim) | **Try** for maths and coding diagrams | MIT |
| [PavelDoGreat/WebGL-Fluid-Simulation](https://github.com/PavelDoGreat/WebGL-Fluid-Simulation) | Skip: different on every run | MIT |
| [xinntao/Real-ESRGAN](https://github.com/xinntao/Real-ESRGAN), [danielgatis/rembg](https://github.com/danielgatis/rembg) | Skip: little gain for our clips | BSD-3, MIT |

## Bigger tools
[three.js](https://github.com/mrdoob/three.js) · [GSAP](https://github.com/greensock/GSAP) · [Remotion](https://github.com/remotion-dev/remotion) · [ComfyUI](https://github.com/Comfy-Org/ComfyUI) · [Lottie](https://github.com/airbnb/lottie-web) · [Excalidraw](https://github.com/excalidraw/excalidraw) · [Theatre.js](https://github.com/theatre-js/theatre) · [Postprocessing](https://github.com/pmndrs/postprocessing) · [Tone.js](https://github.com/Tonejs/Tone.js) · [React Three Fiber](https://github.com/pmndrs/react-three-fiber) · [Rapier](https://github.com/dimforge/rapier) · [MoviePy](https://github.com/Zulko/moviepy) · [LYGIA](https://github.com/patriciogonzalezvivo/lygia) · [yt-dlp](https://github.com/yt-dlp/yt-dlp) · [faster-whisper](https://github.com/SYSTRAN/faster-whisper)

three.js and GSAP are already inside our episodes.

Where these came from: the lists by @woodxbt and the @moresaraev reel (`faceless-shorts/research/2026-11-30-animation-repos-reel.md`), codewithnishant.dev's motion-studio list, and our own tests (`faceless-shorts/lab/2026-11-30-upgrades/`).
