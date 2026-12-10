# Animation & Visual Component Library

All visuals are driven purely by `timeMs` inside `window.renderAtTime(timeMs)`. Never use CSS `@keyframes` or real-time timers.

## Deterministic Math & Easing Helpers

Built into `assets/engine_template.html`:

- `clamp(v, min, max)` / `lerp(a, b, t)` / `progress(timeMs, startMs, durationMs)`
- `easeOutCubic(t)` / `easeInOutCubic(t)` / `easeOutBack(t)`
- `drawStroke(el, p)` - Animates SVG path drawing via `stroke-dasharray` and `stroke-dashoffset`.
- `movePacketOnPath(pathEl, dotEl, p)` - Glides glowing energy packets along curved bezier connectors.
- `autoFitSvgText(el, maxWidth)` - Prevents dynamic SVG `<text>` from ever overflowing its container box.

## High-Detail Multi-Layer Object Craft (5+ Layers per Hero Object)

Never settle for flat 2-shape icons or generic labeled boxes when an object is the focus of a scene. Build hero objects using **5+ layered visual passes**:

1. **Ambient Glow / Ground Shadow:** Soft radial aura or elliptical ground shadow anchoring the object in depth.
2. **Base Silhouette + Directional Gradient Fill:** Multi-stop SVG `<linearGradient>` or `<radialGradient>` to give volume and form instead of flat solid fills.
3. **3D Perspective / Secondary Facets:** Side walls, roof bevels, extruded edges, or shadowed mountain slopes that separate light and dark planes.
4. **Fine Surface Details:** Window mullions and individually lit rooms, architectural setbacks, car headlights/taillights/windshield reflection, chip silicon pins and micro-traces, lamp shade ribs and glowing bulb filament, mountain snow-cap ridges and rock striations.
5. **Specular Rim Highlights:** Thin bright `1.5px-2px` white/gold edge highlights catching the light.

## Advanced Layered Motion Graphics Patterns

Elevate scenes from basic entrances to fluid, cinema-grade motion choreography:

- **3-Plane Parallax Depth:** Drive background atmosphere/stars/clouds (`0.3x` speed), midground ridges/buildings (`0.7x` speed), and foreground hero elements (`1.2x` speed) simultaneously for rich spatial depth.
- **Dual-Layer Glowing Flow Connectors:** Render every important arrow/wire twice—a wide soft translucent outer glow stroke (`stroke-width="12"`, `opacity="0.18"`) underneath a crisp bright core stroke (`stroke-width="4"`), then stream **2-3 staggered glowing packets** along the path with fading tail trails.
- **Virtual Camera Choreography:** Apply smooth `transform: translate(x,y) scale(z)` on an SVG `<g id="camera">` group to gently zoom in (`1.0 -> 1.08`) during key explanations, pan smoothly across multi-node diagrams, or pull back for big reveals.
- **Organic Secondary Motion:** Layer subtle continuous life across every scene—drifting ambient dust/spark particles, expanding sonar/radar wave rings, gentle breathing/swaying limbs and foliage, flickering window/neon lights, and sweeping glass sheen highlights.
- **Custom User Image Animation:** When the user provides custom photos or logos, pair `easeOutBack` entrance pops with gentle Ken Burns scale (`1.0 -> 1.06`) and pulsing rim borders so they integrate seamlessly with the vector motion.

## Mandatory Standalone Social CTA Outro Scene

Whenever the narration closes with a **follow**, **like**, or **subscribe** call-to-action:

- **Always dedicate a brand-new final scene/page** exclusively to the CTA—never crowd it onto the last explanation/diagram scene.
- **Always animate all three platform-styled motion-graphic buttons** cleanly (even if the narrator only mentions one of them):
  1. **Facebook-Styled Like Button:** Rounded pill with vector thumbs-up + `Like` turning active `#1877F2` Blue with upward thumb bounce and ripple (`click` SFX).
  2. **Instagram-Styled Follow Button:** Rounded pill with Instagram gradient (`#F58529 -> #DD2A7B -> #8134AF`) + camera/user icon popping from `Follow` to `Following ✓` (`pop` SFX).
  3. **YouTube-Styled Subscribe Button:** Rounded pill in signature `#E63946` Red + vector bell morphing from `Subscribe` to `Subscribed` with damped ringing bell wiggle (`chime` SFX).
- **Zero Unprompted Jargon:** Do **not** add invented taglines below the buttons. Only include complementary text if the narrator explicitly mentions something specific in the audio.
