# Repos from the "15 GitHub repos for animations that don't look like AI" reel (checked 30 Nov 2026)

Source: instagram.com/reel/DgXQSxvN7VU (@moresaraev, 30 Nov 2026). List and video by @woodxbt on X (229K views). The reel names 7 of the 15
on screen and in its caption; the full list is in the X post (x.com is not reachable from the cloud session). Stars / last push from the GitHub search API.

| Repo | Stars · licence · last push | What it is | Fit for us |
|---|---|---|---|
| alexgreensh/anidoodle | 2.4k · Apache-2.0 · 5 Nov | Art and animation as code: doodles and loops that draw themselves, launch videos | **Tapri**: a hand-drawn layer (self-drawing doodles over the 3D world, "explain it on a napkin" beats). Itihas: chalk/ink sketches for maps and diagrams |
| xikhar/papercraft | 2.1k · MIT · 28 Nov | Agent skill: games, scenes, pages and animations in a pop-up papercraft style (three.js) | **High for Itihas**: pop-up book scenes ("Valmiki Check" as a story book folding open), fits the Paper Atlas look. Tapri's three.js engine can take it as is |
| Vincentwei1021/mg-styles-15 | 4.2k · MIT · 29 Nov | 15 motion-design styles, each written by Claude from one prompt, with the films and prompts | Style library: copy prompts for openers and transitions in both channels |
| ahujasid/mcp-for-blender ("Blender MCP") | 36k · GPL-3.0 · 29 Nov | Lets Claude drive Blender (models, scenes, renders) | Medium: real 3D sets (Lanka, Kailash) for long-forms; needs Blender in the cloud (apt, headless) and long renders |
| heygen-com/hyperframes | 93k · Apache-2.0 · 30 Nov | HTML video framework: make or remake videos with Claude Code | We already borrowed its transitions (Day 5). Worth a deeper look as the render engine for Tapri explainers |
| danielgatis/rembg | 26k · MIT · 24 Nov | Background removal (images, video frames) | **High, cheap**: cut subjects out of serial/film clips and thumbnails (pip, CPU) |
| xinntao/Real-ESRGAN | 38k · BSD-3 · Aug 2024 | Upscales blurry images and video | **High, cheap**: our Sagar Ramayan clip is 632x480; 4x upscale on Kaggle GPU before it goes in the CRT |

Also on screen, unnamed: a "launch kit for Bloom" demo (likely heygen-com/hyperframes-launches, 707 stars, Apache-2.0).

## The two @woodxbt lists (x.com/woodxbt/status/2126674130615312458 · 15 repos, 28 Nov; /2127130512259240062 · 17 repos, 29 Nov)
Read through X's public embed endpoint (cdn.syndication.twimg.com) plus the two videos (each shows every repo card). 26 unique repos.

**Most useful for us (all MIT/Apache unless noted):**
| Repo | Stars | Why |
|---|---|---|
| Leonxlnx/taste-skill | 124k · MIT | Agent skills for art direction + reference images + a browser check against "generic AI" output. Same author as Earshot (our SFX). Upgrades every scene build |
| alchaincyf/huashu-art-motion | 8k · MIT | "Paintings that move": 35 art styles + 9 narration grammars, as a skill. Itihas candidate for Indian painting looks |
| sarpstar/cinecode | 3.3k · MIT | Films made with code (shorts, long YouTube, explainers) by a coding agent: closest to our whole pipeline; compare and borrow |
| JDhruv14/line-art-animation | 1.5k · MIT | Ink line figures that walk and react (skill + TS library): a new Itihas/Tapri style |
| XiaoyeCodes/code-animation-prompts | 1.6k · custom | 341 code-animation styles with 196 reference stills and an offline picker (skill) |
| xikhar/papercraft | 2.1k · MIT | Pop-up paper scenes (three.js skill) |
| Alchemist0823/three.quarks | 1.4k · MIT | Particles/VFX for three.js (Tapri sparks, smoke, magic) |
| PavelDoGreat/WebGL-Fluid-Simulation | 17k · MIT | Smoke and ink fluid (Itihas smoke/flame reveals) |
| xinntao/Real-ESRGAN · danielgatis/rembg | 38k / 26k | Upscale clips · cut out subjects |
| alchaincyf/huashu-motion | 3.3k · MIT | Launch films that compose their own music (Tapri openers) |

**Also listed:** heygen-com/hyperframes (93k), remotion-dev/remotion (77k, own licence) + remotion-dev/skills, mrdoob/three.js and greensock/GSAP
(already in use), ManimCommunity/manim (Tapri DSA/maths), finktheartist/sakuga-vfx (anime-style UI reactions), alexgreensh/anidoodle,
Vincentwei1021/mg-styles-15, ahujasid/mcp-for-blender (36k, GPL-3), Comfy-Org/ComfyUI (149k, GPL-3), airbnb/lottie-web, excalidraw/excalidraw,
heydamir/unslop (24k, CC-BY-4.0, UI design), nexu-io/open-design (110k), storytold/effectcraft (Rust compositing), Nutlope/hallmark (63k, MIT: anti-AI-slop design skill; pairs with taste-skill).
The post texts (pasted by the owner, 30 Nov) match these lists exactly.
