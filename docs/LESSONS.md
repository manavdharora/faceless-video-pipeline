# What went wrong, and what we do now

**Opening**
- A still first frame loses about half the viewers. Move the whole picture from frame 0, and start speaking at 0.0 seconds.
- Put the famous name or the question first. The same video did better when it opened with the name.
- Shorts of 35 to 40 seconds held about 75% of their length; 52 to 74 seconds held about 55%.

**Voice**
- People forgive simple drawings before a bad voice. Ours improved most when we moved to a good ElevenLabs voice.
- Scores measure how natural a voice is, not whether it suits you. They ranked our favourite last. Choose by ear.
- Free voices drift between takes: compare every take with one reference (`speaker_sim.py`).
- Slowing a recording down wrecks it. Get the pace right when recording.
- Names get swallowed. Check them with `rushed_words.py` and record again.
- Write numbers as words.

**Hindi**
- Don't translate. Yes/no questions start with "क्या". Keep the small joining words.
- Never split Hindi letter by letter in animated text; the letters break. Split by word.
- Many viewers read Latin-letter Hinglish captions faster.

**Picture**
- Looking every 2 seconds missed real faults. Every second found them.
- Check for: captions over faces, cards that never leave, bright glow hiding faces, heads cut off, anything still for more than 6 seconds.
- Too many glows, stamps, neon and floating dust make a video look machine-made.

**Sound**
- Put the loudest point of an effect on the action, not its start.
- Keep effects well below speech. One or two whooshes in 30 seconds is enough.
- Don't change a channel's music casually. Viewers and owners notice.

**Machine**
- One heavy job at a time.
- Render in pieces, and check the first before the rest.
- When joining pieces, compare frame counts. Ours once came out 84 frames too long, which would have put the voice 3 seconds out.
- Kaggle allows 2 GPU jobs at once and can queue for hours. Don't delete a queued job: you lose your place. Its staff say work unrelated to data science may be stopped, so we don't render video there.

**Platforms**
- A Short over 60 seconds with a claimed song is blocked on YouTube.
- Views don't become followers by themselves. Give a reason: the next episode, a series, a checklist.
- Too many automatic Instagram lookups got our API access blocked.

The full history is in each episode's `STATUS.md`, in `claude/memory/` and in the handbook PDF. Those files use the original channels' names, paths and Windows PC, so follow this guide where they disagree.
