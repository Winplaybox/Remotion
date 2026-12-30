import type { ParticleKind } from "../types";
import type { StoryStyleId } from "../presets";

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
  /** Who is drawn in this cut-out (ids from content/mindnest/cast.json). Must match the fable's script cast. */
  cast: string[];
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
}

export interface EpisodeArt {
  dir: string;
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
      actors: [{ src: "p1-pair.webp", cast: ["chintu", "rani"], w: 860, x: 540, y: 1545, enter: "hop", idle: "breathe" }] },
    // 2. He sees a shining blue butterfly — "I'll catch it!" — and runs after it.
    { bg: "bg-p2.jpg", particles: "petals", particleColor: "#F4A6C0",
      actors: [
        { src: "p2-leap.webp", cast: ["chintu"], w: 540, x: 390, y: 1560, enter: "slide-left", until: 0.66, idle: "breathe" },
        { src: "p2-run.webp", cast: ["chintu"], w: 660, x: 420, y: 1560, enter: "none", at: 0.64, idle: "gallop", path: [{ t: 0.64, x: 380, y: 1560 }, { t: 1, x: 640, y: 1560 }] }
      ],
      butterfly: { src: B, path: [{ t: 0, x: 860, y: 860, s: 96 }, { t: 0.2, x: 760, y: 780, s: 100 }, { t: 0.45, x: 700, y: 830, s: 100 }, { t: 0.65, x: 860, y: 720, s: 96 }, { t: 1, x: 1010, y: 600, s: 90 }] } },
    // 3. The faster he runs, the faster it flies. Splash! He slips into the mud.
    { bg: "bg-p3.jpg", particles: "leaves", particleColor: "#C9973E",
      actors: [
        { src: "p2-run.webp", cast: ["chintu"], w: 620, x: 300, y: 1530, enter: "slide-left", until: 0.55, idle: "gallop", path: [{ t: 0, x: 200, y: 1530 }, { t: 0.55, x: 560, y: 1540 }] },
        { src: "p3-muddy.webp", cast: ["chintu"], w: 540, x: 540, y: 1600, enter: "drop", at: 0.55, idle: "sad", splash: "#6E4A26" }
      ],
      butterfly: { src: B, path: [{ t: 0, x: 620, y: 860, s: 90 }, { t: 0.25, x: 820, y: 760, s: 88 }, { t: 0.5, x: 980, y: 600, s: 80 }, { t: 0.62, x: 1160, y: 470, s: 72 }] } },
    // 4. "Sit quietly and wait." Chintu sits still... and the butterfly lands on his nose.
    { bg: "bg-p4.jpg", particles: "pollen", particleColor: "#FFF2C0",
      actors: [{ src: "p4-calm.webp", cast: ["chintu", "rani"], w: 900, x: 540, y: 1550, enter: "rise", idle: "still" }],
      // Nose of the cub in p4-calm.webp is at (0.631, 0.477) of the image -> (658, 1124) on screen.
      butterfly: { src: B, restAt: 0.86, path: [{ t: 0, x: 1180, y: 560, s: 96 }, { t: 0.45, x: 1180, y: 560, s: 96 }, { t: 0.58, x: 930, y: 700, s: 96 }, { t: 0.72, x: 780, y: 900, s: 90 }, { t: 0.86, x: 660, y: 1096, s: 78 }] } },
    // 5. Moral.
    { bg: "bg-p5.jpg", particles: "petals", particleColor: "#FFC46B", glow: "rgba(255,196,110,0.55)",
      actors: [{ src: "p5-hug.webp", cast: ["chintu", "rani"], w: 820, x: 540, y: 1560, enter: "hop", idle: "breathe" }] },
    // 6. See you tomorrow.
    { bg: "bg-outro.jpg", particles: "fireflies", particleColor: "#FFD877", glow: "rgba(255,206,110,0.45)",
      actors: [{ src: "outro-wave.webp", cast: ["chintu", "rani"], w: 820, x: 540, y: 1565, enter: "rise", idle: "wave" }] }
  ]
};


/** Fable 2 "kindness" — Chintu helps Mimi the lost bunny find her family. Storybook Classic. */
const FABLE_2_STORYBOOK: EpisodeArt = {
  dir: "mindnest-v2/storybook-classic/fable-2",
  title: { bg: "bg-p1.jpg", emblem: "emblem.webp" },
  pages: [
    // 1. One evening Chintu hears crying behind a bush: Mimi the bunny, lost.
    { bg: "bg-p1.jpg", particles: "fireflies", particleColor: "#FFD877", glow: "rgba(255,190,120,0.35)",
      actors: [
        { src: "p1-chintu-hears.webp", cast: ["chintu"], w: 460, x: 300, y: 1560, enter: "slide-left", idle: "breathe" },
        { src: "p1-mimi-cry.webp", cast: ["mimi"], w: 360, x: 800, y: 1580, enter: "rise", at: 0.2, idle: "sad" }
      ] },
    // 2. "Are you going to scare me?" Mimi shivers.
    { bg: "bg-p2.jpg", particles: "fireflies", particleColor: "#FFD877", glow: "rgba(255,190,120,0.35)",
      actors: [
        { src: "p2-chintu-gentle.webp", cast: ["chintu"], w: 520, x: 320, y: 1570, enter: "none", idle: "breathe" },
        { src: "p2-mimi-scared.webp", cast: ["mimi"], w: 360, x: 810, y: 1580, enter: "none", idle: "sad" }
      ] },
    // 3. "I'll help you." He sniffs out tiny bunny footprints.
    { bg: "bg-p3.jpg", particles: "fireflies", particleColor: "#FFD877", glow: "rgba(255,190,120,0.35)",
      actors: [
        { src: "p3-search.webp", cast: ["chintu", "mimi"], w: 760, x: 540, y: 1575, enter: "slide-left", path: [{ t: 0, x: 440, y: 1575 }, { t: 1, x: 600, y: 1575 }], idle: "breathe" }
      ] },
    // 4. The hollow tree: Mimi's family hugs her and thanks Chintu.
    { bg: "bg-p4.jpg", particles: "fireflies", particleColor: "#FFD877", glow: "rgba(255,206,110,0.5)",
      actors: [
        { src: "p4-family.webp", cast: ["mimi"], w: 560, x: 360, y: 1580, enter: "rise", idle: "breathe" },
        { src: "p4-chintu-proud.webp", cast: ["chintu"], w: 400, x: 820, y: 1570, enter: "slide-right", at: 0.15, idle: "breathe" }
      ] },
    // 5. Moral.
    { bg: "bg-p5.jpg", particles: "petals", particleColor: "#FFC46B", glow: "rgba(255,196,110,0.55)",
      actors: [
        { src: "p5-hug.webp", cast: ["chintu", "mimi"], w: 700, x: 540, y: 1560, enter: "hop", idle: "breathe" }
      ] },
    // 6. See you tomorrow.
    { bg: "bg-outro.jpg", particles: "fireflies", particleColor: "#FFD877", glow: "rgba(255,206,110,0.45)",
      actors: [
        { src: "outro-wave.webp", cast: ["chintu", "mimi"], w: 860, x: 540, y: 1565, enter: "rise", idle: "wave" }
      ] }
  ]
};

