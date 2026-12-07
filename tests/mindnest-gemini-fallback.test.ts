import { execFileSync } from "node:child_process";

type FallbackInput = {
  primary: string;
  fallbacks: string[];
  keyIndexes: number[];
  statuses: number[];
  failures: { model: string; keyIndex: number; status: number; key?: string }[];
  retryFailures?: { model: string; keyIndex: number; status: number; daily?: boolean }[][];
  retryRounds?: number[];
  dailyBodies?: string[];
};

type FallbackOutput = {
  candidates: { model: string; keyIndex: number }[];
  actions: string[];
  error: string;
  retryDecisions: boolean[];
  waits: number[];
  dailyFlags: boolean[];
};

function runGeminiFallback(input: FallbackInput): FallbackOutput {
  const probe = `import { formatGeminiFallbackError, geminiCandidates, geminiStatusAction, isGeminiDailyLimit, shouldRetryRound, waitForGeminiRetry } from "./scripts/mindnest/gemini-fallback.mjs";
const input = JSON.parse(process.env.GEMINI_FALLBACK_INPUT);
const waits = [];
for (const round of input.retryRounds ?? []) {
  await waitForGeminiRetry(round, async (delayMs) => waits.push(delayMs));
}
console.log(JSON.stringify({
  candidates: geminiCandidates(input.primary, input.fallbacks, input.keyIndexes),
  actions: input.statuses.map(geminiStatusAction),
  error: formatGeminiFallbackError(input.failures),
  retryDecisions: (input.retryFailures ?? []).map(shouldRetryRound),
  waits,
  dailyFlags: (input.dailyBodies ?? []).map(isGeminiDailyLimit)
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

  it("falls through on 404, 429 and after-retry 500/503, but throws on 400", () => {
    const result = runGeminiFallback({
      primary: "gemini-primary",
      fallbacks: [],
      keyIndexes: [1],
      statuses: [404, 429, 400, 500, 503],
      failures: []
    });
    expect(result.actions).toEqual(["fallback", "fallback", "throw", "fallback", "fallback"]);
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

  it("does not retry when every failure is a daily 429", () => {
    const result = runGeminiFallback({
      primary: "gemini-primary",
      fallbacks: [],
      keyIndexes: [1, 2],
      statuses: [],
      failures: [],
      retryFailures: [[
        { model: "gemini-primary", keyIndex: 1, status: 429, daily: true },
        { model: "gemini-primary", keyIndex: 2, status: 429, daily: true }
      ]]
    });
    expect(result.retryDecisions).toEqual([false]);
  });

  it("does not retry rounds containing only 404s and daily 429s", () => {
    const result = runGeminiFallback({
      primary: "gemini-primary",
      fallbacks: [],
      keyIndexes: [1],
      statuses: [],
      failures: [],
      retryFailures: [
        [{ model: "gemini-primary", keyIndex: 1, status: 404 }],
        [
          { model: "gemini-primary", keyIndex: 1, status: 429, daily: true },
          { model: "gemini-fallback", keyIndex: 1, status: 404 }
        ]
      ]
    });
    expect(result.retryDecisions).toEqual([false, false]);
  });

  it("recognizes daily quota errors without returning their body", () => {
    const result = runGeminiFallback({
      primary: "gemini-primary",
      fallbacks: [],
      keyIndexes: [1],
      statuses: [],
      failures: [],
      dailyBodies: [
        "Generate content requests per day limit exceeded",
        "Generate content requests per minute limit exceeded",
        "PerDay limit exceeded"
      ]
    });
    expect(result.dailyFlags).toEqual([true, false, true]);
  });

  it("retries rounds with mixed failures and non-daily 429 responses", () => {
    const result = runGeminiFallback({
      primary: "gemini-primary",
      fallbacks: [],
      keyIndexes: [1],
      statuses: [],
      failures: [],
      retryFailures: [
        [
          { model: "gemini-primary", keyIndex: 1, status: 429, daily: true },
          { model: "gemini-fallback", keyIndex: 1, status: 503, daily: false }
        ],
        [{ model: "gemini-primary", keyIndex: 1, status: 429, daily: false }]
      ]
    });
    expect(result.retryDecisions).toEqual([true, true]);
  });

  it("retries rounds with temporary failures mixed with 404s", () => {
    const result = runGeminiFallback({
      primary: "gemini-primary",
      fallbacks: [],
      keyIndexes: [1],
      statuses: [],
      failures: [],
      retryFailures: [
        [
          { model: "gemini-primary", keyIndex: 1, status: 404 },
          { model: "gemini-primary", keyIndex: 1, status: 429, daily: false }
        ],
        [
          { model: "gemini-primary", keyIndex: 1, status: 404 },
          { model: "gemini-primary", keyIndex: 1, status: 503, daily: false }
        ]
      ]
    });
    expect(result.retryDecisions).toEqual([true, true]);
  });

  it("retries rounds with only 503 failures", () => {
    const result = runGeminiFallback({
      primary: "gemini-primary",
      fallbacks: [],
      keyIndexes: [1],
      statuses: [],
      failures: [],
      retryFailures: [[{ model: "gemini-primary", keyIndex: 1, status: 503, daily: false }]]
    });
    expect(result.retryDecisions).toEqual([true]);
  });

  it("injects round waits without sleeping", () => {
    const result = runGeminiFallback({
      primary: "gemini-primary",
      fallbacks: [],
      keyIndexes: [1],
      statuses: [],
      failures: [],
      retryRounds: [1, 2]
    });
    expect(result.waits).toEqual([30000, 60000]);
  });
});
