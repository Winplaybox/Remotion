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
  return [429, 500, 503].includes(status) ? "fallback" : "throw";
}

export function formatGeminiFallbackError(failures) {
  const attempts = failures.map(({ model, keyIndex, status }) => `${model}/key#${keyIndex}: ${status}`);
  return `Gemini requests failed for all model/key combinations: ${attempts.join(", ")}`;
}