/** Fable 3 "sharing" — Chintu and Bholu the monkey fight over one mango. Storybook Classic. */
const FABLE_3_STORYBOOK: EpisodeArt = {
  dir: "mindnest-v2/storybook-classic/fable-3",
  title: { bg: "bg-p1.jpg", emblem: "emblem.webp" },
  pages: [
    // 1. One ripe golden mango on a low branch.
    { bg: "bg-p1.jpg", particles: "pollen", particleColor: "#FFE7A0",
      actors: [
        { src: "p1-chintu-look.webp", cast: ["chintu"], w: 440, x: 300, y: 1570, enter: "slide-left", idle: "breathe" },
        { src: "p1-bholu-point.webp", cast: ["bholu"], w: 420, x: 790, y: 1570, enter: "slide-right", idle: "breathe" }
      ] },
    // 2. "It's mine!" "No, mine!" They pull and tug.
    { bg: "bg-p2.jpg", particles: "leaves", particleColor: "#C9973E",
      actors: [
        { src: "p2-tug.webp", cast: ["chintu", "bholu"], w: 900, x: 540, y: 1570, enter: "hop", idle: "breathe" }
      ] },
    // 3. Plop! The mango floats away down the river.
    { bg: "bg-p3.jpg", particles: "leaves", particleColor: "#C9973E",
      actors: [
        { src: "p3-chintu-sad.webp", cast: ["chintu"], w: 440, x: 300, y: 1580, enter: "drop", idle: "sad" },
        { src: "p3-bholu-sad.webp", cast: ["bholu"], w: 360, x: 800, y: 1580, enter: "drop", idle: "sad" }
      ] },
    // 4. Next day they cut the mango in half and eat together.
    { bg: "bg-p4.jpg", particles: "pollen", particleColor: "#FFF2C0",
      actors: [
        { src: "p4-share.webp", cast: ["chintu", "bholu"], w: 880, x: 540, y: 1570, enter: "rise", idle: "breathe" }
      ] },
    // 5. Moral.
    { bg: "bg-p5.jpg", particles: "petals", particleColor: "#FFC46B", glow: "rgba(255,196,110,0.55)",
      actors: [
        { src: "p5-hug.webp", cast: ["chintu", "bholu"], w: 700, x: 540, y: 1560, enter: "hop", idle: "breathe" }
      ] },
    // 6. See you tomorrow.
    { bg: "bg-outro.jpg", particles: "fireflies", particleColor: "#FFD877", glow: "rgba(255,206,110,0.45)",
      actors: [
        { src: "outro-wave.webp", cast: ["chintu", "bholu"], w: 860, x: 540, y: 1565, enter: "rise", idle: "wave" }
      ] }
  ]
};

/** Fable 4 "bravery" — Nini the owl and Chintu face the storm together. Storybook Classic. */
const FABLE_4_STORYBOOK: EpisodeArt = {
  dir: "mindnest-v2/storybook-classic/fable-4",
  title: { bg: "bg-p1.jpg", emblem: "emblem.webp" },
  pages: [
    // 1. Nini the little owl is afraid of the dark and hides in her tree.
    { bg: "bg-p1.jpg", particles: "fireflies", particleColor: "#CFE3FF", glow: "rgba(150,180,255,0.3)",
      actors: [
        { src: "p1-nini-hollow.webp", cast: ["nini"], w: 520, x: 790, y: 1615, enter: "rise", idle: "sad" }
      ] },
    // 2. Boom! A storm comes and brave Chintu trembles.
    { bg: "bg-p2.jpg", particles: "leaves", particleColor: "#8FA6C9", glow: "rgba(170,150,255,0.3)",
      actors: [
        { src: "p2-chintu-scared.webp", cast: ["chintu"], w: 600, x: 480, y: 1590, enter: "drop", idle: "sad" }
      ] },
    // 3. Nini flies down: "Let's sit together."
    { bg: "bg-p3.jpg", particles: "fireflies", particleColor: "#CFE3FF", glow: "rgba(255,206,110,0.4)",
      actors: [
        { src: "p3-chintu-listen.webp", cast: ["chintu"], w: 420, x: 320, y: 1580, enter: "none", idle: "breathe" },
        { src: "p3-nini-comfort.webp", cast: ["nini"], w: 380, x: 790, y: 1580, enter: "drop", idle: "breathe" }
      ] },
    // 4. Side by side until the storm passes; the moonlit dark isn't scary.
    { bg: "bg-p4.jpg", particles: "fireflies", particleColor: "#FFF2C0", glow: "rgba(200,220,255,0.45)",
      actors: [
        { src: "p4-together.webp", cast: ["chintu", "nini"], w: 720, x: 540, y: 1580, enter: "rise", idle: "breathe" }
      ] },
    // 5. Moral.
    { bg: "bg-p5.jpg", particles: "petals", particleColor: "#FFC46B", glow: "rgba(255,196,110,0.55)",
      actors: [
        { src: "p5-hug.webp", cast: ["chintu", "nini"], w: 640, x: 540, y: 1560, enter: "hop", idle: "breathe" }
      ] },
    // 6. See you tomorrow.
    { bg: "bg-outro.jpg", particles: "fireflies", particleColor: "#FFD877", glow: "rgba(255,206,110,0.45)",
      actors: [
        { src: "outro-wave.webp", cast: ["chintu", "nini"], w: 860, x: 540, y: 1565, enter: "rise", idle: "wave" }
      ] }
  ]
};

