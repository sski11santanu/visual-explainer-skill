# Animation & Visual Component Library

All visuals are driven purely by `timeMs` inside `window.renderAtTime(timeMs)`. Never use CSS `@keyframes` or real-time timers.

## Deterministic Math & Easing Helpers

These functions are built into `assets/engine_template.html`:

- `clamp(v, min, max)` - Bounds a value.
- `progress(timeMs, startMs, durationMs)` - Returns `0..1` linear progress.
- `easeOutCubic(t)` - Smooth deceleration for entrances and reveals.
- `easeInOutCubic(t)` - Balanced motion for repositioning nodes.
- `easeOutBack(t)` - Subtle overshoot pop for cards, icons, and badges.
- `spring(t, damping=0.65, freq=10)` - Snappy, lively bounce for icons and word pops.
- `drawStroke(el, p)` - Animates SVG path drawing using `stroke-dasharray` and `stroke-dashoffset`.

## Content-Adaptive Visual Archetypes

### 1. Technical & Science Explainers (Diagrammatic Priority)

Prioritize crystal-clear mental models and high visual recall:

- **Flowchart Nodes:** Rounded rectangles (`rx="18"`, fill `#151924`, stroke `2px` in `#38BDF8` or `#E63946`) with a crisp icon + 1-3 word label. Reveal nodes sequentially in sync with narration using `easeOutBack` scale (`0.85 -> 1.0`) and opacity (`0 -> 1`).
- **Animated Connectors:** Curved SVG cubic bezier paths (`stroke-width="3.5"`, `stroke-linecap="round"`) with arrowheads. Draw lines progressively via `stroke-dashoffset` as the narrator explains the relationship, and optionally move a glowing `#FACC15` data packet dot along `path.getPointAtLength(len * p)`.
- **Split Comparisons (Before vs. After / A vs. B):** Two stacked cards (in 9:16) or side-by-side cards (in 16:9), accenting the problem side in `#E63946` and the solution/mechanism in `#38BDF8`.
- **Metric / Concept Callouts:** Large `Roboto Mono` numbers that count up smoothly (`Math.round(lerp(0, target, easeOutCubic(p)))`) inside a bordered card.

### 2. Personal Incidents & Storytelling

Keep characters and objects lively, joyful, and visually consistent across every video:

- **Signature Geometric Stickman Rig:**
  - Built from simple rounded SVG primitives (`stroke-linecap="round"`, `stroke-width="10"`):
    - Head: Circle (`r="26"`, fill `#0B0D12`, stroke `#F8FAFC` or `#E63946` for the narrator).
    - Torso: Vertical line or rounded pill (`#F8FAFC`).
    - Articulated Limbs: Upper/lower arms and legs grouped with `<g transform="translate(x,y) rotate(deg)">`.
  - **Subtle Life Motion:** Add gentle breathing (`Math.sin(timeMs / 450) * 2.5px` torso bob), subtle head nod while speaking, and expressive arm gestures (pointing, shrugging, waving) tied to story beats.
- **Consistent Everyday Symbols (2.5px-3.5px stroke, brand fills):**
  - **Auto-Rickshaw:** Iconic curved yellow/gold canopy (`#FACC15`), dark cabin (`#151924`), red stripe (`#E63946`), spinning wheel spokes rotated by `(timeMs * 0.4) % 360`, plus tiny animated motion lines behind it.
  - **Phone / Notification:** Rounded rectangle with red notification badge (`#E63946`) that pops in with `easeOutBack`.
  - **Clock / Time Passing:** Circle with rotating minute/hour hands driven by `progress()`.
  - **Speech / Thought Bubbles:** Clean pill with tail popping above the stickman's head with a single iconic symbol or 1-2 keywords.

### 3. Moral & Reflective Explainers

Use restraint and negative space so the message lands:

- **Minimalist Kinetic Focus:** Slow-drifting subtle radial gradient behind a central geometric metaphor (e.g., balancing scale, rising sun arc, diverging paths, concentric ripples).
- **Quote / Takeaway Frames:** Left red accent bar (`width: 6px`, `#E63946`) drawing top-to-bottom, followed by a clean 3-6 word core takeaway fading in cleanly above the caption zone.

## Scene Transitions

Keep transitions crisp (`250ms` to `400ms`) so they feel energetic without wasting narration time:

- **Cross-Fade + Subtle Lift:** Outgoing scene fades `1 -> 0` and translates `0 -> -24px`; incoming scene fades `0 -> 1` and translates `+24px -> 0`.
- **Red Accent Wipe (Section Divider):** A sleek `#E63946` bar sweeps across the stage in `300ms` on major chapter shifts, paired with a subtle `whoosh` SFX.
