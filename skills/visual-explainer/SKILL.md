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
- Run `python3 <skill_dir>/scripts/check_env.py` to verify FFmpeg, Chrome/Chromium/Edge, `websockets`, `numpy`, `scipy`, and `faster-whisper`. On a local PC, install missing Python dependencies via `pip install -r <skill_dir>/requirements.txt`.

### Step 1: Inspect Inputs and Parameters

1. Locate the audio file on disk and measure its exact duration using `ffprobe`. If running in Gemini chat where an uploaded audio attachment is audible natively but not mounted on the VM filesystem, use the audio's exact duration from listening and proceed in **Chat Audio-Attachment Mode** (render visuals + procedural stereo SFX on a matching-duration base so the user can layer their `.mp3` at `00:00` in any video editor).
2. Default output is **Split Mode** (two synchronized 60 FPS videos):
   - **Main Content Video:** `1080x1920` (9:16 default, or `1920x1080` if 16:9 requested), `60 FPS`, `.mp4`, containing all animations, transitions, and audio **without subtitles**.
   - **Transparent Subtitles Overlay Video:** `1080x960`, `60 FPS`, transparent RGBA `.mov` (`qtrle` lossless ARGB default; optional `prores` or `vp9`), silent track, with highlighted subtitles centered both horizontally and vertically (`max-width: 760px`).
   - Only bake subtitles into a single combined video (`--mode combined`) if the user explicitly requests a single combined file.
3. Preserve the user's original narration audio untouched as the master timeline.

### Step 2: Transcribe and Generate Word-Level Timestamps

Word-level timestamps (in milliseconds) drive exact frame-by-frame caption highlighting and visual beats.

- **Roman Script Rule:** Always output transcripts and on-screen captions in **Roman script**. If the narration is in Hindi or Hinglish, transcribe or transliterate it into natural, readable **Roman Hindi** (never Devanagari).
- **Mode A (Gold Standard - `faster-whisper`):**
  - If `faster-whisper` is installed, run `scripts/transcribe_align.py --audio <audio> --output <words.json>`.
  - If `faster-whisper` is missing in a cloud sandbox with internet disabled, you may call `request_internet_access` and run `pip install faster-whisper`.
  - Pass `--transcript <script.txt>` if the user supplied a script; transliterate any Devanagari output into clean Roman Hindi while keeping exact `start_ms` and `end_ms`.
- **Mode B (Zero-Internet Offline Fallback / Chat Audio-Attachment Mode):**
  - Listen directly to the audio to produce the exact Roman transcript with phrase-level timestamp anchors.
  - If the audio file is on disk, run `scripts/transcribe_align.py --audio <audio> --transcript <roman_transcript.txt> --output <words.json> --offline-align`. If not mounted on disk, distribute word timestamps proportionally by syllable weight within each heard phrase's `[start_ms, end_ms]` window.

### Step 3: Present Storyboard, Ask About Optional Custom Images & Wait for Approval (Mandatory Gate)

**Never render the video before the user approves the storyboard.** Present a concise plan containing:

1. **Format & Specs:** Split output specs (Main `1080x1920` 60 FPS `.mp4` + Transparent Subtitles `1080x960` 60 FPS `.mov`), duration, and 60 FPS target.
2. **Full Roman Transcript:** Cleanly formatted with timestamp markers so the user can fix any spelling or Roman Hindi phrasing before rendering.
3. **Scene-by-Scene Visual Plan:** A compact table covering each scene's time range, pseudo-3D/2.5D visual archetype, retention transitions/pattern interrupts, and varied stereo SFX cues (including a dedicated standalone Social CTA outro scene if the narration ends with a follow, like, or subscribe prompt).
4. **Optional Custom Images Prompt:** Explicitly ask the user if they would like to upload any custom images or logos (creator portraits, brand logos, or screenshots) to weave into specific scenes. Clarify that no images are required by default, and any uploaded images will be integrated in crisp native resolution and cohesive aesthetic framing.

Pause and wait for explicit approval (and any optional custom images) before moving to Step 4.

### Step 4: Build the Deterministic Pseudo-3D HTML/CSS/SVG Engine

Read `references/design-system.md` and `references/animation-library.md` before authoring the HTML file.

1. Start from `assets/engine_template.html` (which already supports `?mode=main`, `?mode=subtitles`, and `window.getSubtitleStateKey(timeMs)` for 10x faster subtitle rendering) and save to your intermediate workspace folder.
2. **Deterministic Rendering Rule:** Never use CSS `@keyframes`, `transition`, or timers. Compute every visual property purely from `timeMs` inside `window.renderAtTime(timeMs)`.
3. **No Persistent Top-Left Section Pills:** Keep the top edge clean (only the 5px progress bar).
4. **Pseudo-3D / 2.5D Minimalist Craft & Retention Choreography:**
   - Build focal objects with **isometric/extruded 2.5D depth** (lit top face, mid/shadow side faces, floating contact shadow, 5+ visual passes, specular rim highlights) and frosted CSS 3D floating cards (`setTilt3D()` + diagonal light sheen).
   - Trigger **pattern interrupts every 2.5 to 4 seconds** (camera push-in, 3D tilt shift, spotlight color swap, guided eye-tracking dim/spotlight, or kinetic callout pop) using `anticipationPop()` and `spring()` physics.
   - Vary scene transitions using `applySceneTransition()` (`"zoom-through"`, `"whip-left"`, `"flip-3d"`, hero match-cuts) rather than plain repeated fades.