/** Fable 5 "truth" — Chintu knocks over Gaju the elephant's pot and tells the truth. Storybook Classic. */
const FABLE_5_STORYBOOK: EpisodeArt = {
  dir: "mindnest-v2/storybook-classic/fable-5",
  title: { bg: "bg-p1.jpg", emblem: "emblem.webp" },
  pages: [
    // 1. Gaju fills a big clay pot with river water and leaves it under a tree.
    { bg: "bg-p1.jpg", particles: "pollen", particleColor: "#FFE7A0",
      actors: [
        { src: "p1-gaju-pot.webp", cast: ["gaju"], w: 720, x: 560, y: 1570, enter: "slide-right", idle: "breathe" }
      ] },
    // 2. Chintu plays chase and, crash! The pot tips over.
    { bg: "bg-p2.jpg", particles: "leaves", particleColor: "#C9973E",
      actors: [
        { src: "p2-crash.webp", cast: ["chintu"], w: 760, x: 540, y: 1590, enter: "slide-left", idle: "still" }
      ] },
    // 3. "Who knocked over my pot?" "Maybe the wind?"
    { bg: "bg-p3.jpg", particles: "leaves", particleColor: "#C9973E",
      actors: [
        { src: "p3-gaju-ask.webp", cast: ["gaju"], w: 600, x: 340, y: 1575, enter: "none", idle: "breathe" },
        { src: "p3-chintu-guilty.webp", cast: ["chintu"], w: 400, x: 820, y: 1580, enter: "rise", idle: "sad" }
      ] },
    // 4. "It was me. I'm sorry." Gaju smiles: let's fill a new one.
    { bg: "bg-p4.jpg", particles: "pollen", particleColor: "#FFF2C0", glow: "rgba(255,206,110,0.4)",
      actors: [
        { src: "p4-sorry.webp", cast: ["chintu", "gaju"], w: 860, x: 540, y: 1570, enter: "rise", idle: "breathe" }
      ] },
    // 5. Moral.
    { bg: "bg-p5.jpg", particles: "petals", particleColor: "#FFC46B", glow: "rgba(255,196,110,0.55)",
      actors: [
        { src: "p5-hug.webp", cast: ["chintu", "gaju"], w: 740, x: 540, y: 1560, enter: "hop", idle: "breathe" }
      ] },
    // 6. See you tomorrow.
    { bg: "bg-outro.jpg", particles: "fireflies", particleColor: "#FFD877", glow: "rgba(255,206,110,0.45)",
      actors: [
        { src: "outro-wave.webp", cast: ["chintu", "gaju"], w: 860, x: 540, y: 1565, enter: "rise", idle: "wave" }
      ] }
  ]
};

/** Fable 6 "clever-crow" — Kalu the thirsty crow fills the pot with pebbles. Storybook Classic. */
const FABLE_6_STORYBOOK: EpisodeArt = {
  dir: "mindnest-v2/storybook-classic/fable-6",
  title: { bg: "bg-p1.jpg", emblem: "emblem.webp" },
  pages: [
    // 1. A hot day: thirsty Kalu lands beside an old pot.
    { bg: "bg-p1.jpg", particles: "pollen", particleColor: "#FFE7A0",
      actors: [
        { src: "p1-chintu-watch.webp", cast: ["chintu"], w: 420, x: 270, y: 1580, enter: "slide-left", idle: "breathe" },
        { src: "p1-kalu-pot.webp", cast: ["kalu"], w: 540, x: 750, y: 1580, enter: "drop", idle: "breathe" }
      ] },
    // 2. The water is too low to reach. "Give up, Kalu."
    { bg: "bg-p2.jpg", particles: "pollen", particleColor: "#FFE7A0",
      actors: [
        { src: "p2-chintu-sigh.webp", cast: ["chintu"], w: 400, x: 260, y: 1580, enter: "none", idle: "sad" },
        { src: "p2-kalu-peek.webp", cast: ["kalu"], w: 540, x: 750, y: 1580, enter: "none", idle: "sad" }
      ] },
    // 3. Kalu drops pebbles in, one by one. Plink!
    { bg: "bg-p3.jpg", particles: "leaves", particleColor: "#C9973E",
      actors: [
        { src: "p3-chintu-curious.webp", cast: ["chintu"], w: 380, x: 260, y: 1580, enter: "none", idle: "breathe" },
        { src: "p3-kalu-pebble.webp", cast: ["kalu"], w: 540, x: 750, y: 1580, enter: "hop", idle: "breathe" }
      ] },
    // 4. The water rises and Kalu drinks. "You used your brain!"
    { bg: "bg-p4.jpg", particles: "pollen", particleColor: "#FFF2C0", glow: "rgba(255,206,110,0.4)",
      actors: [
        { src: "p4-chintu-wow.webp", cast: ["chintu"], w: 360, x: 260, y: 1580, enter: "hop", idle: "breathe" },
        { src: "p4-kalu-drink.webp", cast: ["kalu"], w: 540, x: 750, y: 1580, enter: "none", idle: "breathe" }
      ] },
    // 5. Moral.
    { bg: "bg-p5.jpg", particles: "petals", particleColor: "#FFC46B", glow: "rgba(255,196,110,0.55)",
      actors: [
        { src: "p5-friends.webp", cast: ["chintu", "kalu"], w: 800, x: 540, y: 1560, enter: "hop", idle: "breathe" }
      ] },
    // 6. See you tomorrow.
    { bg: "bg-outro.jpg", particles: "fireflies", particleColor: "#FFD877", glow: "rgba(255,206,110,0.45)",
      actors: [
        { src: "outro-wave.webp", cast: ["chintu", "kalu"], w: 860, x: 540, y: 1565, enter: "rise", idle: "wave" }
      ] }
  ]
};

