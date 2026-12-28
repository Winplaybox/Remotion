#!/usr/bin/env node
/**
 * MindNest V2 Autopilot — generates the next MindNest V2 episode (Option B: Storybook Classic)
 * using the 5-Phase Viral Blueprint across all 8 active languages (hi, es, ar, de, ja, ko, fil, vi),
 * then draws that episode's OWN cast (content/mindnest/cast.json): an art plan from the script, bespoke plates,
 * one pose cut-out per character beat (Cloudflare FLUX.2 klein by default or Gemini image, with rembg cut-out),
 * a per-episode emblem,
 * and wires art.ts. Nothing is ever copied from another episode: any failure stops the run (no PR) instead.
 *
 * Usage:
 *   node scripts/mindnest/generate-v2-episode.mjs [--count 1] [--dry]
 *   node scripts/mindnest/generate-v2-episode.mjs --art-smoke <outDir>
 */
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { legacySceneSources, LEGACY_KINDS } from "./legacy-scenes.mjs";
import { nameProblems, NAME_LANGS as ALL_LANGS } from "./name-fit.mjs";
import { titleProblems } from "./title-fit.mjs";
import { redrawProblems, scriptProblems } from "./script-checks.mjs";
import {
  formatGeminiFallbackError,
  geminiCandidates,
  geminiRetryDelayMs,
  isGeminiDailyLimit,
  geminiStatusAction,
  shouldRetryRound,
  waitForGeminiRetry
} from "./gemini-fallback.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");
const assetRoot = process.env.MINDNEST_ROOT ? path.resolve(process.env.MINDNEST_ROOT) : root;
const fablesPath = path.join(assetRoot, "content", "mindnest", "fables.ts");
const artPath = path.join(assetRoot, "engines", "story-visual-v2", "src", "episode", "art.ts");
const styleDir = path.join(assetRoot, "public", "mindnest-v2", "storybook-classic");
const fable1Dir = path.join(styleDir, "fable-1");
const castPath = path.join(assetRoot, "content", "mindnest", "cast.json");
const cutoutPy = path.join(root, "scripts", "mindnest", "cutout.py");

const args = process.argv.slice(2);
const opt = (k, def) => (args.includes(k) ? args[args.indexOf(k) + 1] : def);
const dry = args.includes("--dry");
const redrawMode = process.argv.includes("--redraw");
const count = Math.max(1, Number(opt("--count", "1")) || 1);
const artSmoke = args.includes("--art-smoke") ? opt("--art-smoke", "") : null;

const geminiKey = process.env.GEMINI_API_KEY;
const geminiKeys = [
  { keyIndex: 1, key: geminiKey },
  { keyIndex: 2, key: process.env.GEMINI_API_KEY_2 }
].filter(({ key }) => typeof key === "string" && key.trim());
const imageBackend = process.env.MINDNEST_IMAGE_BACKEND || "cloudflare";
const artUrl = process.env.MINDNEST_ART_URL || "https://mindnest-art.sagarsuthar530.workers.dev/generate";
const fluxModel = process.env.MINDNEST_FLUX_MODEL || "@cf/black-forest-labs/flux-2-klein-4b";
const fluxSheetModel = process.env.MINDNEST_FLUX_SHEET_MODEL || "@cf/black-forest-labs/flux-2-klein-9b";

/** Retry transient art/text API failures instead of failing the day's episode. */
async function retryFetch(url, init, label, retryStatuses = [429, 500, 502, 503, 504], tries = 5) {
  for (let i = 1; ; i++) {
    let res;
    try {
      res = await fetch(url, init);
    } catch (e) {
      if (i >= tries) throw e;
      console.warn(`${label} request failed (${e.cause?.code || "network error"})`);
    }
    if (res && (res.ok || i >= tries || !retryStatuses.includes(res.status))) return res;
    const wait = 15000 * 2 ** (i - 1);
    console.warn(`${label} ${res?.status ?? "network error"}, retry ${i}/${tries - 1} in ${wait / 1000}s`);
    await new Promise((r) => setTimeout(r, wait));
  }
}

async function artToken() {
  if (process.env.MINDNEST_ART_KEY) return process.env.MINDNEST_ART_KEY;
  const url = process.env.ACTIONS_ID_TOKEN_REQUEST_URL;
  const requestToken = process.env.ACTIONS_ID_TOKEN_REQUEST_TOKEN;
  if (url && requestToken) {
    const res = await fetch(`${url}&audience=mindnest-art`, {
      headers: { Authorization: `bearer ${requestToken}` }
    });
    if (!res.ok) throw new Error(`Cloudflare art OIDC token request ${res.status}: ${await res.text()}`);
    const data = await res.json();
    if (typeof data.value !== "string" || !data.value) throw new Error("Cloudflare art OIDC token response has no value");
    return data.value;
  }
  throw new Error("Cloudflare art needs id-token: write permission or MINDNEST_ART_KEY");
}

const geminiModel = process.env.GEMINI_MODEL || "gemini-3.8-flash";
const geminiFallbackModels = (process.env.GEMINI_FALLBACK_MODELS || "gemini-3.7-flash,gemini-3.5-flash,gemini-flash-latest,gemini-3.5-flash-lite,gemini-3.1-flash-lite").split(",");
const imageModel = process.env.GEMINI_IMAGE_MODEL || "gemini-2.5-flash-image";
const python = process.env.PYTHON || "python";

