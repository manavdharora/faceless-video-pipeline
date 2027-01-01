---
name: automation-goal
description: "Long-term goal for the Shorts channels: automate every step from research to generation; QA must be automatic gates, not ears"
metadata:
  node_type: memory
  type: project
  originSessionId: b9fd3723-75f6-479b-ac93-0b83cc93489f
  modified: 2026-11-17T14:21:12.086Z
---

The user's long-term goal (stated 2026-11-17) is to automate ALL steps for the channels (Itihas Untold, Tech ki Tapri): research -> script -> voice -> visuals -> render -> (posting), with the user only reviewing.

**Why:** daily cadence (1 Itihas Short/day in Hindi + English, Tapri reels) is not sustainable by hand; the user flagged Hindi narration that "seems off" and wants proper QA that judges naturalness.

**How to apply:** every quality check must be an automatic gate with thresholds and a fallback action (re-pick take, re-render line, flag for review), never "listen and decide". Build tools so they run unattended (cached ASR, deterministic picks, reports in data/*.json). Narration QA tool: itihas-d01-jatayu/tools/voice_qa.py (readback CER, speed edits, pitch re-synthesis, pace spread, pause pattern, melody). An automatic naturalness score (UTMOS via torch.hub tarepan/SpeechMOS, or DNSMOS ONNX) was proposed; the torch.hub load was blocked by the permission classifier on 2026-11-17 pending the user's approval. Related: [[faceless-shorts-setup]], [[tech-ki-tapri]].
