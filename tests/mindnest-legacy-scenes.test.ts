import { execFileSync } from "node:child_process";
import { MINDNEST_CHARACTERS, mindNestForDay } from "../content/mindnest/fables";
import { episodeArtFor, fablesWithArt } from "../engines/story-visual-v2/src/episode/art";

const legacyKinds = new Set(["cheetah", "lion", "fox", "rabbit", "elephant", "monkey", "crow", "owl", "deer", "bear", "mouse", "turtle"]);

function runLegacySceneSources(pages: unknown[], characters: Record<string, unknown>) {
  const probe = `import { legacySceneSources } from "./scripts/mindnest/legacy-scenes.mjs";
const { pages, characters } = JSON.parse(process.env.LEGACY_SCENES_INPUT);
console.log(JSON.stringify(legacySceneSources(pages, characters)));`;
  const output = execFileSync(process.execPath, ["--input-type=module", "-e", probe], {
    encoding: "utf8",
    env: { ...process.env, LEGACY_SCENES_INPUT: JSON.stringify({ pages, characters }) }
  });
  return JSON.parse(output) as string[];
}

const page = (cast: string[]) => ({ actors: [{ cast }] });

describe("MindNest legacy scene generation", () => {
  it("keeps Chintu alone when he is the only cast member", () => {
    const scenes = runLegacySceneSources([page(["chintu"]), page(["chintu"]), page(["chintu"]), page(["chintu"]), page(["chintu"])], {});
    expect(scenes).toHaveLength(5);
    expect(scenes[0]).toBe("() => [...meadow(), CHINTU(320, 1580)]");
    expect(scenes[0]).not.toContain("A(");
    expect(scenes[0]).not.toContain("RANI(");
  });

  it("renders Rani with the dedicated RANI helper", () => {
    const scenes = runLegacySceneSources([page(["rani"]), page([]), page([]), page([]), page([])], {
      rani: { species: "cheetah", legacyKind: "cheetah" }
    });
    expect(scenes[0]).toContain("RANI(540, 1560)");
    expect(scenes[0]).not.toContain('A("cheetah"');
  });

  it("skips friends without a legacy kind and draws no animal", () => {
    const scenes = runLegacySceneSources([page(["dragon"]), page([]), page([]), page([]), page([])], {
      dragon: { species: "dragon", legacyKind: null }
    });
    expect(scenes[0]).toBe("() => [...meadow()]");
  });

  it("draws only the moral card when every page cast has no legacy kind", () => {
    const scenes = runLegacySceneSources([page(["dragon"]), page(["dragon"]), page(["dragon"]), page(["dragon"]), page(["dragon"])], {
      dragon: { species: "dragon", legacyKind: null }
    });
    expect(scenes[4]).toBe('() => [...meadow(), P("moralCard", 540, 1020, { depth: 0.8, at: 0.3, enter: "pop" }) as StoryLayer]');
  });

  it("caps each page at two non-Chintu actors in cast order", () => {
    const scenes = runLegacySceneSources([page(["first", "second", "third"]), page([]), page([]), page([]), page([])], {
      first: { species: "fox", legacyKind: "fox" },
      second: { species: "rabbit", legacyKind: "rabbit" },
      third: { species: "owl", legacyKind: "owl" }
    });
    expect(scenes[0]).toContain('A("fox", 320, 1600, { mood: "happy" })');
    expect(scenes[0]).toContain('A("rabbit", 790, 1600, { mood: "happy" })');
    expect(scenes[0]).not.toContain('"owl"');
  });

  it("adds the moral card only to scene five", () => {
    const scenes = runLegacySceneSources([page(["chintu"]), page(["chintu"]), page(["chintu"]), page(["chintu"]), page(["chintu"])], {});
    expect(scenes.slice(0, 4).join("\n")).not.toContain("moralCard");
    expect(scenes[4]).toContain('P("moralCard", 540, 1020, { depth: 0.8, at: 0.3, enter: "pop" }) as StoryLayer');
  });

  it("fable 8+ legacy scenes match the legacy kinds on the corresponding V2 art pages", () => {
    const fables = fablesWithArt("storybook-classic").filter((n) => n >= 8);
    expect(fables.length).toBeGreaterThan(0);
    for (const n of fables) {
      const art = episodeArtFor("storybook-classic", n)!;
      const legacy = mindNestForDay("en", n);
      for (let i = 0; i < 5; i++) {
        const ids = [...new Set(art.pages[i]!.actors.flatMap((actor) => actor.cast))];
        const expected = ids.flatMap((id) => {
          const character = MINDNEST_CHARACTERS[id];
          if (!character) return [];
          const kind = character.legacyKind ?? (legacyKinds.has(character.species) ? character.species : null);
          return kind ? [kind] : [];
        });
        const actual = legacy.scenes[i]!.layers.flatMap((layer) =>
          layer.kind === "prop" && layer.prop === "animal" ? [String(layer.data.kind)] : []
        );
        expect({ n, page: i + 1, actual }).toEqual({ n, page: i + 1, actual: expected });
      }
    }
  });
});
