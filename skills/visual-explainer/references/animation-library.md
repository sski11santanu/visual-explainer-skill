# Animation, Road Top-Curb Zoom & Single-Source SFX Sync (v9.2)

## Road Top-Curb Zoom (`applyRoadTopCurbZoom`)
- Pivot road zooms strictly around the road's **top curb edge (`roadTopY`)** so the asphalt expands strictly **downward** while background trees, skyline, and mountains stay completely visible above it.
- Keep foreground vehicles locked to their exact lane Y coordinate inside the road at crisp 1:1 2D side-elevation aspect ratio.

## Single-Source `EVENTS` Registry for SFX Sync
- Drive BOTH the HTML animation timings and `sfx_cues.json` from one shared `EVENTS` dictionary (`{ id, time_ms, sfx, gain, lead_ms }`).
- Whooshes/swooshes/zooms use `lead_ms: -60` (so the audio swell peaks on the exact visual cut); pops, clicks, arrow draw-ons, LOD morphs, and Social CTA buttons use `lead_ms: 0` (frame-accurate impact).
