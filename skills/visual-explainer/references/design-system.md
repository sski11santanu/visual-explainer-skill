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

### Portrait 9:16 (`1080 x 1920`) - Default Mobile Reels / Shorts

Platform UI overlays occupy the top bar (`0-140px`), the right-edge action column (`x: 920-1080px` in the lower half), and the bottom username/caption bar (`y: 1500-1920px`).

- **Visual Stage (Animations & Diagrams):**
  - `top: 150px`, `left: 64px`, `right: 64px`, `height: 1050px` (`y: 150px` to `1200px`).
  - Keep focal diagrams and characters inside this upper-middle zone so captions never cover them.
- **Static Kinetic Caption Band (3rd Quarter from Top):**
  - Fixed position throughout the entire video: `top: 1250px`, `height: 210px` (`y: 1250px` to `1460px`, ~65%-76% from top).
  - Horizontal bounds: symmetrically centered with `left: 110px`, `right: 110px` (max width `860px`, centered visually on the 1080px canvas while staying clear of edge UI).
  - Caption font size: `54px` (`font-weight: 800`, `line-height: 1.25`), centered vertically inside the band.
- **Bottom UI Dead Zone:** `y: 1500px` to `1920px` (keep empty except subtle ambient background).

### Landscape 16:9 (`1920 x 1080`) - Widescreen & Long-Form (>3 min)

Designed so viewers watching on mobile (both landscape and portrait preview) can read every label effortlessly.

- **Visual Stage:**
  - `top: 64px`, `left: 96px`, `right: 96px`, `height: 780px` (`y: 64px` to `844px`).
  - Minimum diagram label size: `30px`; headings: `52px-64px`.
- **Static Kinetic Caption Band (Bottom with Margin):**
  - Fixed position: `bottom: 64px`, `height: 130px` (`y: 886px` to `1016px`), centered with `max-width: 1400px`.
  - Caption font size: `50px` (`font-weight: 800`).

## Kinetic Caption Rules

1. **Chunk Size:** Group words into natural spoken phrases of **3 to 5 words** (max ~28 characters per line, never exceeding 2 lines). Break chunks at punctuation or pauses >250ms.
2. **Active Word Highlight:** At any timestamp `timeMs`, the word whose `[start_ms, end_ms]` spans `timeMs` receives:
   - Color transition to `--warm-gold` (`#FACC15`) (or `--primary-red` `#E63946` for high-drama emphasis words).
   - Slight magnification: `transform: scale(1.12)` with `transform-origin: center bottom`.
   - Subtle text glow: `text-shadow: 0 0 24px rgba(250, 204, 21, 0.35)`.
3. **Zero Layout Jitter:** Render each word as an `inline-block` span with fixed horizontal spacing (`gap: 14px`) so scaling the active word never shifts neighboring words.
4. **Roman Script Only:** Always use clean Roman script (natural Roman Hindi / Hinglish for Hindi speech, e.g., `"Kal subah jab main auto mein baitha..."`).
