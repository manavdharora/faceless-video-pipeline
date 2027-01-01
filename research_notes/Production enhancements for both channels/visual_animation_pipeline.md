# Visual and animation pipeline upgrades (2025-2026): generated art and motion, 2D animation, captions, render speed, automated visual QA

Scope note: research done on 12 Dec 2026 using WebSearch and WebFetch only (no Firecrawl). One site, remotion.dev, could not be reached from this session (not on the network allowlist), so Remotion terms were taken from its GitHub LICENSE.md instead. The repository was read but not modified.

**What the pipeline does today (from the repo, for context):**
- Both templates draw every frame into a single `<canvas id="cv">` in Canvas 2D. Tapri also uses GSAP and three.js, vendored in `tapri-v2-test/vendor/`.
- `tools/capture.mjs` starts Chrome itself (`--headless=new`, raw CDP over WebSocket, no Playwright package). For each frame it calls `OP.frame(t)`, then `cv.toDataURL('image/jpeg', q)`, and pipes the JPEGs into ffmpeg (`image2pipe`, libx264, veryfast, CRF 18).
- Time is already driven by the page's own `frame(t)` call, so capture is deterministic by design.
- `_itihas-epic/README.md` gives the cost of a busy frame: about 46 ms to draw. On the cloud CPU box, `MIGRATION-IPAD.md` says to expect "several seconds per frame" because of SwiftShader, and long-form is rendered in chunks on Kaggle.
- Lip sync is a loudness flap. `tapri-v2-test/tools/mouth.py` computes RMS per 30 fps frame, and the README lists "Lip-sync is a simple flap (`talk`), not phoneme shapes" as a gap.
- Deities get a "light-disc face" with no features (memory note of 2 Dec 2026). The README also requires a `camK` camera per scene (zoom 1.08–1.95), at least 10 moving things per scene, at most 2 text levels, and no `ctx.filter` or full-frame blurs.
- A memory note records a past bug: kinetic Hindi text split per character broke Devanagari conjuncts.

---

## 1. Open image and video models on a Kaggle T4/P100: licences, speed, use in a stylised 2D mythology look, and style consistency

### Takeaway
For commercial use from a UK-based owner, the safe set is:
- **Images:** FLUX.1 [schnell] (Apache-2.0), Qwen-Image (Apache-2.0, original Aug 2025 release only), Lumina-Image-2.0 (Apache-2.0), HiDream-I1 (MIT transformer, but it ships with a Llama 3.1 text encoder), and SD3.5 (free only under $1M annual revenue).
- **Video:** Wan 2.1 / 2.2 (Apache-2.0), CogVideoX-2B (Apache-2.0), Mochi 1 (Apache-2.0), and LTX (free under $10M revenue).

Avoid:
- **HunyuanVideo, and FramePack, which is built on HunyuanVideo weights:** the licence territory excludes the UK.
- **FLUX.1 [dev]:** the model licence is non-commercial.
- **CogVideoX-5B:** commercial use requires registration.
- **SkyReels-V2:** custom Skywork licence.

On a 16 GB T4, the realistic video options are Wan2.1-T2V-1.3B / VACE-1.3B (8.19 GB, 480p) and LTX 2B distilled. Their sensible job in this look is non-figure elemental plates and transitions (fire, smoke, water, clouds, sky), not characters. For still images, the best fit is a style LoRA (SDXL via kohya, in fp16) or an IP-Adapter, used to make background plates in the channel's painted style.

