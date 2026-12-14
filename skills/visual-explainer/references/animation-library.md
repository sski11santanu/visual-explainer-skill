# Animation & Pseudo-3D Retention Library (v4)

All visuals are driven purely by `timeMs` inside `window.renderAtTime(timeMs)`. Never use CSS `@keyframes` or real-time timers.

## Deterministic Helpers Built Into `engine_template.html`

- `clamp`, `lerp`, `progress`, `easeOutCubic`, `easeInOutCubic`, `easeOutBack`, `easeInOutBack`
- `spring(t, damping, freq)` & `anticipationPop(t)` - Tactile anticipation dip + overshoot settle (Pixar/Disney motion physics).
- `setTilt3D(el, rotX, rotY, zPx, sc)` - Deterministic CSS 3D perspective tilt/orbit for floating cards, devices, and hero badges.
- `applySceneTransition(el, pIn, pOut, style)` - Supports `"whip-left"`, `"zoom-through"`, `"flip-3d"`, and `"lift"`.
- `drawStroke(el, p)` / `movePacketOnPath(pathEl, dotEl, p)` / `autoFitSvgText(el, maxWidth)`.

## Pseudo-3D / 2.5D Minimalist Craft (Versatile Across Tech, Stories & Moral Topics)

Keep the silhouette clean and uncluttered, while elevating visual richness through **tactile 2.5D depth** so every frame looks like a polished studio motion-graphics reel:

1. **Isometric / Extruded 2.5D Primitives:** Build key objects (chips, buildings, books, phones, coins, brains, servers, rooms, cars) with distinct **top lit face**, **left mid-tone face**, **right shadowed face**, crisp `1.5px` top-edge specular rim highlights, and a soft elliptical **floating contact shadow** underneath that shrinks/softens as the object levitates.
2. **CSS 3D Perspective Floating Cards:** Tilt focal UI cards, stats panels, and screens gently in 3D (`rotateX(4deg..8deg) rotateY(-8deg..+8deg)`) using `setTilt3D()`, and sweep a diagonal translucent white gloss sheen (`linear-gradient`) across the glass surface on reveal beats.
3. **5+ Visual Passes per Hero Object:**
   - Pass 1: Soft radial ambient spotlight & floating ground shadow.
   - Pass 2: Multi-stop directional gradient base volume (never flat solid fills).
   - Pass 3: Extruded 3D side facets, bevels, and recessed inner planes.
   - Pass 4: Crisp surface micro-details (lit windows, silicon traces, lens reflections, foliage layers, fabric folds, UI bars).
   - Pass 5: Razor-sharp specular rim highlights + subtle edge glow.
4. **Atmospheric Depth-of-Field:** Pair softly blurred drifting background bokeh/grid lines (`0.3x` parallax) with razor-sharp foreground 2.5D hero objects (`1.2x` parallax) so the eye locks instantly onto the subject.

## Psychologically Proven Retention Choreography

Apply high-retention visual pacing proven to hold viewer attention on Shorts and Reels:

- **2.5-to-4 Second Pattern Interrupts:** Never let a composition stay visually static for more than ~3 seconds. Trigger a deliberate micro-shift every 2.5-4s: a smooth virtual camera push-in (`1.0 -> 1.12`), a 3D perspective tilt shift, a spotlight color swap (`#38BDF8` -> `#E63946` -> `#FACC15`), an object morph, or a kinetic callout badge pop.
- **Guided Eye-Tracking (Spotlight Hierarchy):** When explaining one part of a multi-element diagram, smoothly dim inactive nodes to `opacity: 0.30` while elevating the active node (`scale(1.07)` + bright rim glow) so the viewer's gaze follows the narration effortlessly.
- **Anticipation + Overshoot + Follow-Through:** Use `anticipationPop()` and `spring()` on major reveals so objects feel weighty and alive rather than sliding in flatly.
- **High-Engagement Scene Transitions (`260ms-340ms`):** Vary transitions across scenes instead of repeating plain fades:
  - **Zoom-Through (`"zoom-through"`):** Outgoing scene scales forward (`1.0 -> 1.18`) with subtle motion blur while incoming snaps in (`0.84 -> 1.0`), paired with `zoom_in` / `whoosh`.
  - **Directional Whip-Pan (`"whip-left"`):** Fast horizontal momentum sweep with slight blur, paired with `whip_pan` / `swoosh`.
  - **3D Perspective Card Swing (`"flip-3d"`):** Outgoing tilts out on `rotateY(-24deg)` while incoming swings in from `rotateY(+24deg)`, paired with `page_turn` / `air_swipe`.
  - **Hero Match-Cut:** Carry a shared geometric anchor (orb, card, frame, or timeline bar) across the cut and morph it into the next scene's centerpiece.
- **Dual-Layer Glowing Flow Connectors:** Render wires/arrows with a soft outer glow (`stroke-width="12"`, `opacity="0.18"`) under a crisp core (`stroke-width="4"`), streaming 2-3 staggered energy packets along the curve.

## Mandatory Standalone Social CTA Outro Scene

Whenever the narration closes with a **follow**, **like**, or **subscribe** call-to-action:

- **Always dedicate a brand-new final scene/page** exclusively to the CTA—never crowd it onto the last explanation scene.
- **Always animate all three platform-styled motion-graphic buttons** cleanly in 2.5D floating pill cards (even if the narrator only mentions one of them):
  1. **Facebook-Styled Like Button:** Rounded pill with vector thumbs-up + `Like` turning active `#1877F2` Blue with upward thumb bounce and ripple (`click` SFX).
  2. **Instagram-Styled Follow Button:** Rounded pill with Instagram gradient (`#F58529 -> #DD2A7B -> #8134AF`) + icon popping from `Follow` to `Following ✓` (`pop` SFX).
  3. **YouTube-Styled Subscribe Button:** Rounded pill in signature `#E63946` Red + vector bell morphing from `Subscribe` to `Subscribed` with damped ringing bell wiggle (`success` or `chime` SFX).
- **Zero Unprompted Jargon:** Do **not** add invented taglines below the buttons. Only include complementary text if the narrator explicitly mentions something specific in the audio.
