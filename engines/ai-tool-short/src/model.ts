/**
 * ENGINE AI_TOOL_SHORT — "AI Free Hindi": one free AI tool per Short (hook -> 3 steps -> what the free plan really gives -> caution -> comment ask).
 * Content: content/ai-free-hindi/tools.ts. Every free-plan line has a source; a post with no verified tool does not exist (skipped, never invented).
 * Not a puzzle: no AskOutro, no answer comment. Length follows the narration (about 11 Devanagari characters per second).
 */
import { z } from "zod";
import { AI_TOOLS, toolForPost, type AiTool } from "../../../content/ai-free-hindi/tools";

export const FPS = 30;
export const AI_HANDLE = "@AIFreeHindi";

const Line = z.object({ roman: z.string().min(1), tts: z.string().min(1) });

export const AiToolShortSchema = z.object({
  voice: z.array(z.object({ src: z.string(), at: z.number().min(0) })).default([]),
  sound: z.boolean().default(true),
  brand: z.string(),
  handle: z.string(),
  postNo: z.number().int().min(1),
  toolId: z.string(),
  name: z.string(),
  domain: z.string(),
  hook: Line,
  steps: z.array(Line).length(3),
  free: Line,
  caution: Line.optional(),
  sourceLabel: z.string(),
  freeNonCommercial: z.boolean().default(false),
  ask: Line,
  /** Seconds per scene, in order: hook, step1-3, free, caution (0 if none), ask. */
  seconds: z.array(z.number().min(0)).length(7),
  palette: z.object({ bgTop: z.string(), bgBottom: z.string(), accent: z.string(), card: z.string() })
});
export type AiToolShort = z.infer<typeof AiToolShortSchema>;

const PALETTES: AiToolShort["palette"][] = [
  { bgTop: "#07122B", bgBottom: "#12255A", accent: "#FFC857", card: "#0F1D45" },
  { bgTop: "#0B1F1A", bgBottom: "#0E3B33", accent: "#7CF2C3", card: "#0C2B25" },
  { bgTop: "#1A0B2E", bgBottom: "#35155F", accent: "#FF8FD0", card: "#241040" }
];

const dur = (tts: string, min: number) => Math.max(min, Math.round((tts.length / 11 + 1.0) * 10) / 10);
const host = (url: string) => new URL(url).hostname.replace(/^www\./, "");

function build(t: AiTool, n: number): AiToolShort {
  const ask = { roman: `Agla kaunsa free AI tool chahiye? Comment karo 👇`, tts: "अगला कौन सा फ्री AI टूल चाहिए? कमेंट में बताओ, और फॉलो ज़रूर करो।" };
  return {
    voice: [], sound: true, brand: "AI FREE HINDI", handle: AI_HANDLE, postNo: n, toolId: t.id, name: t.name, domain: t.domain,
    hook: t.hook, steps: t.steps, free: t.free, ...(t.caution ? { caution: t.caution } : {}),
    sourceLabel: `Source: ${host(t.source.url)} · checked ${t.source.checked}`,
    freeNonCommercial: !!t.freeNonCommercial, ask,
    seconds: [dur(t.hook.tts, 3.5), ...t.steps.map((s) => dur(s.tts, 3)), dur(t.free.tts, 5), t.caution ? dur(t.caution.tts, 4) : 0, dur(ask.tts, 4.5)],
    palette: PALETTES[(n - 1) % PALETTES.length]!
  };
}

export function aiToolShortForDay(day: number): AiToolShort {
  const n = Math.max(1, Math.floor(day));
  const t = toolForPost(n);
  if (!t) throw new Error(`AI Free Hindi: no verified tool written for post ${n}`);
  return build(t, n);
}

export const aiToolShortDuration = (p: AiToolShort) => Math.round(p.seconds.reduce((a, b) => a + b, 0) * FPS);

/** Scene start times (seconds) in the same order as `seconds`. */
export const sceneStarts = (p: Pick<AiToolShort, "seconds">) => p.seconds.reduce<number[]>((a, s, i) => (a.push(i === 0 ? 0 : a[i - 1]! + p.seconds[i - 1]!), a), []);

export function aiToolShortVoiceLines(p: AiToolShort): { file: string; text: string; at: number }[] {
  const st = sceneStarts(p);
  const lines: { file: string; text: string; at: number }[] = [
    { file: "hook.wav", at: st[0]! + 0.2, text: p.hook.tts },
    ...p.steps.map((s, i) => ({ file: `step${i + 1}.wav`, at: st[i + 1]! + 0.2, text: s.tts })),
    { file: "free.wav", at: st[4]! + 0.2, text: p.free.tts }
  ];
  if (p.caution) lines.push({ file: "caution.wav", at: st[5]! + 0.2, text: p.caution.tts });
  lines.push({ file: "ask.wav", at: st[6]! + 0.2, text: p.ask.tts });
  return lines;
}

export const AI_TOOL_COUNT = AI_TOOLS.length;
