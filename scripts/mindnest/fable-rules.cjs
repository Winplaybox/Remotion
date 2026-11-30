"use strict";
/**
 * Pure rules for MindNest fable generation (no network, no fs writes) — CommonJS so both the autopilot script
 * (generate-v2-episode.mjs) and the jest suite (tests/mindnest-cast.test.ts) use the exact same checks.
 */
const ALL_LANGS = ["hi", "es", "ar", "de", "ja", "ko", "fil", "en", "pt", "fr", "vi"];
const MOODS = ["happy", "sad", "scared", "proud", "sleepy"];
const SKIES = { day: "DAY", dusk: "DUSK" };

/** Guest species the story-diorama rig can draw (engines/story-diorama/src/props-channels.tsx ANIMAL_KINDS minus Chintu's cheetah). */
const GUESTS = {
  rabbit: ["rabbit", "bunny", "hare"],
  elephant: ["elephant"],
  monkey: ["monkey"],
  crow: ["crow"],
  owl: ["owl"],
  deer: ["deer", "fawn"],
  bear: ["bear"],
  fox: ["fox"],
  lion: ["lion"],
  mouse: ["mouse", "mice"],
  turtle: ["turtle", "tortoise"]
};

const isStr = (v) => typeof v === "string" && v.trim().length > 0;
const pair = (v) => Array.isArray(v) && v.length === 2 && v.every(isStr);

/** Throws on anything that would put a wrong or broken episode into fables.ts. Returns the cleaned fable. */
function validateFable(f, usedIds) {
  const fail = (m) => { throw new Error(`MindNest fable rejected: ${m}`); };
  if (!f || typeof f !== "object") fail("not an object");
  const id = String(f.id ?? "").toLowerCase().replace(/[^a-z0-9-]+/g, "-").replace(/^-+|-+$/g, "");
  if (!id) fail("missing id");
  if (usedIds.includes(id)) fail(`id "${id}" already exists`);
  if (!(f.sky in SKIES)) fail(`sky must be one of ${Object.keys(SKIES).join(", ")}`);
  const species = f.guest?.species;
  if (!(species in GUESTS)) fail(`guest species "${species}" is not a rig animal (${Object.keys(GUESTS).join(", ")})`);
  if (!isStr(f.guest?.name)) fail("guest name missing");
  if (!Array.isArray(f.pages) || f.pages.length !== 5) fail("pages must have exactly 5 entries");
  f.pages.forEach((p, i) => {
    if (!MOODS.includes(p?.chintu)) fail(`page ${i + 1}: bad chintu mood`);
    if (p?.guest !== null && !MOODS.includes(p?.guest)) fail(`page ${i + 1}: bad guest mood`);
  });
  const inStory = f.pages.slice(0, 4).filter((p) => p.guest !== null).length;
  if (inStory < 3) fail(`guest ${species} appears on only ${inStory} of 4 story pages (need >= 3)`);
  for (const lang of ALL_LANGS) {
    const t = f.text?.[lang];
    if (!t) fail(`language "${lang}" missing`);
    if (!pair(t.title) || !pair(t.moral)) fail(`${lang}: title/moral must be 2 non-empty lines`);
    if (!Array.isArray(t.s) || t.s.length !== 4 || !t.s.every(isStr)) fail(`${lang}: s must be 4 non-empty lines`);
    if (lang !== "hi" && JSON.stringify(t.s) === JSON.stringify(f.text.hi?.s)) fail(`${lang}: identical to the Hindi text (not translated)`);
  }
  const en = [...f.text.en.title, ...f.text.en.s].join(" ").toLowerCase();
  if (!GUESTS[species].some((w) => new RegExp(`\\b${w}`).test(en))) fail(`English script never names the guest (${GUESTS[species].join("/")}); the animals would not match the story`);
  return { ...f, id };
}

/** TypeScript for the new FABLES entry. Positions mirror the hand-written fables (Chintu left, guest right). */
function fableBlock(f) {
  const sky = SKIES[f.sky];
  const scenes = f.pages.map((p, i) => {
    const flip = i % 2 === 1;
    const cx = flip ? 460 : 320;
    const gx = flip ? 800 : 760;
    const parts = [`CHINTU(${i === 4 ? 300 : cx}, 1580, ${JSON.stringify(p.chintu)})`];
    if (p.guest !== null) parts.push(`A(${JSON.stringify(f.guest.species)}, ${i === 4 ? 800 : gx}, 1600, { mood: ${JSON.stringify(p.guest)} })`);
    if (i === 4) parts.push(`P("moralCard", 540, 1020, { depth: 0.8, at: 0.3, enter: "pop" }) as StoryLayer`);
    return `      () => [...meadow(), ${parts.join(", ")}]`;
  });
  const skies = `[${Array(5).fill(sky).join(", ")}]`;
  return `  {
    id: ${JSON.stringify(f.id)},
    skies: ${skies}, night: [false, false, false, false, false],
    scenes: [
${scenes.join(",\n")}
    ],
    text: ${JSON.stringify(Object.fromEntries(ALL_LANGS.map((l) => [l, { title: f.text[l].title, moral: f.text[l].moral, s: f.text[l].s }])), null, 6).replace(/\n/g, "\n    ")}
  }`;
}


/** Inserts a fable block at the end of the FABLES array in the source of content/mindnest/fables.ts. */
function insertFable(src, block) {
  const anchor = "\n];\n\nconst PAL";
  if (!src.includes(anchor)) throw new Error("Could not locate the end of the FABLES array in fables.ts");
  return src.replace(anchor, `,\n${block}${anchor}`);
}

module.exports = { ALL_LANGS, MOODS, SKIES, GUESTS, validateFable, fableBlock, insertFable };
