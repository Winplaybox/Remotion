import { execFileSync } from "node:child_process";

const langs = ["hi", "es", "ar", "de", "ja", "ko", "fil", "en", "pt", "fr", "vi"];

type ScriptInput = {
  generated: unknown;
  characters: Record<string, unknown>;
  fableIds: string[];
  langs: string[];
};

function runScriptProblems(input: ScriptInput): string[] {
  const probe = `import { scriptProblems } from "./scripts/mindnest/script-checks.mjs";
const input = JSON.parse(process.env.SCRIPT_INPUT);
console.log(JSON.stringify(scriptProblems(input.generated, input)));`;
  const output = execFileSync(process.execPath, ["--input-type=module", "-e", probe], {
    encoding: "utf8",
    env: { ...process.env, SCRIPT_INPUT: JSON.stringify(input) }
  });
  return JSON.parse(output) as string[];
}

function runRedrawProblems(
  items: unknown,
  existingFiles = ["scene-1.webp"],
  characters: Record<string, unknown> = { chintu: {}, rani: {}, piku: {}, titu: {} }
): string[] {
  const probe = `import { redrawProblems } from "./scripts/mindnest/script-checks.mjs";
const input = JSON.parse(process.env.REDRAW_INPUT);
console.log(JSON.stringify(redrawProblems(input.items, {
  characters: input.characters,
  existingFiles: input.existingFiles
})));`;
  const output = execFileSync(process.execPath, ["--input-type=module", "-e", probe], {
    encoding: "utf8",
    env: {
      ...process.env,
      REDRAW_INPUT: JSON.stringify({ items, existingFiles, characters })
    }
  });
  return JSON.parse(output) as string[];
}

function validText() {
  return Object.fromEntries(langs.map((lang) => [lang, {
    title: ["A little tale", "For tonight"],
    moral: ["Be kind", "Every day"],
    s: ["A story begins.", "Chintu runs.", "A friend helps.", "They smile."]
  }]));
}

function validScript(overrides: Record<string, unknown> = {}) {
  return {
    id: "a-new-fable",
    cast: ["rani"],
    newCharacters: [],
    text: validText(),
    ...overrides
  };
}

function check(generated: unknown) {
  return runScriptProblems({
    generated,
    characters: { chintu: {}, rani: {} },
    fableIds: ["an-existing-fable"],
    langs
  });
}

