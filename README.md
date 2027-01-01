# Visual Explainer (v1.0 — Audio Transcription & Transparent Subtitles)

Transcribe narration audio and generate frame-accurate **60 FPS `1080×480` transparent VP9 Alpha WebM subtitle overlay videos** using a deterministic Python + Headless Chromium + FFmpeg pipeline.

## Features
- **Roman Hindi / Hinglish Transcription:** Clean, readable Roman script (never Devanagari).
- **Precision Word Aligner (`scripts/transcribe_align.py`):** 300–3400 Hz Butterworth speech-band bandpass, 5ms RMS vocal envelope, exact acoustic speech-island locking (zero cumulative drift), phonetic syllable weighting, and `±50ms` energy-valley snapping.
- **Studio Transparent Subtitles (`scripts/render_subtitles.py`):**
  - `1080×480` (`25%` of `1920px` height for flush top-edge placement in the top 20% zone)
  - `60 FPS`, silent **VP9 Alpha WebM** (`yuva420p`, `ALPHA_MODE=1`)
  - **2 balanced lines** at a time
  - Active word highlight via **`#38BDF8` color change + glowing rounded underline** (no word zoom)

## Setup
1. Ensure **FFmpeg** (`ffmpeg`, `ffprobe`) and **Chrome / Chromium / Edge** are installed.
2. Install Python dependencies:
   ```bash
   pip install -r requirements.txt
   ```
3. Verify environment:
   ```bash
   python3 scripts/check_env.py
   ```

## Skill Structure

| File | Purpose |
| :--- | :--- |
| `SKILL.md` | Core transcription, alignment, and transparent subtitle rendering rules |
| `README.md` | Overview and setup instructions |
| `requirements.txt` | Python dependencies (`websockets`, `numpy`, `scipy`, `faster-whisper`) |
| `scripts/transcribe_align.py` | Precision island-locked syllable-nucleus word aligner |
| `scripts/render_subtitles.py` | Unique-state cached Chromium CDP → 60 FPS `1080×480` VP9 Alpha WebM subtitle renderer |
| `scripts/check_env.py` | Preflight checker for FFmpeg, browser, and Python audio/CDP libraries |
