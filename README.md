# Visual Explainer v9.2 — Embossed 2D Studio Palettes, Human Assets & Single-Source SFX Sync

Deterministic 60 FPS visual explainer suite featuring:
- **Grounded Embossed 2D Engine (`emboss_physics.js`, `emboss_engine.js`, `emboss_assets.js`)**: Muted 60-30-10 studio palettes (`Warm Coastal Dusk`, `Crisp Nordic Daylight`, `Studio Cream`, `Tactical Slate`), stylized embossed 2D pedestrians (`drawPerson2D`), varied flora (palms, oaks, cypress, wildflowers), streetlights, café awnings, sculpted mountain facets, subtle film grain, and `applyRoadTopCurbZoom()` (road expands strictly downward on zoom — zero overlap with trees/mountains).
- **Single-Source Frame-Accurate 44-Sound SFX (`scripts/generate_sfx.py`)**: One `EVENTS` registry drives both HTML animation triggers and SFX cues with `-60 ms` whoosh peak lead and `0 ms` exact impact lock.
- **Always-2-Row Transparent VP9 Subtitles (`subtitles_60fps.webm`)**: Verified `alpha = 0` background, stable 2-row balanced dark-gray translucent pill, bold gold active-word highlight + separate stereo `bgm.wav`.


## SFX-Only Main Video Audio
Main video renders (`*_main_60fps.mp4`) carry **only** single-source frame-accurate stereo SFX (mixed onto a silent base WAV matching narration duration)—narration audio is never baked into the main video so creators can mix their original voiceover, BGM WAV, and transparent subtitles cleanly in post.


## v9.3 Storytelling & Asset Upgrades
Added high-pacing 18–22 scene density (~5–8s/scene), stationary walk-cycle freeze (`walkSpeed: 0`), story-specific original backdrops (zero recycled city+mountains), and 5 new reusable Embossed 2D assets (`drawAutoRickshaw2D`, `drawAirplaneTakeoff2D`, `drawAirportBoundaryWall2D`, `drawHandHoldingPhone2D`, `drawCabInterior2D`).
