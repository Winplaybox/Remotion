import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { MINDNEST_LANGS, mindNestCount, mindNestFableId, mindNestPageLayers, mindNestSpecies, mindNestText } from "../content/mindnest/fables";
import { episodeArtFor, fablesWithArt } from "../engines/story-visual-v2/src/episode/art";
import { mindNestEpisode } from "../engines/story-visual-v2/src/episode/model";

const rules = require("../scripts/mindnest/fable-rules.cjs") as {
  ALL_LANGS: string[]; GUESTS: Record<string, string[]>;
  validateFable: (f: unknown, used: string[]) => { id: string };
  fableBlock: (f: unknown) => string;
  insertFable: (src: string, block: string) => string;
};

const pub = (f: string) => path.join(__dirname, "..", "public", f);
const STYLE = "storybook-classic" as const;

/** Which animal each fable's SCRIPT is about (the guest next to Chintu). New fables are covered by the generic checks below. */
const GUEST_OF_FABLE: Record<string, string[]> = {
  patience: [],
  kindness: ["rabbit"],
  sharing: ["monkey"],
  bravery: ["owl"],
  truth: ["elephant"],
  "clever-crow": ["crow"],
  "thank-you": ["deer", "bear"]
};

const words = (kind: string): string[] => rules.GUESTS[kind] ?? [kind];
const scriptEn = (n: number) => { const t = mindNestText("en", n); return [...t.title, ...t.story].join(" ").toLowerCase(); };

describe("MindNest V2 — the animals on screen are the animals in the script", () => {
  it("each known fable shows exactly its own guest animals next to Chintu", () => {
    for (let n = 1; n <= mindNestCount(); n++) {
      const id = mindNestFableId(n);
      const expected = GUEST_OF_FABLE[id];
      if (!expected) continue; // a fable added later: covered by the generic test below
      expect(mindNestSpecies(n).filter((k) => k !== "cheetah").sort()).toEqual([...expected].sort());
    }
  });

  it("every non-Chintu animal in a fable is named in that fable's English script (any new fable too)", () => {
    for (let n = 1; n <= mindNestCount(); n++) {
      for (const kind of mindNestSpecies(n).filter((k) => k !== "cheetah")) {
        expect(words(kind).some((w) => new RegExp(`\\b${w}`).test(scriptEn(n)))).toBe(true);
      }
    }
  });

  it("fables 2+ render from the rig: the page cast is the fable's cast, not a shared cheetah image", () => {
    for (let n = 2; n <= mindNestCount(); n++) {
      const art = episodeArtFor(STYLE, n)!;
      expect(art.rig).toBe(true);
      expect(art.pages).toHaveLength(6);
      const shown = new Set<string>();
      for (let page = 0; page < 6; page++) {
        for (const l of mindNestPageLayers(n, page)) if (l.kind === "image") throw new Error(`fable ${n} page ${page}: painted cut-out in a rig episode`);
        for (const l of mindNestPageLayers(n, page)) if (l.kind === "prop" && l.prop === "animal") shown.add(String((l.data as { kind?: string }).kind));
      }
      expect([...shown].sort()).toEqual([...mindNestSpecies(n)].sort());
      for (const pg of art.pages) { expect(pg.actors).toEqual([]); expect(fs.existsSync(pub(`${art.dir}/${pg.bg}`))).toBe(true); }
    }
  });

  it("rig layers carry the schema defaults (no undefined at/scale -> NaN frames)", () => {
    for (let n = 1; n <= mindNestCount(); n++) for (let page = 0; page < 6; page++) for (const l of mindNestPageLayers(n, page)) {
      expect(Number.isFinite(l.at)).toBe(true);
      expect(Number.isFinite(l.scale)).toBe(true);
      expect(l.x).toBeGreaterThan(0);
      expect(l.y).toBeLessThanOrEqual(1700);
    }
  });

  it("every fable resolves to art; one past the last fable fails closed", () => {
    expect(fablesWithArt(STYLE)).toEqual(Array.from({ length: mindNestCount() }, (_, i) => i + 1));
    expect(episodeArtFor(STYLE, mindNestCount() + 1)).toBeNull();
    expect(() => mindNestEpisode("en", mindNestCount() + 1, STYLE, { requireArt: true })).toThrow(/no episode art/);
  });

  it("no episode art folder is a copy of another (the bug: fables 2-5 were byte-identical copies of fable 1)", () => {
    const base = pub("mindnest-v2");
    const seen = new Map<string, string>();
    for (const style of fs.readdirSync(base, { withFileTypes: true }).filter((d) => d.isDirectory())) {
      const sdir = path.join(base, style.name);
      for (const fab of fs.readdirSync(sdir, { withFileTypes: true }).filter((d) => d.isDirectory() && /^fable-\d+$/.test(d.name))) {
        for (const f of fs.readdirSync(path.join(sdir, fab.name))) {
          if (!/\.(webp|png|jpg)$/.test(f)) continue;
          const full = path.join(sdir, fab.name, f);
          const h = crypto.createHash("sha1").update(fs.readFileSync(full)).digest("hex");
          const prev = seen.get(h);
          if (prev) throw new Error(`${path.relative(base, full)} is an exact copy of ${prev}; reference shared art instead of copying it`);
          seen.set(h, path.relative(base, full));
        }
      }
    }
  });
});