/** Fable 7 "thank-you" — the deer and the bear help Chintu; Rani reminds him to say thank you. Storybook Classic. */
const FABLE_7_STORYBOOK: EpisodeArt = {
  dir: "mindnest-v2/storybook-classic/fable-7",
  title: { bg: "bg-p1.jpg", emblem: "emblem.webp" },
  pages: [
    // 1. A deer shows Chintu a cool stream; a bear gives him honey.
    { bg: "bg-p1.jpg", particles: "pollen", particleColor: "#FFE7A0",
      actors: [
        { src: "p1-deer.webp", cast: ["deer"], w: 330, x: 210, y: 1580, enter: "slide-left", idle: "breathe" },
        { src: "p1-chintu.webp", cast: ["chintu"], w: 300, x: 540, y: 1590, enter: "rise", at: 0.1, idle: "breathe" },
        { src: "p1-bear.webp", cast: ["bear"], w: 340, x: 870, y: 1580, enter: "slide-right", at: 0.3, idle: "breathe" }
      ] },
    // 2. He eats, drinks and runs home, forgetting one small word.
    { bg: "bg-p2.jpg", particles: "petals", particleColor: "#F4A6C0",
      actors: [
        { src: "p2-run.webp", cast: ["chintu"], w: 620, x: 420, y: 1560, enter: "slide-left", path: [{ t: 0, x: 300, y: 1560 }, { t: 1, x: 760, y: 1560 }], idle: "gallop" }
      ] },
    // 3. Rani: "Did you thank your friends?" "Oh no, I forgot!"
    { bg: "bg-p3.jpg", particles: "fireflies", particleColor: "#FFD877", glow: "rgba(255,206,110,0.45)",
      actors: [
        { src: "p3-rani-ask.webp", cast: ["chintu", "rani"], w: 860, x: 540, y: 1575, enter: "rise", idle: "breathe" }
      ] },
    // 4. "Thank you, Deer! Thank you, Bear!" Everyone smiles.
    { bg: "bg-p4.jpg", particles: "pollen", particleColor: "#FFF2C0", glow: "rgba(255,206,110,0.4)",
      actors: [
        { src: "p4-deer.webp", cast: ["deer"], w: 330, x: 210, y: 1580, enter: "slide-left", idle: "breathe" },
        { src: "p4-chintu-thanks.webp", cast: ["chintu"], w: 290, x: 540, y: 1590, enter: "hop", idle: "breathe" },
        { src: "p4-bear.webp", cast: ["bear"], w: 300, x: 870, y: 1580, enter: "slide-right", idle: "breathe" }
      ] },
    // 5. Moral.
    { bg: "bg-p5.jpg", particles: "petals", particleColor: "#FFC46B", glow: "rgba(255,196,110,0.55)",
      actors: [
        { src: "p5-hug.webp", cast: ["chintu", "rani"], w: 820, x: 540, y: 1560, enter: "hop", idle: "breathe" }
      ] },
    // 6. See you tomorrow.
    { bg: "bg-outro.jpg", particles: "fireflies", particleColor: "#FFD877", glow: "rgba(255,206,110,0.45)",
      actors: [
        { src: "outro-wave.webp", cast: ["chintu", "deer", "bear"], w: 900, x: 540, y: 1565, enter: "rise", idle: "wave" }
      ] }
  ]
};


/** Fable 8 "chintu-and-the-quiet-path" — Storybook Classic V2 (auto-generated from the script's cast). */
const FABLE_8_STORYBOOK: EpisodeArt = {
  dir: "mindnest-v2/storybook-classic/fable-8",
  title: { bg: "bg-p1.jpg", emblem: "emblem.webp" },
  pages: [
    { bg: "bg-p1.jpg", particles: "pollen", particleColor: "#FFE7A0",
      actors: [
        { src: "p1-1-chintu.webp", cast: ["chintu"], w: 600, x: 540, y: 1575, enter: "hop", idle: "breathe" }
      ] },
    { bg: "bg-p2.jpg", particles: "petals", particleColor: "#F4A6C0",
      actors: [
        { src: "p2-1-chintu.webp", cast: ["chintu"], w: 600, x: 540, y: 1575, enter: "hop", idle: "breathe" }
      ] },
    { bg: "bg-p3.jpg", particles: "leaves", particleColor: "#C9973E",
      actors: [
        { src: "p3-1-tiku.webp", cast: ["tiku"], w: 440, x: 300, y: 1575, enter: "slide-left", idle: "breathe" },
        { src: "p3-2-chintu.webp", cast: ["chintu"], w: 440, x: 785, y: 1575, enter: "slide-right", idle: "breathe" }
      ] },
    { bg: "bg-p4.jpg", particles: "pollen", particleColor: "#FFF2C0",
      actors: [
        { src: "p4-1-chintu.webp", cast: ["chintu"], w: 440, x: 300, y: 1575, enter: "slide-left", idle: "breathe" },
        { src: "p4-2-rani.webp", cast: ["rani"], w: 440, x: 785, y: 1575, enter: "slide-right", idle: "breathe" }
      ] },
    { bg: "bg-p5.jpg", particles: "petals", particleColor: "#FFC46B", glow: "rgba(255,196,110,0.55)",
      actors: [
        { src: "p5-1-chintu-rani.webp", cast: ["chintu","rani"], w: 560, x: 300, y: 1575, enter: "slide-left", idle: "breathe" },
        { src: "p5-2-tiku.webp", cast: ["tiku"], w: 440, x: 785, y: 1575, enter: "slide-right", idle: "breathe" }
      ] },
    { bg: "bg-outro.jpg", particles: "fireflies", particleColor: "#FFD877", glow: "rgba(255,206,110,0.45)",
      actors: [
        { src: "outro-1-chintu-tiku-rani.webp", cast: ["chintu","tiku","rani"], w: 860, x: 540, y: 1575, enter: "hop", idle: "wave" }
      ] }
  ]
};


