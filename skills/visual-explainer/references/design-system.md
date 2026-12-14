# Design System & Safe-Zone Specification (v4)

## Brand Palette (Dark Mode Default)

All visual explainers use a cohesive dark-mode palette engineered for high contrast on mobile OLED screens across technical, personal story, and moral niches.

| Token | Hex / Value | Usage |
| :--- | :--- | :--- |
| `--bg-canvas` | `#0B0D12` | Primary obsidian video background |
| `--bg-surface` | `#151924` | Elevated cards, diagram nodes, terminal panels |
| `--bg-surface-2` | `#1E2433` | Nested chips, active containers |
| `--glass-bg` | `rgba(21, 25, 36, 0.78)` | Frosted pseudo-3D floating cards |
| `--glass-rim` | `rgba(255, 255, 255, 0.22)` | Top-edge specular highlight on 2.5D surfaces |
| `--primary-red` | `#E63946` | Signature brand accent, focal highlights, key alerts, primary paths |
| `--primary-red-soft` | `rgba(230, 57, 70, 0.18)` | Soft glow or badge tint behind primary elements |
| `--cool-blue` | `#38BDF8` | Technical nodes, data flows, secondary arrows, cool accents |
| `--cool-blue-soft` | `rgba(56, 189, 248, 0.16)` | Soft tint for technical/system nodes |
| `--warm-gold` | `#FACC15` | Active spoken word highlight, key takeaways, spark accents |
| `--warm-gold-soft` | `rgba(250, 204, 21, 0.18)` | Subtle emphasis fill |
| `--text-primary` | `#F8FAFC` | Main titles, diagram labels, inactive caption words |
| `--text-muted` | `#94A3B8` | Subtitles, secondary annotations, axis labels |
| `--border-subtle` | `rgba(255, 255, 255, 0.14)` | Crisp 1.5px-2px borders on cards and containers |
| `--border-strong` | `rgba(255, 255, 255, 0.30)` | Active card outlines and emphasis frames |

## Typography (Pre-Installed Local Fonts)

- **Display / Headings & Captions:** `'Plus Jakarta Sans', 'Inter', sans-serif` (weights 700, 800)
- **Body / Diagram Labels:** `'Inter', 'DM Sans', sans-serif` (weights 500, 600)
- **Technical / Code / Metrics:** `'Roboto Mono', monospace` (weights 500, 700)

## Split Output Architecture (Default)

Deliver **two synchronized 60 FPS videos** so the creator can position, scale, or style subtitles independently in any video editor:

1. **Main Content Video (`<slug>_main_60fps.mp4`):**
   - `1080 x 1920` (9:16 default) or `1920 x 1080` (16:9), `60 FPS`, H.264 `.mp4`, containing all animations, transitions, and audio (narration + stereo SFX), **without subtitles** (`?mode=main`).
   - Visual Stage still respects the upper-middle safe zone (`top: 120px`, `height: 1090px`) so the overlaid subtitle track never collides with diagrams or objects.
   - **No persistent top-left section/chapter pills.** Keep only the ultra-thin top progress bar (`5px`).
2. **Transparent Subtitles Overlay Video (`<slug>_subtitles_60fps.mov`):**
   - **`1080 x 960`**, **`60 FPS`**, **transparent RGBA background** (`qtrle` lossless ARGB `.mov` default; optional `prores` 4444 or `vp9` `.webm`), silent track (`?mode=subtitles`).
   - **Centered Both Horizontally and Vertically:** The caption region sits dead-center inside the `1080 x 960` frame (`display: flex; align-items: center; justify-content: center;`).
   - **Slightly Reduced Max Width:** `max-width: 760px` (`padding: 0 160px` on `1080px` width) for tighter, cleaner two-line rhythm and wider breathing room from screen edges.

## Kinetic Caption Rules (Zero Overlap & Zero Jitter)

1. **Chunk Size:** Group words into natural spoken phrases of **3 to 5 words** (max ~22 characters per line, never exceeding 2 lines). Break chunks at punctuation or pauses >250ms.
2. **Active Word Highlight:** Color transition to `--warm-gold` (`#FACC15`), slight magnification `transform: scale(1.12)` (`transform-origin: center center`), and soft glow + dark drop shadow so it remains razor-sharp over any background.
3. **Generous Inter-Word Spacing:** Use `gap: 14px 26px` on `#caption-line` and `padding: 0 4px` on `.cap-word` so enlarging the active word **never overlaps** neighboring words while base positions stay static.
4. **Roman Script Only:** Always use clean Roman script (natural Roman Hindi / Hinglish for Hindi speech).

## Custom User Image Framing & Integration

When the user supplies optional photos, creator portraits, or brand logos during Storyboard Approval:

- **Zero Distortion:** Always preserve native aspect ratio (`preserveAspectRatio="xMidYMid slice"` / `object-fit: cover` for portraits/scenes; `preserveAspectRatio="xMidYMid meet"` / `object-fit: contain` for logos).
- **Portraits & Creator Photos:** Clip inside circular or squircle frames ringed by a `3.5px` brand accent border (`#E63946`, `#38BDF8`, or `#FACC15`) and soft 3D drop shadow.
- **Brand / Game Logos:** Place inside dark-matte elevated badge cards (`#151924`, subtle border + ambient glow) with generous inner padding (`>= 24px`).
- **Deterministic Loading:** Embed custom images as inline base64 data URIs or verified local file paths so Headless Chromium paints them on frame 0 with zero flicker.

## Strict Anti-Overflow & Container Fitting Rules

- **Width Budget:** Every card, pill, badge, and counter box must reserve at least `32px` of horizontal padding on BOTH left and right edges (`maxTextWidth = boxWidth - 64`).
- **Dynamic Readouts:** Size containers for the widest final string, split long values onto two clean stacked lines, AND call `autoFitSvgText(el, maxWidth)` inside `renderScenes(ms)`.
- **Clip Contained Effects:** Always apply an SVG `<clipPath>` to light beams, waves, parallax layers, and lenses inside framed cards.