5. **Custom User Image Integration (When Provided):**
   - Embed via base64 data URIs or absolute local paths, preserving native aspect ratios (`object-fit: cover` inside accent-ringed circular/squircle avatars; `object-fit: contain` inside dark-matte logo cards) with subtle Ken Burns motion.
6. **Strict Anti-Overflow & Text Fitting:**
   - Reserve `>= 32px` inner horizontal padding on both sides of cards/badges, stack long dynamic values cleanly, and call `autoFitSvgText(el, maxWidth)`.
7. **Split Safe Zones & Compact Centered Non-Overlapping Captions:**
   - Keep all stage visuals inside `#stage` (`top: 120px`, `height: 1090px`) so overlaid subtitles never collide with graphics.
   - In `?mode=subtitles`, `#viewport` renders at `1080x960` on a transparent background with `#caption-band` centered horizontally and vertically and a tightened `max-width: 760px` (`padding: 0 160px`).
   - Display **3 to 5 words** per chunk with generous inter-word spacing (`gap: 14px 26px`, `.cap-word { padding: 0 4px; }`) so `scale(1.12)` active Gold words never overlap neighbors while positions stay static.
8. **Dedicated Standalone Social CTA Outro Scene:**
   - Always place Follow/Like/Subscribe CTAs on a brand-new final scene animating **all three** platform-styled 2.5D buttons together (Facebook Like, Instagram Follow, YouTube Subscribe) with zero invented filler jargon.

### Step 5: Synthesize Non-Repetitive Stereo SFX and Mix Audio

1. Build a rich, beat-synced JSON cue list using the **28-sound stereo anti-repeat engine** in `scripts/generate_sfx.py` (each sound has 3 distinct acoustic variants that auto-rotate with subtle pitch variation and room-tail warmth):
   - **Transitions & Motion:** `whoosh`, `swoosh`, `whip_pan`, `air_swipe`, `zoom_in`, `zoom_out`, `page_turn`
   - **UI & Tactile Foley:** `pop`, `bloop`, `tick`, `ratchet`, `click`, `switch`, `type_burst`, `camera_shutter`
   - **Impacts & Tech:** `thud`, `bass_drop`, `impact_hit`, `glitch`, `power_down`, `radar_ping`
   - **Reveals & Musical:** `chime`, `spark`, `shimmer`, `rise`, `success`, `notify`, `ding`
2. Target roughly **1 purposeful cue every 1.5 to 3 seconds**, varying sound families across consecutive beats so audio feels tactile, cinematic, and never repetitive.
3. Run `scripts/generate_sfx.py --narration <audio> --cues <cues.json> --output <mixed_audio.m4a>` mixed cleanly around `-17.5dB` beneath the narration (or on a matching-duration silent base in Gemini Chat Audio-Attachment Mode).

### Step 6: Preview QA, Split 60 FPS Render, and Delivery

1. **Visual QA Before Full Render:** Run `scripts/render_video.py --html <explainer.html> --audio <mixed_audio.m4a> --mode split --preview-only --preview-dir <preview_dir> --preview-count 8`. Inspect both `preview_main_*.png` and `preview_sub_*.png` with `view_file` to verify 2.5D depth, zero container overflow, transparent centered `1080x960` subtitles (`760px` max width), and standalone CTA outro.
2. **Full Split 60 FPS Render:** Run `scripts/render_video.py --html <explainer.html> --audio <mixed_audio.m4a> --mode split --output <main.mp4> --subtitles-output <subtitles.mov> --workers 4`.
3. **Deliver Both Files:**
   - On Gemini chat: Save `<slug>_main_60fps.mp4` and `<slug>_subtitles_60fps.mov` to `artifacts/file_generation/ttl=63d/output/` and present both via `google:show_file`.
   - On local PC (Antigravity): Save both files to `./output/` and report their full paths.

## Gotchas

- **Do Not Use AI Video Models:** Always render programmatically with `scripts/render_video.py`, never with generative video tools.
- **Always Deliver Split Videos by Default:** Output both Main (`1080x1920` `.mp4`, no subtitles) and Transparent Subtitles (`1080x960` RGBA `.mov`, centered H+V, `760px` max width) unless combined mode is explicitly requested.
- **No Persistent Top-Left Section Pills:** Keep the top-left corner uncluttered.
- **Preserve Custom Image Aspect Ratios:** Never stretch user-uploaded photos or logos.
- **No Text/Shape Overflow & Zero Caption Overlap:** Always use `autoFitSvgText()` and `gap: 14px 26px`.
- **No Devanagari in Captions & Zero Frame Drift:** Verify `WORDS` is 100% Roman script and drive all motion from `window.renderAtTime(timeMs)`.
