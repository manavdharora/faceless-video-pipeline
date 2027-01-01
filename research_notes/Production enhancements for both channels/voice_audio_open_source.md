# Free / open-source voice, TTS and audio post options for a Hindi/English/Hinglish narration pipeline (researched 12 Dec 2026)

Context read first: `faceless-shorts/research/voice-emulation-2026-12-10/README.md`. Current narrator = VoxCPM2 voice design (text-described voice, 48 kHz), polished with denoise 0.85 + tone EQ; previous = svara-tts (SNAC 24 kHz, top band stops ~12-13 kHz). Known pain points from that log: every voice reads too fast (6.0-7.5 vs target 5.4 syl/s); rubberband time-stretch wrecks takes (UTMOS 3.6 -> 1.9); single-word stretch also costs too much; with prompt_wav + prompt_text VoxCPM2 reads the parenthesised style text aloud; ClearerVoice MossFormer2_SR_48K overshoots the top band and lowered UTMOS slightly; MossFormer2_SE_48K had no audible effect; Resemble Enhance pip install failed on Kaggle; Indic Parler-TTS blocked by HF gating (401). Best voice so far: Q (b5_s3) VOICE QA PASS (UTMOS 3.54, IndicMOS 3.53); M (b6_s3) IndicMOS 3.92 but UTMOS 3.49.

Method note: research used WebSearch plus WebFetch of Hugging Face model cards. arxiv.org, support.google.com and sonexlabs.com could not be fetched from this session (blocked hosts), so arXiv and YouTube-help claims below come from search-result summaries of those pages and should be re-checked when those hosts are allowed. Many "2026 best TTS" pages are vendor/aggregator blogs; they are flagged as such.

## 1. Which TTS models could beat VoxCPM2 voice design for Hindi / Hinglish narration (licence, Hindi quality, hardware, controls)?

### Takeaway
No open model has an independent, like-for-like Hindi benchmark against VoxCPM2, so nothing is a proven upgrade. Commercially-licensed models with real Hindi training worth a blind A/B against voice Q/M are: Indic Parler-TTS (Apache 2.0, gated, best documented description/emotion control for Hindi), Chatterbox Multilingual V3 + its dedicated Hindi finetune (MIT, emotion-exaggeration knob, but watermark and cloning-oriented), IndicF5 (MIT tag but gated, cloning-only, 24 kHz, lowest reported Hindi CER) and Veena (Apache 2.0, Hindi/English/code-mixed, 4 fixed voices, 24 kHz SNAC like svara). Most famous 2025-26 models (CosyVoice 3, IndexTTS2, VibeVoice, Fish/OpenAudio S1, Qwen3-TTS, OmniVoice) either lack Hindi or carry non-commercial terms; none should replace VoxCPM2.

### Cited Findings