async function geminiTextRequest(parts, generationConfig, label) {
  if (!geminiKeys.length) throw new Error("GEMINI_API_KEY or GEMINI_API_KEY_2 is required for Gemini text requests");
  const candidates = geminiCandidates(geminiModel, geminiFallbackModels, geminiKeys.map(({ keyIndex }) => keyIndex));
  for (let round = 1; round <= 3; round++) {
    const failures = [];
    for (const { model, keyIndex } of candidates) {
      const key = geminiKeys.find((entry) => entry.keyIndex === keyIndex).key;
      let res;
      try {
        res = await retryFetch(
          `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(key)}`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ contents: [{ role: "user", parts }], generationConfig })
          },
          label,
          [500, 502, 503, 504]
        );
      } catch {
        throw new Error(`Gemini request failed at ${model}/key#${keyIndex}: network error`);
      }
      if (res.ok) {
        if (model !== geminiModel || keyIndex !== 1) console.log(`[mindnest:v2] Gemini fallback: ${model} key#${keyIndex}`);
        return res;
      }
      if (geminiStatusAction(res.status) === "fallback") {
        const daily = res.status === 429 && isGeminiDailyLimit(await res.text());
        failures.push({ model, keyIndex, status: res.status, daily });
        continue;
      }
      throw new Error(`Gemini request failed at ${model}/key#${keyIndex}: ${res.status}`);
    }
    const retryRound = shouldRetryRound(failures);
    if (round === 3 || !retryRound) {
      throw new Error(formatGeminiFallbackError(failures));
    }
    const delayMs = geminiRetryDelayMs(round);
    console.log(`[mindnest:v2] Gemini rate-limited; retrying all models in ${delayMs / 1000}s`);
    await waitForGeminiRetry(round);
  }
}

function existingArtNumbers() {
  const src = fs.readFileSync(artPath, "utf8");
  const m = src.match(/"storybook-classic":\s*\{([^}]*)\}/);
  if (!m) return [1];
  return [...m[1].matchAll(/(\d+)\s*:/g)].map((x) => Number(x[1]));
}

function existingFableIds() {
  const src = fs.readFileSync(fablesPath, "utf8");
  return [...src.matchAll(/id:\s*"([^"]+)"/g)].map((m) => m[1]);
}

async function generateViralFable(nextN, usedIds) {
  if (!geminiKeys.length) throw new Error("GEMINI_API_KEY or GEMINI_API_KEY_2 is required to generate a new MindNest fable");
  const existingCast = loadCast();
  let prompt = `Act as a top 0.1% YouTube Strategist, Viral Scriptwriter, and Packaging Director for "MindNest Tales" (60-second animated bedtime fables starring Chintu the cheetah cub and his mother Rani).
Create Fable #${nextN} — an ORIGINAL, high-curiosity, emotionally gripping animal fable (NOT repeating: ${usedIds.join(", ")}).
Chintu is always in the story. Give him 1-2 OTHER animal characters that the story is really about (a different animal family
than the last episodes when possible). Reuse an existing character only if it truly fits: ${Object.entries(existingCast.characters).map(([id, c]) => `${id} (${c.name}, ${c.species})`).join("; ")}.

Apply the 5-PHASE VIRAL BLUEPRINT internally before outputting JSON:
- PHASE 1 (Outlier Angle): Pick a surprising, relatable dilemma (e.g. a glowing shortcut, an unexpected friendship, a secret test of honesty/courage/kindness).
- PHASE 2 (CTR Packaging): Each title is exactly 2 lines; every line is <= 16 characters including spaces (<= 7 characters for ja and ko), e.g. ["चिंटू और", "जादुई पत्थर"].
- PHASE 3 (Retention & Pacing):
  - s[0] (0-3s Hook): Zero slow intro! Open immediately with a vivid, intriguing moment.
  - s[1]: Chintu's mistake or bold attempt.
  - s[2] (40-50% Mid-Video Re-Hook): Unexpected twist ("Lekin tabhi kuch ajeeb hua...").
  - s[3]: Warm resolution + cliffhanger/return energy leading into the moral.
- PHASE 4 & 5: Ensure every line is crisp, spoken-friendly, and stress-tested for retention & parent sharing.

Return ONLY valid JSON wrapped in \`\`\`json ... \`\`\`:
{
  "id": "unique-kebab-slug",
  "cast": ["chintu", "existing-id-or-new-id"],
  "newCharacters": [{ "id": "kebab-id", "name": "Name", "names": { "hi": "Name exactly as written in the hi text", "ar": "... ar text", "ja": "... ja text", "ko": "... ko text" }, "species": "the exact animal species identified in the story text; never substitute a different legacy sprite species", "look": "one-line visual design that names and describes the same species" }],
  "text": {
    "hi": { "title": ["line1", "line2"], "moral": ["line1", "line2"], "s": ["s1", "s2", "s3", "s4"] },
    "es": { "title": ["line1", "line2"], "moral": ["line1", "line2"], "s": ["s1", "s2", "s3", "s4"] },
    "ar": { "title": ["line1", "line2"], "moral": ["line1", "line2"], "s": ["s1", "s2", "s3", "s4"] },
    "de": { "title": ["line1", "line2"], "moral": ["line1", "line2"], "s": ["s1", "s2", "s3", "s4"] },
    "ja": { "title": ["line1", "line2"], "moral": ["line1", "line2"], "s": ["s1", "s2", "s3", "s4"] },
    "ko": { "title": ["line1", "line2"], "moral": ["line1", "line2"], "s": ["s1", "s2", "s3", "s4"] },
    "fil": { "title": ["line1", "line2"], "moral": ["line1", "line2"], "s": ["s1", "s2", "s3", "s4"] },
    "vi": { "title": ["line1", "line2"], "moral": ["line1", "line2"], "s": ["s1", "s2", "s3", "s4"] },
    "en": { "title": ["line1", "line2"], "moral": ["line1", "line2"], "s": ["s1", "s2", "s3", "s4"] },
    "pt": { "title": ["line1", "line2"], "moral": ["line1", "line2"], "s": ["s1", "s2", "s3", "s4"] },
    "fr": { "title": ["line1", "line2"], "moral": ["line1", "line2"], "s": ["s1", "s2", "s3", "s4"] }
  }
}`;

  // 11 languages of text need far more than 4096 tokens; a cut-off reply is invalid JSON, so ask for JSON mode and retry.
  let lastErr;
  for (let attempt = 1; attempt <= 3; attempt++) {
    const res = await geminiTextRequest(
      [{ text: prompt }],
      { temperature: 0.7, maxOutputTokens: 32768, responseMimeType: "application/json" },
      "Gemini"
    );
    const data = await res.json();
    const cand = data.candidates?.[0];
    const raw = (cand?.content?.parts || []).map((p) => p.text || "").join("\n");
    const match = raw.match(/```json\s*([\s\S]*?)```/) || raw.match(/(\{[\s\S]*\})/);
    let generated;
    try {
      if (!match) throw new Error("No JSON in Gemini response");
      generated = JSON.parse(match[1]);
    } catch (e) {
      lastErr = new Error(`Gemini fable JSON attempt ${attempt} failed (finishReason ${cand?.finishReason}): ${e.message}`);
      console.warn(lastErr.message);
      continue;
    }
    const problems = scriptProblems(generated, {
      characters: existingCast.characters,
      fableIds: Object.keys(existingCast.fables),
      langs: ALL_LANGS
    });
    if (!problems.length) return generated;
    lastErr = new Error(`Generated fable is invalid: ${problems.join("; ")}`);
    console.warn(`[mindnest:v2] Script attempt ${attempt} invalid: ${problems.join("; ")}`);
    if (attempt < 3) {
      prompt += `\n\nYour previous answer was rejected for these problems; return a corrected full JSON:\n- ${problems.join("\n- ")}`;
    }
  }
  throw lastErr;
}

