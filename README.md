# Visual Explainer (v4)

Turn narration audio (and an optional script or custom images) into crisp **60 FPS animated visual explainer videos** using a deterministic HTML/CSS/SVG, Headless Chromium, and FFmpeg pipeline—no AI video generation models required.

Works in both **Gemini chat** and local agent harnesses such as **Antigravity** (Windows, macOS, Linux).

## Features

- **Split Output Architecture (Default):** Outputs two synchronized 60 FPS videos in a single run:
  1. **Main Content Video (`1080x1920` 60 FPS `.mp4`):** Full visuals, animations, and audio with no subtitles.
  2. **Transparent Subtitles Overlay (`1080x960` 60 FPS RGBA `.mov`):** Lossless transparent background (`qtrle` ARGB default; optional `prores` 4444 or `vp9` `.webm`), silent track, with highlighted Roman-script captions centered horizontally and vertically (`max-width: 760px`) for effortless layering in any video editor.
- **Pseudo-3D / 2.5D Minimalist Craft & Retention Choreography:** Isometric extruded vector objects, CSS 3D floating glass cards (`setTilt3D`), 2.5–4s pattern interrupts, anticipation/spring physics, guided spotlight hierarchy, and high-engagement transitions (`zoom-through`, `whip-left`, `flip-3d`, match-cuts).
- **28-Sound Non-Repetitive Stereo SFX Engine:** Synthesizes 28 distinct motion-graphic, foley, cinematic, and musical sounds—each with 3 internal acoustic variants (80+ unique textures), automatic round-robin anti-repetition, subtle pitch drift, stereo pan sweeps, and micro-reverb warmth.
- **Optional Custom User Images:** Prompts during Storyboard Approval for optional creator portraits, logos, or screenshots—seamlessly framed with native aspect ratios, accent rings, and subtle Ken Burns motion.
- **Standalone 3-Platform CTA Outro:** Dedicated final scene animating Facebook Like, Instagram Follow, and YouTube Subscribe 2.5D buttons with zero invented filler jargon.
- **Dual Modes (Gemini Chat + Local PC):** Supports `faster-whisper` millisecond alignment, offline VAD alignment, and Chat Audio-Attachment Mode.

## Local Setup (Antigravity / PC)

Ensure **FFmpeg** and **Google Chrome / Chromium / Edge** are installed, then run:

```bash
pip install -r requirements.txt
python3 scripts/check_env.py
```

## Skill Structure

| File | Purpose |
| :--- | :--- |
| `SKILL.md` | Core v4 workflow, split-output spec, storyboard gate, and rendering rules |
| `README.md` | Overview and local PC / Antigravity setup instructions |
| `requirements.txt` | Python dependencies for local setup |
| `assets/engine_template.html` | Deterministic `renderAtTime(ms)` engine with `?mode=main`/`?mode=subtitles`, `getSubtitleStateKey()`, and pseudo-3D/transition helpers |
| `references/design-system.md` | Brand palette, split safe-zone specs (`1080x1920` + `1080x960` transparent), custom image framing, and anti-overflow rules |
| `references/animation-library.md` | Pseudo-3D/2.5D craft, retention pacing, scene transitions, and standalone 3-platform CTA outro spec |
| `scripts/check_env.py` | Cross-platform preflight checker (FFmpeg, Chrome/Edge, Python libs) |
| `scripts/transcribe_align.py` | `faster-whisper` transcription + zero-internet offline VAD word aligner |
| `scripts/generate_sfx.py` | 28-sound stereo anti-repeat procedural SFX synthesizer and narration mixer |
| `scripts/render_video.py` | Fast multi-worker Headless Chromium (CDP) Split-Mode renderer (H.264 MP4 + lossless RGBA MOV/WEBM with frame-dedup caching) |
