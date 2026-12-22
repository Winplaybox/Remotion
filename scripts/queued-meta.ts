import type { PostMeta } from "../channels/channels";

/** Parse and check a render-queue meta/<channel>/post-NNN.json file (queueOnly channels). Throws on anything unusable. */
export function queuedMeta(json: string): PostMeta {
  const m = JSON.parse(json) as Partial<PostMeta>;
  const text = (k: "title" | "description" | "caption" | "language" | "categoryId", max: number): string => {
    const v = m[k];
    if (typeof v !== "string" || !v.trim() || v.length > max) throw new Error(`queued metadata: ${k} missing or longer than ${max}`);
    return v;
  };
  if (!Array.isArray(m.tags) || !m.tags.length || m.tags.some((t) => typeof t !== "string") || m.tags.join(",").length > 480) throw new Error("queued metadata: tags missing or too long");
  return { title: text("title", 100), description: text("description", 4900), caption: text("caption", 2100), language: text("language", 10), categoryId: text("categoryId", 3), tags: m.tags, madeForKids: m.madeForKids === true };
}
