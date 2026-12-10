---
name: visual-explainer
description: Create high-quality 60 FPS animated visual explainer videos from user narration audio (and optional transcript) using a deterministic HTML/CSS/SVG + Headless Chromium + FFmpeg engine. Use when the user asks to turn an audio recording, voiceover, or script into a visual explainer, animated reel, YouTube Short, or 16:9 explainer video with synced kinetic captions, Roman Hindi transcription, diagrammatic animations, or motion graphics. Do NOT use AI video generation tools for these requests.
---

# Visual Explainer

Create crisp, 60 FPS visual explainer videos directly from a narration audio file (and optional transcript) using a deterministic HTML/CSS/SVG + Headless Chromium + FFmpeg pipeline. Works seamlessly in both cloud sandboxes (Gemini chat) and local agent harnesses (such as Antigravity on Windows, macOS, or Linux).

**Critical Rule:** Never call AI video or GIF generation tools (`video_generation:generate_video_from_inputs` or `generate_gif_from_inputs`) when this skill is active. Always render deterministically with the bundled HTML/CSS/SVG + Chromium + FFmpeg scripts.

## When to Use

- The user provides a narration audio file (MP3, WAV, M4A, OGG) and wants an animated explainer video.
- The user wants a 9:16 Reel/Short (default) or a 16:9 explainer video generated programmatically at 60 FPS without an AI video model.
- The user needs Roman-script transcription (including Roman Hindi / Hinglish, never Devanagari) synced word-by-word with kinetic captions.

## Workflow

### Step 0: Load Bundled Resources & Preflight Check

- **In Gemini chat (cloud sandbox):** Call `get_skill_resources` to fetch `references/design-system.md`, `references/animation-library.md`, `assets/engine_template.html`, `scripts/check_env.py`, `scripts/transcribe_align.py`, `scripts/generate_sfx.py`, and `scripts/render_video.py`. Note the returned `workspacePath` for each file so you invoke the exact paths on disk.
- **In a local harness (Antigravity / PC):** All files already live inside this skill directory on disk.
- Run `python3 <skill_dir>/scripts/check_env.py` to verify FFmpeg, Chrome/Chromium/Edge, `websockets`, `numpy`, `scipy`, and `faster-whisper`. On a local PC, if Python dependencies are missing, install them via `pip install -r <skill_dir>/requirements.txt`.

### Step 1: Inspect Inputs and Parameters

1. Locate the audio file on disk and measure its exact duration using `ffprobe`. If running in Gemini chat where an uploaded audio attachment is audible natively but not mounted on the VM filesystem, use the audio's exact duration from listening and proceed in **Chat Audio-Attachment Mode** (render visuals + captions + subtle SFX on a matching-duration base so the user can layer their `.mp3` at `00:00` in any video editor).
2. Determine the aspect ratio and resolution:
   - Default to **9:16 portrait (`1080x1920`)** for mobile Reels/Shorts (typically up to 120 seconds).
   - Use **16:9 landscape (`1920x1080`)** if explicitly requested, or suggest it when narration exceeds 3 minutes. Keep typography and diagrams large enough for comfortable mobile viewing.
3. Preserve the user's original narration audio untouched as the master timeline.

### Step 2: Transcribe and Generate Word-Level Timestamps

Word-level timestamps (in milliseconds) drive exact frame-by-frame caption highlighting and visual beats.

- **Roman Script Rule:** Always output transcripts and on-screen captions in **Roman script**. If the narration is in Hindi or Hinglish, transcribe or transliterate it into natural, readable **Roman Hindi** (never Devanagari).
- **Mode A (Gold Standard - `faster-whisper`):**
  - If `faster-whisper` is installed, run `scripts/transcribe_align.py --audio <audio> --output <words.json>`.
  - If `faster-whisper` is missing and you are in a cloud sandbox with internet disabled, you may call `request_internet_access` (reason: "Install faster-whisper for millisecond word timestamps") and run `pip install faster-whisper`.
  - If the user provided a script/transcript, pass `--transcript <script.txt>` so the user's exact Roman wording is aligned to the Whisper timestamps.
  - If Hindi speech outputs Devanagari, transliterate every word cleanly into natural Roman Hindi while keeping each word's exact `start_ms` and `end_ms`.
- **Mode B (Zero-Internet Offline Fallback / Chat Audio-Attachment Mode):**
  - If `faster-whisper` is unavailable (or the audio attachment is not mounted on disk in Gemini chat), listen directly to the audio to produce the exact Roman transcript with phrase-level timestamp anchors.
  - If the audio file is on disk, run `scripts/transcribe_align.py --audio <audio> --transcript <roman_transcript.txt> --output <words.json> --offline-align` for VAD speech-aligned word timestamps. If not mounted on disk, distribute word timestamps proportionally by syllable weight within each heard phrase's `[start_ms, end_ms]` window.