/** Fable 9 "chintu-and-the-spiky-friend" — Storybook Classic V2 (auto-generated from the script's cast). */
const FABLE_9_STORYBOOK: EpisodeArt = {
  dir: "mindnest-v2/storybook-classic/fable-9",
  title: { bg: "bg-p1.jpg", emblem: "emblem.webp" },
  pages: [
    { bg: "bg-p1.jpg", particles: "pollen", particleColor: "#FFE7A0",
      actors: [
        { src: "p1-1-piku.webp", cast: ["piku"], w: 440, x: 300, y: 1575, enter: "slide-left", idle: "sad" },
        { src: "p1-2-chintu.webp", cast: ["chintu"], w: 440, x: 785, y: 1575, enter: "slide-right", idle: "breathe" }
      ] },
    { bg: "bg-p2.jpg", particles: "petals", particleColor: "#F4A6C0",
      actors: [
        { src: "p2-1-piku.webp", cast: ["piku"], w: 440, x: 300, y: 1575, enter: "slide-left", idle: "breathe" },
        { src: "p2-2-chintu.webp", cast: ["chintu"], w: 440, x: 785, y: 1575, enter: "slide-right", idle: "breathe" }
      ] },
    { bg: "bg-p3.jpg", particles: "leaves", particleColor: "#C9973E",
      actors: [
        { src: "p3-1-chintu.webp", cast: ["chintu"], w: 600, x: 540, y: 1575, enter: "hop", idle: "breathe" }
      ] },
    { bg: "bg-p4.jpg", particles: "pollen", particleColor: "#FFF2C0",
      actors: [
        { src: "p4-1-chintu-piku.webp", cast: ["chintu","piku"], w: 860, x: 540, y: 1575, enter: "hop", idle: "breathe" }
      ] },
    { bg: "bg-p5.jpg", particles: "petals", particleColor: "#FFC46B", glow: "rgba(255,196,110,0.55)",
      actors: [
        { src: "p5-1-chintu-piku.webp", cast: ["chintu","piku"], w: 860, x: 540, y: 1575, enter: "hop", idle: "breathe" }
      ] },
    { bg: "bg-outro.jpg", particles: "fireflies", particleColor: "#FFD877", glow: "rgba(255,206,110,0.45)",
      actors: [
        { src: "outro-1-chintu-piku.webp", cast: ["chintu","piku"], w: 860, x: 540, y: 1575, enter: "hop", idle: "wave" }
      ] }
  ]
};

/** Fable 10 "chintu-and-the-real-strength" — Storybook Classic V2 (auto-generated from the script's cast). */
const FABLE_10_STORYBOOK: EpisodeArt = {
  dir: "mindnest-v2/storybook-classic/fable-10",
  title: { bg: "bg-p1.jpg", emblem: "emblem.webp" },
  pages: [
    { bg: "bg-p1.jpg", particles: "pollen", particleColor: "#FFE7A0",
      actors: [
        { src: "p1-1-chintu-rani.webp", cast: ["chintu","rani"], w: 560, x: 300, y: 1575, enter: "slide-left", idle: "breathe" },
        { src: "p1-2-titu.webp", cast: ["titu"], w: 440, x: 785, y: 1575, enter: "slide-right", idle: "breathe" }
      ] },
    { bg: "bg-p2.jpg", particles: "petals", particleColor: "#F4A6C0",
      actors: [
        { src: "p2-1-chintu.webp", cast: ["chintu"], w: 440, x: 300, y: 1575, enter: "slide-left", idle: "breathe" },
        { src: "p2-2-titu.webp", cast: ["titu"], w: 440, x: 785, y: 1575, enter: "slide-right", idle: "breathe" }
      ] },
    { bg: "bg-p3.jpg", particles: "leaves", particleColor: "#C9973E",
      actors: [
        { src: "p3-1-titu.webp", cast: ["titu"], w: 440, x: 300, y: 1575, enter: "slide-left", idle: "breathe" },
        { src: "p3-2-chintu.webp", cast: ["chintu"], w: 440, x: 785, y: 1575, enter: "slide-right", idle: "breathe" }
      ] },
    { bg: "bg-p4.jpg", particles: "pollen", particleColor: "#FFF2C0",
      actors: [
        { src: "p4-1-chintu.webp", cast: ["chintu"], w: 440, x: 300, y: 1575, enter: "slide-left", idle: "breathe" },
        { src: "p4-2-rani-titu.webp", cast: ["rani","titu"], w: 560, x: 785, y: 1575, enter: "slide-right", idle: "breathe" }
      ] },
    { bg: "bg-p5.jpg", particles: "petals", particleColor: "#FFC46B", glow: "rgba(255,196,110,0.55)",
      actors: [
        { src: "p5-1-chintu-titu-rani.webp", cast: ["chintu","titu","rani"], w: 860, x: 540, y: 1575, enter: "hop", idle: "breathe" }
      ] },
    { bg: "bg-outro.jpg", particles: "fireflies", particleColor: "#FFD877", glow: "rgba(255,206,110,0.45)",
      actors: [
        { src: "outro-1-chintu-rani-titu.webp", cast: ["chintu","rani","titu"], w: 860, x: 540, y: 1575, enter: "hop", idle: "wave" }
      ] }
  ]
};

/** Fable 11 "chintu-and-the-little-quills" — Storybook Classic V2 (auto-generated from the script's cast). */
const FABLE_11_STORYBOOK: EpisodeArt = {
  dir: "mindnest-v2/storybook-classic/fable-11",
  title: { bg: "bg-p1.jpg", emblem: "emblem.webp" },
  pages: [
    { bg: "bg-p1.jpg", particles: "pollen", particleColor: "#FFE7A0",
      actors: [
        { src: "p1-1-chintu.webp", cast: ["chintu"], w: 440, x: 300, y: 1575, enter: "slide-left", idle: "breathe" },
        { src: "p1-2-rani.webp", cast: ["rani"], w: 440, x: 785, y: 1575, enter: "slide-right", idle: "breathe" }
      ] },
    { bg: "bg-p2.jpg", particles: "petals", particleColor: "#F4A6C0",
      actors: [
        { src: "p2-1-chintu.webp", cast: ["chintu"], w: 440, x: 300, y: 1575, enter: "slide-left", idle: "sad" },
        { src: "p2-2-rani.webp", cast: ["rani"], w: 440, x: 785, y: 1575, enter: "slide-right", idle: "breathe" }
      ] },
    { bg: "bg-p3.jpg", particles: "leaves", particleColor: "#C9973E",
      actors: [
        { src: "p3-1-kiku.webp", cast: ["kiku"], w: 440, x: 300, y: 1575, enter: "slide-left", idle: "breathe" },
        { src: "p3-2-chintu.webp", cast: ["chintu"], w: 440, x: 785, y: 1575, enter: "slide-right", idle: "breathe" }
      ] },
    { bg: "bg-p4.jpg", particles: "pollen", particleColor: "#FFF2C0",
      actors: [
        { src: "p4-1-chintu-kiku.webp", cast: ["chintu","kiku"], w: 560, x: 300, y: 1575, enter: "slide-left", idle: "breathe" },
        { src: "p4-2-rani.webp", cast: ["rani"], w: 440, x: 785, y: 1575, enter: "slide-right", idle: "breathe" }
      ] },
    { bg: "bg-p5.jpg", particles: "petals", particleColor: "#FFC46B", glow: "rgba(255,196,110,0.55)",
      actors: [
        { src: "p5-1-chintu-kiku-rani.webp", cast: ["chintu","kiku","rani"], w: 860, x: 540, y: 1575, enter: "hop", idle: "breathe" }
      ] },
    { bg: "bg-outro.jpg", particles: "fireflies", particleColor: "#FFD877", glow: "rgba(255,206,110,0.45)",
      actors: [
        { src: "outro-1-chintu-kiku-rani.webp", cast: ["chintu","kiku","rani"], w: 860, x: 540, y: 1575, enter: "hop", idle: "wave" }
      ] }
  ]
};

