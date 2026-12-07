import { execFileSync } from "node:child_process";

const langs = ["hi", "es", "ar", "de", "ja", "ko", "fil", "en", "pt", "fr", "vi"];

function runNameProblems(text: unknown, castIds: string[], characters: Record<string, unknown>) {
  const probe = `import { nameProblems } from "./scripts/mindnest/name-fit.mjs";
const { text, castIds, characters } = JSON.parse(process.env.NAME_INPUT);
console.log(JSON.stringify(nameProblems(text, castIds, characters)));`;
  const output = execFileSync(process.execPath, ["--input-type=module", "-e", probe], {
    encoding: "utf8",
    env: { ...process.env, NAME_INPUT: JSON.stringify({ text, castIds, characters }) }
  });
  return JSON.parse(output) as { lang: string; id: string; label: string | null }[];
}

describe("MindNest character name checks", () => {
  it("reports missing names with their language and character id", () => {
    const text = Object.fromEntries(langs.map((lang) => [
      lang,
      { s: [lang === "ja" || lang === "en" ? "The name is missing" : "Chintu is here"] }
    ]));
    const problems = runNameProblems(text, ["chintu"], { chintu: { name: "Chintu" } });
    expect(problems).toEqual([
      { lang: "ja", id: "chintu", label: "Chintu" },
      { lang: "en", id: "chintu", label: "Chintu" }
    ]);
  });

  it("uses the language-specific names override", () => {
    const text = Object.fromEntries(langs.map((lang) => [lang, { s: ["Chintu is here"] }]));
    const problems = runNameProblems(text, ["chintu"], {
      chintu: { name: "Chintu", names: { ja: "チントゥ" } }
    });
    expect(problems).toEqual([{ lang: "ja", id: "chintu", label: "チントゥ" }]);
  });

  it("requires the name in a story line, not only in the title or moral", () => {
    const titleOnly = Object.fromEntries(langs.map((lang) => [
      lang,
      { title: ["Chintu", "and friends"], moral: ["A good lesson", "for everyone"], s: ["The forest was quiet."] }
    ]));
    const moralOnly = Object.fromEntries(langs.map((lang) => [
      lang,
      { title: ["A quiet", "path"], moral: ["Chintu learns", "to be patient"], s: ["The forest was quiet."] }
    ]));
    const characters = { chintu: { name: "Chintu" } };
    const expected = langs.map((lang) => ({ lang, id: "chintu", label: "Chintu" }));
    expect(runNameProblems(titleOnly, ["chintu"], characters)).toEqual(expected);
    expect(runNameProblems(moralOnly, ["chintu"], characters)).toEqual(expected);
  });

  it("flags a string story field without throwing", () => {
    const text = Object.fromEntries(langs.map((lang) => [lang, { s: "Chintu appears here" }]));
    const problems = runNameProblems(text, ["chintu"], { chintu: { name: "Chintu" } });
    expect(problems).toEqual(langs.map((lang) => ({ lang, id: "chintu", label: "Chintu" })));
  });

  it("ignores the unnamed butterfly", () => {
    expect(runNameProblems({}, ["butterfly"], {
      butterfly: { name: "Blue butterfly" }
    })).toEqual([]);
  });

  it("uses configured words and reports languages without a word", () => {
    const text = Object.fromEntries(langs.map((lang) => [lang, { s: ["bird"] }]));
    const problems = runNameProblems(text, ["bird"], {
      bird: { name: "Bird", words: { en: "bird", hi: "पक्षी" } }
    });
    expect(problems).toContainEqual({ lang: "hi", id: "bird", label: "पक्षी" });
    expect(problems).toContainEqual({ lang: "ja", id: "bird", label: null });
    expect(problems).not.toContainEqual({ lang: "en", id: "bird", label: "Bird" });
  });
});
