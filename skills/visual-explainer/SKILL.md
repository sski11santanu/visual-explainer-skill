---
name: visual-explainer
description: Create high-quality 60 FPS animated visual explainer videos from user narration audio (and optional transcript) using a deterministic HTML/CSS/SVG + Headless Chromium + FFmpeg engine. Use when the user asks to turn an audio recording, voiceover, or script into a visual explainer, animated reel, YouTube Short, or 16:9 explainer video with synced kinetic captions, Roman Hindi transcription, diagrammatic animations, or motion graphics. Do NOT use AI video generation tools for these requests.
---

# Visual Explainer

Create crisp, studio-grade 60 FPS visual explainer videos directly from a narration audio file (and optional transcript or custom images) using a deterministic HTML/CSS/SVG + Headless Chromium + FFmpeg pipeline. Works seamlessly in both cloud sandboxes (Gemini chat) and local agent harnesses (such as Antigravity on Windows, macOS, or Linux).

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

1. Locate the audio file on disk and measure its exact duration using `ffprobe`. If running in Gemini chat where an uploaded audio attachment is audible natively but not mounted on the VM filesystem, use the audio's exact duration from listening and proceed in **Chat Audio-Attachment Mode** (render visuals + captions + procedural SFX on a matching-duration base so the user can layer their `.mp3` at `00:00` in any video editor).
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

### Step 3: Present Storyboard, Ask About Optional Custom Images & Wait for Approval (Mandatory Gate)

**Never render the video before the user approves the storyboard.** Present a concise plan containing:

1. **Format & Specs:** Aspect ratio, resolution, duration, and 60 FPS target.
2. **Full Roman Transcript:** Cleanly formatted with timestamp markers so the user can fix any spelling or Roman Hindi phrasing before rendering.
3. **Scene-by-Scene Visual Plan:** A compact table covering each scene's time range, visual archetype, layered animated elements, and rich SFX cues (including a dedicated standalone Social CTA outro scene if the narration ends with a follow, like, or subscribe prompt).
4. **Optional Custom Images Prompt:** Explicitly ask the user if they would like to upload any custom images or logos (for example, creator portraits, game/brand logos, or screenshots) to weave into specific scenes. Clarify that no images are required by default (the engine renders 100% custom vector graphics), but any uploaded images will be integrated in crisp native resolution and cohesive aesthetic framing.

Pause and wait for explicit approval (and any optional custom images) before moving to Step 4.

### Step 4: Build the Deterministic HTML/CSS/SVG Scene Engine

Read `references/design-system.md` and `references/animation-library.md` before authoring the HTML file.

1. Start from `assets/engine_template.html` and save your build to your intermediate workspace folder (on Gemini VM: `artifacts/file_generation/ttl=63d/intermediate/explainer.html`; on local PC: `./build/explainer.html`).
2. **Deterministic Rendering Rule:** Never rely on real-time CSS animations (`@keyframes` or `transition`) or timers for motion. Compute every visual property purely from `timeMs` inside `window.renderAtTime(timeMs)`.
3. **No Persistent Top-Left Section Pills:** Do NOT put persistent corner chapter/section headers in the top-left corner. Keep the top edge clean so the stage visuals carry the narrative.
4. **High-Detail Multi-Layer Objects & Complex Smooth Motion Graphics:**
   - Build focal objects with **5+ visual layers** (base silhouette, directional lighting/gradients, subtle shadows/bevels, fine architectural or surface details, specular highlights, and glow halos). Avoid flat wireframe placeholders or plain labeled boxes.
   - Choreograph rich, silky-smooth layered motion: 3-plane parallax landscapes, dual-layer glowing bezier connectors with multi-packet streams and trails, virtual camera zoom/pan beats, ambient floating particles, expanding radar/sonar waves, and articulated character/prop motion.
5. **Custom User Image Integration (When Provided):**
   - Embed uploaded user images cleanly via base64 data URIs or absolute local paths so Chromium renders them deterministically at full resolution.
   - Strictly preserve native aspect ratios (never stretch or squash). Frame portraits in circular/squircle avatars with `3px` brand-accent rings (`object-fit: cover`), logos in dark-matte padded badges (`object-fit: contain`), and screenshots in rounded glowing cards (`rx="24"`). Add subtle entrance pops and gentle Ken Burns motion so images blend natively into the video.
6. **Strict Anti-Overflow & Text Fitting:**
   - Never allow text, numbers, or shapes to spill outside their container cards or boxes.
   - Size containers for the **longest possible dynamic text state** with at least `32px` horizontal inner padding on each side, or stack long values onto two clean lines, AND wrap dynamic SVG `<text>` updates with `autoFitSvgText(el, maxWidth)`.
