# Design System & Safe-Zone Specification

## Brand Palette (Dark Mode Default)

All visual explainers use a cohesive dark-mode palette engineered for high contrast on mobile OLED screens across technical, personal story, and moral niches.

| Token | Hex / Value | Usage |
| :--- | :--- | :--- |
| `--bg-canvas` | `#0B0D12` | Primary obsidian video background |
| `--bg-surface` | `#151924` | Elevated cards, diagram nodes, terminal panels |
| `--bg-surface-2` | `#1E2433` | Nested chips, active containers |
| `--primary-red` | `#E63946` | Signature brand accent, focal highlights, key alerts, primary paths |
| `--primary-red-soft` | `rgba(230, 57, 70, 0.16)` | Soft glow or badge tint behind primary elements |
| `--cool-blue` | `#38BDF8` | Technical nodes, data flows, secondary arrows, cool accents |
| `--cool-blue-soft` | `rgba(56, 189, 248, 0.15)` | Soft tint for technical/system nodes |
| `--warm-gold` | `#FACC15` | Active spoken word highlight, key takeaways, spark accents |
| `--warm-gold-soft` | `rgba(250, 204, 21, 0.16)` | Subtle emphasis fill |
| `--text-primary` | `#F8FAFC` | Main titles, diagram labels, inactive caption words |
| `--text-muted` | `#94A3B8` | Subtitles, secondary annotations, axis labels |
| `--border-subtle` | `rgba(255, 255, 255, 0.14)` | Crisp 1.5px-2px borders on cards and containers |
| `--border-strong` | `rgba(255, 255, 255, 0.30)` | Active card outlines and emphasis frames |

## Typography (Pre-Installed Local Fonts)

Use fonts installed locally on the VM so offline Chromium rendering is instant and pixel-sharp:

- **Display / Headings & Captions:** `'Plus Jakarta Sans', 'Inter', sans-serif` (weights 700, 800)
- **Body / Diagram Labels:** `'Inter', 'DM Sans', sans-serif` (weights 500, 600)
- **Technical / Code / Metrics:** `'Roboto Mono', monospace` (weights 500, 700)

## Layout & Safe Zones

### Clean Top Chrome (No Corner Section Pills)

- **Do NOT render persistent top-left section/chapter pills.** Keep only the ultra-thin top progress bar (`5px`) and let each scene's own visual composition introduce concepts cleanly.

### Portrait 9:16 (`1080 x 1920`) - Default Mobile Reels / Shorts

Platform UI overlays occupy the top bar (`0-140px`), the right-edge action column (`x: 920-1080px` in the lower half), and the bottom username/caption bar (`y: 1500-1920px`).

- **Visual Stage (Animations & Diagrams):**
  - `top: 120px`, `left: 50px`, `right: 50px`, `height: 1090px` (`y: 120px` to `1210px`).
  - Keep focal diagrams, custom images, and characters inside this upper-middle zone so captions never cover them.
- **Static Kinetic Caption Band (3rd Quarter from Top, Dead-Center):**
  - Fixed position throughout the entire video: `top: 1255px`, `height: 215px` (`y: 1255px` to `1470px`, ~65%-76% from top).
  - Horizontal bounds: **symmetrically centered** with `left: 110px`, `right: 110px` (max width `860px`, visually dead-center on the `1080px` canvas while keeping comfortable side margins).
  - Caption font size: `52px` (`font-weight: 800`, `line-height: 1.28`), centered vertically inside the band.
- **Bottom UI Dead Zone:** `y: 1500px` to `1920px` (keep empty except subtle ambient background).

### Landscape 16:9 (`1920 x 1080`) - Widescreen & Long-Form (>3 min)

- **Visual Stage:** `top: 60px`, `left: 96px`, `right: 96px`, `height: 785px` (`y: 60px` to `845px`). Minimum diagram label size: `30px`; headings: `52px-64px`.
- **Static Kinetic Caption Band (Bottom with Margin, Dead-Center):** `bottom: 64px`, `height: 130px` (`y: 886px` to `1016px`), centered with `max-width: 1400px`, font size `50px`.

## Custom User Image Framing & Integration

When the user supplies optional photos, creator portraits, or brand logos during Storyboard Approval:

- **Zero Distortion:** Always preserve native aspect ratio (`preserveAspectRatio="xMidYMid slice"` in SVG `<image>` or `object-fit: cover` for portraits/scenes; `preserveAspectRatio="xMidYMid meet"` or `object-fit: contain` for logos).
- **Portraits & Creator Photos:** Clip inside crisp circular (`clip-path: circle(50%)`) or squircle (`rx="28"`) frames ringed by a `3.5px` brand accent border (`#E63946`, `#38BDF8`, or `#FACC15`) and subtle soft drop shadow.
- **Brand / Game Logos:** Place inside dark-matte elevated badge cards (`#151924`, subtle border + ambient glow behind logo) with generous inner padding (`>= 24px`) so logos with light or transparent backgrounds look intentional on `#0B0D12`.
- **Screenshots / Scene Photos:** Frame inside rounded cards (`rx="24"`) with subtle dark edge vignette and smooth Ken Burns zoom (`1.0 -> 1.06`) so they feel native to the motion graphics.
- **Deterministic Loading:** Embed custom images as inline base64 data URIs (or verified local file paths) so Headless Chromium paints them instantly on frame 0 with zero flicker.

## Kinetic Caption Rules (Zero Overlap & Zero Jitter)

1. **Chunk Size:** Group words into natural spoken phrases of **3 to 5 words** (max ~24 characters per line, never exceeding 2 lines). Break chunks at punctuation or pauses >250ms.
2. **Active Word Highlight:** Color transition to `--warm-gold` (`#FACC15`), slight magnification `transform: scale(1.12)` (`transform-origin: center center`), and soft glow.
3. **Generous Inter-Word Spacing:** Use `gap: 14px 26px` on `#caption-line` and `padding: 0 4px` on `.cap-word` so enlarging the active word **never overlaps** neighboring words while base positions stay static.
4. **Roman Script Only:** Always use clean Roman script (natural Roman Hindi / Hinglish for Hindi speech).

## Strict Anti-Overflow & Container Fitting Rules

- **Width Budget:** Every card, pill, badge, and counter box must reserve at least `32px` of horizontal padding on BOTH left and right edges (`maxTextWidth = boxWidth - 64`).
- **Dynamic Readouts:** Size containers for the widest final string, split long values onto two clean stacked lines, AND call `autoFitSvgText(el, maxWidth)` inside `renderScenes(ms)`.
- **Clip Contained Effects:** Always apply an SVG `<clipPath>` to light beams, waves, parallax layers, and lenses inside framed cards.
