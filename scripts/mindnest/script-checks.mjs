function isRecord(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function normalizeFableId(value) {
  return String(value ?? "").toLowerCase().replace(/[^a-z0-9-]+/g, "-");
}

function nonEmptyString(value) {
  return typeof value === "string" && Boolean(value.trim());
}

const SPECIES_WORDS = [
  ["cheetah", ["cheetah"]],
  ["lion", ["lion"]],
  ["fox", ["fox"]],
  ["rabbit", ["rabbit", "bunny", "hare"]],
  ["elephant", ["elephant"]],
  ["monkey", ["monkey"]],
  ["crow", ["crow"]],
  ["owl", ["owl"]],
  ["deer", ["deer"]],
  ["bear", ["bear"]],
  ["mouse", ["mouse", "mice"]],
  ["turtle", ["turtle", "tortoise"]],
  ["squirrel", ["squirrel"]],
  ["hedgehog", ["hedgehog"]],
  ["porcupine", ["porcupine"]],
  ["otter", ["otter"]],
  ["firefly", ["firefly"]],
  ["chameleon", ["chameleon"]],
  ["lizard", ["lizard"]],
  ["gecko", ["gecko"]],
  ["butterfly", ["butterfly"]],
  ["bee", ["bee"]],
  ["frog", ["frog"]],
  ["snake", ["snake"]],
  ["raccoon", ["raccoon"]],
  ["wolf", ["wolf"]],
  ["tiger", ["tiger"]],
  ["panda", ["panda"]],
  ["duck", ["duck"]],
  ["horse", ["horse"]],
  ["goat", ["goat"]],
  ["cow", ["cow"]],
  ["pig", ["pig"]],
  ["dog", ["dog", "puppy"]],
  ["cat", ["cat", "kitten"]]
];

function mentionedSpecies(value) {
  const text = String(value ?? "").toLowerCase();
  return SPECIES_WORDS
    .filter(([, words]) => words.some((word) => new RegExp(`\\b${word}\\b`).test(text)))
    .map(([species]) => species);
}

function speciesLookConflicts(species, look) {
  const declared = new Set(mentionedSpecies(species));
  const mentioned = mentionedSpecies(look);
  return mentioned.some((speciesName) => declared.has(speciesName)) ? [] : mentioned;
}

export function scriptProblems(generated, options = {}) {
  const { characters = {}, fableIds = [], langs = [] } = options ?? {};
  const existingCharacters = isRecord(characters) ? characters : {};
  const existingIds = Array.isArray(fableIds)
    ? fableIds
    : isRecord(fableIds) ? Object.keys(fableIds) : [];
  const problems = [];
  const id = typeof generated?.id === "string" ? generated.id : "";
  const normalizedId = normalizeFableId(id);

  if (!id.trim() || existingIds.some((existingId) => normalizeFableId(existingId) === normalizedId)) {
    problems.push(`Fable id "${normalizedId}" already exists — choose a new id`);
  }

  const text = isRecord(generated?.text) ? generated.text : {};
  const missingLangs = (Array.isArray(langs) ? langs : []).filter((lang) => {
    const story = text[lang]?.s;
    return !Array.isArray(story) || story.length !== 4
      || !story.every((line) => nonEmptyString(line));
  });
  if (missingLangs.length) problems.push(`Missing or malformed languages: ${missingLangs.join(", ")}`);

  if (generated?.cast != null && !Array.isArray(generated.cast)) {
    problems.push("Cast must be an array of character ids");
  }
  const rawCast = Array.isArray(generated?.cast) ? generated.cast : [];
  if (rawCast.some((id) => !nonEmptyString(id))) {
    problems.push("Cast must contain non-empty character ids");
  }
  const castIds = [...new Set(["chintu", ...rawCast.filter((id) => nonEmptyString(id))])];

  if (generated?.newCharacters != null && !Array.isArray(generated.newCharacters)) {
    problems.push("newCharacters must be an array");
  }
  const newCharacters = Array.isArray(generated?.newCharacters) ? generated.newCharacters : [];
  if (newCharacters.some((character) => !isRecord(character))) {
    problems.push("newCharacters must contain character objects");
  }

  const newCharacterIds = new Set(newCharacters
    .filter((character) => isRecord(character) && typeof character.id === "string")
    .map((character) => character.id));
  for (const castId of castIds) {
    if (!Object.hasOwn(existingCharacters, castId) && !newCharacterIds.has(castId)) {
      problems.push(`Cast id "${castId}" is not an existing character — either use an existing id or add it to newCharacters with id, name, names, species, look`);
    }
  }
  if (castIds.length < 2) problems.push("Chintu needs at least one other animal in cast");

  for (const character of newCharacters) {
    if (!isRecord(character) || typeof character.id !== "string"
      || !castIds.includes(character.id) || Object.hasOwn(existingCharacters, character.id)) {
      continue;
    }
    const missing = ["name", "species", "look"].filter((field) => !nonEmptyString(character[field]));
    if (!isRecord(character.names)) missing.push("names");
    if (missing.length) problems.push(`newCharacters "${character.id}" is missing: ${missing.join(", ")}`);
  }

  for (const castId of castIds) {
    const character = existingCharacters[castId] ?? newCharacters.find((entry) => isRecord(entry) && entry.id === castId);
    if (!isRecord(character) || !nonEmptyString(character.species) || !nonEmptyString(character.look)) continue;
    const conflicts = speciesLookConflicts(character.species, character.look);
    if (conflicts.length) {
      problems.push(`Cast character "${castId}" species "${character.species}" contradicts look (mentions ${conflicts.join(", ")})`);
    }
  }

  return problems;
}

export function redrawProblems(items, options = {}) {
  const { characters = {}, existingFiles = [] } = options ?? {};
  const knownCharacters = isRecord(characters) ? characters : {};
  const files = existingFiles instanceof Set
    ? existingFiles
    : new Set(Array.isArray(existingFiles) ? existingFiles : []);
  const problems = [];

  if (!Array.isArray(items)) return ["Redraw items must be an array"];
  if (items.length < 1 || items.length > 8) {
    problems.push("Redraw items must contain between 1 and 8 objects");
  }

  for (const [index, item] of items.entries()) {
    const label = `Redraw item ${index + 1}`;
    if (!isRecord(item)) {
      problems.push(`${label} must be an object`);
      continue;
    }

    if (typeof item.file !== "string" || !/^[a-z0-9-]+\.webp$/.test(item.file)) {
      problems.push(`${label} file must match /^[a-z0-9-]+\\.webp$/`);
    } else if (!files.has(item.file)) {
      problems.push(`${label} file "${item.file}" does not exist in the selected fable`);
    }
    const poseMatch = typeof item.file === "string"
      ? /^(?:p\d+-\d+|outro-\d+)-(.+)\.webp$/.exec(item.file)
      : null;
    const poseSuffix = poseMatch ? poseMatch[1] : null;

    if (!Array.isArray(item.cast) || item.cast.length === 0) {
      problems.push(`${label} cast must be a non-empty array of character ids`);
    } else {
      const unknown = item.cast.filter((id) => !nonEmptyString(id) || !Object.hasOwn(knownCharacters, id));
      if (unknown.length) {
        problems.push(`${label} cast has unknown character ids: ${unknown.map(String).join(", ")}`);
      }
      if (poseSuffix && item.cast.join("-") !== poseSuffix) {
        problems.push(`${label} cast must list the characters in the filename, in order: ${poseSuffix}`);
      }
    }

    if (!nonEmptyString(item.desc)) {
      problems.push(`${label} desc must be a non-empty string`);
    } else if (item.desc.length > 1000) {
      problems.push(`${label} desc must be at most 1000 characters`);
    }
  }

  return problems;
}