function formatTitleProblems(problems) {
  return problems.map((problem) => {
    if (problem.max === 2) return `${problem.lang}: title has ${problem.length} lines; expected exactly 2`;
    const line = problem.text.trim()
      ? `line ${problem.line + 1} "${problem.text}" (${problem.length}/${problem.max} characters)`
      : `line ${problem.line + 1} is empty`;
    return `${problem.lang}: ${line}`;
  }).join("\n  ");
}

async function repairTitleFit(text, englishStory) {
  let problems = titleProblems(text);
  for (let attempt = 1; problems.length && attempt <= 3; attempt++) {
    const languages = [...new Set(problems.map(({ lang }) => lang))];
    const titles = Object.fromEntries(languages.map((lang) => [lang, text[lang]?.title]));
    const context = Array.isArray(englishStory) ? englishStory : [String(englishStory ?? "")];
    const prompt = `Repair only these MindNest fable title pairs. Each title must be exactly 2 non-empty strings; every line must be <= 16 characters including spaces, or <= 7 characters for ja and ko. Preserve the same meaning. Keep any character names exactly as spelled in the current title pair and the language's text; do not add or transliterate names. Return only JSON in this shape: {"titles":{"lang":["line1","line2"]}}. Include only the listed languages.

English story context:
${context.map((line, index) => `${index + 1}. ${line}`).join("\n")}

Current title pairs:
${JSON.stringify(titles)}`;
    console.log(`[mindnest:v2] title repair ${attempt}/3: ${languages.join(", ")}`);
    const res = await geminiTextRequest(
      [{ text: prompt }],
      { temperature: 0.2, maxOutputTokens: 4096, responseMimeType: "application/json" },
      "Gemini title repair"
    );
    const data = await res.json();
    const raw = (data.candidates?.[0]?.content?.parts || []).map((part) => part.text || "").join("\n");
    const match = raw.match(/```json\s*([\s\S]*?)```/) || raw.match(/(\{[\s\S]*\})/);
    if (match) {
      try {
        const repaired = JSON.parse(match[1]);
        const replacements = repaired.titles ?? repaired;
        for (const lang of languages) {
          if (Array.isArray(replacements?.[lang]) && text[lang]) text[lang].title = replacements[lang];
        }
      } catch (error) {
        console.warn(`[mindnest:v2] title repair ${attempt}/3 returned invalid JSON: ${error.message}`);
      }
    } else {
      console.warn(`[mindnest:v2] title repair ${attempt}/3 returned no JSON`);
    }
    problems = titleProblems(text);
  }
  if (problems.length) throw new Error(`Generated titles still fail to fit after 3 repairs:\n  ${formatTitleProblems(problems)}`);
}

