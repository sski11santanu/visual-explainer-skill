---
name: visual-explainer
description: Create high-quality 60 FPS animated visual explainer videos from user narration audio (and optional transcript) using a deterministic HTML/CSS/SVG + Headless Chromium + FFmpeg engine. Use when the user asks to turn an audio recording, voiceover, or script into a visual explainer, animated reel, YouTube Short, or 16:9 explainer video with synced kinetic captions, Roman Hindi transcription, diagrammatic animations, or motion graphics.
---

# Visual Explainer

Create crisp, 60 FPS visual explainer videos directly from a narration audio file (and optional transcript) using a deterministic HTML/CSS/SVG + Headless Chromium + FFmpeg pipeline. Visuals adapt to the topic (technical/science diagrams, personal stories, or moral reflections) while maintaining a consistent dark-mode brand identity, mobile-safe layout, subtle procedural SFX, and frame-accurate kinetic captions.

## When to Use

- The user provides a narration audio file (MP3, WAV, M4A, OGG) and wants an animated explainer video.
- The user wants a 9:16 Reel/Short (default) or a 16:9 explainer video generated programmatically at 60 FPS without an AI video model.
- The user needs Roman-script transcription (including Roman Hindi / Hinglish, never Devanagari) synced word-by-word with kinetic captions.

## Workflow

### Step 1: Inspect Inputs and Parameters

1. Locate the uploaded audio file in the workspace and measure its exact duration using `ffprobe`.
2. Determine the aspect ratio and resolution:
   - Default to **9:16 portrait (`1080x1920`)** for mobile Reels/Shorts (typically up to 120 seconds).
   - Use **16:9 landscape (`1920x1080`)** if explicitly requested, or suggest it when narration exceeds 3 minutes. Even in 16:9, keep typography and diagrams large enough for comfortable mobile viewing.
3. Preserve the user's original narration audio untouched as the master timeline. All visuals and captions synchronize to the audio's exact duration.

### Step 2: Transcribe and Generate Word-Level Timestamps

Word-level timestamps (in milliseconds) are required for exact frame-by-frame caption highlighting and visual beat sync.

- **Roman Script Rule:** Always output transcripts and on-screen captions in **Roman script**. If the narration is in Hindi or Hinglish, transcribe or transliterate it into natural, readable **Roman Hindi** (never Devanagari).
- **If `faster-whisper` is not installed:** Call `request_internet_access` (reason: "Install faster-whisper for exact word-level audio timestamps"), then install `faster-whisper` and run `scripts/transcribe_align.py`.
- **If the user provided a script/transcript:** Still run `scripts/transcribe_align.py` on the audio to extract word-level timing anchors, then align the user's exact Roman wording to those timestamps so spelling matches the user's script while timing matches the voice.
- **If Hindi audio produces Devanagari from Whisper:** Transliterate every word cleanly into natural Roman Hindi while preserving each word's exact `start_ms` and `end_ms` timestamps.

### Step 3: Present Storyboard and Wait for Approval (Mandatory Gate)

**Never render the video before the user approves the storyboard.** Present a concise, scannable plan containing:

1. **Format & Specs:** Aspect ratio, resolution, duration, and 60 FPS target.
2. **Full Roman Transcript:** Cleanly formatted with timestamp markers so the user can fix any spelling or Roman Hindi phrasing before rendering.
3. **Scene-by-Scene Visual Plan:** A compact table or list covering each scene's time range, visual archetype (diagram, stickman/symbol scene, kinetic quote, flowchart), key animated elements, and subtle SFX cues.

Pause and ask the user to approve or tweak the transcript and visual plan. Proceed to Step 4 only after approval.

### Step 4: Build the Deterministic HTML/CSS/SVG Scene Engine

Read `references/design-system.md` and `references/animation-library.md` before authoring the HTML file.