/** Fable 12 "chintu-and-the-lost-bell" — Storybook Classic V2 (auto-generated from the script's cast). */
const FABLE_12_STORYBOOK: EpisodeArt = {
  dir: "mindnest-v2/storybook-classic/fable-12",
  title: { bg: "bg-p1.jpg", emblem: "emblem.webp" },
  pages: [
    { bg: "bg-p1.jpg", particles: "pollen", particleColor: "#FFE7A0",
      actors: [
        { src: "p1-1-chintu.webp", cast: ["chintu"], w: 600, x: 540, y: 1575, enter: "hop", idle: "breathe" }
      ] },
    { bg: "bg-p2.jpg", particles: "petals", particleColor: "#F4A6C0",
      actors: [
        { src: "p2-1-chintu.webp", cast: ["chintu"], w: 600, x: 540, y: 1575, enter: "hop", idle: "breathe" }
      ] },
    { bg: "bg-p3.jpg", particles: "leaves", particleColor: "#C9973E",
      actors: [
        { src: "p3-1-chintu.webp", cast: ["chintu"], w: 440, x: 300, y: 1575, enter: "slide-left", idle: "breathe" },
        { src: "p3-2-cheeku.webp", cast: ["cheeku"], w: 440, x: 785, y: 1575, enter: "slide-right", idle: "breathe" }
      ] },
    { bg: "bg-p4.jpg", particles: "pollen", particleColor: "#FFF2C0",
      actors: [
        { src: "p4-1-cheeku.webp", cast: ["cheeku"], w: 440, x: 300, y: 1575, enter: "slide-left", idle: "breathe" },
        { src: "p4-2-chintu-rani.webp", cast: ["chintu","rani"], w: 560, x: 785, y: 1575, enter: "slide-right", idle: "breathe" }
      ] },
    { bg: "bg-p5.jpg", particles: "petals", particleColor: "#FFC46B", glow: "rgba(255,196,110,0.55)",
      actors: [
        { src: "p5-1-chintu-cheeku-rani.webp", cast: ["chintu","cheeku","rani"], w: 860, x: 540, y: 1575, enter: "hop", idle: "breathe" }
      ] },
    { bg: "bg-outro.jpg", particles: "fireflies", particleColor: "#FFD877", glow: "rgba(255,206,110,0.45)",
      actors: [
        { src: "outro-1-chintu-cheeku-rani.webp", cast: ["chintu","cheeku","rani"], w: 860, x: 540, y: 1575, enter: "hop", idle: "wave" }
      ] }
  ]
};


/** Fable 13 "chintu-and-the-heavy-stone" — Storybook Classic V2 (auto-generated from the script's cast). */
const FABLE_13_STORYBOOK: EpisodeArt = {
  dir: "mindnest-v2/storybook-classic/fable-13",
  title: { bg: "bg-p1.jpg", emblem: "emblem.webp" },
  pages: [
    { bg: "bg-p1.jpg", particles: "pollen", particleColor: "#FFE7A0",
      actors: [
        { src: "p1-1-olu.webp", cast: ["olu"], w: 440, x: 300, y: 1575, enter: "slide-left", idle: "breathe" },
        { src: "p1-2-chintu.webp", cast: ["chintu"], w: 440, x: 785, y: 1575, enter: "slide-right", idle: "breathe" }
      ] },
    { bg: "bg-p2.jpg", particles: "petals", particleColor: "#F4A6C0",
      actors: [
        { src: "p2-1-chintu.webp", cast: ["chintu"], w: 600, x: 540, y: 1575, enter: "hop", idle: "breathe" }
      ] },
    { bg: "bg-p3.jpg", particles: "leaves", particleColor: "#C9973E",
      actors: [
        { src: "p3-1-chintu.webp", cast: ["chintu"], w: 600, x: 540, y: 1575, enter: "hop", idle: "sad" }
      ] },
    { bg: "bg-p4.jpg", particles: "pollen", particleColor: "#FFF2C0",
      actors: [
        { src: "p4-1-rani.webp", cast: ["rani"], w: 440, x: 300, y: 1575, enter: "slide-left", idle: "breathe" },
        { src: "p4-2-chintu.webp", cast: ["chintu"], w: 440, x: 785, y: 1575, enter: "slide-right", idle: "breathe" }
      ] },
    { bg: "bg-p5.jpg", particles: "petals", particleColor: "#FFC46B", glow: "rgba(255,196,110,0.55)",
      actors: [
        { src: "p5-1-chintu-olu.webp", cast: ["chintu","olu"], w: 560, x: 300, y: 1575, enter: "slide-left", idle: "breathe" },
        { src: "p5-2-rani.webp", cast: ["rani"], w: 440, x: 785, y: 1575, enter: "slide-right", idle: "breathe" }
      ] },
    { bg: "bg-outro.jpg", particles: "fireflies", particleColor: "#FFD877", glow: "rgba(255,206,110,0.45)",
      actors: [
        { src: "outro-1-chintu-rani-olu.webp", cast: ["chintu","rani","olu"], w: 860, x: 540, y: 1575, enter: "hop", idle: "wave" }
      ] }
  ]
};