async function repairNames(text, castIds, characters, englishStory) {
  let problems = nameProblems(text, castIds, characters);
  for (let attempt = 1; problems.length && attempt <= 3; attempt++) {
    const languages = [...new Set(problems.filter(({ label }) => label).map(({ lang }) => lang))];
    if (!languages.length) break;
    const requirements = Object.fromEntries(languages.map((lang) => [
      lang,
      problems.filter((problem) => problem.lang === lang).map(({ id, label }) => ({ id, label }))
    ]));
    const currentText = Object.fromEntries(languages.map((lang) => [lang, {
      title: text[lang]?.title,
      moral: text[lang]?.moral,
      s: text[lang]?.s
    }]));
    const context = Array.isArray(englishStory) ? englishStory : [String(englishStory ?? "")];
    const prompt = `Rewrite only the listed languages' title, moral, and four story lines in this MindNest fable. Preserve the original meaning and line counts: exactly 2 title lines, 2 moral lines, and 4 story lines. Each listed character's exact label must appear verbatim at least once in one of the four story lines (s); a mention in the title or moral does not count. Do not translate, change, or transliterate a listed label. A null label means no word is configured for that character in the language, so do not invent one. Keep each title line <= 16 characters, or <= 7 for ja and ko; keep the two moral lines concise for the existing moral card. Return only JSON in this shape: {"text":{"ja":{"title":["line1","line2"],"moral":["line1","line2"],"s":["s1","s2","s3","s4"]}}}. Include only the listed languages.

Required character labels by language:
${JSON.stringify(requirements)}

English story context:
${context.map((line, index) => `${index + 1}. ${line}`).join("\n")}

Current language text:
${JSON.stringify(currentText)}`;
    console.log(`[mindnest:v2] name repair ${attempt}/3: ${languages.join(", ")}`);
    const res = await geminiTextRequest(
      [{ text: prompt }],
      { temperature: 0.2, maxOutputTokens: 8192, responseMimeType: "application/json" },
      "Gemini name repair"
    );
    const data = await res.json();
    const raw = (data.candidates?.[0]?.content?.parts || []).map((part) => part.text || "").join("\n");
    const match = raw.match(/```json\s*([\s\S]*?)```/) || raw.match(/(\{[\s\S]*\})/);
    if (!match) {
      console.warn(`[mindnest:v2] name repair ${attempt}/3 returned no JSON`);
    } else {
      try {
        const replacements = JSON.parse(match[1])?.text;
        for (const lang of languages) {
          const replacement = replacements?.[lang];
          const validLines = (lines, count) =>
            Array.isArray(lines) && lines.length === count && lines.every((line) => typeof line === "string" && line.trim());
          if (!replacement || !validLines(replacement.title, 2) || !validLines(replacement.moral, 2) || !validLines(replacement.s, 4)) {
            console.warn(`[mindnest:v2] name repair ${attempt}/3 returned invalid or missing text for ${lang}`);
            continue;
          }
          text[lang] = { ...text[lang], title: replacement.title, moral: replacement.moral, s: replacement.s };
        }
      } catch (error) {
        console.warn(`[mindnest:v2] name repair ${attempt}/3 returned invalid JSON: ${error.message}`);
      }
    }
    problems = nameProblems(text, castIds, characters);
  }
}

const STYLE = "Children's picture-book illustration in EXACTLY the same hand-painted storybook watercolor and gouache style as the reference images (soft warm brown colored-pencil outlines, rosy cheeks, big glossy expressive eyes, warm palette, cute rounded proportions). Keep every character's design IDENTICAL to its reference sheet. ";
const SHEET_STYLE = STYLE.replace("Keep every character's design IDENTICAL to its reference sheet. ", "") + "Use the reference images ONLY for the painting style (outlines, palette, shading, proportions); do not copy their characters, species, markings, clothing or accessories. ";
const CUT_TAIL = " Full bodies visible including feet and tails, nothing cropped. No butterfly or insect unless described. Background: perfectly plain flat solid pure white (#FFFFFF), no ground, no shadow, no scenery, no text, no characters other than those named.";

function loadCast() {
  return JSON.parse(fs.readFileSync(castPath, "utf8"));
}