describe("MindNest fable generator rules (fail closed)", () => {
  type T = { title: string[]; moral: string[]; s: string[] };
  const text = (guestWord: string): Record<string, T> => Object.fromEntries(rules.ALL_LANGS.map((l) => [l, {
    title: [`Chintu ${l}`, `and the ${guestWord}`], moral: [`Moral ${l}`, "line two"],
    s: [`${l} one ${guestWord}`, `${l} two`, `${l} three`, `${l} four`]
  }]));
  const good = () => ({
    id: "Chintu-And-The-Fox!", sky: "dusk", guest: { species: "fox", name: "Rusty" },
    pages: [{ chintu: "happy", guest: "sad" }, { chintu: "scared", guest: "happy" }, { chintu: "proud", guest: null }, { chintu: "happy", guest: "proud" }, { chintu: "happy", guest: "happy" }],
    text: text("fox")
  });

  it("accepts a well-formed fable and writes cast-specific scenes (never a shared cheetah pair)", () => {
    const f = rules.validateFable(good(), ["patience"]);
    expect(f.id).toBe("chintu-and-the-fox");
    const block = rules.fableBlock(f);
    expect(block).toContain('A("fox"');
    expect(block).toContain("CHINTU(");
    expect(block).not.toContain("RANI(");
    expect(block).not.toContain('A("cheetah"');
    const src = fs.readFileSync(path.join(__dirname, "..", "content", "mindnest", "fables.ts"), "utf8");
    const out = rules.insertFable(src, block);
    expect(out).toContain('id: "chintu-and-the-fox"');
    expect(out.indexOf('id: "chintu-and-the-fox"')).toBeLessThan(out.indexOf("const PAL"));
    expect(out.length).toBeGreaterThan(src.length);
  });

  it("rejects: a guest the rig cannot draw, a guest missing from the story, an untranslated language, a missing language", () => {
    const bad = (mut: (f: ReturnType<typeof good>) => void) => { const f = good(); mut(f); return () => rules.validateFable(f, []); };
    expect(bad((f) => { f.guest.species = "dragon"; })).toThrow(/not a rig animal/);
    expect(bad((f) => { f.guest.species = "cheetah"; })).toThrow(/not a rig animal/);
    expect(bad((f) => { f.pages = f.pages.map((p) => ({ ...p, guest: null })); })).toThrow(/only 0 of 4/);
    expect(bad((f) => { f.text = text("rabbit"); })).toThrow(/never names the guest/);
    expect(bad((f) => { delete (f.text as Record<string, unknown>).vi; })).toThrow(/"vi" missing/);
    expect(bad((f) => { f.text.fr = { ...f.text.hi! }; })).toThrow(/identical to the Hindi/);
    expect(bad((f) => { f.pages = f.pages.slice(0, 4); })).toThrow(/exactly 5/);
  });

  it("rejects a duplicate id", () => {
    expect(() => rules.validateFable(good(), ["chintu-and-the-fox"])).toThrow(/already exists/);
  });

  it("covers every channel language", () => {
    expect([...rules.ALL_LANGS].sort()).toEqual([...MINDNEST_LANGS].sort());
  });
});
