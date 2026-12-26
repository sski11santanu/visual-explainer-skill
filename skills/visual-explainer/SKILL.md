---
name: visual-explainer
description: Create 60 FPS studio-grade viral visual explainer videos (v0.98) from user narration audio (and optional transcript) using a deterministic 3-Layer Chromium + FFmpeg Studio Production Engine — Bespoke 3D/Cutaway Studio Assets + Pixel-Authentic HTML/CSS 3D DOM UIs + Atmospheric WebGL/Canvas FX (obsidian #050608, ZERO top text boxes, ZERO top progress bar, clean top 20% subtitle zone, lean minimal on-screen text, no mascot by default) — with subtle physical documentary foley SFX-only main MP4, 1080x480 2-line pace-adaptive CDF transparent VP9 WebM subtitles (color change + underline highlight, no word zoom), separate minimal tech-pulse stereo WAV BGM, and 3 auto-generated High-CTR 1080x1920 thumbnails. Do NOT use AI video generation tools.
---

# Visual Explainer Skill (v0.98 — 3-Layer Studio Production Engine)

## Versioning Rule
- Current version: **v0.98**.
- Every subsequent skill upgrade increments the version number by **+0.01** (`v0.99`, `v1.00`, `v1.01`, ...).

## Core Non-Negotiable Rules
1. **Deterministic 60 FPS Chromium + FFmpeg Rendering ONLY:** NEVER call AI video generation tools (`video_generation:*`). Static bespoke 3D/cutaway raster assets generated via `image_gen:generate_image` and composited/animated deterministically inside Chromium at 60 FPS ARE encouraged and core to Layer 1.
2. **ZERO Top Text Boxes & ZERO Top Progress Bar:** Never draw title boxes, header banners, or an overall-duration progress bar at the top of the main video. Leave the **top 20% (`y: 0..384px`)** completely clean obsidian negative space for the user's separate subtitles overlay.
3. **Lean, Visual-First Restraint (Less Verbose On-Screen Text):** Keep main-video text minimal and punchy. Avoid dense paragraphs, long chat logs, or wordy labels inside UI cards—use crisp 2–5 word badges, icons, numbers, curves, and bespoke 3D objects so visuals carry the story rather than competing with the subtitles.
4. **No Character / Mascot by Default:** Obey `assets/brand_look.json` (`mascot_enabled: false`).
5. **Main Video Audio is ALWAYS SFX-Only:** Never mix the user's narration audio into the main MP4. Synthesize subtle, physical documentary foley (crisp mechanical keystrokes, soft tactile UI clicks/pops, gentle air-glide transitions, low ambient server hums, weighty documentary bass thuds for errors/alerts, synced CTA clicks/bell).
6. **Visual Logic & Inspection Gate:** Before full 60 FPS rendering, capture preview frames of every major scene via Headless Chromium CDP and visually inspect them via `view_file` to verify zero clipping, zero text overlap, clean top 20% clearance, seamless asset blending on `#050608`, and logical visual-to-narration alignment.

## 3-Layer Studio Production Architecture
Never rely on abstract glowing Canvas2D circles, generic node-wireframe boxes, or flat clip-art. Every video combines:
1. **Layer 1 — Bespoke Studio 3D & Cutaway Assets (`image_gen:generate_image`):**
   - Generate 5–8 cohesive, ultra-sharp studio 3D product/hardware/diorama assets per video on pure pitch-black `#050608` (no baked-in text/letters/watermarks).
   - Clean any corner mark and apply soft radial CSS masks (`mask-image: radial-gradient(...)`) so objects float seamlessly on `#050608` with 3D `perspective(1400px)` camera push-ins, depth-of-field blur (`filter: blur(...)`), and gentle floating parallax.
2. **Layer 2 — Pixel-Authentic HTML/CSS 3D DOM Interfaces:**
   - Render real software, UI, code, benchmarks, terminals, chat boards, calendars, and dashboards directly as native Chromium DOM elements (`Inter`, `Inter Display`, `Space Grotesk`, `Roboto Mono`, `Noto Color Emoji`) with CSS 3D `rotateX`/`rotateY`/`translateZ` and real-time deterministic typing/scrolling/curves driven strictly by `window.renderFrame(tMs)`.
   - Keep text inside UI cards concise and scannable; let visual states, progress bars, icons, and live curves do the explaining.
3. **Layer 3 — Atmospheric FX & Concrete Visual Metaphors:**
   - Subtle Canvas2D/WebGL floating bokeh, warm embers, or micro-dust kept strictly below `y = 380px`.
   - Smooth continuous 3D camera transitions (dolly, depth-blur crossfade, layered window overlays) — never abrupt jarring cuts.

## 4-Part Standard Deliverable Package
Every production run delivers all 4 verified files in `artifacts/file_generation/ttl=63d/output/`:
1. **Main Video (`1080×1920`, 60 FPS H.264 MP4, CRF 17, `yuv420p`, SFX-only 48 kHz AAC):** Exact narration duration, clean top 20%, lean minimal on-screen text, subtle documentary foley synced to every visual cue (including like/follow/subscribe CTA).
2. **Transparent Subtitles Video (`1080×480`, 60 FPS VP9 Alpha WebM, `yuva420p`, `ALPHA_MODE=1`, silent):**
   - Exact `1080×480` (25% height) centered H+V so snapping it flush to the top edge (`y=0`) of the `1080×1920` main video places captions squarely in the top 20% safe zone.
   - **2-Line Balanced Layout:** Display **2 crisp rows/lines at a time** (5–8 words per beat split evenly across 2 explicit lines with generous vertical gap so the active underline never touches Line 2).
   - Pace-adaptive acoustic-energy CDF word alignment (`words_aligned.json`) so fast delivery never drifts.
   - **Highlight Style:** Crisp **color change + glowing rounded underline** on the active spoken word — **NO word zoom-in or scale bounce**.
   - Verify `ALPHA_MODE=1` and transparent corners via FFmpeg frame check before delivery.
3. **Separate Minimal Tech-Pulse BGM (`48 kHz` Stereo PCM WAV):** Clean, restrained modern documentary pulse matching the exact video duration with smooth fade-in/out.
4. **3 Distinct High-CTR `1080×1920` Thumbnails (PNG):** Extracted from the 3 strongest distinct hero moments of the rendered main video (with bold, clean high-CTR headline overlays, visually verified via `view_file` before delivery).