1. Start from `assets/engine_template.html` and save your video build to `artifacts/file_generation/ttl=63d/intermediate/explainer.html`.
2. **Deterministic Rendering Rule:** Never rely on real-time CSS animations (`@keyframes` or `transition`) for motion. Drive every visual property (position, opacity, scale, SVG `stroke-dashoffset`, stickman limb angles, active caption word) purely as a mathematical function of `timeMs` inside `window.renderAtTime(timeMs)`.
3. **Brand Consistency:** Use the Obsidian dark canvas (`#0B0D12`), Primary Crimson Red (`#E63946`), Cool Sky Blue (`#38BDF8`), Warm Gold (`#FACC15`), crisp white text (`#F8FAFC`), and subtle white borders (`rgba(255,255,255,0.14)`). Use pre-installed local fonts (`Plus Jakarta Sans`, `Inter`, `Roboto Mono`).
4. **Strict Safe Zones & Non-Overlapping Captions:**
   - Keep all animations strictly inside the designated Stage area so they never collide with the static caption band.
   - For **9:16**, place the static caption band near the 3rd quarter from the top (`66%` to `76%` height) and keep horizontal width padded away from the right-side Reels/Shorts buttons (like/comment/share) and bottom username overlay.
   - For **16:9**, place the static caption band near the bottom with a clean margin (`~70px` from bottom edge).
   - Display **3 to 5 words** per caption chunk. Highlight the currently spoken word at every frame using both color change (`#FACC15` Gold) and subtle magnification (`scale(1.12)`).
5. **Content-Adaptive Visuals:**
   - **Technical / Science:** Clean diagrammatic flowcharts, node-and-arrow draw-ons, data cards, and step-by-step callouts built for high viewer recall.
   - **Personal Incidents / Stories:** Consistent geometric stickman figures (with subtle idle/gesture motion), clean SVG symbols (vehicles like auto-rickshaws/cars, phones, clocks), and visual beat cards.
   - **Moral / Reflective:** Minimalist abstract geometry, high-contrast typography moments, and calm motion arcs.

### Step 5: Synthesize Subtle SFX and Mix Audio

1. Define a sparse JSON list of SFX cues aligned to major scene transitions or key diagram reveals (typically 1 cue every 4 to 8 seconds; keep it restrained so it never feels noisy).
2. Run `scripts/generate_sfx.py` to procedurally synthesize soft sounds (`whoosh`, `pop`, `tick`, `chime`) and mix them at `-22dB` beneath the original narration audio into `artifacts/file_generation/ttl=63d/intermediate/mixed_audio.m4a`.

### Step 6: Preview QA, 60 FPS Render, and Delivery

1. **Visual QA Before Full Render:** Run `scripts/render_video.py --preview-only` to capture 6 to 8 key timestamp PNGs across different scenes. Inspect them with `view_file` to verify:
   - Captions are 3 to 5 words, comfortably sized for mobile, and never clipped or overlapping animations.
   - Diagrams, stickmen, and symbols are legible, balanced, and properly centered in the safe stage.
   - Fix any layout or timing issues before rendering all frames.
2. **Full 60 FPS Render:** Run `scripts/render_video.py` to capture all frames deterministically at 60 FPS via Headless Chromium CDP and encode them with FFmpeg (`libx264`, `yuv420p`, `-crf 18`, `aac` audio) to `artifacts/file_generation/ttl=63d/output/<slug>_explainer.mp4`.
3. **Deliver:** Present the final MP4 using `google:show_file`.

## Gotchas

- **No Devanagari in Captions:** Whisper defaults to Devanagari for Hindi speech. Always verify the final caption JSON is 100% Roman script before rendering.
- **Zero Frame Drift:** Never use `setTimeout`, `requestAnimationFrame`, or CSS `animation` for scene playback. Always compute state directly from `timeMs` inside `window.renderAtTime(timeMs)`.
- **Caption Width on 9:16:** Keep caption container width `<= 800px` (shifted slightly left or well-padded on the right by at least `140px`) so right-edge Shorts/Reels buttons never cover text.
- **Restrained SFX:** Too many sound effects ruin an explainer. Limit SFX to genuine scene shifts or emphasis pops, and keep their mix level around `-22dB` relative to the narration.
- **Render Performance:** A 90-second video at 60 FPS has 5,400 frames. Use the parallel worker mode in `scripts/render_video.py` (`--workers 4`) to keep render times fast.
