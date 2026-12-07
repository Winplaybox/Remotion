export function geminiCandidates(primaryModel, fallbackModels = [], keyIndexes = []) {
  const models = [...new Set([primaryModel, ...fallbackModels]
    .map((model) => typeof model === "string" ? model.trim() : "")
    .filter(Boolean))];
  const keys = [...new Set(keyIndexes.filter((keyIndex) => Number.isInteger(keyIndex) && keyIndex > 0))];
  return models.flatMap((model) => keys.map((keyIndex) => ({
    model,
    keyIndex
  })));
}

export function geminiStatusAction(status) {
  return [404, 429, 500, 503].includes(status) ? "fallback" : "throw";
}

export function isGeminiDailyLimit(body) {
  return /per ?day|PerDay/i.test(body);
}

export function shouldRetryRound(failures) {
  return failures.some(({ status, daily }) => (status === 429 && !daily) || status >= 500);
}

export function geminiRetryDelayMs(round) {
  return round === 1 ? 30000 : round === 2 ? 60000 : 0;
}

export function waitForGeminiRetry(round, wait = (delayMs) => new Promise((resolve) => setTimeout(resolve, delayMs))) {
  return wait(geminiRetryDelayMs(round));
}

export function formatGeminiFallbackError(failures) {
  const attempts = failures.map(({ model, keyIndex, status }) => `${model}/key#${keyIndex}: ${status}`);
  return `Gemini requests failed for all model/key combinations: ${attempts.join(", ")}`;
}
