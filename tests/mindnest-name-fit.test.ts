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
