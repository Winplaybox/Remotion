export const isCjk = (text) => /[぀-ヿ一-鿿가-힯]/.test(text);

export function titleProblems(text) {
  const problems = [];
  for (const [lang, content] of Object.entries(text ?? {})) {
    const title = content?.title;
    if (!Array.isArray(title) || title.length !== 2) {
      const shown = Array.isArray(title) ? title.map((line) => typeof line === "string" ? line : "").join(" / ") : "";
      problems.push({ lang, line: 0, text: shown, length: Array.isArray(title) ? title.length : 0, max: 2 });
    }
    for (const line of [0, 1]) {
      const value = Array.isArray(title) ? title[line] : undefined;
      const shown = typeof value === "string" ? value : "";
      const max = isCjk(shown) ? 7 : 16;
      if (typeof value !== "string" || !value.trim() || value.length > max) {
        problems.push({ lang, line, text: shown, length: shown.length, max });
      }
    }
  }
  return problems;
}
