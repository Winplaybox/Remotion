export const NAME_LANGS = ["hi", "es", "ar", "de", "ja", "ko", "fil", "en", "pt", "fr", "vi"];

export function nameProblems(text, castIds, characters) {
  const problems = [];
  for (const lang of NAME_LANGS) {
    const story = Array.isArray(text?.[lang]?.s) ? text[lang].s.join("\n") : "";
    for (const id of castIds) {
      const character = characters[id];
      const label = character.words ? character.words[lang] : id === "butterfly" ? null : (character.names?.[lang] ?? character.name);
      if (character.words && !label) problems.push({ lang, id, label: null });
      else if (label && !story.includes(label)) problems.push({ lang, id, label });
    }
  }
  return problems;
}
