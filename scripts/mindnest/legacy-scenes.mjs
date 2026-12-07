export const LEGACY_KINDS = ["cheetah", "lion", "fox", "rabbit", "elephant", "monkey", "crow", "owl", "deer", "bear", "mouse", "turtle"];

const CHINTU_X = [320, 300, 300, 300, 280];
const CHINTU_Y = [1580, 1580, 1580, 1580, 1600];
const CHINTU_MOOD = [null, "proud", "sad", "happy", null];
const FRIEND_MOOD = ["happy", "happy", "sad", "happy", "happy"];

function characterKind(id, characters) {
  const character = characters[id];
  return character?.legacyKind ?? (LEGACY_KINDS.includes(character?.species) ? character.species : null);
}

function sceneActors(page, index, characters) {
  const ids = [...new Set((page?.actors ?? []).flatMap((actor) => actor?.cast ?? []))];
  const actors = [];
  let friendCount = 0;
  for (const id of ids) {
    if (id === "chintu") {
      actors.push({ id });
      continue;
    }
    const kind = id === "rani" ? "rani" : characterKind(id, characters);
    if (!kind || friendCount >= 2) continue;
    actors.push({ id, kind });
    friendCount++;
  }

  if (!actors.length) {
    actors.push({ id: "chintu" });
  }

  const friends = actors.filter((actor) => actor.id !== "chintu");
  const friendXs = friends.length === 1 ? [actors.some((actor) => actor.id === "chintu") ? 760 : 540] :
    actors.some((actor) => actor.id === "chintu") ? [620, 920] : [320, 790];
  let friendIndex = 0;
  return actors.map((actor) => {
    if (actor.id === "chintu") {
      const mood = CHINTU_MOOD[index];
      return mood ? `CHINTU(${CHINTU_X[index]}, ${CHINTU_Y[index]}, ${JSON.stringify(mood)})` :
        `CHINTU(${CHINTU_X[index]}, ${CHINTU_Y[index]})`;
    }
    const x = friendXs[friendIndex++];
    if (actor.id === "rani") return `RANI(${x}, 1560)`;
    return `A(${JSON.stringify(actor.kind)}, ${x}, 1600, { mood: ${JSON.stringify(FRIEND_MOOD[index])} })`;
  });
}

export function legacySceneSources(pages, characters) {
  return Array.from({ length: 5 }, (_, index) => {
    const layers = sceneActors(pages[index], index, characters);
    if (index === 4) layers.push('P("moralCard", 540, 1020, { depth: 0.8, at: 0.3, enter: "pop" }) as StoryLayer');
    return `() => [...meadow(), ${layers.join(", ")}]`;
  });
}
