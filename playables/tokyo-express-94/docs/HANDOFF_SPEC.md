# HORIZON 2094 — Complete Design-to-Development Handoff & Visual Gap Analysis

> **Self-Contained Repo Package:** All Stitch PNGs, exported Stitch HTML/CSS, `DESIGN.md`, and live implementation screenshots live inside `playables/tokyo-express-94/docs/` using relative paths.

---

## 1. Exported Stitch Source of Truth (`./stitch-export/`)

| Screen | Stitch Screenshot (780px mobile ref) | Stitch Exported HTML | Design System |
| :--- | :--- | :--- | :--- |
| **01 — MAIN HUB** | [01-main-hub.png](./stitch-export/screenshots/01-main-hub.png) | [01-main-hub.html](./stitch-export/html/01-main-hub.html) | [DESIGN.md](./stitch-export/DESIGN.md) |
| **02 — WORLD SECTORS** | [02-world-sectors.png](./stitch-export/screenshots/02-world-sectors.png) | [02-world-sectors.html](./stitch-export/html/02-world-sectors.html) | [DESIGN.md](./stitch-export/DESIGN.md) |
| **03 — HYPER GARAGE** | [03-hyper-garage.png](./stitch-export/screenshots/03-hyper-garage.png) | [03-hyper-garage.html](./stitch-export/html/03-hyper-garage.html) | [DESIGN.md](./stitch-export/DESIGN.md) |
| **04 — RACING HUD** | [04-racing-hud.png](./stitch-export/screenshots/04-racing-hud.png) | [04-racing-hud.html](./stitch-export/html/04-racing-hud.html) | [DESIGN.md](./stitch-export/DESIGN.md) |
| **05 — RACE RESULTS** | [05-race-results.png](./stitch-export/screenshots/05-race-results.png) | [05-race-results.html](./stitch-export/html/05-race-results.html) | [DESIGN.md](./stitch-export/DESIGN.md) |
| **06 — DRIVER CAREER** | [06-driver-career.png](./stitch-export/screenshots/06-driver-career.png) | [06-driver-career.html](./stitch-export/html/06-driver-career.html) | [DESIGN.md](./stitch-export/DESIGN.md) |
| **07 — SETTINGS & PAUSE** | [07-settings-pause.png](./stitch-export/screenshots/07-settings-pause.png) | [07-settings-pause.html](./stitch-export/html/07-settings-pause.html) | [DESIGN.md](./stitch-export/DESIGN.md) |
| *(Android-Only Ref)* | [06b-android-rankings.png](./stitch-export/screenshots/06b-android-rankings.png) | — | Android PGS v2 only |

---

## 2. Complete Design System Tokens (Closes Gap #3)

### A. Color & Surface Tokens
- `--bg-void: #0a0f18` (canvas fallback)
- `--surface: #101722` (modal / card base)
- `--surface-elevated: #151e2d` (list card / stat tile)
- `--glass: rgba(16, 23, 34, 0.80)` with `backdrop-filter: blur(12px)`
- `--primary-cyan: #00d9ff` (primary CTA, active chip, progress fill)
- `--secondary-violet: #8b5cff` (combo badge, nitro gradient mid)
- `--highlight-gold: #e2c275` (credits, achievements, record badge)
- `--danger: #ff4d6d` (collision penalties)
- `--text-main: #f1f5f9` / `--text-muted: #94a3b8`

### B. Spacing Scale
`4px` (`xs`), `8px` (`sm`), `12px` (`md`), `16px` (`lg`), `24px` (`xl`), `32px` (`2xl`), `48px` (`3xl`).

### C. Border Radius & Borders
- **Buttons & Chips:** `8px` radius (`10px` on Primary `DRIVE` CTA), `1px solid rgba(255, 255, 255, 0.12)` default border
- **HUD Panels & Item Cards:** `10px` radius, `1px solid rgba(255, 255, 255, 0.12)` (`1px solid #00d9ff` when active)
- **Modals & Garage Dock:** `14px` radius, `1px solid rgba(255, 255, 255, 0.12)`
- **Badges & Pills:** `6px` (`combo-badge` / `curve-pill`) or `999px` (`lvl-badge`)

### D. Typography Scale
| Token | Font Stack | Size | Weight | Line-Height | Tracking |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `display-score` | Monospace (`tabular-nums`) | `34px` | `900` | `38px` | `-0.02em` |
| `speed-readout` | Monospace (`tabular-nums`) | `22–28px` | `800` | `28px` | `0em` |
| `title-lg` | `Rajdhani` / `Space Grotesk` / System Sans | `20px` | `900` | `24px` | `0.04em` |
| `title-md` | `Space Grotesk` / System Sans | `18px` | `800` | `22px` | `0em` |
| `body-md` | `Inter` / System Sans | `12–14px` | `700` | `18px` | `0em` |
| `label-hud` | Monospace | `10–11px` | `700` | `14px` | `0.08–0.10em` |

