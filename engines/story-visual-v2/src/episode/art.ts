import type { ParticleKind } from "../types";
import type { StoryStyleId } from "../presets";
import { mindNestCount, mindNestPageMood, type PageMood } from "../../../../content/mindnest/fables";

/**
 * Per-episode ART manifests: one background plate + pose cut-outs per page, positioned in 1080x1920 frame pixels.
 * Language-free: every channel renders exactly this; only voice + text change.
 *
 * Times are FRACTIONS of the page (0 = page start, 1 = page end) so a slower language stretches the action with it.
 * Art for a fable lives in public/<style.assetDir>/fable-<n>/ (backgrounds jpg, cut-outs webp with alpha).
 */

export type Enter = "hop" | "slide-left" | "slide-right" | "rise" | "drop" | "none";
export type Idle = "breathe" | "gallop" | "sad" | "wave" | "still";

export interface PathKey { t: number; x: number; y: number; s?: number }

export interface Actor {
  /** File in the fable folder. */
  src: string;
  /** Width on screen (px); height follows the image. */
  w: number;
  /** Feet anchor: horizontal centre + ground line (px). */
  x: number;
  y: number;
  enter: Enter;
  /** Page fraction when it appears / fades out (pose swaps cross-fade over ~8 frames). */
  at?: number;
  until?: number;
  idle: Idle;
  /** Optional travel: x/y feet positions over the page (overrides x/y). */
  path?: PathKey[];
  /** Mud splash burst when it lands (drop). */
  splash?: string;
  /** Contact shadow width share (default 0.8). */
  shadow?: number;
}

export interface Butterfly {
  src: string;
  /** Centre positions; s = width px. Holds the last key after it. */
  path: PathKey[];
  /** Page fraction after which wings flap slowly (landed). */
  restAt?: number;
}

export interface PageArt {
  bg: string;
  particles: ParticleKind;
  particleColor: string;
  actors: Actor[];
  butterfly?: Butterfly;
  /** Warm light pool behind the characters (CSS colour) — dusk / night pages. */
  glow?: string;
  /** CSS filter on the plate only (dusk / storm grade). */
  plateFilter?: string;
  /** CSS filter on the rig-drawn cast (so it sits in the same light as the plate). */
  castFilter?: string;
}

export interface EpisodeArt {
  /** Folder of the plates / emblem / painted cut-outs. Rig episodes REFERENCE the shared plates here (never copy them). */
  dir: string;
  /**
   * true = the cast on every page is drawn by the story-diorama rig from the fable's own scene definitions
   * (content/mindnest/fables.ts), so the animals always match the script. false/absent = hand-painted cut-outs in `dir`.
   */
  rig?: boolean;
  /** Hook card: emblem over a softened first plate. */
  title: { bg: string; emblem: string };
  /** One entry per non-title page, in order: story x4, moral, goodbye. */
  pages: PageArt[];
}

const B = "butterfly.webp";

/** Fable 1 "patience" — Chintu, mum Rani, the blue butterfly. Storybook Classic. */
const PATIENCE_STORYBOOK: EpisodeArt = {
  dir: "mindnest-v2/storybook-classic/fable-1",
  title: { bg: "bg-p1.jpg", emblem: "emblem.webp" },
  pages: [
    // 1. Chintu lives with his mum Rani; he loves to run.
    { bg: "bg-p1.jpg", particles: "pollen", particleColor: "#FFE7A0",
      actors: [{ src: "p1-pair.webp", w: 860, x: 540, y: 1545, enter: "hop", idle: "breathe" }] },
    // 2. He sees a shining blue butterfly — "I'll catch it!" — and runs after it.
    { bg: "bg-p2.jpg", particles: "petals", particleColor: "#F4A6C0",
      actors: [
        { src: "p2-leap.webp", w: 540, x: 390, y: 1560, enter: "slide-left", until: 0.66, idle: "breathe" },
        { src: "p2-run.webp", w: 660, x: 420, y: 1560, enter: "none", at: 0.64, idle: "gallop", path: [{ t: 0.64, x: 380, y: 1560 }, { t: 1, x: 640, y: 1560 }] }
      ],
      butterfly: { src: B, path: [{ t: 0, x: 860, y: 860, s: 96 }, { t: 0.2, x: 760, y: 780, s: 100 }, { t: 0.45, x: 700, y: 830, s: 100 }, { t: 0.65, x: 860, y: 720, s: 96 }, { t: 1, x: 1010, y: 600, s: 90 }] } },
    // 3. The faster he runs, the faster it flies. Splash! He slips into the mud.
    { bg: "bg-p3.jpg", particles: "leaves", particleColor: "#C9973E",
      actors: [
        { src: "p2-run.webp", w: 620, x: 300, y: 1530, enter: "slide-left", until: 0.55, idle: "gallop", path: [{ t: 0, x: 200, y: 1530 }, { t: 0.55, x: 560, y: 1540 }] },
        { src: "p3-muddy.webp", w: 540, x: 540, y: 1600, enter: "drop", at: 0.55, idle: "sad", splash: "#6E4A26" }
      ],
      butterfly: { src: B, path: [{ t: 0, x: 620, y: 860, s: 90 }, { t: 0.25, x: 820, y: 760, s: 88 }, { t: 0.5, x: 980, y: 600, s: 80 }, { t: 0.62, x: 1160, y: 470, s: 72 }] } },
    // 4. "Sit quietly and wait." Chintu sits still... and the butterfly lands on his nose.
    { bg: "bg-p4.jpg", particles: "pollen", particleColor: "#FFF2C0",
      actors: [{ src: "p4-calm.webp", w: 900, x: 540, y: 1550, enter: "rise", idle: "still" }],
      // Nose of the cub in p4-calm.webp is at (0.631, 0.477) of the image -> (658, 1124) on screen.
      butterfly: { src: B, restAt: 0.86, path: [{ t: 0, x: 1180, y: 560, s: 96 }, { t: 0.45, x: 1180, y: 560, s: 96 }, { t: 0.58, x: 930, y: 700, s: 96 }, { t: 0.72, x: 780, y: 900, s: 90 }, { t: 0.86, x: 660, y: 1096, s: 78 }] } },
    // 5. Moral.
    { bg: "bg-p5.jpg", particles: "petals", particleColor: "#FFC46B", glow: "rgba(255,196,110,0.55)",
      actors: [{ src: "p5-hug.webp", w: 820, x: 540, y: 1560, enter: "hop", idle: "breathe" }] },
    // 6. See you tomorrow.
    { bg: "bg-outro.jpg", particles: "fireflies", particleColor: "#FFD877", glow: "rgba(255,206,110,0.45)",
      actors: [{ src: "outro-wave.webp", w: 820, x: 540, y: 1565, enter: "rise", idle: "wave" }] }
  ]
};