### Cited Findings
**Image model licences**
- FLUX.1 [schnell]: Apache-2.0, 12B parameters, "can be used for personal, scientific, and commercial purposes"; 1–4 steps (Diffusers example: 4 steps, guidance 0.0) — [HF model card](https://huggingface.co/black-forest-labs/FLUX.1-schnell)
- FLUX.1 [dev]:
  - The licence is non-commercial. Use "for revenue-generating activity", or to train or fine-tune models for commercial use, is not a non-commercial purpose.
  - v1.1.1 says outputs are not derivatives and BFL claims no ownership of them. Text about using outputs commercially exists, but the rules have changed between versions (a Kontext-dev revision was later reverted).
  - BFL sells a paid self-hosted commercial licence. A v2.0 non-commercial licence is dated 25 Nov 2025.
  - Sources: [FLUX.1-dev LICENSE](https://huggingface.co/black-forest-labs/FLUX.1-dev/blob/main/LICENSE.md); [BFL non-commercial v2.0](https://bfl.ai/legal/non-commercial-license-terms); [Kontext discussion](https://huggingface.co/black-forest-labs/FLUX.1-Kontext-dev/discussions/6); [BFL self-serve licence](https://help.bfl.ai/articles/9272590838-self-serve-dev-license-overview-pricing)
- Qwen-Image (20B, released 4 Aug 2025) is Apache-2.0 — [HF model card](https://huggingface.co/Qwen/Qwen-Image)
  - Unverified secondary reports say Qwen-Image-2.1 (Sept 2026) moved to a "Qwen Research License" (non-commercial) — [tech-insider](https://tech-insider.org/?p=27522); [laozhang blog](https://blog.laozhang.ai/en/posts/qwen-image-2-1-local)
  - VRAM claims (third-party, conflicting): BF16 needs 24 GB+ or about 40 GB, Q4_K_M GGUF about 13.1 GB, Q2_K about 8 GB. DiffSynth-Studio claims layer-by-layer offload "within 4GB VRAM" — [DeepWiki licence page](https://deepwiki.com/QwenLM/Qwen-Image/8.1-license-and-usage-rights); [Apatero guide](https://www.apatero.com/blog/qwen-image-2512-complete-guide-open-source-2025)
- HiDream-I1:
  - The transformer is MIT.
  - The VAE comes from FLUX.1 schnell (Apache-2.0).
  - The text encoders are T5-XXL (Apache-2.0) and Llama-3.1-8B-Instruct, which falls under the Llama 3.1 Community License.
  - Source: [HiDream-I1-Fast card](https://huggingface.co/HiDream-ai/HiDream-I1-Fast)
- Lumina-Image-2.0 is Apache-2.0. It is a "2 billion parameter flow-based diffusion transformer", although the safetensors metadata says 3B, so the card is inconsistent. The card's example runs in bf16 with CPU offload — [HF card](https://huggingface.co/Alpha-VLLM/Lumina-Image-2.0)
- Stable Diffusion 3.5 is under the Stability AI Community License: free commercial use for individuals and organisations under US$1M annual revenue, Enterprise licence above that, and users own their outputs — [Stability licence page](https://stability.ai/license); [SD3.5 announcement](https://stability.ai/news/introducing-stable-diffusion-3-5)

**Video model licences and VRAM**
- Wan2.1:
  - The models are Apache-2.0.
  - T2V-1.3B "requires only 8.19 GB VRAM" and makes a 5 s 480p clip in about 4 min on an RTX 4090 without quantisation. It is rated for 480p; 720p works but is "less stable".
  - VACE-1.3B is an all-in-one creation and editing model (reference-to-video, editing) at 480p.
  - FLF2V (first-last-frame) exists only as a 14B model at 720p.
  - Out-of-memory options: `--offload_model True`, `--t5_cpu`.
  - Source: [Wan2.1 GitHub](https://github.com/Wan-Video/Wan2.1)
- Wan2.2:
  - The models are Apache-2.0.
  - TI2V-5B makes 720p at 24 fps (1280×704 or 704×1280) and needs "at least 24GB VRAM (e.g, RTX 4090)" for the single-GPU command. It makes a 5 s 720p clip "in under 9 minutes" on a consumer GPU.
  - A14B T2V/I2V needs 80 GB.
  - Offload flags: `--offload_model True --convert_model_dtype --t5_cpu`.
  - Source: [Wan2.2 GitHub](https://github.com/Wan-Video/Wan2.2)
- LTX-Video:
  - The v0.9.x repo is no longer actively developed and points to LTX-2.5 (released 11 Aug 2026).
  - Variants include ltxv-2b-0.9.8-distilled, with FP8 kernels on Ada and newer only.
  - It supports image-to-video, multi-keyframe conditioning and forward/backward extension. It works best below 720×1280 and under 257 frames; resolution must be divisible by 32 and frame counts must be 8n+1.
  - v0.9.5 weights are OpenRAIL-M. LTX-2 and 2.5 use the LTX-2.x Community License.
  - Source: [LTX-Video GitHub](https://github.com/Lightricks/LTX-Video)
- LTX community licence: free self-hosting and commercial use for companies under $10M annual revenue, with affiliates counted together. It is not OSI open source — [ltx.io licence](https://ltx.io/model/license); [LTX-2.3 LICENSE](https://huggingface.co/Lightricks/LTX-2.3/blob/main/LICENSE)
- HunyuanVideo: the licensed territory is worldwide **excluding the EU, UK and South Korea**. Use, reproduction, or display of the works or their outputs outside that territory is not permitted. Sibling Tencent licences have the same carve-out — [HunyuanVideo licence commit](https://huggingface.co/tencent/HunyuanVideo/commit/a4ed25a99d7eb9cf21e12f5fd8052d266f2105fc); [DeepWiki summary](https://deepwiki.com/Tencent/HunyuanVideo/5-license-and-legal)
- FramePack:
  - It is built on HunyuanVideo; its checkpoints are HunyuanVideo weights fine-tuned for context packing.
  - Needs 6 GB VRAM on an RTX 30-series or newer.
  - On an RTX 4090 it runs at 2.5 s per frame (1.5 s with TeaCache); laptop GPUs are 4–8× slower.
  - Sources: [FramePack project page](https://lllyasviel.github.io/frame_pack_gitpage); [Tom's Hardware](https://www.tomshardware.com/tech-industry/artificial-intelligence/framepack-can-generate-ai-videos-locally-with-just-6gb-of-vram); [HF blog mirror](https://huggingface.co/blog/Dzkaka/framepack)
- CogVideoX: 2B (transformer and VAE) moved to Apache-2.0. 5B needs commercial users to register for a free "basic commercial license" — [CogVideo GitHub](https://github.com/THUDM/CogVideo); [5B LICENSE](https://huggingface.co/vdo/CogVideoX-5b/blob/main/LICENSE)
- Mochi 1 is Apache-2.0. The repo recommends at least one H100; ComfyUI can run it under 20 GB — [via search summary of Genmo repo](https://modal.com/blog/text-to-video-ai-article)
- SkyReels-V2: licence "other" (Skywork licence). The 1.3B model at 540p needs about 14.7 GB peak; 14B needs about 51.2 GB — [HF card DF-1.3B](https://huggingface.co/Skywork/SkyReels-V2-DF-1.3B-540P); [Skywork LICENSE](https://huggingface.co/Skywork/SkyReels-V2-T2V-14B-720P-Diffusers/blob/main/LICENSE)

**T4 hardware limits**
- The T4 (Turing, compute capability 7.5) has no native bf16. `torch.cuda.is_bf16_supported()` can report True, but bf16 is emulated and was measured about 4× slower; use fp16.
- FlashAttention-2 kernels need compute capability 8.0 or higher, so use SDPA instead.
- Sources: [bf16 on T4 blog](https://earino.github.io/applied-deep-learning/site/blog/05_bf16_on_t4.html); [PyTorch forum](https://discuss.pytorch.org/t/current-cuda-device-does-not-support-bfloat16-please-switch-dtype-to-float16/201564); [LoRAX issue](https://www.github.com/predibase/lorax/issues/417)
- FLUX schnell GGUF files run from 4.01 GB (Q2_K) to 12.7 GB (Q8_0) — [lllyasviel GGUF listing](https://huggingface.co/lllyasviel/FLUX.1-schnell-gguf)
- In Diffusers, GGUF loads per model class via `from_single_file`, not through pipelines; the docs example uses `enable_model_cpu_offload()` — [Diffusers GGUF docs](https://huggingface.co/docs/diffusers/quantization/gguf)

**Style consistency**
- SDXL LoRA with kohya sd-scripts:
  - The SDXL VAE can produce NaNs in fp16, so fp16 runs must add `--no_half_vae`. bf16 is preferred but unavailable on the T4.
  - Low-VRAM tips: `--network_dim 16` plus gradient accumulation.
  - Source: [sd-scripts SDXL LoRA docs](https://www.mintlify.com/kohya-ss/sd-scripts/training/lora-sdxl)
- A community guide claims full SDXL DreamBooth on Kaggle's 2×T4 in under 2 hours, and warns that kohya can effectively double step counts — [dev.to Kaggle SDXL DreamBooth](https://dev.to/furkangozukara/now-you-can-do-full-stable-diffusion-xl-sdxl-dreambooth-training-on-kaggle-for-free-under-2-hours-4p0e)
- IP-Adapter:
  - The weights on h94/IP-Adapter are tagged Apache-2.0.
  - `ip-adapter-plus_sdxl_vit-h` is described as closer to the reference image.
  - FaceID checkpoints are research-only because they depend on InsightFace.
  - Sources: [h94 IP-Adapter README](https://huggingface.co/h94/IP-Adapter/blob/main/README.md?code=true); [FaceID discussion](https://huggingface.co/h94/IP-Adapter-FaceID/discussions/77)

### Inferences
- **The UK owner rules out the Hunyuan family completely, FramePack included.** Its convenient 6 GB, 1-minute generation does not make it usable. (Based on the territory clause above. Check with a lawyer if in doubt.)
- **Hardware fit on a T4 (16 GB, fp16, no FA2):**
  - Wan2.1-1.3B and VACE-1.3B at 480p are the only clearly comfortable video models.
  - Wan2.2-5B and Mochi would need offload or quantisation and will be slow.
  - LTX 2B distilled is the fastest candidate.
  - Expect several times the 4090's 4 min per 5 s clip for Wan-1.3B on a T4. This is not measured; benchmark one clip before planning GPU-hours.
  - The P100 (Pascal, no tensor cores) will be slower still for diffusion.
- **What generated video is good for in this look:**
  - Short loops of non-figure elements composited behind or over the canvas rig: fire, Brahmastra glow, ocean, clouds, smoke, monsoon rain, forest wind.
  - Transition plates such as ink-wash wipes and smoke reveals.
  - Upscaling 480p output to 1080×1920 will soften it. Use it as a blurred or overlaid layer, not a hero plate.
  - Do not generate people. Video models can invent deity faces and photoreal film-like looks, which break the "light-disc face" and "no film footage" rules.
- **Images are the better return on GPU time.** Generate static background plates (palaces, Lanka, forest, the bridge, Kishkindha; the README lists missing sets) in the channel's Pattachitra-like style.
  - Commercial-clean routes: FLUX.1 schnell, a style LoRA on SDXL or Lumina, or IP-Adapter-plus with the existing set paintings as references.
  - Bring the plates into the canvas as cached bitmaps. That keeps the measured 46 ms draw budget, because no runtime filters are needed.
  - Before relying on SDXL, check its licence (not checked this session).
- **The Tapri channel has little need for generated art.** Its official-source rule favours screenshots and UI mock-ups. At most, AI backgrounds could be ambient textures.

### Gaps
- No published Kaggle T4 timings were found for Wan2.1-1.3B, LTX 2B, FLUX schnell (GGUF or NF4), or kohya SDXL LoRA training. All T4 numbers need a one-off benchmark kernel.
- The SDXL base licence (CreativeML OpenRAIL++-M) was not checked in this session.
- The FLUX.1 [dev] v2.0 terms for outputs were not confirmed. Treat [dev] as off-limits for commercial channels unless the paid licence is bought.
- The Qwen-Image-2.1 licence change comes only from secondary sources. Check the official card before using 2.1.
- The FramePack code licence was not verified; moot because the weights are Hunyuan-derived.
- No evidence was found on how well generated plates hold attention compared with hand-coded canvas art.
- Whether YouTube's "altered or synthetic content" disclosure applies to stylised AI backgrounds was not researched.

---

## 2. 2D character animation: lip sync, secondary motion, headless Lottie/Rive/Spine alternatives, 2.5D depth parallax, camera moves

### Takeaway
The biggest single upgrade for animation quality is replacing the RMS mouth flap with viseme mouth shapes. Two ways to do it:
- **Rhubarb Lip Sync:** MIT, headless command line, 6 basic plus 3 optional mouth shapes, JSON output. Its accurate recogniser is English-only; a less precise phonetic recogniser covers Hindi.
- **Map the pipeline's own word timings to mouth shapes:** Devanagari spelling is close to phonemic, so this is straightforward. (Inference.)

For 2.5D, use only Depth Anything V2 **Small**, the one commercial checkpoint (Apache-2.0); Base, Large and Giant are CC-BY-NC.

The existing canvas rig plus a camera system is already better suited to headless, deterministic rendering than Rive, Spine or Inochi2D. Rive's runtimes are MIT but exports are a paid plan, and Inochi2D is still pre-1.0.

### Cited Findings
**Rhubarb Lip Sync**
- Mouth shapes:
  - A: closed (P, B, M)
  - B: slightly open, clenched teeth (most consonants, "EE")
  - C: open (EH, AE)
  - D: wide open (AA)
  - E: slightly rounded (AO, ER)
  - F: puckered (UW, OW, W)
  - Optional: G (F/V), H (long L), X (idle)
- Recognisers: PocketSphinx (default, English only) and Phonetic (language-independent, "usually less precise").
- Output TSV, XML or JSON (plus `dat` for Moho/OpenToonz). Takes a `--dialogFile` in UTF-8, recommended even when the text is inexact. Multithreaded command line: `rhubarb -o out.json -f json file.wav`.
- Sources: [Rhubarb GitHub](https://github.com/DanielSWolf/rhubarb-lip-sync); MIT licence per [LICENSE.md](https://raw.githubusercontent.com/DanielSWolf/rhubarb-lip-sync/master/LICENSE.md)

**Depth Anything V2**
- Small is Apache-2.0. Base, Large and Giant are CC-BY-NC-4.0 (non-commercial). Many third-party listings wrongly label the whole family Apache — [official README](https://github.com/DepthAnything/Depth-Anything-V2); [Roboflow licence summary](https://roboflow.com/model-licenses/depth-anything-v2)

**Rig tools**
- Inochi2D:
  - BSD-2-clause, real-time 2D puppet toolkit.
  - The SDK is pre-1.0: Creator 0.8.6 and Session 0.8.7 from Sept 2024; SDK 0.9 still unreleased.
  - A C binding exists, a Rust port (Inox2D) is in progress, and it can run in the browser via WASM.
  - Sources: [Inochi2D GitHub](https://github.com/Inochi2D/inochi2d); [NLnet project page](https://nlnet.nl/project/Inochi2D/); [issoh.co.jp article](https://www.issoh.co.jp/tech/details/10294/)
- Rive:
  - Runtimes are MIT with no royalties.
  - Under the newer plan the Editor is free, but "exports move to paid plans" (from $9/month).
  - Sources: [Rive pricing](https://rive.app/pricing); [Rive 9/mo plan blog](https://rive.app/blog/rive-s-new-9-mo-plan)
- Wan2.1 VACE-1.3B offers reference-to-video and video editing at 480p — [Wan2.1 GitHub](https://github.com/Wan-Video/Wan2.1)

### Inferences
- **Lip sync plan (CPU, about 1–2 days):**
  - English versions: run Rhubarb with the script as `--dialogFile`.
  - Hindi versions: the phonetic recogniser is less precise. A more accurate route is to map the existing word timings to visemes: split each word into aksharas, map consonant classes to shapes (labials प फ ब भ म → A; व/फ़ → G; ल → H), map vowel matras to shapes (ा → D; ो/ू/ौ → F; ि/ी/े → B or C), and spread the shapes evenly inside each word's time window.
  - Keep the RMS envelope to scale how far the mouth opens.
  - Applies only to non-deity faces and the Tapri presenter; deity faces stay as light discs.
- **Secondary motion:** the README already uses `idle()`, `poseAt()` and camera keys. Cheap additions, all procedural, deterministic, and adding no draw cost beyond a few transforms:
  - Spring-damper (second-order) follow-through on hair, dupatta, ornaments, tails and bow-strings, driven by joint velocity.
  - Breathing scale on the torso.
  - Eye saccades and anticipation frames before gestures.
  - Squash on landings.
  - These are general animation craft, not sourced in this session.
- **2.5D parallax:** the epic sets are already layered (a static painting plus at least 5 moving layers), so depth estimation is mainly for AI-generated stills.
  - Pipeline: Depth Anything V2 Small on Kaggle or CPU produces a depth map. Either slice it into 3–5 depth layers with inpainted gaps, or displace a mesh in a three.js shader (Tapri already ships three.js).
  - The Base and Large checkpoints must not be used in production.
- **Headless suitability:** Rive and Spine need their editors to author (Rive exports paid; Spine was not checked). Inochi2D is immature. Lottie (lottie-web) was not checked this session.
  - None of them is needed given the existing jointed canvas rig. The upgrade path is to deepen the rig (seated and flying poses, viseme mouths, springs), not to switch tools.

### Gaps
- Lottie and lottie-web licence and headless frame-seek behaviour were not checked; neither were Spine runtime licence terms.
- No source was found on Rhubarb's phonetic recogniser quality for Hindi, or on any open Hindi viseme model.
- No benchmark was found for Depth Anything V2 Small speed on CPU or T4.
- Rhubarb's latest release date was not visible on the fetched page.

---

## 3. Captions and kinetic typography: retention evidence, Devanagari rendering pitfalls in Chromium, and 2025 Shorts/Reels safe zones

### Takeaway
Evidence that captions raise view time is consistent in direction but weak in quality. It is mostly vendor or platform marketing figures (Facebook "12% more view time", Verizon/Publicis "80% more likely to finish"). Claims that a specific style (for example word-by-word highlight +18–23%) helps are unverified.

For Devanagari, modern Blink keeps conjuncts together under letter-spacing, but vowel signs may still detach. Splitting by grapheme cluster is not enough for conjuncts. Animate per word, not per character.

Safe zones:
- **Instagram Reels:** Meta's ad spec is 14% top, 35% bottom, 6% sides, about 269/672/65 px on 1080×1920.
- **YouTube Shorts:** has no official spec. Third-party figures cite 288 px top, 672 px bottom, 48 px left and 192 px right (the right-hand button column).
- **Shared caption box for both:** x 65–888, y 288–1248. Test on a phone.

### Cited Findings
**Retention evidence**
- The repeated captions statistics are a 12% view-time lift attributed to an internal Facebook study, and a Verizon/Publicis finding that up to 80% of viewers are more likely to finish with subtitles. One counter-finding: subtitles plus a prominent logo reduced ad memory by 12%. Style claims (word highlight +18–23%) come from tool-vendor blogs without data — [3Play Media round-up](https://www.3playmedia.com/blog/studies-find-captions-improve-engagement); [Kapwing subtitle statistics](https://kapwing.com/resources/subtitle-statistics); [Vimeo blog](https://vimeo.com/blog/post/video-caption-benefits); [Opus caption styles](https://www.opus.pro/blog/best-caption-presets-styles-boost-retention)

**Devanagari rendering**
- W3C i18n issue: letter-spacing can split conjuncts. Segmenting on grapheme clusters fails because a conjunct spans several grapheme clusters. Blink passed the test; Gecko failed — [w3c/iip#117](https://www.github.com/w3c/iip/issues/117)
- W3C Devanagari Gap Analysis (Feb 2025): all three desktop engines now keep conjuncts together, "however the vowel signs attached to those orthographic syllables are not kept with the rest of the syllable" — [W3C deva-gap 2025](https://www.w3.org/TR/2025/DNOTE-deva-gap-20250207/)
- The canvas `letterSpacing` property arrived in Chrome 94 and was used to avoid breaking ligature glyphs — [PixiJS PR #7748](https://github.com/pixijs/pixijs/pull/7748)

**Safe zones**
- Meta Reels ads: 14% top, 35% bottom, 6% sides (about 269/672/65 px); 40% bottom when an ad carries a disclaimer. These margins are published for ads only; nothing equivalent exists for organic Reels. Secondary sources describe a 2026 "unified" change to a 20–35% bottom margin — [Hopper HQ](https://www.hopperhq.com/blog/instagram-reel-size/); [Billo Meta safe zones 2026](https://billo.app/blog/meta-ads-safe-zones); [Socialync Reels](https://www.socialync.io/tools/safe-zones/instagram-reels)
- YouTube Shorts (no official pixel spec found):
  - Socialync: keep text out of the top 288 px, bottom 672 px, left 48 px and right 192 px (it says these are Google's vertical-ad numbers).
  - Revid: safe area 840×960 starting at (48, 288).
  - Others suggest a centred box of about 984×1500 with about 300 px clear at the bottom.
  - A cross-platform 900×1400 centre box is also suggested.
  - Sources: [Socialync Shorts](https://www.socialync.io/tools/safe-zones/youtube-shorts); [Revid checker](https://www.revid.ai/youtube-shorts-safe-zone); [Blitzcut caption size](https://blitzcutai.com/blog/best-caption-size-youtube-shorts-2026); [Reap safe zones](https://reap.video/blog/short-form-video-safe-zones)

### Inferences
- **Treat "captions help" as settled practice for sound-off viewing, not as a measured gain.** For style, use the channel's own data: the pipeline already has a retention gate, and A/B tests of caption style per episode are the only reliable evidence.
- **Kinetic Devanagari:**
  - Animate whole words (`Intl.Segmenter` with `granularity: 'word'`, or the pipeline's existing word list).
  - Never split per grapheme or per character.
  - Avoid non-zero `letterSpacing` on Hindi.
  - For pop or scale effects, render each word as one `fillText` call, so the HarfBuzz shaping stays intact.
  - Preload the Devanagari fonts (Rozha One and Tiro, already in use) before the first frame. The README notes a fallback when Rozha One is not preloaded.
  - Measure with `measureText` and shrink to fit the safe box instead of wrapping in the middle of a word.
- **A combined 9:16 caption box for 1080×1920:**
  - x from 65 to 888 px (Meta's 6% sides plus YouTube's 192 px right column).
  - y from 288 to 1248 px (YouTube top plus Meta and YouTube 35% bottom).
  - Place captions around y ≈ 1000–1200 so they stay clear of the faces and action in the centre.
  - The stricter Meta disclaimer case (40% bottom) moves the floor to y ≈ 1152.
- **16:9 long-form:** no platform overlay to dodge, beyond the progress bar and end screens (not researched).

### Gaps
- No peer-reviewed study was found on word-level or kinetic captions and retention for short-form.
- No official YouTube Shorts safe-zone document was found; all figures are third-party.
- Meta's own Reels safe-zone page could not be opened, so the figures are as quoted by secondary sources.
- No Chromium-specific test result was found for Canvas 2D `fillText` with Devanagari plus `letterSpacing`. Test in the pinned Chrome build.

---

## 4. Render pipeline speed and reliability: faster capture, deterministic frames, Remotion/Revideo/Motion Canvas licences, GPU encode on Kaggle

### Takeaway
The pipeline is already deterministic: the page draws `frame(t)` itself. So the speed problem is the per-frame JPEG encode and base64 transfer over CDP, and SwiftShader for the three.js/WebGL parts. The ways around it:
- **WebCodecs in the page:** `new VideoFrame(canvas, {timestamp})` into a `VideoEncoder` and an MP4 muxer. canvas-record claims its WebCodecs path is 5–10× faster than H264MP4Encoder and 20× faster than FFmpeg.
- **Parallel chunk workers** on CPU cores.
- **NVENC encoding on the Kaggle T4.** NVIDIA's current FFmpeg guide lists Turing or newer.

Remotion is free only for individuals and companies of up to 3 employees. Revideo and Motion Canvas are MIT. Rewriting the engine in any of them is not justified, because the custom Canvas 2D engine already has frame-exact seeking.

`HeadlessExperimental.beginFrame`, which gives deterministic compositor frames, works only in `chrome-headless-shell`, not the new headless mode. It matters only if CSS or GSAP animations run on wall-clock time.

### Cited Findings
**WebCodecs**
- A canvas can become a frame directly via `new VideoFrame(canvas, { timestamp })`, and WebCodecs can use hardware acceleration — [Chrome WebCodecs guide](https://developer.chrome.com/docs/web-platform/best-practices/webcodecs); [MDN WebCodecs](https://developer.mozilla.org/en-US/docs/Web/API/WebCodecs_API)
- The encoder may hold back the last chunks until `flush()`, and `close()` frees resources — [MDN Using WebCodecs](https://developer.mozilla.org/en-US/docs/Web/API/WebCodecs_API/Using_the_WebCodecs_API)
- canvas-record (built on mp4-muxer): WebCodecs encoder "5-10x faster than H264MP4Encoder and 20x faster than FFmpeg" (the library's own benchmark, comparing encoders, not screenshots). AVC maximum frame size is 9,437,184 pixels, which is fine for 1080×1920 — [canvas-record](https://www.github.com/dmnsgn/canvas-record); [README](https://unpkg.com/canvas-record@5.5.1/README.md)

**beginFrame**
- `HeadlessExperimental.beginFrame` is intended for use with `--run-all-compositor-stages-before-draw`, so that complete, deterministic frames can be captured.
- Virtual time and manual frame control are not supported in new headless, but remain available in headless_shell from Chrome for Testing.
- Sources: [CDP HeadlessExperimental](https://cdpstatus.reactnative.dev/devtools-protocol/tot/HeadlessExperimental); [headless-dev thread](https://groups.google.com/a/chromium.org/g/headless-dev/c/WgNE0CAlx-8)

**Framework licences**
- Remotion: free for "an individual", "a for-profit organization with up to 3 employees", non-profits, and evaluation. Otherwise a company licence is needed — [Remotion LICENSE.md](https://github.com/remotion-dev/remotion/blob/main/LICENSE.md)
- Revideo: MIT. Headless `renderVideo()`, parallel rendering split across workers, can run on Cloud Run, `<Audio/>`/`<Video/>` with frame-accurate sync — [Revideo GitHub](https://github.com/redotvideo/revideo)
- Motion Canvas: MIT, editor with real-time preview. The README shows no command-line render — [Motion Canvas GitHub](https://github.com/motion-canvas/motion-canvas)

**NVENC**
- NVIDIA's guide: keep frames on the GPU with `-hwaccel cuda -hwaccel_output_format cuda -c:v h264_nvenc`. It requires a GPU with NVENC (the current guide lists Turing or newer). Check with `ffmpeg -encoders | grep nvenc`; some prebuilt ffmpeg binaries lack NVENC — [NVIDIA FFmpeg guide 13.1](https://docs.nvidia.com/video-technologies/video-codec-sdk/13.1/ffmpeg-with-nvidia-gpu/); [NVIDIA forum](https://forums.developer.nvidia.com/t/build-ffmpeg-with-nvidia-gpu-hardware-acceleration/265104.md)

### Inferences
Ranked by expected gain for this codebase. None of this was measured; benchmark on one Short first.
1. **Parallel chunk rendering on the cloud CPU.** Run N Chrome instances, one per core, each rendering a time range, then join with ffmpeg concat. `long2-render/render.py` already has a chunk mode on Kaggle; reuse it locally.
2. **Remove the JPEG and base64 round-trip.** Two options:
   - Encode in the page with WebCodecs into MP4 chunks and write them out once at the end. This needs H.264 encoder support in that Chrome build; headless Chromium on Linux may only offer software encoders (VP8/VP9/AV1, or H.264 via OpenH264, depending on the build; unverified).
   - Pull raw RGBA (`getImageData`) or PNG and feed ffmpeg `-f rawvideo`. This is lossless, so it also removes the double lossy encode (JPEG then x264) that softens thin Devanagari strokes.
3. **Use Kaggle's T4 for both WebGL rasterisation and NVENC.** Run Chrome with `--use-gl=egl` or ANGLE on the real GPU instead of SwiftShader, and encode with h264_nvenc. Confirm that the Kaggle image's ffmpeg has NVENC.
4. **Keep GSAP deterministic.** Pause the GSAP global timeline and seek it to `t` inside `OP.frame(t)` instead of letting it tick. That makes Tapri's GSAP scenes exact without beginFrame. (General GSAP practice; GSAP docs were not fetched this session.)
5. **Do not migrate engines.** Remotion means a React rewrite plus licence limits if the business grows past 3 people. Revideo and Motion Canvas would need the 26-character rig and 8 sets ported. The current engine already has the main thing they offer, frame-exact seek.

### Gaps
- No benchmark was found comparing CDP screenshot or toDataURL capture with WebCodecs on headless Linux Chrome.
- Whether headless Chromium or Chrome for Testing on Linux exposes an H.264 `VideoEncoder` was not checked.
- Whether Kaggle's preinstalled ffmpeg includes NVENC was not checked; nor P100 NVENC support under the current SDK.
- GSAP licence and seek docs were not fetched. GSAP was made free in 2025 per general knowledge; not verified this session.
- The Remotion pricing page (remotion.dev) was blocked by the session network allowlist, so prices were not captured.

---

## 5. Automated visual QA: blank frames, text overflow, safe-zone violations, caption/voice desync, flicker, vision-model scene checks

### Takeaway
A cheap, deterministic QA layer is available today on CPU:
- **ffmpeg `blackdetect`** for blank and black frames.
- **ffmpeg `freezedetect`** for frozen frames and holds over about 6 s.
- **ffmpeg `signalstats` (YAVG/TOUT per frame)** for flicker and flash, with thresholds still to be designed.
- **Instrumented `fillText`/`measureText` in the canvas engine** for text overflow and safe-zone checks. Exact, because the engine knows every text box.
- **Word-timing comparison against the final mix**, using the existing faster-whisper, for caption-to-voice drift.

For semantic checks ("can you follow the frame?", "does a silhouette read as a cat?", "deity face drawn?"), two vision-model routes:
- Qwen2.5-VL-7B AWQ on a Kaggle T4 in fp16 (INT4 weights about 1.65 GB; vLLM supports video input with frame and pixel budgets).
- The Gemini API with the owner's existing key. It may incur paid usage beyond the free tier, so confirm with the owner.

### Cited Findings
- ffmpeg filters:
  - `blackdetect` detects intervals that are almost completely black; a typical starting setting is `blackdetect=d=0.5:pic_th=0.98:pix_th=0.10`.
  - `freezedetect` compares the mean absolute frame difference with a noise floor and emits `lavfi.freezedetect.freeze_start/duration/end` metadata, for example `freezedetect=n=-60dB:d=0.1`.
  - `signalstats` has a `tout` (temporal outlier) statistic usable for flicker. Its exact meaning was not confirmed in FFmpeg's own docs.
  - Sources: [FFmpeg blackdetect docs](https://ayosec.github.io/ffmpeg-filters-docs/7.1/Filters/Video/blackdetect.html); [FFmpeg freezedetect docs](https://ayosec.github.io/ffmpeg-filters-docs/5.1/Filters/Video/freezedetect.html); [FFmpeg trac #7875](https://trac.ffmpeg.org/ticket/7875); [ffmpeg-all](https://www.ffmpeg.org/ffmpeg-all.html)
- Qwen2.5-VL:
  - AWQ builds exist for 3B, 7B and 72B; 7B weights are about 6.59 GB in BF16 and about 1.65 GB in INT4 (weights only) — [Qwen2.5-VL README mirror](https://huggingface.co/unsloth/Qwen2.5-VL-7B-Instruct/blame/main/README.md)
  - vLLM video input uses `process_vision_info(..., return_video_kwargs=True)` with `nframes`, `fps` and `total_pixels` per video. The vLLM recipe lists an `awq` variant, and video must be enabled via `--limit-mm-per-prompt` — [vLLM forum](https://discuss.vllm.ai/t/qwen-2-5-vl-for-videos/1460); [vLLM recipe](https://recipes.vllm.ai/Qwen/Qwen2.5-VL-7B-Instruct.md)
- T4: use fp16 (`--dtype=half` in vLLM) and SDPA instead of FlashAttention-2 — [runaihome FA2 blog](https://runaihome.com/blog/flashattention-only-supports-ampere-gpus-fix-2026/); [bf16 on T4](https://earino.github.io/applied-deep-learning/site/blog/05_bf16_on_t4.html)

### Inferences
**Proposed gate set**, added to the existing `final_gates.py` and retention gate. Most of it runs on CPU in seconds or minutes per Short.
1. **Black and blank frames:** `blackdetect` on the MP4. Also a near-uniform frame check (low luma variance via `signalstats` YDIF/YAVG) to catch the grey or white flash washouts recorded in `render-qa-standard.md`.
2. **Frozen and static holds:** `freezedetect=n=-50dB:d=6` flags the "9–12 s holds where nothing changes" bug class. Tune the noise floor so slow drift still counts as motion.
3. **Flicker and flash:** compute per-frame YAVG and fail on |ΔYAVG| above a threshold across consecutive frames, or on more than 3 flashes per second (the WCAG/Harding-style three-flash idea; not sourced here). This catches the `c += uFlash` grade bug.
4. **Text overflow and safe zone (exact):** wrap `ctx.fillText` in capture mode to log each text draw's bounding box from `measureText` (actualBoundingBox metrics) along with the canvas transform.
   - Fail if any caption or HUD box leaves the 9:16 safe box from section 3, overlaps another text box, or overlaps a character's bounding box.
   - Fail if a card stays on screen longer than N seconds. That catches the Hindi source card stuck for 6 minutes.
   - This beats OCR because it is exact and costs nothing.
5. **Caption and voice sync:** run faster-whisper (CPU int8, already in use) with word timestamps on the final `mix.wav`. Compare with the caption cue times; fail on median drift over 80 ms or any word over 250 ms. Also flag captions for words never spoken.
6. **Deity-face rule (heuristic):** in capture mode, log every draw of a character with `divine: true` together with its face mode. Fail if a divine character is drawn with face features. This is a code-level assertion, cheaper and more reliable than a vision model.
7. **Vision-model pass (semantic):** sample frames at 1 s, tile them into 3×3 contact sheets with timestamps (`qa_tile.sh` already exists), and ask a vision model fixed yes/no questions per tile: subject in frame? text readable? any frame confusing? silhouette reads as human? any deity face drawn? any blown-out glow?
   - Kaggle route: Qwen2.5-VL-7B-AWQ, fp16, a few hundred tiles per session. Apache-2.0 per the Qwen licence (not checked this session).
   - Gemini route: needs owner approval if usage is billable.
   - Use it as a triage aid for the human 1 s review, not a replacement. The memory notes already show the Gemini Hindi review swings by ±1 between runs; use majority-of-3.

**Overall ranked upgrade list (synthesis across all five questions)**

| Rank | Upgrade | Benefit | Effort | Hardware | Licence and cost |
|---|---|---|---|---|---|
| 1 | Canvas text-box instrumentation: safe-zone, overflow and stuck-card gate (9:16 box x 65–888, y 288–1248) | Prevents UI-covered captions and past bug classes | Low (about 0.5–1 day) | CPU | Own code, free |
| 2 | ffmpeg gates: blackdetect, freezedetect (6 s holds), YAVG flash/flicker | Catches blank, grey-flash and long-hold bugs automatically | Low | CPU | ffmpeg (LGPL/GPL), free |
| 3 | Word-level (not per-character) kinetic Hindi captions, fit-to-box, fonts preloaded, no letterSpacing | Fixes conjunct breakage; cleaner premium typography | Low–medium | CPU | Free |
| 4 | Viseme lip sync: Rhubarb (English) or Devanagari akshara-to-viseme from existing word timings (Hindi), RMS-scaled | Visibly more premium characters | Medium (1–2 days) | CPU | Rhubarb MIT |
| 5 | Render speed: parallel chunk workers on CPU, lossless raw frames, NVENC plus real-GPU GL on Kaggle | Several times faster, sharper text | Medium | CPU and Kaggle T4 | Free |
| 6 | Caption and voice drift gate with faster-whisper word timestamps on the final mix | Catches desync | Low | CPU | MIT (faster-whisper; not checked here) |
| 7 | Procedural secondary motion (springs on cloth, hair, tails; breathing; saccades) | Smoother "shadow-play smooth" feel the owner praised | Medium | CPU | Own code |
| 8 | Style-LoRA or IP-Adapter background plates (FLUX.1 schnell, Lumina-2, or SDXL plus kohya LoRA in fp16 with no_half_vae) for missing sets, then Depth Anything V2 **Small** for 2.5D parallax | Richer, more varied worlds at no draw cost | Medium–high | Kaggle T4 (1–3 GPU-h per set batch, estimated) | Apache-2.0 (schnell, Lumina, DA-V2-S, IP-Adapter); SD3.5 free under $1M |
| 9 | Vision-model triage on 1 s contact sheets (Qwen2.5-VL-7B-AWQ on Kaggle, or Gemini if approved) | Lightens human QA load | Medium | Kaggle T4, or API | Qwen open weights; Gemini possibly paid |
| 10 | Generated elemental loops and transitions (fire, smoke, water, clouds) with Wan2.1-T2V/VACE-1.3B 480p or LTX 2B distilled, composited as overlay layers; no figures | Premium texture in key beats | High; slow on T4 | Kaggle T4 (minutes per 5 s clip, not measured) | Wan Apache-2.0; LTX free under $10M revenue |
| 11 | Engine migration (Remotion, Revideo, Motion Canvas) | Not recommended | High | n/a | Remotion free for at most 3 employees; Revideo and Motion Canvas MIT |

**Do not use:** HunyuanVideo, FramePack and any other Hunyuan-licensed model (UK excluded); FLUX.1 [dev] without the paid licence; Depth Anything V2 Base, Large or Giant (non-commercial); IP-Adapter FaceID (research-only); CogVideoX-5B without registration; SkyReels-V2 (custom licence, review first). Rive is usable at runtime, but exports cost $9/month or more, which is a paid tool and needs owner approval.

### Gaps
- No open-source tool was found that bundles these QA checks for programmatic video. The gate design above is an inference built from ffmpeg primitives.
- No validated flicker metric or threshold was found in ffmpeg docs; it needs tuning on known-bad renders (the Indrajit flash bug would make a good test case).
- No T4 throughput figure was found for Qwen2.5-VL-7B-AWQ under vLLM. The Qwen2.5-VL licence and the Gemini API free-tier limits were not checked this session.
- No source was found that measures whether vision-model QA catches the specific "can't follow the frame" defects the owner reported.
