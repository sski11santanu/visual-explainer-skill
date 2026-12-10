# Visual Explainer

Turn narration audio (and an optional script) into crisp **60 FPS animated visual explainer videos** using a deterministic HTML/CSS/SVG, Headless Chromium, and FFmpeg pipeline—no AI video generation models required.

Works in both **Gemini chat** and local agent harnesses such as **Antigravity** (Windows, macOS, Linux).

## Features

- **Audio-First 60 FPS Rendering:** Preserves your original narration untouched and renders frame-accurate visuals at 60 FPS.
- **Word-Synced Kinetic Captions:** Highlights the exact spoken word in real time using color + subtle magnification (`3-5` words per chunk).
- **Roman Hindi Support:** Transcribes or transliterates Hindi/Hinglish speech into clean, readable Roman script (never Devanagari).
- **Dual Timestamp Modes:** Uses `faster-whisper` for millisecond word alignment when available, with a built-in zero-internet offline VAD aligner fallback.
- **Mobile-Safe Layouts:**
  - **9:16 (`1080x1920`, default):** Visuals sit cleanly in the upper stage while captions stay fixed in the 3rd quarter from the top, clear of Reels/Shorts UI overlays.
  - **16:9 (`1920x1080`):** Recommended for longer explainers (`> 3 min`) with large mobile-friendly typography and bottom-aligned captions.
- **Content-Adaptive Visuals:** Adapts between clean technical flowcharts/diagrams, geometric stickman and symbol storytelling, and minimalist moral/reflective motion graphics.
- **Consistent Dark Brand System:** Deep Obsidian (`#0B0D12`) canvas with Crimson Red (`#E63946`), Sky Blue (`#38BDF8`), and Gold (`#FACC15`) accents.
- **Subtle Procedural SFX:** Synthesizes soft transitions (`whoosh`, `pop`, `tick`, `chime`) mixed quietly (`-22 dB`) under your voice.
- **Storyboard Approval Gate:** Always presents the Roman transcript and scene-by-scene visual plan for your approval before rendering.

## Local Setup (Antigravity / PC)

Ensure **FFmpeg** and **Google Chrome / Chromium / Edge** are installed, then run:

```bash
pip install -r requirements.txt
python3 scripts/check_env.py
```

## How to Use

1. Provide your narration audio file (`.mp3`, `.wav`, `.m4a`, `.ogg`).
2. Optionally include your script/transcript and desired aspect ratio (`9:16` or `16:9`).
3. Ask to create a visual explainer (for example: *"Turn this audio into a 9:16 visual explainer"*).
4. Review and approve the Roman transcript and scene storyboard.
5. Receive your final 60 FPS `.mp4` video.

## Skill Structure

| File | Purpose |
| :--- | :--- |
| `SKILL.md` | Core workflow, storyboard gate, and rendering rules |
| `README.md` | Overview and local PC / Antigravity setup instructions |
| `requirements.txt` | Python dependencies for local setup |
| `assets/engine_template.html` | Deterministic `renderAtTime(ms)` HTML/CSS/SVG harness and caption engine |
| `references/design-system.md` | Brand palette, typography, and 9:16 / 16:9 safe-zone specs |
| `references/animation-library.md` | Reusable easing helpers, SVG stickman/symbol rigs, and transitions |
| `scripts/check_env.py` | Cross-platform preflight checker (FFmpeg, Chrome/Edge, Python libs) |
| `scripts/transcribe_align.py` | `faster-whisper` transcription + zero-internet offline VAD word aligner |
| `scripts/generate_sfx.py` | Procedural SFX synthesizer and FFmpeg narration mixer |
| `scripts/render_video.py` | Fast multi-worker Headless Chromium (CDP) to 60 FPS MP4 renderer |