const PAINTED: Partial<Record<StoryStyleId, Record<number, EpisodeArt>>> = {
  "storybook-classic": { 1: PATIENCE_STORYBOOK }
};

/** Shared painted plates (fable 1's folder). Fable 1's own pages use p3 (the mud puddle), which is patience-specific. */
const SHARED_DIR = "mindnest-v2/storybook-classic/fable-1";
const PLATES: Record<PageMood, string[]> = {
  day: ["bg-p1.jpg", "bg-p2.jpg", "bg-p4.jpg", "bg-p1.jpg", "bg-p5.jpg", "bg-p5.jpg"],
  dusk: ["bg-p5.jpg", "bg-p5.jpg", "bg-p5.jpg", "bg-p5.jpg", "bg-p5.jpg", "bg-outro.jpg"],
  night: ["bg-outro.jpg", "bg-outro.jpg", "bg-outro.jpg", "bg-outro.jpg", "bg-outro.jpg", "bg-outro.jpg"],
  storm: ["bg-p4.jpg", "bg-p4.jpg", "bg-p4.jpg", "bg-p4.jpg", "bg-p4.jpg", "bg-p4.jpg"]
};
const PLATE_FILTER: Record<PageMood, string | undefined> = {
  day: undefined,
  dusk: undefined,
  night: undefined,
  storm: "brightness(0.62) saturate(0.7) contrast(1.05)"
};
const CAST_FILTER: Record<PageMood, string | undefined> = {
  day: undefined,
  dusk: "sepia(0.12) saturate(1.05) brightness(0.98)",
  night: "brightness(0.8) saturate(0.9)",
  storm: "brightness(0.72) saturate(0.85)"
};
const PARTICLES: Record<PageMood, { kind: ParticleKind; color: string }> = {
  day: { kind: "pollen", color: "#FFE7A0" },
  dusk: { kind: "petals", color: "#FFC46B" },
  night: { kind: "fireflies", color: "#FFD877" },
  storm: { kind: "leaves", color: "#C9973E" }
};

/** Fable n >= 2: every page = shared painted plate + the cast the fable itself defines (species follow the script). */
function rigEpisode(n: number): EpisodeArt {
  const pages: PageArt[] = Array.from({ length: 6 }, (_, i) => {
    const mood = mindNestPageMood(n, Math.min(i, 4));
    const pk = PARTICLES[mood];
    return {
      bg: PLATES[mood][i]!, particles: pk.kind, particleColor: pk.color, actors: [],
      ...(PLATE_FILTER[mood] ? { plateFilter: PLATE_FILTER[mood]! } : {}),
      ...(CAST_FILTER[mood] ? { castFilter: CAST_FILTER[mood]! } : {}),
      ...(i >= 4 ? { glow: "rgba(255,196,110,0.45)" } : {})
    };
  });
  return { dir: SHARED_DIR, rig: true, title: { bg: PLATES.day[0]!, emblem: "emblem.webp" }, pages };
}

const RIG_STYLES: StoryStyleId[] = ["storybook-classic"];

export function episodeArtFor(style: StoryStyleId, fable: number): EpisodeArt | null {
  const painted = PAINTED[style]?.[fable];
  if (painted) return painted;
  if (RIG_STYLES.includes(style) && Number.isInteger(fable) && fable >= 2 && fable <= mindNestCount()) return rigEpisode(fable);
  return null;
}

/** Fables that can render as a full V2 episode in this style (everything else fails closed). */
export function fablesWithArt(style: StoryStyleId): number[] {
  const out: number[] = [];
  for (let n = 1; n <= mindNestCount(); n++) if (episodeArtFor(style, n)) out.push(n);
  return out;
}