function englishStory(n) {
  const src = fs.readFileSync(fablesPath, "utf8");
  const blocks = src.split(/\n\s*,?\{\s*\n\s*id:\s*"/).slice(1);
  const block = blocks[n - 1];
  const m = block?.match(/en:\s*\{[\s\S]*?s:\s*\[([\s\S]*?)\]\s*\}/);
  if (!m) throw new Error(`Could not read the English script of fable ${n} from fables.ts`);
  return [...m[1].matchAll(/"((?:[^"\\]|\\.)*)"/g)].map((x) => JSON.parse(`"${x[1]}"`));
}

async function gemini(parts, generationConfig) {
  let res;
  if (generationConfig.responseModalities) {
    if (!geminiKey) throw new Error("GEMINI_API_KEY is required for Gemini image requests");
    res = await retryFetch(`https://generativelanguage.googleapis.com/v1beta/models/${imageModel}:generateContent?key=${geminiKey}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ contents: [{ role: "user", parts }], generationConfig })
    }, "Gemini");
    if (!res.ok) throw new Error(`Gemini ${imageModel} ${res.status}: ${await res.text()}`);
  } else {
    res = await geminiTextRequest(parts, generationConfig, "Gemini");
  }
  return (await res.json()).candidates?.[0]?.content?.parts ?? [];
}

/** Page-by-page art plan for a script: who is on screen in each beat and what they are doing. */
async function planArt(story, castIds, characters) {
  const who = castIds.map((id) => `- ${id}: ${characters[id].name}, ${characters[id].species} (${characters[id].look})`).join("\n");
  const prompt = `You are the art director of "MindNest Tales", a 60-second storybook video. Plan the pictures for this script.
Characters in this story (use ONLY these ids):
${who}

Story pages:
${story.map((s, i) => `${i + 1}. ${s}`).join("\n")}
Page 5 is the moral (the friends together, warm). Page 6 is goodbye (the main characters waving at the viewer).

Rules:
- Every page has 1-3 cut-outs. Each cut-out shows 1-3 characters ("cast": ids) doing exactly what the page says (pose, emotion, any held prop).
- Across all 6 pages every character listed above appears at least once. Never add a character that is not listed.
- "plates": 4 backgrounds for pages 1-4: setting only, NO characters or animals, matching the page (time of day, place, weather, key props like a pot or a river).

Return ONLY JSON in \`\`\`json ... \`\`\`:
{ "plates": ["...", "...", "...", "..."], "emblem": "the main characters together, one-line",
  "pages": [ { "actors": [ { "cast": ["chintu"], "pose": "..." } ] }, ... 6 pages ] }`;
  const parts = await gemini([{ text: prompt }], { temperature: 0.4, maxOutputTokens: 4096 });
  const raw = parts.map((p) => p.text || "").join("\n");
  const m = raw.match(/```json\s*([\s\S]*?)```/) || raw.match(/(\{[\s\S]*\})/);
  if (!m) throw new Error("No JSON art plan in Gemini response");
  const plan = JSON.parse(m[1]);
  validatePlan(plan, castIds);
  return plan;
}

function validatePlan(plan, castIds) {
  if (!Array.isArray(plan.plates) || plan.plates.length !== 4) throw new Error("Art plan needs exactly 4 plates");
  if (!Array.isArray(plan.pages) || plan.pages.length !== 6) throw new Error("Art plan needs exactly 6 pages");
  const drawn = new Set();
  for (const [i, page] of plan.pages.entries()) {
    if (!Array.isArray(page.actors) || page.actors.length < 1 || page.actors.length > 3) throw new Error(`Art plan page ${i + 1}: needs 1-3 cut-outs`);
    for (const a of page.actors) {
      if (!Array.isArray(a.cast) || !a.cast.length || !a.pose) throw new Error(`Art plan page ${i + 1}: every cut-out needs cast + pose`);
      for (const id of a.cast) {
        if (!castIds.includes(id)) throw new Error(`Art plan page ${i + 1}: "${id}" is not in this script's cast (${castIds.join(", ")})`);
        drawn.add(id);
      }
    }
  }
  const missing = castIds.filter((id) => id !== "butterfly" && !drawn.has(id));
  if (missing.length) throw new Error(`Art plan never draws: ${missing.join(", ")}`);
}

const mime = (f) => (f.endsWith(".webp") ? "image/webp" : f.endsWith(".jpg") ? "image/jpeg" : "image/png");
const refPath = (characters, id) => path.join(styleDir, characters[id].ref);

async function drawCloudflareImage(prompt, refs, outPng, aspectRatio, model, opts = {}) {
  if (refs.length > 4) throw new Error(`Cloudflare art supports at most 4 reference images; received ${refs.length}`);
  if (prompt.length > 8000) throw new Error(`Cloudflare art prompt exceeds 8000 characters (${prompt.length})`);
  const dimensions = aspectRatio === "1:1" ? [1024, 1024] : aspectRatio === "9:16" ? [768, 1376] : null;
  if (!dimensions) throw new Error(`Unsupported Cloudflare art aspect ratio: ${aspectRatio}`);
  const [width, height] = dimensions;
  const token = await artToken();
  const form = new FormData();
  form.append("model", model || fluxModel);
  form.append("prompt", prompt);
  form.append("width", String(width));
  form.append("height", String(height));
  if (opts.seed != null) form.append("seed", String(opts.seed));

  const refsDir = fs.mkdtempSync(path.join(path.dirname(outPng), ".flux-refs-"));
  try {
    const prepareRef = `from PIL import Image
import sys
im = Image.open(sys.argv[1]).convert("RGBA")
white = Image.new("RGBA", im.size, (255, 255, 255, 255))
im = Image.alpha_composite(white, im).convert("RGB")
im.thumbnail((508, 508), Image.Resampling.LANCZOS)
im.save(sys.argv[2], "PNG")`;
    for (const [index, ref] of refs.entries()) {
      const prepared = path.join(refsDir, `ref-${index}.png`);
      execFileSync(python, ["-c", prepareRef, ref, prepared], { stdio: "inherit" });
      form.append(`input_image_${index}`, new Blob([fs.readFileSync(prepared)], { type: "image/png" }), `ref-${index}.png`);
    }

    const endpoint = artUrl.replace(/\/+$/, "");
    const url = endpoint.endsWith("/generate") ? endpoint : `${endpoint}/generate`;
    const res = await retryFetch(
      url,
      { method: "POST", headers: { Authorization: `Bearer ${token}` }, body: form },
      "Cloudflare art",
      [500, 502, 503, 504]
    );
    const responseText = await res.text();
    if (!res.ok) {
      let detail = responseText;
      try { detail = JSON.parse(responseText).error || responseText; } catch {}
      throw new Error(`Cloudflare art ${res.status}: ${detail || "request failed"}`);
    }
    let data;
    try {
      data = JSON.parse(responseText);
    } catch {
      throw new Error("Cloudflare art response was not valid JSON");
    }
    if (typeof data.image !== "string") throw new Error(`Cloudflare art response has no image: ${data.error || "unknown error"}`);
    const bytes = Buffer.from(data.image, "base64");
    const isPng = bytes.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]));
    const isJpeg = bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
    if (!isPng && !isJpeg) throw new Error("Cloudflare art response image is not a PNG or JPEG");
    fs.writeFileSync(outPng, bytes);
  } finally {
    fs.rmSync(refsDir, { recursive: true, force: true });
  }
}