7. **Strict Safe Zones & Centered Non-Overlapping Captions:**
   - Keep all animations strictly inside `#stage` so they never collide with `#caption-band`.
   - For **9:16**, keep `#caption-band` fixed near the 3rd quarter from the top (`65%` to `76%` height) and **symmetrically centered** horizontally (`left: 110px; right: 110px;`, `860px` width).
   - For **16:9**, add class `landscape` to `#viewport` so `#caption-band` sits cleanly near the bottom with margin.
   - Display **3 to 5 words** per chunk with generous horizontal inter-word spacing (`gap: 14px 26px`, `.cap-word` side padding) so when the active word enlarges (`scale(1.12)`) in Gold (`#FACC15`), it **never overlaps** neighboring words while word positions stay completely static.
8. **Dedicated Standalone Social CTA Outro Scene:**
   - Whenever the narration includes a follow, like, or subscribe call at the end, **always place it on its own separate final scene/page** (never mixed onto the final content diagram).
   - Animate **all three** recognizable platform-styled motion-graphic buttons together (even if the narrator only mentions one of them): a **Facebook-styled Like** button, an **Instagram-styled Follow** button, and a **YouTube-styled Subscribe** button with smooth tap/confirm micro-animations.
   - Do **not** invent filler jargon/taglines under the buttons. Only add extra text if the narrator explicitly mentions something specific to complement the CTA.

### Step 5: Synthesize Rich, Varied Procedural SFX and Mix Audio

1. Build a rich, beat-synced JSON cue list using the full **18-sound SFX palette** in `scripts/generate_sfx.py`:
   - **Transitions & Motion:** `whoosh`, `swoosh`, `air_swipe`, `zoom_in`, `zoom_out`
   - **UI & Micro-Interactions:** `pop`, `bloop`, `tick`, `ratchet`, `click`, `switch`
   - **Impacts & Tech:** `thud`, `bass_drop`, `glitch`
   - **Reveals & Musical Accents:** `chime`, `spark`, `shimmer`, `rise`
2. Target roughly **1 purposeful cue every 1.5 to 3 seconds** (~35 to 55 cues in a 90-second reel), matching each sound's character to the exact visual action (e.g., `bloop` on avatar pop, `zoom_in` on lens zoom, `ratchet` on fast counter climb, `switch` on mode toggle, `bass_drop` or `glitch` on overload, `shimmer` on high-detail reveal, `click`/`pop`/`chime` on CTA buttons).
3. Run `scripts/generate_sfx.py --narration <audio> --cues <cues.json> --output <mixed_audio.m4a>` mixed cleanly around `-17dB` to `-19dB` beneath the narration (or on a matching-duration silent base in Gemini Chat Audio-Attachment Mode).

### Step 6: Preview QA, 60 FPS Render, and Delivery

1. **Visual QA Before Full Render:** Run `scripts/render_video.py --html <explainer.html> --audio <mixed_audio.m4a> --preview-only --preview-dir <preview_dir> --preview-count 8`. Inspect the PNGs with `view_file` - explicitly checking both start and peak/end states of dynamic counters/morphs, custom image framing/aspect ratios, caption centering and word spacing, zero container overflow, and the standalone CTA outro. Fix any flaws before full rendering.
2. **Full 60 FPS Render:** Run `scripts/render_video.py --html <explainer.html> --audio <mixed_audio.m4a> --output <final.mp4> --workers 4`.
3. **Deliver:**
   - On Gemini chat: Save to `artifacts/file_generation/ttl=63d/output/<slug>_explainer.mp4` and present via `google:show_file`.
   - On local PC (Antigravity): Save to `./output/<slug>_explainer.mp4` and report the full file path.

## Gotchas

- **Do Not Use AI Video Models:** Always render programmatically with `scripts/render_video.py`, never with generative video tools.
- **No Persistent Top-Left Section Pills:** Keep the top-left corner uncluttered; never place vague chapter pills over the canvas.
- **Preserve Custom Image Aspect Ratios:** Never stretch user-uploaded photos or logos; use `object-fit: cover` inside clipped avatars/cards or `object-fit: contain` for logos.
- **No Text/Shape Overflow:** Always test maximum-width text states and use `autoFitSvgText()` so text never shoots outside its card.
- **Zero Caption Word Overlap:** Keep generous inter-word gap (`26px+`) so the `scale(1.12)` active word never collides with adjacent words.
- **No Devanagari in Captions:** Verify the final `WORDS` array in `explainer.html` is 100% Roman script before rendering.
- **Zero Frame Drift:** Never use `setTimeout`, `requestAnimationFrame`, or CSS `@keyframes`. Drive everything from `window.renderAtTime(timeMs)`.