describe("MindNest generated script checks", () => {
  it("accepts a valid script using existing characters", () => {
    expect(check(validScript())).toEqual([]);
  });

  it("accepts a valid script with a complete new character", () => {
    expect(check(validScript({
      cast: ["bhalu"],
      newCharacters: [{
        id: "bhalu",
        name: "Bhalu",
        names: { hi: "भालू" },
        species: "bear",
        look: "A small brown bear with a blue scarf"
      }]
    }))).toEqual([]);
  });

  it("rejects a species that contradicts the new character look", () => {
    expect(check(validScript({
      cast: ["rangoo"],
      newCharacters: [{
        id: "rangoo",
        name: "Rangoo",
        names: { hi: "रंगू" },
        species: "turtle",
        look: "lime-green chameleon with a curled golden spiral tail"
      }]
    }))).toContain('Cast character "rangoo" species "turtle" contradicts look (mentions chameleon)');
    expect(check(validScript({
      cast: ["rangoo"],
      newCharacters: [{
        id: "rangoo",
        name: "Rangoo",
        names: { hi: "रंगू" },
        species: "chameleon",
        look: "lime-green chameleon with a curled golden spiral tail"
      }]
    }))).toEqual([]);
  });

  it("allows other species to be mentioned when the declared species is present", () => {
    expect(check(validScript({
      cast: ["rangoo"],
      newCharacters: [{
        id: "rangoo",
        name: "Rangoo",
        names: { hi: "रंगू" },
        species: "owl",
        look: "brown owl with a fox-shaped pendant"
      }]
    }))).toEqual([]);
  });

  it("reports cast characters that are neither existing nor defined in newCharacters", () => {
    const problems = check(validScript({ cast: ["bhalu"] }));
    expect(problems.join("; ")).toContain('Cast id "bhalu"');
    expect(problems.join("; ")).toContain("newCharacters");
  });

  it("requires a look for a new character in the cast", () => {
    const problems = check(validScript({
      cast: ["bhalu"],
      newCharacters: [{
        id: "bhalu",
        name: "Bhalu",
        names: { hi: "भालू" },
        species: "bear"
      }]
    }));
    expect(problems).toContain('newCharacters "bhalu" is missing: look');
  });

  it("requires Chintu to have at least one other character in the cast", () => {
    expect(check(validScript({ cast: [] }))).toContain("Chintu needs at least one other animal in cast");
  });

  it("reports a language that does not have exactly four non-empty story lines", () => {
    const text = validText();
    text.ja!.s = ["one", "two", "three"];
    expect(check(validScript({ text }))).toContain("Missing or malformed languages: ja");
  });

  it("detects an existing fable id after normalizing the generated id", () => {
    const problems = runScriptProblems({
      generated: validScript({ id: "Chintu And The Echo" }),
      characters: { chintu: {}, rani: {} },
      fableIds: ["chintu-and-the-echo"],
      langs
    });
    expect(problems).toContain('Fable id "chintu-and-the-echo" already exists — choose a new id');
  });

  it("accepts an item that targets an existing file and known character", () => {
    expect(runRedrawProblems([{
      file: "scene-1.webp",
      cast: ["chintu"],
      desc: "Chintu waves from a riverbank"
    }])).toEqual([]);
  });

  it("rejects a cast that does not match the characters in a pose filename", () => {
    expect(runRedrawProblems([{
      file: "p1-1-piku.webp",
      cast: ["chintu"],
      desc: "Chintu waves"
    }], ["p1-1-piku.webp"])).toContain("Redraw item 1 cast must list the characters in the filename, in order: piku");
  });

  it("rejects pose characters in the wrong cast order", () => {
    expect(runRedrawProblems([{
      file: "p4-2-rani-titu.webp",
      cast: ["titu", "rani"],
      desc: "Rani and Titu wave"
    }], ["p4-2-rani-titu.webp"])).toContain("Redraw item 1 cast must list the characters in the filename, in order: rani-titu");
  });

  it("accepts hyphenated character ids in filename order", () => {
    expect(runRedrawProblems([{
      file: "p2-1-red-panda-chintu.webp",
      cast: ["red-panda", "chintu"],
      desc: "Red panda and Chintu wave"
    }], ["p2-1-red-panda-chintu.webp"], { "red-panda": {}, chintu: {} })).toEqual([]);
  });

  it("accepts an emblem with any known cast ids", () => {
    expect(runRedrawProblems([{
      file: "emblem.webp",
      cast: ["rani", "chintu"],
      desc: "A storybook emblem with Chintu and Rani"
    }], ["emblem.webp"])).toEqual([]);
  });

  it("rejects redraw filenames that are not simple webp basenames", () => {
    expect(runRedrawProblems([{
      file: "../x.webp",
      cast: ["chintu"],
      desc: "Chintu waves"
    }])).toContain("Redraw item 1 file must match /^[a-z0-9-]+\\.webp$/");
  });

  it("rejects files that are not present in the selected fable", () => {
    expect(runRedrawProblems([{
      file: "missing.webp",
      cast: ["chintu"],
      desc: "Chintu waves"
    }])).toContain('Redraw item 1 file "missing.webp" does not exist in the selected fable');
  });

  it("rejects unknown cast ids", () => {
    expect(runRedrawProblems([{
      file: "scene-1.webp",
      cast: ["unknown"],
      desc: "A character waves"
    }])).toContain("Redraw item 1 cast has unknown character ids: unknown");
  });

  it("rejects an empty description", () => {
    expect(runRedrawProblems([{
      file: "scene-1.webp",
      cast: ["chintu"],
      desc: "   "
    }])).toContain("Redraw item 1 desc must be a non-empty string");
  });

  it("rejects more than eight redraw items", () => {
    const items = Array.from({ length: 9 }, () => ({
      file: "scene-1.webp",
      cast: ["chintu"],
      desc: "Chintu waves"
    }));
    expect(runRedrawProblems(items)).toContain("Redraw items must contain between 1 and 8 objects");
  });
});
