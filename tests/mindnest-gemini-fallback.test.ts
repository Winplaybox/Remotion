import { execFileSync } from "node:child_process";

type FallbackInput = {
  primary: string;
  fallbacks: string[];
  keyIndexes: number[];
  statuses: number[];
  failures: { model: string; keyIndex: number; status: number; key?: string }[];
};

type FallbackOutput = {
  candidates: { model: string; keyIndex: number }[];
  actions: string[];
  error: string;
};

function runGeminiFallback(input: FallbackInput): FallbackOutput {
  const probe = `import { formatGeminiFallbackError, geminiCandidates, geminiStatusAction } from "./scripts/mindnest/gemini-fallback.mjs";
const input = JSON.parse(process.env.GEMINI_FALLBACK_INPUT);
console.log(JSON.stringify({
  candidates: geminiCandidates(input.primary, input.fallbacks, input.keyIndexes),
  actions: input.statuses.map(geminiStatusAction),
  error: formatGeminiFallbackError(input.failures)
}));`;
  const output = execFileSync(process.execPath, ["--input-type=module", "-e", probe], {
    encoding: "utf8",
    env: { ...process.env, GEMINI_FALLBACK_INPUT: JSON.stringify(input) }
  });
  return JSON.parse(output) as FallbackOutput;
}

describe("MindNest Gemini fallback selection", () => {
  it("tries each key for a model before moving to the next model", () => {
    const result = runGeminiFallback({
      primary: "gemini-primary",
      fallbacks: ["gemini-fallback-a", "gemini-fallback-b"],
      keyIndexes: [1, 2],
      statuses: [],
      failures: []
    });
    expect(result.candidates).toEqual([
      { model: "gemini-primary", keyIndex: 1 },
      { model: "gemini-primary", keyIndex: 2 },
      { model: "gemini-fallback-a", keyIndex: 1 },
      { model: "gemini-fallback-a", keyIndex: 2 },
      { model: "gemini-fallback-b", keyIndex: 1 },
      { model: "gemini-fallback-b", keyIndex: 2 }
    ]);
  });

  it("skips the unset second key", () => {
    const result = runGeminiFallback({
      primary: "gemini-primary",
      fallbacks: ["gemini-fallback-a"],
      keyIndexes: [1],
      statuses: [],
      failures: []
    });
    expect(result.candidates).toEqual([
      { model: "gemini-primary", keyIndex: 1 },
      { model: "gemini-fallback-a", keyIndex: 1 }
    ]);
  });

  it("falls through on 429 and after-retry 500/503, but throws on 400", () => {
    const result = runGeminiFallback({
      primary: "gemini-primary",
      fallbacks: [],
      keyIndexes: [1],
      statuses: [429, 400, 500, 503],
      failures: []
    });
    expect(result.actions).toEqual(["fallback", "throw", "fallback", "fallback"]);
  });

  it("formats failed combinations without including key values", () => {
    const result = runGeminiFallback({
      primary: "gemini-primary",
      fallbacks: [],
      keyIndexes: [1],
      statuses: [],
      failures: [
        { model: "gemini-primary", keyIndex: 1, status: 429, key: "never-print-this-secret" },
        { model: "gemini-fallback", keyIndex: 2, status: 503, key: "another-secret" }
      ]
    });
    expect(result.error).toBe(
      "Gemini requests failed for all model/key combinations: gemini-primary/key#1: 429, gemini-fallback/key#2: 503"
    );
    expect(result.error).not.toContain("never-print-this-secret");
    expect(result.error).not.toContain("another-secret");
  });
});
