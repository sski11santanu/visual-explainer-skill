---
name: visual-explainer
description: Transcribe narration audio (clean Roman script for Hindi/Hinglish) and generate 60 FPS 1080x480 2-line transparent VP9 Alpha WebM subtitle overlay videos (v1.0) using precision island-locked syllable-nucleus word alignment (scripts/transcribe_align.py) and deterministic Chromium + FFmpeg rendering (scripts/render_subtitles.py) with #38BDF8 color highlight + glowing underline and no word zoom.
---
# Visual Explainer Skill (v1.0 — Audio Transcription & Transparent Subtitles)

## Versioning Rule
- Current version: **v1.0** (overhauled to focus exclusively on audio transcription and transparent subtitle video generation).
- Subsequent upgrades increment by **+0.01** (`v1.01`, `v1.02`, ...).

## Workflow

### 1. Audio Transcription & Approval Gate
- Inspect the input narration audio (`ffprobe`) and transcribe it accurately.
- **Language / Script:** For Hindi or Hinglish narration, always transcribe/transliterate into clean, readable **Roman script** (never Devanagari).
- Present the transcript to the user first so they can confirm or correct any wording before rendering the subtitles video (unless the user explicitly asks to render directly without review).

### 2. Precision Word-Level Alignment (`scripts/transcribe_align.py`)
- **NEVER** use naive global single-pass CDF across a full audio track (causes ±300–1000ms drift).
- **ALWAYS** resample the narration to 16 kHz mono WAV and run `scripts/transcribe_align.py`:
  1. 300–3400 Hz 4th-order Butterworth speech-band bandpass filter.
  2. `5ms` (`200 Hz`) RMS vocal envelope and exact acoustic speech-island detection.
  3. 1-to-1 clause-to-island locking (zero cumulative drift across the narration).
  4. Phonetic syllable weighting + local vocal-energy CDF + local energy-valley snapping (`±50ms`) so every word highlight fires precisely when spoken.

### 3. Transparent Subtitles Video Generation (`scripts/render_subtitles.py`)
- **Dimensions & Placement:** `1080×480` (25% of a `1080×1920` vertical canvas height), centered vertically and horizontally inside the overlay frame so placing it flush along the top edge of a main video positions subtitles cleanly in the top 20% zone.
- **Format & Encoding:** **60 FPS**, **VP9 with Alpha** (`yuva420p`, `ALPHA_MODE=1` / `-metadata:s:v:0 alpha_mode=1`), **silent (`-an`)**.
- **Typography & Highlight Style:**
  - **2 balanced rows/lines** displayed at a time (6–8 words or natural sentence breaks split into two balanced lines).
  - Crisp bold sans-serif white text (`#F8FAFC`) with subtle dark drop shadow for readability over any background.
  - Active spoken word highlighted via **`#38BDF8` color change + glowing rounded underline**.
  - **NO word zoom-in / scale** on highlight.
- **Deterministic Rendering:** Uses Headless Chromium CDP (`omitBackground: true`) with unique-state frame caching piped directly to FFmpeg `libvpx-vp9`. Never use AI video generation tools.

## Deliverable
- **Transparent Subtitles Video (`1080×480`, 60 FPS VP9 Alpha WebM, `yuva420p`, `ALPHA_MODE=1`, silent).**