### Step 3: Present Storyboard and Wait for Approval (Mandatory Gate)

**Never render the video before the user approves the storyboard.** Present a concise plan containing:

1. **Format & Specs:** Aspect ratio, resolution, duration, and 60 FPS target.
2. **Full Roman Transcript:** Cleanly formatted with timestamp markers so the user can fix any spelling or Roman Hindi phrasing before rendering.
3. **Scene-by-Scene Visual Plan:** A compact table covering each scene's time range, visual archetype (diagram, stickman/symbol scene, kinetic quote, flowchart), key animated elements, and subtle SFX cues.

Pause and wait for explicit approval before moving to Step 4.

### Step 4: Build the Deterministic HTML/CSS/SVG Scene Engine

Read `references/design-system.md` and `references/animation-library.md` before authoring the HTML file.

1. Start from `assets/engine_template.html` and save your build to your intermediate workspace folder (on Gemini VM: `artifacts/file_generation/ttl=63d/intermediate/explainer.html`; on local PC: `./build/explainer.html`).
2. **Deterministic Rendering Rule:** Never rely on real-time CSS animations (`@keyframes` or `transition`) or timers for motion. Compute every visual property (position, opacity, scale, SVG `stroke-dashoffset`, stickman limb angles, active caption word) purely from `timeMs` inside `window.renderAtTime(timeMs)`.
3. **Brand Consistency:** Use the Obsidian dark canvas (`#0B0D12`), Primary Crimson Red (`#E63946`), Cool Sky Blue (`#38BDF8`), Warm Gold (`#FACC15`), crisp white text (`#F8FAFC`), and subtle white borders (`rgba(255,255,255,0.14)`).
4. **Strict Safe Zones & Non-Overlapping Captions:**
   - Keep all animations strictly inside `#stage` so they never collide with `#caption-band`.
   - For **9:16**, keep `#caption-band` fixed near the 3rd quarter from the top (`65%` to `76%` height) and **symmetrically centered** horizontally (`left: 110px; right: 110px;`, `860px` width) so text never looks skewed leftward while staying clear of side UI and the bottom username bar.
   - For **16:9**, add class `landscape` to `#viewport` so `#caption-band` sits cleanly near the bottom with margin.
   - Display **3 to 5 words** per chunk. Highlight the active spoken word at every frame using color change (`#FACC15` Gold) plus slight magnification (`scale(1.12)`).

### Step 5: Synthesize Subtle SFX and Mix Audio

1. Create a sparse JSON list of SFX cues aligned to major scene transitions or diagram reveals (roughly 1 cue every 4 to 8 seconds).
2. Run `scripts/generate_sfx.py --narration <audio> --cues <cues.json> --output <mixed_audio.m4a>` to mix procedural sounds (`whoosh`, `pop`, `tick`, `chime`) softly at `-22dB` beneath the original narration (or on a matching-duration silent base in Gemini Chat Audio-Attachment Mode so the user can drop their `.mp3` on top at `00:00`).

### Step 6: Preview QA, 60 FPS Render, and Delivery

1. **Visual QA Before Full Render:** Run `scripts/render_video.py --html <explainer.html> --audio <mixed_audio.m4a> --preview-only --preview-dir <preview_dir> --preview-count 6`. Inspect the PNGs with `view_file` to verify captions, safe zones, and diagram clarity. Fix any layout issues before full rendering.
2. **Full 60 FPS Render:** Run `scripts/render_video.py --html <explainer.html> --audio <mixed_audio.m4a> --output <final.mp4> --workers 4`. (It captures high-quality JPEG frames over Chromium CDP and pipes directly into FFmpeg `libx264` yuv420p at 60 FPS for fast rendering.)
3. **Deliver:**
   - On Gemini chat: Save to `artifacts/file_generation/ttl=63d/output/<slug>_explainer.mp4` and present via `google:show_file`.
   - On local PC (Antigravity): Save to `./output/<slug>_explainer.mp4` and report the full file path.

## Gotchas

- **Do Not Use AI Video Models:** Always render programmatically with `scripts/render_video.py`, never with generative video tools.
- **No Devanagari in Captions:** Verify the final `WORDS` array in `explainer.html` is 100% Roman script before rendering.
- **Zero Frame Drift:** Never use `setTimeout`, `requestAnimationFrame`, or CSS `@keyframes`. Drive everything from `window.renderAtTime(timeMs)`.
- **Long Videos in Cloud Sandboxes:** At 60 FPS, a 60-second video has 3,600 frames (~3 to 4 minutes to render on a 2-vCPU VM with `--workers 4`). Run long renders with a generous timeout (`NotificationTimeoutSeconds`) or render in segments if needed.