/** Fable 14 "chintu-and-the-giant-shadow" — Storybook Classic V2 (auto-generated from the script's cast). */
const FABLE_14_STORYBOOK: EpisodeArt = {
  dir: "mindnest-v2/storybook-classic/fable-14",
  title: { bg: "bg-p1.jpg", emblem: "emblem.webp" },
  pages: [
    { bg: "bg-p1.jpg", particles: "pollen", particleColor: "#FFE7A0",
      actors: [
        { src: "p1-1-chintu.webp", cast: ["chintu"], w: 600, x: 540, y: 1575, enter: "hop", idle: "breathe" }
      ] },
    { bg: "bg-p2.jpg", particles: "petals", particleColor: "#F4A6C0",
      actors: [
        { src: "p2-1-chintu.webp", cast: ["chintu"], w: 600, x: 540, y: 1575, enter: "hop", idle: "breathe" }
      ] },
    { bg: "bg-p3.jpg", particles: "leaves", particleColor: "#C9973E",
      actors: [
        { src: "p3-1-jugnu.webp", cast: ["jugnu"], w: 440, x: 300, y: 1575, enter: "slide-left", idle: "breathe" },
        { src: "p3-2-chintu.webp", cast: ["chintu"], w: 440, x: 785, y: 1575, enter: "slide-right", idle: "breathe" }
      ] },
    { bg: "bg-p4.jpg", particles: "pollen", particleColor: "#FFF2C0",
      actors: [
        { src: "p4-1-chintu-jugnu.webp", cast: ["chintu","jugnu"], w: 860, x: 540, y: 1575, enter: "hop", idle: "breathe" }
      ] },
    { bg: "bg-p5.jpg", particles: "petals", particleColor: "#FFC46B", glow: "rgba(255,196,110,0.55)",
      actors: [
        { src: "p5-1-chintu-jugnu.webp", cast: ["chintu","jugnu"], w: 860, x: 540, y: 1575, enter: "hop", idle: "breathe" }
      ] },
    { bg: "bg-outro.jpg", particles: "fireflies", particleColor: "#FFD877", glow: "rgba(255,206,110,0.45)",
      actors: [
        { src: "outro-1-chintu-jugnu.webp", cast: ["chintu","jugnu"], w: 860, x: 540, y: 1575, enter: "hop", idle: "wave" }
      ] }
  ]
};


/** Fable 15 "chintu-and-the-hidden-friend" — Storybook Classic V2 (auto-generated from the script's cast). */
const FABLE_15_STORYBOOK: EpisodeArt = {
  dir: "mindnest-v2/storybook-classic/fable-15",
  title: { bg: "bg-p1.jpg", emblem: "emblem.webp" },
  pages: [
    { bg: "bg-p1.jpg", particles: "pollen", particleColor: "#FFE7A0",
      actors: [
        { src: "p1-1-chintu.webp", cast: ["chintu"], w: 600, x: 540, y: 1575, enter: "hop", idle: "breathe" }
      ] },
    { bg: "bg-p2.jpg", particles: "petals", particleColor: "#F4A6C0",
      actors: [
        { src: "p2-1-chintu.webp", cast: ["chintu"], w: 600, x: 540, y: 1575, enter: "hop", idle: "breathe" }
      ] },
    { bg: "bg-p3.jpg", particles: "leaves", particleColor: "#C9973E",
      actors: [
        { src: "p3-1-chintu.webp", cast: ["chintu"], w: 440, x: 300, y: 1575, enter: "slide-left", idle: "breathe" },
        { src: "p3-2-rangoo.webp", cast: ["rangoo"], w: 440, x: 785, y: 1575, enter: "slide-right", idle: "breathe" }
      ] },
    { bg: "bg-p4.jpg", particles: "pollen", particleColor: "#FFF2C0",
      actors: [
        { src: "p4-1-rangoo.webp", cast: ["rangoo"], w: 440, x: 300, y: 1575, enter: "slide-left", idle: "breathe" },
        { src: "p4-2-chintu.webp", cast: ["chintu"], w: 440, x: 785, y: 1575, enter: "slide-right", idle: "breathe" }
      ] },
    { bg: "bg-p5.jpg", particles: "petals", particleColor: "#FFC46B", glow: "rgba(255,196,110,0.55)",
      actors: [
        { src: "p5-1-chintu-rangoo.webp", cast: ["chintu","rangoo"], w: 860, x: 540, y: 1575, enter: "hop", idle: "breathe" }
      ] },
    { bg: "bg-outro.jpg", particles: "fireflies", particleColor: "#FFD877", glow: "rgba(255,206,110,0.45)",
      actors: [
        { src: "outro-1-chintu-rangoo.webp", cast: ["chintu","rangoo"], w: 860, x: 540, y: 1575, enter: "hop", idle: "wave" }
      ] }
  ]
};


/** Fable 16 "chintu-and-the-little-bat" — Storybook Classic V2 (auto-generated from the script's cast). */
const FABLE_16_STORYBOOK: EpisodeArt = {
  dir: "mindnest-v2/storybook-classic/fable-16",
  title: { bg: "bg-p1.jpg", emblem: "emblem.webp" },
  pages: [
    { bg: "bg-p1.jpg", particles: "pollen", particleColor: "#FFE7A0",
      actors: [
        { src: "p1-1-chintu.webp", cast: ["chintu"], w: 600, x: 540, y: 1575, enter: "hop", idle: "breathe" }
      ] },
    { bg: "bg-p2.jpg", particles: "petals", particleColor: "#F4A6C0",
      actors: [
        { src: "p2-1-chintu.webp", cast: ["chintu"], w: 600, x: 540, y: 1575, enter: "hop", idle: "breathe" }
      ] },
    { bg: "bg-p3.jpg", particles: "leaves", particleColor: "#C9973E",
      actors: [
        { src: "p3-1-chintu.webp", cast: ["chintu"], w: 440, x: 300, y: 1575, enter: "slide-left", idle: "breathe" },
        { src: "p3-2-batu.webp", cast: ["batu"], w: 440, x: 785, y: 1575, enter: "slide-right", idle: "breathe" }
      ] },
    { bg: "bg-p4.jpg", particles: "pollen", particleColor: "#FFF2C0",
      actors: [
        { src: "p4-1-chintu.webp", cast: ["chintu"], w: 440, x: 300, y: 1575, enter: "slide-left", idle: "breathe" },
        { src: "p4-2-batu.webp", cast: ["batu"], w: 440, x: 785, y: 1575, enter: "slide-right", idle: "breathe" }
      ] },
    { bg: "bg-p5.jpg", particles: "petals", particleColor: "#FFC46B", glow: "rgba(255,196,110,0.55)",
      actors: [
        { src: "p5-1-chintu-batu.webp", cast: ["chintu","batu"], w: 860, x: 540, y: 1575, enter: "hop", idle: "breathe" }
      ] },
    { bg: "bg-outro.jpg", particles: "fireflies", particleColor: "#FFD877", glow: "rgba(255,206,110,0.45)",
      actors: [
        { src: "outro-1-chintu-batu.webp", cast: ["chintu","batu"], w: 860, x: 540, y: 1575, enter: "hop", idle: "wave" }
      ] }
  ]
};


