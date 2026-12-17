# Visual Explainer v9.2 — Embossed 2D Studio Palettes, Human Assets & Single-Source SFX Sync

Deterministic 60 FPS visual explainer suite featuring:
- **Grounded Embossed 2D Engine (`emboss_physics.js`, `emboss_engine.js`, `emboss_assets.js`)**: Muted 60-30-10 studio palettes (`Warm Coastal Dusk`, `Crisp Nordic Daylight`, `Studio Cream`, `Tactical Slate`), stylized embossed 2D pedestrians (`drawPerson2D`), varied flora (palms, oaks, cypress, wildflowers), streetlights, café awnings, sculpted mountain facets, subtle film grain, and `applyRoadTopCurbZoom()` (road expands strictly downward on zoom — zero overlap with trees/mountains).
- **Single-Source Frame-Accurate 44-Sound SFX (`scripts/generate_sfx.py`)**: One `EVENTS` registry drives both HTML animation triggers and SFX cues with `-60 ms` whoosh peak lead and `0 ms` exact impact lock.
- **Always-2-Row Transparent VP9 Subtitles (`subtitles_60fps.webm`)**: Verified `alpha = 0` background, stable 2-row balanced dark-gray translucent pill, bold gold active-word highlight + separate stereo `bgm.wav`.