async function drawImage(prompt, refs, outPng, aspectRatio, opts = {}) {
  if (imageBackend === "cloudflare") {
    return drawCloudflareImage(prompt, refs, outPng, aspectRatio, opts.model || fluxModel, opts);
  }
  if (imageBackend !== "gemini") throw new Error(`Unsupported MINDNEST_IMAGE_BACKEND: ${imageBackend}`);
  const parts = [{ text: prompt }, ...refs.map((f) => ({ inlineData: { mimeType: mime(f), data: fs.readFileSync(f).toString("base64") } }))];
  const out = await gemini(parts, { responseModalities: ["IMAGE"], imageConfig: { aspectRatio } });
  const img = out.find((p) => p.inlineData?.data);
  if (!img) throw new Error(`Gemini returned no image for: ${prompt.slice(0, 80)}...`);
  fs.writeFileSync(outPng, Buffer.from(img.inlineData.data, "base64"));
}

async function drawCutout(desc, ids, characters, outWebp, tmp) {
  const refs = [...new Set(ids.map((id) => refPath(characters, id)))];
  const looks = ids.map((id) => {
    const refIndex = refs.indexOf(refPath(characters, id));
    const chintuClothing = id === "chintu"
      ? ", always wearing his red scarf exactly as in his reference and no other clothing, hat or accessory"
      : "";
    return `${characters[id].name}, ${characters[id].look}${chintuClothing}, drawn exactly like reference image ${refIndex}`;
  }).join("; ");
  const prompt = `${STYLE}Exactly ${ids.length} character${ids.length === 1 ? "" : "s"}, no others: ${looks}. ${desc}${CUT_TAIL}`;
  const png = path.join(tmp, `${path.basename(outWebp, ".webp")}.png`);
  await drawImage(prompt, refs, png, "1:1");
  execFileSync(python, [cutoutPy, png, outWebp], { stdio: "inherit" });
}

async function drawPlate(desc, outJpg, tmp) {
  const png = path.join(tmp, `${path.basename(outJpg, ".jpg")}.png`);
  const prompt = `Vertical children's picture-book BACKGROUND painting in EXACTLY the same hand-painted watercolor and gouache storybook style, palette and soft lighting as the reference backgrounds. Absolutely NO characters, NO animals, NO people, NO text. Calm soft sky or canopy in the top 30%; open ground in the bottom 25% where characters will stand. Setting: ${desc}`;
  await drawImage(prompt, [path.join(fable1Dir, "bg-p1.jpg"), path.join(fable1Dir, "bg-p4.jpg")], png, "9:16");
  execFileSync(python, ["-c", `from PIL import Image
im=Image.open(${JSON.stringify(png)}).convert('RGB'); w=round(im.height*9/16)
if im.width>w: x=(im.width-w)//2; im=im.crop((x,0,x+w,im.height))
im.save(${JSON.stringify(outJpg)}, quality=86)`]);
}

/** Every language's story lines must name every cast member, else the run fails. */
function checkNames(text, castIds, characters) {
  const problems = nameProblems(text, castIds, characters).map(({ lang, id, label }) =>
    label ? `${lang}: script never says "${label}" (${id})` : `${lang}: no word for ${id}`
  );
  if (problems.length) throw new Error(`Generated scripts don't name the cast:\n  ${problems.join("\n  ")}`);
}

/** A reference sheet for a character the registry has never drawn, so every later pose (and episode) matches it. */
async function drawNewCharacter(c, cast, tmp) {
  const rel = `cast/${c.id}.webp`;
  fs.mkdirSync(path.join(styleDir, "cast"), { recursive: true });
  const png = path.join(tmp, `ref-${c.id}.png`);
  const prompt = `${SHEET_STYLE}Character design sheet: ${c.name}, a ${c.species}: ${c.look}. Standing, friendly smile, three-quarter view, exactly one character. It is a ${c.species}, not a cheetah: no cheetah spots and no cheetah tail. It wears ONLY what the description names; no scarf, collar, hat, flower or clothing that is not named.${CUT_TAIL}`;
  await drawImage(prompt, [path.join(styleDir, "cast", "tiku.webp"), path.join(fable1Dir, "bg-p1.jpg")], png, "1:1", { model: fluxSheetModel });
  execFileSync(python, [cutoutPy, png, path.join(styleDir, rel), "900"], { stdio: "inherit" });
  cast.characters[c.id] = { name: c.name, ...(c.names ? { names: c.names } : {}), species: c.species, legacyKind: LEGACY_KINDS.includes(c.species) ? c.species : null, ref: rel, look: c.look };
}

/** Frame layout for a page's cut-outs (feet on one ground line, left to right). */
function layout(actors, pageIndex) {
  const n = actors.length;
  const xs = n === 1 ? [540] : n === 2 ? [300, 785] : [210, 540, 870];
  const enters = [["hop"], ["slide-left", "slide-right"], ["slide-left", "rise", "slide-right"]][n - 1];
  return actors.map((a, i) => {
    const group = a.cast.length;
    const w = n === 1 ? (group > 1 ? 860 : 600) : n === 2 ? (group > 1 ? 560 : 440) : 320;
    const idle = pageIndex === 5 ? "wave" : /sad|cry|scared|guilty|sorry|trembl/i.test(a.pose) ? "sad" : "breathe";
    return { src: a.src, cast: a.cast, w, x: xs[i], y: 1575, enter: enters[i], idle };
  });
}