/** Fable 17 "chintu-and-the-broken-nest" — Storybook Classic V2 (auto-generated from the script's cast). */
const FABLE_17_STORYBOOK: EpisodeArt = {
  dir: "mindnest-v2/storybook-classic/fable-17",
  title: { bg: "bg-p1.jpg", emblem: "emblem.webp" },
  pages: [
    { bg: "bg-p1.jpg", particles: "pollen", particleColor: "#FFE7A0",
      actors: [
        { src: "p1-1-baya.webp", cast: ["baya"], w: 600, x: 540, y: 1575, enter: "hop", idle: "breathe" }
      ] },
    { bg: "bg-p2.jpg", particles: "petals", particleColor: "#F4A6C0",
      actors: [
        { src: "p2-1-chintu.webp", cast: ["chintu"], w: 440, x: 300, y: 1575, enter: "slide-left", idle: "breathe" },
        { src: "p2-2-baya.webp", cast: ["baya"], w: 440, x: 785, y: 1575, enter: "slide-right", idle: "breathe" }
      ] },
    { bg: "bg-p3.jpg", particles: "leaves", particleColor: "#C9973E",
      actors: [
        { src: "p3-1-chintu.webp", cast: ["chintu"], w: 440, x: 300, y: 1575, enter: "slide-left", idle: "breathe" },
        { src: "p3-2-baya.webp", cast: ["baya"], w: 440, x: 785, y: 1575, enter: "slide-right", idle: "sad" }
      ] },
    { bg: "bg-p4.jpg", particles: "pollen", particleColor: "#FFF2C0",
      actors: [
        { src: "p4-1-chintu.webp", cast: ["chintu"], w: 440, x: 300, y: 1575, enter: "slide-left", idle: "breathe" },
        { src: "p4-2-baya.webp", cast: ["baya"], w: 440, x: 785, y: 1575, enter: "slide-right", idle: "breathe" }
      ] },
    { bg: "bg-p5.jpg", particles: "petals", particleColor: "#FFC46B", glow: "rgba(255,196,110,0.55)",
      actors: [
        { src: "p5-1-chintu-baya.webp", cast: ["chintu","baya"], w: 860, x: 540, y: 1575, enter: "hop", idle: "breathe" }
      ] },
    { bg: "bg-outro.jpg", particles: "fireflies", particleColor: "#FFD877", glow: "rgba(255,206,110,0.45)",
      actors: [
        { src: "outro-1-chintu-baya.webp", cast: ["chintu","baya"], w: 860, x: 540, y: 1575, enter: "hop", idle: "wave" }
      ] }
  ]
};


/** Fable 18 "chintu-and-the-changing-colors" — Storybook Classic V2 (auto-generated from the script's cast). */
const FABLE_18_STORYBOOK: EpisodeArt = {
  dir: "mindnest-v2/storybook-classic/fable-18",
  title: { bg: "bg-p1.jpg", emblem: "emblem.webp" },
  pages: [
    { bg: "bg-p1.jpg", particles: "pollen", particleColor: "#FFE7A0",
      actors: [
        { src: "p1-1-chintu.webp", cast: ["chintu"], w: 440, x: 300, y: 1575, enter: "slide-left", idle: "breathe" },
        { src: "p1-2-rangoo.webp", cast: ["rangoo"], w: 440, x: 785, y: 1575, enter: "slide-right", idle: "breathe" }
      ] },
    { bg: "bg-p2.jpg", particles: "petals", particleColor: "#F4A6C0",
      actors: [
        { src: "p2-1-chintu.webp", cast: ["chintu"], w: 600, x: 540, y: 1575, enter: "hop", idle: "breathe" }
      ] },
    { bg: "bg-p3.jpg", particles: "leaves", particleColor: "#C9973E",
      actors: [
        { src: "p3-1-rangoo.webp", cast: ["rangoo"], w: 440, x: 300, y: 1575, enter: "slide-left", idle: "breathe" },
        { src: "p3-2-chintu.webp", cast: ["chintu"], w: 440, x: 785, y: 1575, enter: "slide-right", idle: "breathe" }
      ] },
    { bg: "bg-p4.jpg", particles: "pollen", particleColor: "#FFF2C0",
      actors: [
        { src: "p4-1-chintu-rangoo.webp", cast: ["chintu","rangoo"], w: 860, x: 540, y: 1575, enter: "hop", idle: "breathe" }
      ] },
    { bg: "bg-p5.jpg", particles: "petals", particleColor: "#FFC46B", glow: "rgba(255,196,110,0.55)",
      actors: [
        { src: "p5-1-chintu-rangoo.webp", cast: ["chintu","rangoo"], w: 860, x: 540, y: 1575, enter: "hop", idle: "breathe" }
      ] },
    { bg: "bg-outro.jpg", particles: "fireflies", particleColor: "#FFD877", glow: "rgba(255,206,110,0.45)",
      actors: [
        { src: "outro-1-chintu-rangoo.webp", cast: ["chintu","rangoo"], w: 860, x: 540, y: 1575, enter: "hop", idle: "wave" }
      ] }
  ]
};

const ART: Partial<Record<StoryStyleId, Record<number, EpisodeArt>>> = {
  "storybook-classic": { 1: PATIENCE_STORYBOOK, 2: FABLE_2_STORYBOOK, 3: FABLE_3_STORYBOOK, 4: FABLE_4_STORYBOOK, 5: FABLE_5_STORYBOOK, 6: FABLE_6_STORYBOOK, 7: FABLE_7_STORYBOOK, 8: FABLE_8_STORYBOOK, 9: FABLE_9_STORYBOOK, 10: FABLE_10_STORYBOOK, 11: FABLE_11_STORYBOOK, 12: FABLE_12_STORYBOOK, 13: FABLE_13_STORYBOOK, 14: FABLE_14_STORYBOOK, 15: FABLE_15_STORYBOOK, 16: FABLE_16_STORYBOOK, 17: FABLE_17_STORYBOOK, 18: FABLE_18_STORYBOOK }
};

export function episodeArtFor(style: StoryStyleId, fable: number): EpisodeArt | null {
  return ART[style]?.[fable] ?? null;
}

/** Fables that can render as a full V2 episode in this style (everything else fails closed). */
export function fablesWithArt(style: StoryStyleId): number[] {
  return Object.keys(ART[style] ?? {}).map(Number).sort((a, b) => a - b);
}