**Current model (baseline)**
- VoxCPM2: 2B params, ~8 GB VRAM, RTF ~0.30 on RTX 4090 (~0.13 with Nano-vLLM), 48 kHz output, Apache-2.0 (commercial use OK); voice design via a parenthesised description at the start of text; style control by natural-language instructions in parentheses; no discrete speed/emotion tags; results vary between runs (generate 1-3 times); quality varies by language with training data; long/highly expressive inputs can be unstable — [VoxCPM2 model card](https://huggingface.co/openbmb/VoxCPM2)
- Hindi is one of VoxCPM2's 30 languages; a "MiniMax-Multilingual-Test" table in the GitHub repo includes Hindi, but the HF card does not reproduce Hindi numbers — [VoxCPM2 model card](https://huggingface.co/openbmb/VoxCPM2); [VoxCPM docs](https://voxcpm.readthedocs.io/en/latest/models/voxcpm2.html)

**Indic Parler-TTS (AI4Bharat)**
- Licence Apache 2.0 ("permissively licensed"), but gated on HF (accept conditions + share HF info). 0.9B params (F32). 21 languages incl. Hindi, English, Sanskrit, Urdu. Hindi named speakers Rohit, Divya (recommended), Aman, Rani. Description controls: background noise, reverberation, expressivity, pitch, speaking rate, voice quality; emotions Command, Anger, Narration, Conversation, Disgust, Fear, Happy, Neutral, Proper Noun, News, Sad, Surprise (officially supported in 10 languages). Hindi native-speaker score 83.43 ± 1.53 % (pretrained) / 84.79 ± 2.09 % (finetuned). Card now recommends a newer "Indic-Speak" — [Indic Parler-TTS card](https://huggingface.co/ai4bharat/indic-parler-tts)
- Licence reported inconsistently elsewhere (aggregator says Apache 2.0 but "contact AI4Bharat to confirm commercial use"; India AI portal lists MIT) — [dev.co listing](https://dev.co/ai/llms/indic-parler-tts); [AIKosh listing](https://aikosh.indiaai.gov.in/home/models/details/ai4bharat_indic_parler_tts_text_to_speech_model.html)
- parler-tts library last commit Dec 2024 (third-party summary) — [search summary of a 2026 Hindi TTS guide; page not fetchable] (sonexlabs.com, unverified)

**IndicF5 (AI4Bharat)**
- HF tag "License: mit", repo gated; 11 Indian languages incl. Hindi; 24 kHz; ~1,417 h training (Rasa, IndicTTS, LIMMITS, IndicVoices-R); no evaluation numbers on card; reference-audio cloning model with usage term "only clone voices for which you have explicit permission"; card says "Indic-Speak is now available. It supports 22 Indian languages... We recommend using Indic-Speak" — [IndicF5 card](https://huggingface.co/ai4bharat/IndicF5)
- 0.4B params; updated Oct 6 — [AI4Bharat HF org page](https://huggingface.co/ai4bharat)
- Licence conflict: a Hinglish project built on IndicF5 lists the weights as "attribution required, commercial use restricted"; a HF discussion asking whether commercial use is allowed is unanswered in search snippets — [harrrshall/hinglish-tts](https://github.com/harrrshall/hinglish-tts); [IndicF5 discussion #3](https://huggingface.co/ai4bharat/IndicF5/discussions/3)
- Self-reported Hindi CER on FLORES-200 sentences (from a third-party tiny-model card, author's own numbers): IndicF5 1.02 %, a 22.5M-param tiny Hindi model 1.6 %, Indic Parler-TTS 2.23 % — [indic-tiny-tts-hindi card](https://huggingface.co/sulabhkatiyar/indic-tiny-tts-hindi)
- UTMOS rated IndicF5 outputs (3.2-3.8) higher than real native Hindi speakers (1.7-2.4) in a Hinglish TTS write-up, i.e. UTMOS is unreliable for Hindi — [How I built an open-source Hinglish TTS](https://harrrshall.github.io/hinglish-tts/)

**Indic-Speak (successor)**
- Referenced on both AI4Bharat cards as 22-language and better than IndicF5, but no model of that name appears on the AI4Bharat HF org page; IndicVoices-R paper promised a 22-language TTS model release — [AI4Bharat HF org](https://huggingface.co/ai4bharat); [IndicVoices-R paper](https://arxiv.org/html/2409.05356v2)

**Chatterbox Multilingual (Resemble AI)**
- MIT licence; 0.5B Llama backbone; 23 languages incl. Hindi; V3 claims better speaker similarity, fewer hallucinations, more natural speech; dedicated Hindi finetune repo ResembleAI/Chatterbox-Multilingual-hi; controls exaggeration (default 0.5) and cfg (default 0.5), expressive = cfg ~0.3 + exaggeration >= 0.7; higher exaggeration speeds speech up; if reference language differs from language tag set cfg 0; every output carries an imperceptible Perth watermark; no numeric benchmarks, only a Podonos preference claim vs ElevenLabs; trained on 0.5M h — [Chatterbox model card](https://huggingface.co/ResembleAI/chatterbox)

**Veena (Maya Research)**
- Apache 2.0 on card (header also shows "proprietary"; training data proprietary). Hindi, English and code-mixed. 24 kHz SNAC codec. Llama-based AR, "3B" (safetensors metadata says 4B, BF16). Four voices: kavya, agastya, maitri, vinaya. Self-reported MOS 4.2, speaker sim 92 %, intelligibility 98 %, RTF 0.05; no CER. Only speaker + temperature/top_p control; emotion/prosody tokens listed as future work; max 2048 tokens; GPU needed (example uses 4-bit NF4) — [Veena card](https://huggingface.co/maya-research/veena-tts)

**Kokoro-82M**
- Apache-2.0, Hindi added in v1.0, no cloning — [search summary](https://amitpandeytiktok.github.io/awesome-free-compute-2026/audio.html)
- Hindi voices hf_alpha, hf_beta (female), hm_omega, hm_psi (male); a community grade table rates hf_alpha and hm_omega "C" overall (weak evidence); Hindi G2P via espeak-ng — [Featherless docs](https://featherless.ai/docs/audio-speech-model-kokoro); [Replicate readme](https://replicate.com/jaaari/kokoro-82m/readme)
- Goonj-1-82M is a Kokoro finetune for Hindi, Indian English and Hinglish with 15 voicepacks — [goonj-1-82M](https://huggingface.co/BH-Builds/goonj-1-82M)

**Models without usable Hindi and/or with blocking licences**
- CosyVoice 3: zh, en, ja, ko, de, es, fr, it, ru + 18 Chinese dialects (no Hindi); weights Apache-2.0 — [AssemblyAI 2026 list](https://www.assemblyai.com/blog/free-open-source-text-to-speech); [audio.cpp GGUF listing](https://huggingface.co/audio-cpp/audio.cpp-gguf)
- IndexTTS2: Chinese + English; custom bilibili licence (separate licence needed above 100M MAU or RMB 1bn revenue); one comparison claims Apache 2.0, contradicted by others — [audio.cpp GGUF listing](https://huggingface.co/audio-cpp/audio.cpp-gguf); [quantacloud comparison](https://quantacloud.net/guides/open-source-tts-models)
- VibeVoice (Microsoft): 1.5B English + Chinese; Realtime 0.5B has experimental voices in 9 unnamed languages; MIT code/weights but cards limit to research and Microsoft "does not recommend commercial use" — [AssemblyAI 2026 list](https://www.assemblyai.com/blog/free-open-source-text-to-speech)
- Higgs Audio v2: weights reportedly under a community licence derived from the Llama 3 Community Licence (code Apache-2.0); another source says Apache 2.0; Hindi not listed — [micdrop.dev ranking](https://micdrop.dev/blog/top-open-source-text-to-speech-models); [quantacloud comparison](https://quantacloud.net/guides/open-source-tts-models)
- Fish-Speech / OpenAudio S1-mini (0.5B): Fish Audio licence — "any commercial use of the Materials requires a separate license"; listed languages en, zh, ja, de, fr, es (Hindi not confirmed) — [Fish Audio licence mirror](https://huggingface.co/LautaroTT/s2-pro/blob/main/LICENSE.md); [OpenAudio S1 card mirror](https://huggingface.co/cocktailpeanut/oa)
- Qwen3-TTS: Apache-2.0, ~10 languages, Hindi not named in any listing found — [cartesia licence comparison](https://www.cartesia.ai/learn/open-source-tts); [aipotluck entry](https://www.aipotluck.org/product/qwen-tts)
- OmniVoice (k2-fsa): Hindi listed (base model claims 600+ languages) but weights reported CC-BY-NC (code Apache 2.0); Hindi finetune "Rynsan" cannot override base NC terms — [openspeech.dev OmniVoice](https://www.openspeech.dev/models/omnivoice); [cekura licence-checked list](https://www.cekura.ai/blogs/open-source-tts)

**Hindi evaluation landscape**
- No independent benchmark compares open Hindi TTS models on the same sentences/hardware (stated by a 2026 guide, via search summary) — sonexlabs.com guide (not fetchable; unverified)
- Vendor blog claims Sarvam Bulbul Hindi MOS 4.5 vs ElevenLabs 4.2, Google 3.9, AI4Bharat 3.7 (methodology unverifiable; Bulbul is an API, no open weights found) — [caller.digital benchmark blog](https://caller.digital/blog/indic-tts-benchmark-bulbul-elevenlabs-sarvam-google-ai4bharat-2026)
- 2026 expressive Hindi audiobook paper (open-weight pipeline, CLAP-based retrieval) reports MOS 4.00, CER 5.19 % on held-out Hindi — [ML for Audio workshop 2026 paper](https://mlforaudioworkshop.github.io/accepted_submissions_2026/CameraReadys%204-83/79/CameraReady/expressive_hindi_tts_cr.pdf)
- A 2026 arXiv paper distils IndicF5 into a compact Hindi model, evaluating CER (open Vakyansh ASR judge) and UTMOS on 50 FLEURS sentences — [arXiv 2607.18662](https://arxiv.org/pdf/2607.18662)
- "PSP" — a per-dimension accent benchmark for Indic TTS exists (2026) — [ResearchGate PSP](https://www.researchgate.net/publication/404281884_PSP_An_Interpretable_Per-Dimension_Accent_Benchmark_for_Indic_Text-to-Speech)

### Inferences
- Ranked shortlist for a blind A/B against current voices Q/M (same Day 7 lines, same polish, same QA gates):
  1. **Indic Parler-TTS (Rohit / Divya)** — Hindi-native training, description controls for pitch/rate/expressivity and a "Narration" emotion map directly onto the "slower, more pitch movement" brief, and description-based voices avoid cloning. Blocker is only the HF gate (owner must accept terms + add HF token as a Kaggle secret). 0.9B easily fits a T4. Weakness: output sample rate not stated on card (parler-tts uses DAC 44.1 kHz in the original project; verify), and Hindi native score ~84 % means it is not flawless.
  2. **Chatterbox Multilingual-hi (V3)** — MIT, 0.5B (fits T4), exaggeration knob for expressiveness. But it is zero-shot cloning: it needs a reference clip; the pipeline's own VoxCPM2-designed clips (ref_d5_s2 etc.) are owner-created, so they are a legitimate reference that keeps the "no real person cloned" rule. Note the Perth watermark (harmless for YouTube, but disclose internally) and that exaggeration speeds speech up (bad for the existing too-fast problem).
  3. **IndicF5** — lowest self-reported Hindi CER, but licence ambiguity (MIT tag vs "commercial restricted" reports), gated, cloning-only, 24 kHz (same crispness ceiling as svara). Only worth testing with a designed reference and after the owner confirms the licence.
  4. **Veena** — Apache 2.0, built for Hindi/English code-mix (fits Tapri's Hinglish), but 24 kHz SNAC (same crispness ceiling as svara, which the owner already called "less crisp"), only 4 voices, no prosody control yet; 3-4B needs 4-bit or fp16 on T4.
  5. **Kokoro Hindi / Goonj** — tiny and CPU-fast, useful only as a fallback/draft voice; quality graded low.
- A hybrid worth testing: generate with a Hindi-native 24 kHz model (Parler/IndicF5) for prosody, then bandwidth-extend to 48 kHz; but the log already shows SR overshoot and UTMOS loss, so it must pass the same gates.
- VoxCPM2 remains the best-known combination of 48 kHz, commercial licence and voice design; improvements may come cheaper from its own controls (multiple seeds, no style prefix when using prompt_wav, nano-vLLM for more takes per Kaggle session) than from a model switch.

### Gaps
- No Hindi WER/CER/MOS for VoxCPM2 retrieved (in GitHub benchmark tables; github not fetched).
- Indic-Speak: name, weights, licence not found on HF; may be unreleased or hosted elsewhere.
- Sarvam Bulbul open weights: none found.
- Spark-TTS, Orpheus multilingual, Dia, F5-TTS Hindi finetunes, MiniMax: not researched in depth (no evidence surfaced of Hindi support with a commercial licence); TTS Arena / Artificial Analysis leaderboards have no Hindi-specific track found.
- Indic Parler-TTS output sample rate not stated on the card.

## 2. Controllable prosody / pacing for Hindi (speed, pause, emphasis, emotion)

### Takeaway
Only Indic Parler-TTS documents Hindi-tested natural-language control of speaking rate, pitch and expressivity plus named emotions; VoxCPM2 and Chatterbox offer generic instruction / exaggeration controls with no Hindi-specific validation; Veena and IndicF5 have essentially none. Since time-stretch breaks takes, pace has to come from model-side control and assembly-side pauses.

### Cited Findings
- Indic Parler-TTS: description text controls speaking rate, pitch, expressivity, voice quality, reverb and noise; emotion prompts (incl. "Narration", "Proper Noun", "News", "Sad") officially supported in 10 languages, others not extensively tested — [Indic Parler-TTS card](https://huggingface.co/ai4bharat/indic-parler-tts)
- VoxCPM2: style via parenthesised natural-language instructions (e.g. "(slightly faster, cheerful tone)"); no discrete speed/emotion tags; results vary per run — [VoxCPM2 card](https://huggingface.co/openbmb/VoxCPM2)
- Chatterbox: exaggeration / cfg_weight; higher exaggeration speeds speech; lower cfg (~0.3) helps fast references and pacing — [Chatterbox card](https://huggingface.co/ResembleAI/chatterbox)
- Veena: emotion and prosody control tokens are "future updates" — [Veena card](https://huggingface.co/maya-research/veena-tts)
- Internal log: "slow and measured" clause in VoxCPM2 slowed delivery only ~2 %; "says the name X slowly" fixed one rushed-name line; rubberband tempo 0.88-0.97 dropped UTMOS 3.6 -> 1.9 — [project README](./faceless-shorts/research/voice-emulation-2026-12-10/README.md)

### Inferences
- For Chatterbox, keep exaggeration <= 0.5 and lower cfg to slow delivery; for Parler, put "slow pace, expressive, moderate pitch, narration" in the description; for VoxCPM2, synthesise phrase-by-phrase and insert silence in assembly (already the plan) — per-phrase generation also gives natural pitch resets.
- No open Hindi model found with SSML-style `<break>`/`<emphasis>` tags; punctuation (commas, danda, ellipses) remains the main pause lever, and the log shows commas can backfire (pause then rush).

### Gaps
- No published measurement of how well Parler's "speaking rate" descriptor actually changes Hindi syllable rate.
- No open Hindi model found with word-level emphasis control.

## 3. Speech enhancement / bandwidth extension on TTS output, and fixing installs

### Takeaway
There is no head-to-head study of these tools on TTS output; published evidence says Resemble Enhance edges AudioSR on MOS but can invent wrong formants (phoneme changes), FlowHigh produces overly smooth highs, AudioSR is slow (up to 50 steps, >200M params), and MossFormer2_SR_48K expects clean input and should follow MossFormer2_SE_48K. For VoxCPM2, which is already 48 kHz, super-resolution adds little; it is more relevant if a 24 kHz Hindi model (Parler/IndicF5/Veena/svara) is adopted.

### Cited Findings
- CogSR paper: MOS Resemble Enhance 4.05 vs AudioSR 3.75 (4 kHz -> 44.1 kHz speech); Resemble Enhance can invent incorrect formants that change a phoneme — [CogSR arXiv 2512.16304](https://arxiv.org/pdf/2512.16304)
- UniverSR: FlowHigh-style vocoder approaches score well on high-frequency distance but give overly smooth high-frequency content, hurting perceptual quality — [UniverSR arXiv 2510.00771](https://arxiv.org/pdf/2510.00771)
- LatentFlowSR: AudioSR needs up to 50 sampling steps and >200M params; FlowHigh much worse on music than speech — [LatentFlowSR arXiv 2604.09188](https://arxiv.org/html/2604.09188v1)
- MossFormer2_SR_48K: Apache-2.0 tag; trained on clean speech (open + private data); recommends running MossFormer2_SE_48K first, then SR; called via `ClearVoice(task='speech_super_resolution', model_names=['MossFormer2_SR_48K'])` — [MossFormer2_SR_48K card](https://huggingface.co/alibabasglab/MossFormer2_SR_48K)
- ClearerVoice-Studio paper describes MossFormer2 SR 48K as MossFormer2 + HiFiGAN — [ClearerVoice-Studio paper](https://arxiv.org/html/2506.19398v1)
- VoiceFixer appears only in tool listings (no TTS benchmark); Apollo is described as a music restoration tool — [ComfyUI_FL-ClearVoice](https://github.com/filliptm/ComfyUI_FL-ClearVoice); [audio.cpp audio tools](https://github.com/0xShug0/audio.cpp/blob/main/docs/audio_tools.md)
- Resemble Enhance install: failures stem from DeepSpeed; community prebuilt DeepSpeed 0.11.2 wheels exist for Py3.10/3.11 + CUDA 11.8/12.1 compiled for PyTorch 2.1.x (not 2.2+); source-build workaround `DS_BUILD_OPS=0`; no maintained fork found — [alltalk_tts DeepSpeed wheels](https://github.com/erew123/alltalk_tts/releases/tag/deepspeed); [Resemble Enhance on PyPI](https://pypi.org/project/resemble-enhance); [DeepSpeed issue 3145](https://github.com/microsoft/DeepSpeed/issues/3145)
- Internal: MossFormer2_SR_48K overshoot + UTMOS 3.40 -> 3.27; SE_48K no audible change; polish chain costs ~0.3 UTMOS on the best raw take — [project README](./faceless-shorts/research/voice-emulation-2026-12-10/README.md)

### Inferences
- Because the polish chain itself costs ~0.3 UTMOS, test "less processing" (lighter denoise, e.g. 0.3-0.5, or none on clean VoxCPM2 output) before adding more models: TTS output has no real noise, so denoisers mostly remove air/detail.
- Resemble Enhance on Kaggle: install with `pip install resemble-enhance --no-deps` and add its runtime deps manually, skipping DeepSpeed (it is only needed for training) — this is a plausible fix inferred from the DeepSpeed-centred failure reports, not verified.
- Watch for phoneme-changing artefacts in any generative enhancer; re-run read-back CER after enhancement.

### Gaps
- No study found that evaluates these enhancers specifically on clean TTS output or on Hindi.
- De-essing: no source found on open neural de-essers; ffmpeg has a `deesser` filter but its quality on TTS was not researched.

## 4. Monetisation-safe music beds and SFX (open generators and free libraries; Content ID)

### Takeaway
For generated music, ACE-Step (1.5 MIT; v1 Apache-2.0, output usable commercially) is the safest open option; YuE v1 (Apache 2.0, creators encourage monetisation) and DiffRhythm base (Apache 2.0; VAE variant carries Stability licence) are next; MusicGen weights (CC-BY-NC) and YuE2-3B (reported CC-BY-NC) are blockers; Stable Audio Open is commercial only below US$1M annual revenue and needs registration. For libraries, YouTube's own Audio Library is the only source that YouTube says won't be Content-ID claimed; Pixabay is free but some tracks are registered in Content ID by contributors.

### Cited Findings
- ACE-Step 1.5: MIT; HF card says generated output can be used commercially; project claims training on royalty-free / non-copyrighted material (a project claim, not audited) — [ACE-Step 1.5 base card](https://huggingface.co/ACE-Step/acestep-v15-base/blob/main/README.md); [AMD blog Feb 2026](https://www.amd.com/en/blogs/2026/commercial-grade-ai-music-generation-on-amd-ryzen-ai-and-radeon-ace-step-1-5.html); [ACE-Step 1.5 GitHub](https://github.com/ACE-Step/ACE-Step-1.5)
- ACE-Step v1: Apache-2.0, free for commercial use — [ComfyUI docs](https://docs.comfy.org/tutorials/audio/ace-step/ace-step-v1)
- MusicGen: weights CC BY-NC 4.0 (AudioCraft code MIT) — [creativeainews 2026](https://www.creativeainews.com/articles/best-open-source-ai-music-models-2026/); [Soundverse vs MusicGen](https://www.soundverse.ai/soundverse-vs-musicgen)
- YuE v1: Apache 2.0, creators encourage commercial use/monetisation with attribution; YuE2-3B weights reported CC BY-NC 4.0 — [creativeainews 2026](https://www.creativeainews.com/articles/best-open-source-ai-music-models-2026/); [mer.vin YuE2 news](https://mer.vin/news/yue2-3b-claims-it-beats-suno-v6-on-open-music-generation/)
- DiffRhythm: VAE variant derives from Stable Audio Open weights (Stability Community Licence); base model should not — [DiffRhythm-base discussion #2](https://huggingface.co/ASLP-lab/DiffRhythm-base/discussions/2)
- Stable Audio Open: Stability Community Licence, commercial use allowed up to US$1M annual revenue (affiliates included); above that an Enterprise licence; registration required for commercial users — [Stability AI](https://stability.ai/news-updates/stable-audio-open-research-paper); [Stable Audio Community Licence FAQ copy](https://github.com/wsxiaoys/omsi/blob/master/sources/stability.ai/stable-audio-community-license-faq/2026-10-26.md)
- YouTube Audio Library music "won't be claimed by a rights holder through the Content ID system" (YouTube help page, via search summary; page not fetchable here) — [YouTube Help: Audio Library](https://support.google.com/youtube/answer/3376882?hl=en)
- Pixabay: free, but some contributors/distributors register tracks in Content ID; Pixabay provides licence certificates to dispute claims; you cannot tell in advance which tracks are registered (third-party summaries) — [Mubert blog](https://mubert.com/blog/pixabay-music-licence-content-id-claims); [HeyGen help](https://help.heygen.com/en/articles/8986144-content-id-claims-on-youtube)
- Under a "Monetise" Content ID policy the claimant collects the video's ad revenue — [YouTube Help: Content ID claims](https://support.google.com/youtube/answer/6013276?hl=en)

### Inferences
- Priority order for beds: (1) own ACE-Step 1.5 generations (instrumental, Indian-instrument prompts) — fits a T4 per AMD/consumer-GPU positioning but VRAM not verified; (2) YouTube Audio Library; (3) Freesound CC0 SFX (no attribution needed; CC-BY requires credit); (4) Pixabay only with the licence certificate saved per track.
- AI-generated beds can still be falsely matched by Content ID if they resemble registered tracks; keep the generation prompt/seed log as provenance.

### Gaps
- Freesound CC0 and Content ID: no source retrieved this session.
- ACE-Step 1.5 VRAM / T4 speed not retrieved.
- Open SFX generators (e.g. AudioLDM2, Stable Audio Open for SFX, TangoFlux) licences not researched.

## 5. Objective QA metrics beyond UTMOS

### Takeaway
Recent benchmarks show reference-free MOS predictors are weak on modern, clean TTS: in TTSDS2 (ICLR 2026) only the distributional TTSDS score exceeded ρ > 0.5 everywhere (avg 0.67) and among MOS predictors only SQUIM MOS was good (avg 0.57); Audiobox Aesthetics correlates more weakly than claimed; a 2026 study finds predictors fall to chance on clean-TTS pairwise preference, with UTMOS still the strongest single predictor where artefacts exist and DNSMOS/NISQA trailing; Distill-MOS sits near SCOREQ and above UTMOS/DNSMOS/NISQA in UrgentMOS preference tables. UTMOS also rates Hindi TTS above native Hindi humans, so no metric replaces blind listening for Hindi.

### Cited Findings
- TTSDS2: only TTSDS correlates ρ > 0.5 in all cases (avg 0.67 across 16 open metrics); among MOS predictors only SQUIM MOS performs well (avg 0.57); Audiobox Aesthetics correlates more weakly than earlier reported; out of domain SQUIM improves (ρ = 0.67) — [TTSDS2, ICLR 2026](https://proceedings.iclr.cc/paper_files/paper/2026/file/31888563b194f9bb33ce1aebc7e1551c-Paper-Conference.pdf)
- Codec study (45 metrics, clean speech): neural metrics SCOREQ and UTMOS had the highest Pearson correlation; non-intrusive metrics saturate at high quality — [ResearchGate codec metric study](https://www.researchgate.net/publication/395969272_Assessing_speech_quality_metrics_for_evaluation_of_neural_audio_codecs_under_clean_speech_conditions)
- "Limits of reference-free speech quality metrics on modern TTS" (2026): predictors that win on codec distortion fall to chance on clean TTS; UTMOS strongest single predictor on the most artefact-rich corpus, DNSMOS and NISQA trailing (search summary; arXiv not fetchable here) — [arXiv 2609.13150](https://arxiv.org/pdf/2609.13150)
- UrgentMOS: Distill-MOS near SCOREQ and above UTMOS, DNSMOS, NISQA-MOS in preference accuracy on several test sets — [UrgentMOS arXiv 2601.18438](https://arxiv.org/pdf/2601.18438)
- UTMOS scored IndicF5 Hindi output 3.2-3.8 vs native human Hindi 1.7-2.4 — [Hinglish TTS write-up](https://harrrshall.github.io/hinglish-tts/)

### Inferences
- Add SCOREQ (or Distill-MOS) and SQUIM MOS (torchaudio) alongside UTMOS/IndicMOS; add a crispness proxy the 16 kHz MOS models cannot see (energy above 8 kHz / spectral rolloff, which tools/voice_style.py "bandwidth" already measures). Keep read-back CER and the owner's blind A/B as the deciding gates.
- Treat the UTMOS floor (3.5) as a regression alarm, not a ranking tool across different models: it penalises 48 kHz VoxCPM2 polish and over-rewards some Hindi TTS.

### Gaps
- No metric validated on Hindi listener preference found; no 48 kHz-native MOS predictor comparison found.
- Loudness: −14 LUFS is widely cited as YouTube's normalisation target but not confirmed as an official YouTube spec; two-pass ffmpeg `loudnorm` with `linear=true` is the recommended method — [Frame.io loudness for YouTube](https://workflow.frame.io/guide/loudness-for-youtube); [DEV two-pass loudnorm](https://dev.to/masonwritescode/two-pass-loudness-normalization-with-ffmpeg-loudnorm-the-right-way-1nm3)
