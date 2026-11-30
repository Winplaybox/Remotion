#!/usr/bin/env node
/**
 * MindNest V2 Autopilot — writes the NEXT MindNest fable (script in all 11 languages + its cast) into
 * content/mindnest/fables.ts using the 5-Phase Viral Blueprint.
 *
 * What this script deliberately does NOT do any more: copy art. A V2 episode's art is derived from the fable itself
 * (engines/story-visual-v2/src/episode/art.ts -> rigEpisode): shared painted plates + the cast the fable defines, drawn
 * by the story-diorama rig. So the animals on screen are always the animals in the script. (The previous version copied
 * fable 1's cheetah cut-outs into every new episode folder, which is why every episode showed Chintu + Rani.)
 *
 * Every generated fable is validated before it is written; anything off throws and nothing is written (fail closed):
 *  - the guest species is a real rig animal (not the cheetah), and is in at least 3 of the 4 story pages
 *  - every one of the 11 languages is present with the exact shape (no silent copy of the Hindi text)
 *  - the English script actually names the guest animal
 *
 * Usage:
 *   node scripts/mindnest/generate-v2-episode.mjs [--count 1] [--dry]
 */
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";

const { ALL_LANGS, MOODS, GUESTS, validateFable, fableBlock, insertFable } = createRequire(import.meta.url)("./fable-rules.cjs");

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");
const fablesPath = path.join(root, "content", "mindnest", "fables.ts");

const args = process.argv.slice(2);
const opt = (k, def) => (args.includes(k) ? args[args.indexOf(k) + 1] : def);
const dry = args.includes("--dry");
const count = Math.max(1, Number(opt("--count", "1")) || 1);

const geminiKey = process.env.GEMINI_API_KEY;
const geminiModel = process.env.GEMINI_MODEL || "gemini-3.8-flash";
function existingFableIds() {
  const src = fs.readFileSync(fablesPath, "utf8");
  return [...src.matchAll(/^\s{4}id:\s*"([^"]+)"/gm)].map((m) => m[1]);
}

async function generateViralFable(nextN, usedIds) {
  if (!geminiKey) throw new Error("GEMINI_API_KEY is required to generate a new MindNest fable");
  const usedGuests = usedIds.length ? ` Already used ids: ${usedIds.join(", ")}.` : "";
  const prompt = `Act as a top 0.1% YouTube Strategist, Viral Scriptwriter, and Packaging Director for "MindNest Tales" (60-second animated bedtime fables starring Chintu the cheetah cub).
Create Fable #${nextN} — an ORIGINAL, high-curiosity, emotionally gripping animal fable (NOT repeating any of these ids).${usedGuests}

CAST RULES (hard):
- Chintu (cheetah cub) is in every page.
- Exactly ONE guest animal, chosen from: ${Object.keys(GUESTS).join(", ")}. The script text must name that animal in every language's own word.
- The guest animal appears on at least 3 of the 4 story pages. No other animal characters.

Apply the 5-PHASE VIRAL BLUEPRINT internally before outputting JSON:
- PHASE 1 (Outlier Angle): a surprising, relatable dilemma (a glowing shortcut, an unexpected friendship, a secret test of honesty/courage/kindness).
- PHASE 2 (CTR Packaging): title <= 55 chars, 2 short lines (e.g. ["Chintu and the", "Lost Bunny"]).
- PHASE 3 (Retention & Pacing): s[0] 0-3s hook, zero slow intro; s[1] Chintu's mistake or bold attempt; s[2] mid-video twist; s[3] warm resolution leading into the moral.
- PHASE 4 & 5: every line crisp, spoken-friendly, safe for kids, stress-tested for retention and parent sharing.

Return ONLY valid JSON wrapped in \`\`\`json ... \`\`\`:
{
  "id": "unique-kebab-slug",
  "sky": "day" | "dusk",
  "guest": { "species": "<one of the allowed species>", "name": "<its character name, e.g. Mimi>" },
  "pages": [ { "chintu": "<mood>", "guest": "<mood>" | null }, ... exactly 5 entries (4 story pages + moral page) ],
  "text": { ${ALL_LANGS.map((l) => `"${l}": { "title": ["line1","line2"], "moral": ["line1","line2"], "s": ["s1","s2","s3","s4"] }`).join(", ")} }
}
Moods allowed: ${MOODS.join(", ")}.`;

  const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${geminiModel}:generateContent?key=${geminiKey}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ contents: [{ role: "user", parts: [{ text: prompt }] }], generationConfig: { temperature: 0.7, maxOutputTokens: 16384 } })
  });
  if (!res.ok) throw new Error(`Gemini API ${res.status}: ${await res.text()}`);
  const data = await res.json();
  const raw = (data.candidates?.[0]?.content?.parts || []).map((p) => p.text || "").join("\n");
  const match = raw.match(/```json\s*([\s\S]*?)```/) || raw.match(/(\{[\s\S]*\})/);
  if (!match) throw new Error("No JSON in Gemini response");
  return JSON.parse(match[1]);
}

function appendFableToTs(block) {
  fs.writeFileSync(fablesPath, insertFable(fs.readFileSync(fablesPath, "utf8"), block));
}

// Only run the generator when executed directly (the tests import validateFable / fableBlock).
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const fableIds = existingFableIds();
  for (let k = 0; k < count; k++) {
    const n = fableIds.length + 1;
    const generated = validateFable(await generateViralFable(n, fableIds), fableIds);
    console.log(`[mindnest:v2] Fable #${n} "${generated.id}" — guest: ${generated.guest.species} (${generated.guest.name})`);
    if (dry) { fableIds.push(generated.id); continue; }
    appendFableToTs(fableBlock(generated));
    fableIds.push(generated.id);
  }
}