const PAGE_LOOK = [
  { bg: "bg-p1.jpg", particles: "pollen", particleColor: "#FFE7A0" },
  { bg: "bg-p2.jpg", particles: "petals", particleColor: "#F4A6C0" },
  { bg: "bg-p3.jpg", particles: "leaves", particleColor: "#C9973E" },
  { bg: "bg-p4.jpg", particles: "pollen", particleColor: "#FFF2C0" },
  { bg: "bg-p5.jpg", particles: "petals", particleColor: "#FFC46B", glow: "rgba(255,196,110,0.55)" },
  { bg: "bg-outro.jpg", particles: "fireflies", particleColor: "#FFD877", glow: "rgba(255,206,110,0.45)" }
];

/** fables.ts with the new fable appended (legacy scenes follow the art plan's page cast). */
function withFable(src, fable, characters, pages) {
  const scenes = legacySceneSources(pages, characters).map((scene) => `      ${scene}`).join(",\n");
  const block = `  ,{
    id: ${JSON.stringify(fable.id)},
    skies: [DAY, DAY, DUSK, DAY, DAY], night: [false, false, false, false, false],
    scenes: [
${scenes}
    ],
    text: ${JSON.stringify(fable.text, null, 6).replace(/\n/g, "\n    ")}
  }`;
  const start = src.indexOf("const FABLES: Fable[] = [");
  const end = start < 0 ? -1 : src.indexOf("\n];\n", start);
  if (end < 0) throw new Error("Could not locate the end of the FABLES list in fables.ts");
  return `${src.slice(0, end)}\n${block}${src.slice(end)}`;
}

function registerArtInTs(n, id, pages) {
  let src = fs.readFileSync(artPath, "utf8");
  const constName = `FABLE_${n}_STORYBOOK`;
  const page = (look, actors) => `    { bg: ${JSON.stringify(look.bg)}, particles: ${JSON.stringify(look.particles)}, particleColor: ${JSON.stringify(look.particleColor)}${look.glow ? `, glow: ${JSON.stringify(look.glow)}` : ""},
      actors: [
        ${actors.map((a) => `{ src: ${JSON.stringify(a.src)}, cast: ${JSON.stringify(a.cast)}, w: ${a.w}, x: ${a.x}, y: ${a.y}, enter: ${JSON.stringify(a.enter)}, idle: ${JSON.stringify(a.idle)} }`).join(",\n        ")}
      ] }`;
  const entry = `
/** Fable ${n} "${id}" — Storybook Classic V2 (auto-generated from the script's cast). */
const ${constName}: EpisodeArt = {
  dir: "mindnest-v2/storybook-classic/fable-${n}",
  title: { bg: "bg-p1.jpg", emblem: "emblem.webp" },
  pages: [
${pages.map((actors, i) => page(PAGE_LOOK[i], actors)).join(",\n")}
  ]
};
`;
  src = src.replace("const ART: Partial<Record<StoryStyleId, Record<number, EpisodeArt>>> = {", `${entry}\nconst ART: Partial<Record<StoryStyleId, Record<number, EpisodeArt>>> = {`);
  src = src.replace(
    /("storybook-classic":\s*\{[^}]*)(})/,
    (_, body, close) => `${body.trimEnd()}, ${n}: ${constName} ${close}`
  );
  fs.writeFileSync(artPath, src);
}

