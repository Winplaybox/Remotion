export interface SourceMetadata { title: string; description: string; tags: string[]; }
export interface GeneratedMetadata extends SourceMetadata { overlay: string; scenes: { visualPrompt: string; caption: string }[]; }

const clean = (value: string, max: number) =>
  value.replace(/[\u0000-\u001f]/g, " ").replace(/\s+/g, " ").trim().slice(0, max);

function normalizeTags(values: unknown[]) {
  const tags: string[] = [];
  let total = 0;
  for (const value of values) {
    const tag = clean(String(value), 100);
    const nextLength = total + tag.length + (tags.length ? 1 : 0);
    if (!tag || tags.length >= 30 || nextLength > 500) continue;
    tags.push(tag);
    total = nextLength;
  }
  return tags;
}

function parseJson(raw: string) {
  const text = raw.replace(/^\x60{3}(?:json)?/i, "").replace(/\x60{3}$/i, "").trim();
  return JSON.parse(text) as Record<string, unknown>;
}

export async function generateMetadata(source: SourceMetadata, aspect: "16:9" | "9:16"): Promise<GeneratedMetadata> {
  const endpoint = process.env.LLM_API_URL;
  const key = process.env.LLM_API_KEY;
  const model = process.env.LLM_MODEL ?? "gpt-4.1-mini";
  if (endpoint && key) {
    const response = await fetch(endpoint, {
      method: "POST",
      headers: { authorization: `Bearer ${key}`, "content-type": "application/json" },
      body: JSON.stringify({
        model,
        temperature: 0.7,
        response_format: { type: "json_object" },
        messages: [
          { role: "system", content: "You are a YouTube packaging and documentary storyboard editor. Return valid JSON only. Do not invent facts, claims, timestamps or quotes. Create original metadata; never copy source wording verbatim. Return title (<=100 chars), description, tags (<=30 and <=500 characters combined), overlay (2-5 words), scenes (8 objects with visualPrompt and caption). Visual prompts must describe original cinematic imagery and explicitly prohibit text, logos and watermarks." },
          { role: "user", content: JSON.stringify({ source, targetAspect: aspect, language: process.env.CONTENT_LANGUAGE ?? "en", channelContext: process.env.CHANNEL_CONTEXT ?? "" }) },
        ],
      }),
    });
    if (!response.ok) throw new Error(`LLM metadata generation failed: HTTP ${response.status} ${(await response.text()).slice(0, 400)}`);
    const payload = await response.json() as { choices?: { message?: { content?: string } }[] };
    const raw = payload.choices?.[0]?.message?.content;
    if (!raw) throw new Error("LLM returned no metadata content");
    const data = parseJson(raw);
    const scenes = Array.isArray(data.scenes) ? data.scenes as { visualPrompt?: string; caption?: string }[] : [];
    if (scenes.length < 3) throw new Error("Storyboard must contain at least three scenes");
    const overlay = clean(String(data.overlay ?? "WATCH THE STORY"), 50).split(/\s+/).slice(0, 5).join(" ") || "WATCH THE STORY";
    return {
      title: clean(String(data.title ?? source.title), 100),
      description: String(data.description ?? "").slice(0, 4900),
      tags: normalizeTags(Array.isArray(data.tags) ? data.tags : source.tags),
      overlay,
      scenes: scenes.slice(0, 8).map((scene) => ({
        visualPrompt: String(scene.visualPrompt ?? ""),
        caption: clean(String(scene.caption ?? ""), 90),
      })),
    };
  }
  const title = clean(source.title, 90);
  return {
    title: title.length > 0 ? title : "A Story Worth Discovering",
    description: `Discover the story behind ${title || "this topic"}.\n\n${clean(source.description, 3500)}\n\nSubscribe for more videos.\n\n#documentary #storytelling`,
    tags: normalizeTags(source.tags),
    overlay: "THE STORY REVEALED",
    scenes: [
      { visualPrompt: `Cinematic establishing shot inspired by: ${title}. No text, logos or watermark.`, caption: "The bigger picture" },
      { visualPrompt: `A dramatic close-up visual metaphor for: ${title}. No text, logos or watermark.`, caption: "What matters most" },
      { visualPrompt: `A wide atmospheric scene illustrating: ${title}. No text, logos or watermark.`, caption: "A deeper perspective" },
      { visualPrompt: `A cinematic turning point visual for: ${title}. No text, logos or watermark.`, caption: "The turning point" },
      { visualPrompt: `A memorable final cinematic image about: ${title}. No text, logos or watermark.`, caption: "The lasting takeaway" },
      { visualPrompt: `A new cinematic detail shot illustrating an important aspect of: ${title}. No text, logos or watermark.`, caption: "Look closer" },
      { visualPrompt: `A wide visual transition that develops the story of: ${title}. No text, logos or watermark.`, caption: "The wider context" },
      { visualPrompt: `A final atmospheric closing image for: ${title}. No text, logos or watermark.`, caption: "What remains" },
    ],
  };
}
