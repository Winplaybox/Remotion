---
name: HORIZON 2094
colors:
  surface: '#11131a'
  surface-dim: '#11131a'
  surface-bright: '#373940'
  surface-container-lowest: '#0c0e14'
  surface-container-low: '#191b22'
  surface-container: '#1d1f26'
  surface-container-high: '#282a31'
  surface-container-highest: '#33353c'
  on-surface: '#e1e2eb'
  on-surface-variant: '#b9cacb'
  inverse-surface: '#e1e2eb'
  inverse-on-surface: '#2e3037'
  outline: '#849495'
  outline-variant: '#3b494b'
  surface-tint: '#00dbe9'
  primary: '#dbfcff'
  on-primary: '#00363a'
  primary-container: '#00f0ff'
  on-primary-container: '#006970'
  inverse-primary: '#006970'
  secondary: '#ffb0c9'
  on-secondary: '#640034'
  secondary-container: '#e1037d'
  on-secondary-container: '#fffbff'
  tertiary: '#fff4e8'
  on-tertiary: '#412d00'
  tertiary-container: '#ffd386'
  on-tertiary-container: '#7d5800'
  error: '#ffb4ab'
  on-error: '#690005'
  error-container: '#93000a'
  on-error-container: '#ffdad6'
  primary-fixed: '#7df4ff'
  primary-fixed-dim: '#00dbe9'
  on-primary-fixed: '#002022'
  on-primary-fixed-variant: '#004f54'
  secondary-fixed: '#ffd9e3'
  secondary-fixed-dim: '#ffb0c9'
  on-secondary-fixed: '#3e001e'
  on-secondary-fixed-variant: '#8e004c'
  tertiary-fixed: '#ffdea8'
  tertiary-fixed-dim: '#ffba20'
  on-tertiary-fixed: '#271900'
  on-tertiary-fixed-variant: '#5e4200'
  background: '#11131a'
  on-background: '#e1e2eb'
  surface-variant: '#33353c'
typography:
  headline-lg:
    fontFamily: Space Grotesk
    fontSize: 40px
    fontWeight: '700'
    lineHeight: 44px
    letterSpacing: -0.02em
  headline-lg-mobile:
    fontFamily: Space Grotesk
    fontSize: 28px
    fontWeight: '700'
    lineHeight: 32px
    letterSpacing: -0.02em
  headline-md:
    fontFamily: Space Grotesk
    fontSize: 24px
    fontWeight: '700'
    lineHeight: 28px
    letterSpacing: -0.01em
  headline-sm:
    fontFamily: Space Grotesk
    fontSize: 18px
    fontWeight: '600'
    lineHeight: 22px
    letterSpacing: 0em
  body-lg:
    fontFamily: Inter
    fontSize: 16px
    fontWeight: '400'
    lineHeight: 24px
    letterSpacing: 0em
  body-md:
    fontFamily: Inter
    fontSize: 14px
    fontWeight: '400'
    lineHeight: 20px
    letterSpacing: 0em
  body-sm:
    fontFamily: Inter
    fontSize: 12px
    fontWeight: '400'
    lineHeight: 16px
    letterSpacing: 0.01em
  label-lg:
    fontFamily: JetBrains Mono
    fontSize: 14px
    fontWeight: '700'
    lineHeight: 18px
    letterSpacing: 0.08em
  label-md:
    fontFamily: JetBrains Mono
    fontSize: 12px
    fontWeight: '600'
    lineHeight: 16px
    letterSpacing: 0.08em
  label-sm:
    fontFamily: JetBrains Mono
    fontSize: 10px
    fontWeight: '600'
    lineHeight: 14px
    letterSpacing: 0.1em
spacing:
  gutter: 0.75rem
  margin: 1rem
  space-xs: 0.25rem
  space-sm: 0.5rem
  space-md: 0.75rem
  space-lg: 1rem
  space-xl: 1.5rem
---

## Brand & Style

This design system powers **HORIZON 2094**, a high-velocity, 90s-anime cyberpunk mobile driving game built for YouTube Playables. It targets arcade racing fans and retro-futurist enthusiasts, evoking the adrenaline of late-night Tokyo expressway runs, CRT arcade cabinets, and classic cel-shaded mecha/cyberpunk OVA interfaces.

The visual language blends **Retro / Vaporwave** with **High-Contrast / Bold** tactical HUDs:
- **Skewed Tactical Geometry**: Panels, badges, and action buttons utilize subtle negative skews (`-8deg` to `-12deg`) and chamfered corners to convey forward momentum and anime-style cockpit instrumentation.
- **Arcade Precision**: Every interactive element is engineered for instant thumb recognition in fast-paced mobile play, prioritizing high-contrast legibility over decorative clutter.
- **VHS & CRT Texture**: Subtle horizontal scanline overlays (2%â€“4% opacity) and micro-chromatic aberration on critical alerts (e.g., nitrous overcharge, lap records) anchor the 1994-meets-2094 aesthetic without impeding gameplay visibility.