/** Draws every picture for fable n into a staging folder; only a complete set is moved into public/. */
async function drawEpisode(n, castIds, plan, cast) {
  const tmp = fs.mkdtempSync(path.join(root, ".mindnest-art-"));
  const stage = path.join(tmp, "out");
  fs.mkdirSync(stage);
  try {
    for (let p = 0; p < 4; p++) await drawPlate(plan.plates[p], path.join(stage, `bg-p${p + 1}.jpg`), tmp);
    // moral + goodbye plates are scenery only (no characters), shared by every episode
    for (const b of ["bg-p5.jpg", "bg-outro.jpg"]) fs.copyFileSync(path.join(fable1Dir, b), path.join(stage, b));
    const main = castIds.filter((id) => id !== "butterfly");
    await drawCutout(`A round decorative storybook EMBLEM in the same style as the first reference image (a cosy twig nest wreath with leaves and flowers); inside the nest ONLY: ${plan.emblem || main.map((id) => cast.characters[id].name).join(" and ")}, cute and smiling.`, main, cast.characters, path.join(stage, "emblem.webp"), tmp);
    const pages = [];
    for (const [i, page] of plan.pages.entries()) {
      const actors = [];
      for (const [k, a] of page.actors.entries()) {
        const src = `p${i + 1}-${k + 1}-${a.cast.join("-")}.webp`.replace(/^p6-/, "outro-");
        await drawCutout(a.pose, a.cast, cast.characters, path.join(stage, src), tmp);
        actors.push({ ...a, src });
      }
      pages.push(layout(actors, i));
    }
    const outDir = path.join(styleDir, `fable-${n}`);
    fs.rmSync(outDir, { recursive: true, force: true });
    fs.renameSync(stage, outDir);
    return pages;
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
}

if (redrawMode) {
  const fableInput = process.env.MINDNEST_REDRAW_FABLE ?? "";
  const fable = Number(fableInput);
  if (!/^[0-9]+$/.test(fableInput) || !Number.isSafeInteger(fable) || fable < 1) {
    throw new Error("MINDNEST_REDRAW_FABLE must be an integer greater than or equal to 1");
  }
  let items;
  try {
    items = JSON.parse(process.env.MINDNEST_REDRAW_ITEMS ?? "");
  } catch {
    throw new Error("MINDNEST_REDRAW_ITEMS must be valid JSON");
  }
  const dir = path.join(styleDir, `fable-${fable}`);
  if (!fs.existsSync(dir) || !fs.statSync(dir).isDirectory()) {
    throw new Error(`Fable directory does not exist: fable-${fable}`);
  }
  const cast = loadCast();
  const existingFiles = fs.readdirSync(dir, { withFileTypes: true })
    .filter((entry) => entry.isFile())
    .map((entry) => entry.name);
  const problems = redrawProblems(items, { characters: cast.characters, existingFiles });
  if (problems.length) throw new Error(problems.join("; "));

  const tmp = fs.mkdtempSync(path.join(root, ".mindnest-redraw-"));
  try {
    for (const item of items) {
      await drawCutout(item.desc, item.cast, cast.characters, path.join(dir, item.file), tmp);
      console.log(`[mindnest:v2] redrew fable-${fable}/${item.file}`);
    }
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
  process.exit(0);
}

if (args.includes("--art-smoke")) {
  if (!artSmoke) throw new Error("--art-smoke requires an output directory");
  const outDir = path.resolve(artSmoke);
  const cast = loadCast();
  fs.mkdirSync(outDir, { recursive: true });
  const tmp = fs.mkdtempSync(path.join(outDir, ".art-smoke-"));
  try {
    await drawPlate("a sunny forest clearing beside a small river with a wooden bridge", path.join(outDir, "plate.jpg"), tmp);
    await drawCutout("Rani gently hugs Chintu, both smiling", ["chintu", "rani"], cast.characters, path.join(outDir, "chintu-rani.webp"), tmp);
    await drawCutout("standing together, waving hello", ["chintu", "mimi"], cast.characters, path.join(outDir, "chintu-mimi.webp"), tmp);
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
  console.log(`[mindnest:art-smoke] wrote outputs to ${outDir}`);
  process.exit(0);
}

const artNums = new Set(existingArtNumbers());
const fableIds = existingFableIds();
let nextN = 1;
while (artNums.has(nextN)) nextN++;

for (let k = 0; k < count; k++) {
  const n = nextN + k;
  const cast = loadCast();
  let fableId = fableIds[n - 1];
  let story;
  let newFable = null;

  if (n > fableIds.length) {
    const generated = await generateViralFable(n, fableIds);
    const problems = scriptProblems(generated, {
      characters: cast.characters,
      fableIds: Object.keys(cast.fables),
      langs: ALL_LANGS
    });
    if (problems.length) throw new Error(`Generated fable is invalid: ${problems.join("; ")}`);
    fableId = generated.id.toLowerCase().replace(/[^a-z0-9-]+/g, "-");
    await repairTitleFit(generated.text, generated.text.en?.s);
    const castIds = [...new Set(["chintu", ...(generated.cast || [])])];
    const fresh = (generated.newCharacters || []).filter((c) => castIds.includes(c.id) && !cast.characters[c.id]);
    const characters = { ...cast.characters, ...Object.fromEntries(fresh.map((c) => [c.id, c])) };
    for (let attempt = 0; attempt < 3; attempt++) {
      await repairNames(generated.text, castIds, characters, generated.text.en?.s);
      await repairTitleFit(generated.text, generated.text.en?.s);
      if (!nameProblems(generated.text, castIds, characters).length) break;
    }
    checkNames(generated.text, castIds, characters);
    newFable = { id: fableId, text: generated.text, cast: castIds, fresh };
    story = generated.text.en?.s;
    if (!Array.isArray(story) || story.length !== 4) throw new Error("Generated fable needs 4 English story pages");
  } else {
    story = englishStory(n);
  }

  const castIds = newFable ? newFable.cast : cast.fables[fableId];
  if (!castIds) throw new Error(`Fable ${n} "${fableId}" has no cast in content/mindnest/cast.json — add the characters its script stars`);
  console.log(`[mindnest:v2] Fable #${n} (${fableId}) cast: ${castIds.join(", ")}`);
  if (dry) continue;

  const planCharacters = { ...cast.characters, ...Object.fromEntries((newFable?.fresh ?? []).map((c) => [c.id, c])) };
  const plan = await planArt(story, castIds, planCharacters);
  const nextFables = newFable ? withFable(fs.readFileSync(fablesPath, "utf8"), newFable, planCharacters, plan.pages) : null;
  const tmpRefs = fs.mkdtempSync(path.join(root, ".mindnest-ref-"));
  try { for (const c of newFable?.fresh ?? []) await drawNewCharacter(c, cast, tmpRefs); } finally { fs.rmSync(tmpRefs, { recursive: true, force: true }); }
  const pages = await drawEpisode(n, castIds, plan, cast);

  if (nextFables) {
    fs.writeFileSync(fablesPath, nextFables);
    fableIds.push(fableId);
  }
  cast.fables[fableId] = castIds;
  fs.writeFileSync(castPath, `${JSON.stringify(cast, null, 2)}\n`);
  registerArtInTs(n, fableId, pages);
}
