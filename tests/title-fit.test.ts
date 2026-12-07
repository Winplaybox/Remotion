import { execFileSync } from "node:child_process";

const probe = (text: unknown, cjkText = "") => {
  const source = `import { isCjk, titleProblems } from "./scripts/mindnest/title-fit.mjs";
const text = JSON.parse(process.env.TITLE_INPUT);
console.log(JSON.stringify({ problems: titleProblems(text), cjk: isCjk(process.env.CJK_TEXT) }));`;
  const output = execFileSync(process.execPath, ["--input-type=module", "-e", source], {
    encoding: "utf8",
    env: { ...process.env, TITLE_INPUT: JSON.stringify(text), CJK_TEXT: cjkText }
  });
  return JSON.parse(output);
};

describe("MindNest title fit", () => {
  it("accepts Latin title lines of 16 characters and rejects 17", () => {
    expect(probe({ en: { title: ["a".repeat(16), "second"] } }).problems).toEqual([]);
    expect(probe({ en: { title: ["a".repeat(17), "second"] } }).problems).toEqual([
      { lang: "en", line: 0, text: "a".repeat(17), length: 17, max: 16 }
    ]);
  });

  it("uses the seven-character limit for Japanese and Korean", () => {
    expect(probe({ ja: { title: ["あ".repeat(7), "森"] }, ko: { title: ["친".repeat(7), "숲"] } }).problems).toEqual([]);
    expect(probe({ ja: { title: ["あ".repeat(8), "森"] }, ko: { title: ["친".repeat(8), "숲"] } }).problems).toEqual([
      { lang: "ja", line: 0, text: "あ".repeat(8), length: 8, max: 7 },
      { lang: "ko", line: 0, text: "친".repeat(8), length: 8, max: 7 }
    ]);
  });

  it("counts Devanagari as non-CJK", () => {
    expect(probe({ hi: { title: ["अ".repeat(16), "चिंटू"] } }, "अ").cjk).toBe(false);
    expect(probe({ hi: { title: ["अ".repeat(16), "चिंटू"] } }).problems).toEqual([]);
    expect(probe({ hi: { title: ["अ".repeat(17), "चिंटू"] } }).problems[0]).toMatchObject({ lang: "hi", line: 0, length: 17, max: 16 });
  });

  it("reports malformed title pairs and empty lines", () => {
    const problems = probe({
      en: { title: ["Only one"] },
      ja: { title: ["", "森"] },
      ko: { title: ["친", "숲", "extra"] }
    }).problems;
    expect(problems).toEqual(expect.arrayContaining([
      { lang: "en", line: 0, text: "Only one", length: 1, max: 2 },
      { lang: "en", line: 1, text: "", length: 0, max: 16 },
      { lang: "ja", line: 0, text: "", length: 0, max: 16 },
      { lang: "ko", line: 0, text: "친 / 숲 / extra", length: 3, max: 2 }
    ]));
  });
});
