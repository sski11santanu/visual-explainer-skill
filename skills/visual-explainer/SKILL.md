---
name: visual-explainer
description: Create high-quality 60 FPS studio-grade Embossed 2D visual explainer videos directly from user narration audio (and optional transcript) using a deterministic HTML5 Canvas Embossed 2D Layered Parallax + Grounded Camera Physics + Multi-Source Lighting + Headless Chromium + FFmpeg engine with rich realistic multi-hue studio palettes (14 vehicle finishes, 16 architectural materials, 6 botanical foliage palettes), bright editorial-first non-dark-mode canvases, multi-layer low-poly-to-detailed city skylines, taller 4-tier sculpted alpine mountains, stylized 2D human figures, organic multi-layer scenery, crisp flat-angle typography, 2D flowchart diagrams, strict conceptual/physical visual logic, always-2-row transparent VP9 WebM captions, single-source frame-accurate 44-sound stereo multi-harmonic SFX baked into the main video, and separate stereo WAV background music. Use when the user asks to turn an audio recording, voiceover, or script into a visual explainer, animated reel, YouTube Short, or 16:9 explainer video. Do NOT use AI video generation tools for these requests.
---

# Visual Explainer Skill (v9.2 — Embossed 2D Studio Palettes, Human Assets & Single-Source SFX Sync)

## Architecture Overview
Deterministic, frame-accurate **60 FPS Embossed 2D** visual explainer engine rendered directly inside the workspace VM (no local GPU HTML renderer, no AI video generation, no cartoonish 3D or misaligned isometric 2.5D).