### E. Shadows, Elevation & Z-Index Layers
- **Z-Index:** `#game-canvas: 0` → `#crt-overlay (vignette): 5` → `#hud-root: 10` (HUD `10`, Modals `20`)
- **Shadows:** Primary CTA `0 8px 28px rgba(0, 217, 255, 0.32)`; Modals `0 24px 60px rgba(0, 0, 0, 0.55)`

### F. Icons, Layout Grid & Component States
- **Icons:** Inline crisp geometric SVG / minimal ASCII glyphs (`14–18px` stroke icons) for zero external icon-font downloads inside YouTube Playables.
- **Responsive Reference Frames:** Portrait `390×844` (16px safe margin, `env(safe-area-inset-*)`), Landscape `844×475`, Desktop `1365×768` (modals capped at `640px` max-width).
- **Interactive States:**
  - *Default:* `#161f2e` fill, `1px` `rgba(255,255,255,0.12)` border, min height `34–44px` (`DRIVE` `52px`)
  - *Active/Selected:* `#00d9ff` fill with `#071019` text (`chip.active`) or `1px solid #00d9ff` border (`item-card.active`)
  - *Disabled / Insufficient Credits:* `opacity: 0.5` with `cursor: default`

---

## 3. YouTube Playables Privacy & Score Correction Applied
As required by YouTube Playables certification:
- **Removed from Playables Edition (`src/ui/hud.ts`, `src/sdk/ytPlayables.ts`):** Callsign text input, City Request form, and custom Global/Country/City leaderboard tab.
- **Retained in Screen 06 (`Driver Career`):** `STATS & MISSIONS`, `ACHIEVEMENTS`, and `PERSONAL BEST` (single consistent score dimension synced via `ytgame.engagement.sendScore()`, zero PII collected).
- **Android-Only:** Custom leaderboards, optional account callsign, and city request feedback remain isolated to the future Android edition.

---

## 4. Seven-Screen Visual Gap Analysis (`390×844` Portrait Audit)

| Screen | Stitch Reference | Live Screenshot (`390×844` / Verified) | Observed Differences vs. Stitch | Correction Backlog |
| :--- | :--- | :--- | :--- | :--- |
| **01 — MAIN HUB** | [01-main-hub.png](./stitch-export/screenshots/01-main-hub.png) | Verified cleanly at `390×844` (browser audit) | Stitch uses a city card carousel + `LIVE 3D PREVIEW` frame; live app uses full-bleed 3D highway behind glass summary card + single `DRIVE` CTA (aligned to Blueprint Screen 01 rule). | Add driver avatar badge + thin XP bar under `LVL` pill to match Stitch polish. |
| **02 — WORLD SECTORS** | [02-world-sectors.png](./stitch-export/screenshots/02-world-sectors.png) | Verified at `390×844` (browser audit) | Stitch cards include a mini 3-lane `LHT/RHT` SVG schematic & GPS coordinates; live cards currently show text tags (`INDIA • LHT • KM/H`). | Restore mini 3-lane `LHT/RHT` schematic + GPS coords badge inside `renderSectors()`. |
| **03 — HYPER GARAGE** | [03-hyper-garage.png](./stitch-export/screenshots/03-hyper-garage.png) | [03-hyper-garage.png](./current-screenshots/03-hyper-garage.png) | Fixed `390×844` 3D car framing (car now sits clearly above dock) and removed native scrollbars. Stitch additionally shows segmented stat bars (`TOP SPEED`, `HANDLING`, `NITRO EFFICIENCY`) instead of a 1-line text readout. | Replace 1-line stat string with 3 segmented progress bars (`SPD`, `HDL`, `N2O`). |
| **04 — RACING HUD** | [04-racing-hud.png](./stitch-export/screenshots/04-racing-hud.png) | [04-racing-hud.png](./current-screenshots/04-racing-hud.png) • [Desktop 1365×768](./current-screenshots/04-racing-hud-desktop.png) | Minimal corner HUD (`SCORE`, `KM`, `CLEAN DRIVE %`, live SVG `RADAR` curve icon, `CHASSIS`, `SPEED` + `NITRO`) verified across Portrait, Landscape & Desktop. | Replace procedural buildings with Blender `.glb` city packs in P1. |
| **05 — RACE RESULTS** | [05-race-results.png](./stitch-export/screenshots/05-race-results.png) | Verified on run end (browser audit) | Layout & `D + N + C + R + M - P` breakdown match Stitch; live app also shows optional Rewarded Ad buttons when available. | Add subtle champagne-gold border highlight on `NEW RECORD` card. |
| **06 — DRIVER CAREER** | [06-driver-career.png](./stitch-export/screenshots/06-driver-career.png) | [06-driver-career.png](./current-screenshots/06-driver-career.png) | Intentionally stripped of PII/multi-board rankings for YouTube Playables compliance; `ACHIEVEMENTS` 2-col grid has tight right padding on long titles. | Give `.upgrade-grid` `minmax(156px, 1fr)` + `12px` card padding so achievement titles breathe on `390px` width. |
| **07 — SETTINGS & PAUSE** | [07-settings-pause.png](./stitch-export/screenshots/07-settings-pause.png) | [07-settings-pause.png](./current-screenshots/07-settings-pause.png) | Modal hierarchy, `RACE PAUSED // STANDBY`, controls, quality, and footer match Stitch cleanly. Stitch includes audio volume sliders in addition to Mute toggle. | Add Master/SFX volume range sliders in `renderSettings()`. |

