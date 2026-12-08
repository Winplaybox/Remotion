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
});