### Core Engine Modules (`assets/kit/`)
1. **`emboss_physics.js` (`VEXP_PHYSICS`)** — Deterministic springs, easings, unified-horizon **`applyGroundedCamera()`**, and **`applyRoadTopCurbZoom()`** (pivots road zooms strictly around the road's TOP curb edge so the road expands strictly DOWNWARD and NEVER covers background trees or mountains, while keeping vehicles locked inside their lane at crisp 1:1 elevation).
2. **`emboss_engine.js` (`VEXP_2D`)** — Muted **60-30-10 studio color palettes** (`viceSunset` Warm Coastal Dusk, `daylightCrisp` Crisp Nordic Daylight, `studioCream`, `tacticalSlate` + 22 cohesive desaturated `ASSET_PALETTES` so a single focal accent pops cleanly without neon clash), sculpted mountain slope facets & striations, 2-tier directional **`drawGroundedShadow()`**, volumetric **`drawSunbeamWash()`**, subtle tactile **`drawFilmGrainOverlay()`**, and crisp **2D Flowchart Diagrams** (`drawFlowNode`, `drawFlowArrow` with glowing data pulses, `drawGaugeBar`).
3. **`emboss_assets.js` (`VEXP_ASSETS`)** — Rich multi-layer embossed 2D assets:
   - **`drawPerson2D`**: Stylized embossed 2D walking pedestrians, joggers, and standing figures with smooth sinusoidal walk cycles, layered muted outfits, and grounded shadows.
   - **`drawBuilding2D`**: Front-elevation architectural buildings with flat-aligned recessed windows, rooftop AC/antenna hardware, and striped ground-floor café awnings.
   - **Varied Flora & Foreground Depth**: `drawPalmTree2D`, `drawOakTree2D`, `drawCypressTree2D`, `drawRoadsideShrub2D`, and `drawStreetlight2D` (with warm dusk glow cones).
   - **Vehicles, Studio & Diagrams**: Authentic 3-tier LOD `drawSportsCar2D` (`120` -> `1,400` -> `18,500` tris), `drawHelicopter2D`, `drawStudioDesk2D`, `drawFrustumCityMap2D`, and restored 3-platform `drawSocialCTA2D`.

## Mandatory Visual Logic, Physics & Single-Source SFX Rules
1. **Single-Source Frame-Accurate SFX Sync (`EVENTS` Registry):**
   - Define ONE canonical `EVENTS` registry (`{ id, time_ms, sfx, gain, lead_ms }`) that drives **BOTH** the HTML JS animation triggers AND `scripts/generate_sfx.py`.
   - Apply automatic peak alignment: whooshes/swooshes/zooms fire at `lead_ms: -60` so their energy peak hits right on the visual cut, while pops, clicks, arrow pulses, LOD morphs, and Social CTA hits fire at `lead_ms: 0` (exact frame impact).
   - Never type separate manual SFX timestamps or pad cues onto narration words. Default `--sfx-db -11.0`.
2. **Road Top-Curb Zoom Integrity:**
   - Whenever zooming into a road/vehicle scene, pivot the road transform around its **top curb edge (`applyRoadTopCurbZoom`)** so the road expands strictly downward and NEVER overlaps trees, buildings, or mountains above it. Lock the vehicle strictly to its road lane Y coordinate at 1:1 2D aspect ratio.
3. **60-30-10 Studio Color Discipline & Scene Complexity:**
   - Use cohesive, muted 60-30-10 palettes (60% calm backdrop, 30% desaturated mid-tone buildings/foliage, 10% single focal accent such as the hero coral-red car).
   - Layer environmental storytelling (pedestrians `drawPerson2D`, mixed oaks/cypress/palms/shrubs, streetlights, café awnings, shoreline ripples, subtle `drawFilmGrainOverlay`) so every world scene feels handcrafted while keeping explainer badges/flowcharts clean.
4. **Always-2-Row Transparent Subtitles (`subtitles_60fps.webm`):**
   - `1080×900`, 60 FPS VP9 Alpha (`ALPHA_MODE=1`, verified `alpha == 0` outside the pill), always 2 balanced `.cap-row` lines inside the compact dark-gray translucent pill with bold gold `#FACC15` active-word highlight (Roman script ONLY) + separate stereo `bgm.wav`.

## Planning & Execution Workflow
1. **Confirm Plan First:** Before rendering a new video, confirm (a) Roman-script narration transcription, (b) scene-by-scene visual storyboard + `EVENTS` sync table, and (c) default video parameters (`1080×1920`, 60 FPS, split render + BGM).
2. **Visual & Alpha QA Before Full Render:** Run `scripts/render_video.py --preview-only` on key timestamps, inspect main + subtitle preview PNGs via `view_file`, and verify `alpha == 0` on subtitle corners before launching the full 60 FPS render.
3. **Full Split Render:** Run `scripts/render_video.py --mode split --alpha-codec vp9 --fps 60 --workers 3` and verify all 3 outputs with `ffprobe`.

## v9.2 Upgrades (Realism, Multi-Layer Depth, Bright Editorial Canvas & Pixel-Synced 1080×900 Captions)
- **Rich Realistic Multi-Hue Palettes:** Use all 14 vehicle finishes, 16 architectural materials, and 6 botanical foliage palettes (`springEmerald`, `goldenOlive`, `coastalTeal`, `warmAutumn`, `alpinePine`, `jacarandaBloom`)—never restrict scenes to red/yellow/blue.
- **Multi-Layer Architectural Skylines:** Always render `drawLowPolySkylineLayer` behind detailed `drawBuilding2D` foreground blocks so cityscapes have realistic dense depth and atmospheric perspective.
- **Taller Realistic Mountains & Richer Flora:** Use the 4-tier geological `drawOrganicMountainRange` alongside multi-cluster forked `drawOakTree2D`, `drawPineTree2D`, `drawCypressTree2D`, and serrated `drawPalmTree2D`.
- **Bright Editorial-First Presentation:** Default to luminous alabaster/cream/paper studio backdrops (`studioCream`, `editorialStone`, `editorialPaper`, sunlit `drawStudioDesk2D`) rather than dark mode; reserve dim interiors strictly for physically justified metaphors (e.g., torch beam inside a framed circular room).
- **Platform-Agnostic Social CTA:** Omit specific social media site names (e.g., Facebook/Instagram/YouTube) from CTA cards—keep only clean action labels (`LIKE`, `FOLLOW`, `SUBSCRIBE`), animated icons, and SFX.
- **1080×900 Pixel-Synced Transparent Subtitles:** Render transparent VP9 subtitles at `1080×900` (`--sub-height 900`) using `transcribe_align.py` (with 300–3400 Hz acoustic onset snapping) + pause-respecting zero-bleed 2-row chunking and contiguous highlight handoff.