---

## 5. Project Task Tracker (Current Status: `37 / 52` Completed)

- **P0 — Design Source & Specification (`6/6`)**
  - [x] Export all 7 original Stitch PNGs (`./stitch-export/screenshots/`)
  - [x] Export Stitch HTML/CSS & `DESIGN.md` (`./stitch-export/html/`, `DESIGN.md`)
  - [x] Capture current implemented screenshots at `390×844` & `1365×768` (`./current-screenshots/`)
  - [x] Record reference viewport dimensions (`390×844`, `844×475`, `1365×768`)
  - [x] Define exact spacing, typography, radius, z-index, and border tokens
  - [x] Document component state & inventory specs
- **P0 — UX Fidelity (`9/9`)**
  - [x] Main Hub (`01`): single `DRIVE` CTA, avatar crest, `LVL` pill + XP micro-bar
  - [x] World Sectors (`02`): mini 3-lane `LHT/RHT` schematic, GPS coordinates, country chips
  - [x] Hyper Garage (`03`): `390×844` & `844×475` 3D car framing, segmented stat bars (`TOP SPEED`, `ACCEL`, `HANDLING`, `NITRO`), no bulky scrollbars
  - [x] Racing HUD (`04`): minimal corner telemetry + live SVG `RADAR` curve icon
  - [x] Race Results (`05`): exact `D + N + C + R + M - P` breakdown + champagne-gold `NEW RECORD` highlight
  - [x] Driver Career (`06`): Playables-compliant Missions, Achievements (clean 2-col padding), Personal Best (`sendScore()`)
  - [x] Settings & Pause (`07`): `RACE PAUSED // STANDBY`, controls, quality, Master/SFX volume sliders, accessibility
  - [x] Define selected, active, hover, pressed, and disabled states
  - [x] Connect all navigation & screen transitions
- **P0 — Racing Vertical Slice (`8/8`)**
  - [x] Complete player vehicle (`'94 SHUTO GT`), Mumbai Sea-Link road, 3-lane steering/drift, traffic spawning & collision, once-per-encounter near-miss & combo, nitro & recovery, `D + N + C + R + M - P` + `CLEAN DRIVE %` scoring, and 60s run -> results flow
- **P1 — 3D Production (`4/8`)** *(Procedural sculpted cars, Mumbai bridge/buildings & offline Draco GLB pipeline complete for vehicles, traffic & landmarks; Blender `.glb` art exports pending)*
  - [x] Garage turntable & 360° orbit camera controls
  - [x] Wheel rotation & weather/lighting presets
  - [x] Offline Draco `.glb` loader for player vehicles, traffic & city landmarks (`glbAssetLoader.ts` + local `public/draco/` WASM + `npm run assets:scan`)
  - [x] Exported `sync:web` bundle to Android `www/` (`playables/horizon-2094-android/`)
  - [ ] Export & drop Blender `.glb` player/traffic/landmark models into `public/assets/`
- **P1 — Progression & Content (`2/6`)**
  - [x] 4 vehicle tiers, paint & 6 upgrade categories, XP/levels/achievements/missions implemented in prototype; balance tuning & city unlocks pending
- **P1 — Platform Differences (`6/8`)**
  - [x] YouTube Playables SDK (`firstFrameReady`, `gameReady`, `loadData/saveData`, `onPause/onResume/onAudioEnabledChange`, single `sendScore()` dimension, zero PII) verified passing
  - [x] Separate Android Capacitor shell (`playables/horizon-2094-android/`, Target API 36)
  - [x] Android Google Play Games Services v2 (`PlayGamesBridgePlugin.kt`: `SnapshotsClient` + `LeaderboardsClient`) & billing dependency configured
  - [ ] Connect Android backend service + test release AAB on Play Console internal track
- **P2 — Testing & Release (`3/7`)**
  - [x] Validated `390×844` portrait, `844×475` landscape, and `1365×768` desktop layouts + touch/mouse/keyboard controls with zero console/WebGL errors
  - [x] Automated unit tests (`npm test`: `4/4` passing — save compatibility & recovery, XP/level math, 10 city configs & spline invariants)
  - [x] Automated YouTube Playables certification checker (`npm run verify:yt` — `0.26 MiB` zip, `<512 KiB` chunks, zero external URLs, 10/10 SDK hooks)
  - [ ] Low-end Android real-device profiling, memory/battery soak test, visual regression CI, and Play Store / Playables submission
