# Design System (v9.2 — 60-30-10 Muted Studio Palettes, Human Assets & Tactile Grain)

## 60-30-10 Studio Color Discipline
- **60% Calm Backdrop:** Warm Coastal Dusk (`#2A223B -> #C66D64 -> #E8B189`) or Crisp Nordic Daylight (`#4984BE -> #BBDDF2 -> #E5F2FA`).
- **30% Desaturated Supporting Mid-Tones:** Sandstone, coastal mint, slate-teal, dusty rose, buttercream buildings & sage-emerald flora (`VEXP_2D.ASSET_PALETTES`).
- **10% Single Focal Accent:** One warm coral-crimson hero sports car (`#D94B5A`) or focal badge pops naturally without neon eye-fatigue.

## Environmental Complexity & Human Scale
- Populate promenades and sidewalks with stylized embossed 2D pedestrians (`VEXP_ASSETS.drawPerson2D`) with smooth sinusoidal walk cycles.
- Mix `drawOakTree2D`, `drawCypressTree2D`, `drawPalmTree2D`, `drawRoadsideShrub2D`, and `drawStreetlight2D` with striped café awnings and rooftop AC units, finished with `VEXP_2D.drawFilmGrainOverlay(ctx, 0.03)`.