## Colors

The palette is anchored in deep midnight obsidian (`#07090F` base, `#0B0F19` elevated surface) to maximize contrast for neon HUD telemetry and keep the player's focus on the track.

- **Primary (`#00F0FF` â€” Neon Cyan)**: Reserved for primary navigation, active speed/telemetry readouts, selected vehicle states, and primary CTAs (e.g., `RACE`, `BOOST`).
- **Secondary (`#FF2E93` â€” Electric Magenta)**: Used for rival/enemy indicators, drift multipliers, critical warnings, and high-energy accents.
- **Tertiary (`#FFB800` â€” Amber)**: Dedicated to lap records, trophy/rank badges, caution states, and currency/unlocks.
- **Neutral (`#07090F` / `#0B0F19`)**: Forms the dark obsidian canvas and translucent HUD backing. Text uses `#F4F7FF` for primary readouts and `#8A94A6` for secondary metadata.

## Typography

Typography pairs geometric anime-inspired display headings with crisp, tabular monospace telemetry:
- **Headlines (`Space Grotesk`)**: Bold, angular, and uppercase-friendly for track titles, countdowns (`3.. 2.. 1.. GO!`), and garage headers.
- **Body (`Inter`)**: Clean and unobtrusive for settings descriptions, mission briefings, and YouTube Playables system dialogs.
- **Telemetry & Labels (`JetBrains Mono`)**: Enforces `tabular-nums` on all speedometers, lap timers, and leaderboard ranks so numbers never jitter during high-speed updates. All labels are uppercase with wide tracking (`0.08em`â€“`0.1em`).

## Layout & Spacing

The layout uses a **Fluid Grid** optimized for mobile-first YouTube Playables viewports (both portrait and landscape), keeping interactive controls within natural thumb zones while leaving the center 60% of the screen unobstructed for driving.

- **Mobile (< 600px)**: 4-column fluid grid with `0.75rem` (12px) gutters and `1rem` (16px) safe-area margins.
- **Tablet / Landscape (600px â€“ 1024px)**: 8-column fluid grid; HUD clusters anchor to the bottom-left and bottom-right corners.
- **Desktop (> 1024px)**: 12-column fluid grid capped at `1200px` max-width for garage/menu overlays, while in-race HUDs remain anchored to viewport corners.

## Elevation & Depth

Depth is achieved through **Tonal Layers**, **Glassmorphism**, and **Crisp Neon Borders** rather than traditional drop shadows:
- **Base Canvas (`#07090F`)**: The deepest layer behind menus and modal overlays.
- **Tactical HUD Panels (`#0B0F19` at 80%â€“88% opacity)**: Paired with a `12px` backdrop blur and a `1px` ghost border (`rgba(0, 240, 255, 0.25)`) to separate telemetry from the 3D racing viewport.
- **Active / Focused States**: Elevated with a `1px` solid neon border (`#00F0FF` or `#FF2E93`) and a tight outer glow (`0 0 12px rgba(0, 240, 255, 0.35)`).

## Shapes

The design system uses **Sharp (`0px`)** corners across all UI containers, buttons, and badges. To capture the 90s-anime mecha and arcade aesthetic, primary containers and action buttons apply a `-10deg` horizontal skew (`transform: skewX(-10deg)`) with un-skewed inner text, or 45-degree chamfered corner clips (`clip-path`).

## Components

- **Buttons**: Sharp, `-10deg` skewed containers. Primary CTAs use solid `#00F0FF` fill with `#07090F` bold `JetBrains Mono` text. Secondary/ghost buttons use `#0B0F19` fill with a `1px` `#00F0FF` or `#FF2E93` border.
- **HUD Badges & Chips**: Compact, high-contrast rectangular tags (`label-sm`) with a `2px` left accent bar. Used for rank (`S+`), drift combos (`x4`), and track sectors.
- **Lists (Leaderboards & Garage)**: Full-width rows with `1px` bottom dividers (`rgba(255, 255, 255, 0.08)`). Active player rows highlight with a `#00F0FF` left border and subtle cyan tint (`rgba(0, 240, 255, 0.08)`).
- **Checkboxes & Radio Buttons**: Sharp `16px` squares with `1px` `#8A94A6` borders; checked states fill with `#00F0FF` and a crisp `#07090F` checkmark or inner block.
- **Input Fields**: Dark `#07090F` recessed boxes with `1px` ghost borders, `JetBrains Mono` input text, and a `#00F0FF` bottom/outer border on focus.
- **Cards (Vehicle & Track Select)**: Translucent `#0B0F19` panels with chamfered top-right corners, displaying vehicle stats via segmented horizontal bar meters.
- **Game-Specific HUDs**:
  - **Speedometer & Nitrous Gauge**: Anchored bottom-right, using `headline-lg` tabular numerals and a segmented `#00F0FF` / `#FF2E93` boost bar.
  - **VHS Scanline Overlay**: A pointer-events-none full-screen layer with subtle `2px` repeating horizontal lines at 3% opacity.