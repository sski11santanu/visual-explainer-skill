# Visual Explainer

Turn narration audio (and an optional script or custom images) into crisp **60 FPS animated visual explainer videos** using a deterministic HTML/CSS/SVG, Headless Chromium, and FFmpeg pipeline—no AI video generation models required.

Works in both **Gemini chat** and local agent harnesses such as **Antigravity** (Windows, macOS, Linux).

## Features

- **Audio-First 60 FPS Rendering:** Preserves your original narration untouched and renders frame-accurate visuals at 60 FPS.
- **Centered Word-Synced Kinetic Captions:** Highlights the exact spoken word in real time using color + magnification (`3-5` words per chunk) with generous inter-word spacing so enlarged words never overlap neighbors.
- **Roman Hindi Support:** Transcribes or transliterates Hindi/Hinglish speech into clean, readable Roman script (never Devanagari).
- **Optional Custom User Images:** Prompts during Storyboard Approval if you want to upload custom photos, creator portraits, or logos—seamlessly framed with native aspect ratios, accent rings, and subtle motion.
- **High-Detail Multi-Layer Objects & Complex Motion:** 5+ layer vector illustrations, 3-plane parallax depth, dual-layer glowing connectors with streaming data packets, virtual camera choreography, built-in `autoFitSvgText()` overflow protection, and a dedicated standalone 3-platform CTA outro scene (Facebook Like, Instagram Follow, YouTube Subscribe).
- **18-Sound Procedural SFX Engine:** Synthesizes 18 distinct motion-graphic sounds (`whoosh`, `swoosh`, `air_swipe`, `zoom_in`, `zoom_out`, `pop`, `bloop`, `tick`, `ratchet`, `click`, `switch`, `thud`, `bass_drop`, `glitch`, `chime`, `spark`, `shimmer`, `rise`) with soft limiting and beat-synced density.
- **Dual Modes (Gemini Chat + Local PC):** Supports `faster-whisper` millisecond alignment, offline VAD alignment, and Chat Audio-Attachment Mode.
- **Storyboard Approval Gate:** Always presents the Roman transcript, scene-by-scene visual plan, and optional custom-image prompt before rendering.

## Local Setup (Antigravity / PC)

Ensure **FFmpeg** and **Google Chrome / Chromium / Edge** are installed, then run:

```bash
pip install -r requirements.txt
python3 scripts/check_env.py
```

## Skill Structure

| File | Purpose |
| :--- | :--- |
| `SKILL.md` | Core workflow, storyboard gate, custom-image prompt, and rendering rules |
| `README.md` | Overview and local PC / Antigravity setup instructions |
| `requirements.txt` | Python dependencies for local setup |
| `assets/engine_template.html` | Deterministic `renderAtTime(ms)` HTML/CSS/SVG harness, anti-overlap caption engine, custom image classes, and `autoFitSvgText()` |
| `references/design-system.md` | Brand palette, typography, centered safe-zone specs, custom image framing, and anti-overflow rules |
| `references/animation-library.md` | 5+ layer vector craft, multi-plane motion choreography, and standalone 3-platform CTA outro spec |
| `scripts/check_env.py` | Cross-platform preflight checker (FFmpeg, Chrome/Edge, Python libs) |
| `scripts/transcribe_align.py` | `faster-whisper` transcription + zero-internet offline VAD word aligner |
| `scripts/generate_sfx.py` | 18-sound procedural SFX synthesizer and FFmpeg narration mixer |
| `scripts/render_video.py` | Fast multi-worker Headless Chromium (CDP) to 60 FPS MP4 renderer |
