import fs from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

async function generateImage(prompt: string, width: number, height: number): Promise<Buffer> {
  const endpoint = process.env.IMAGE_API_URL ?? "https://api.openai.com/v1/images/generations";
  const key = process.env.IMAGE_API_KEY;
  if (!key) throw new Error("IMAGE_API_KEY is required for cinematic scene generation");
  const response = await fetch(endpoint, {
    method: "POST", headers: { authorization: `Bearer ${key}`, "content-type": "application/json" },
    body: JSON.stringify({ model: process.env.IMAGE_MODEL ?? "gpt-image-1", prompt, size: width > height ? "1536x1024" : "1024x1536", n: 1 }),
  });
  if (!response.ok) throw new Error(`Image generation failed: HTTP ${response.status} ${(await response.text()).slice(0, 400)}`);
  const data = await response.json() as { data?: { b64_json?: string; url?: string }[] };
  const item = data.data?.[0];
  if (item?.b64_json) return Buffer.from(item.b64_json, "base64");
  if (item?.url) {
    const image = await fetch(item.url);
    if (!image.ok) throw new Error(`Generated image download failed: HTTP ${image.status}`);
    return Buffer.from(await image.arrayBuffer());
  }
  throw new Error("Image provider returned neither b64_json nor url");
}
const escapeXml = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&apos;" })[c]!);
export async function generateAssets(scenes: { visualPrompt: string; caption: string }[], overlay: string, aspect: "16:9" | "9:16", dir: string) {
  const width = aspect === "16:9" ? 1920 : 1080;
  const height = aspect === "16:9" ? 1080 : 1920;
  await fs.mkdir(dir, { recursive: true });
  const poster = path.join(dir, "poster.png");
  const posterBuffer = await generateImage(`Create a premium cinematic key art image for this subject: ${scenes[0]?.visualPrompt}. Composition: ${aspect}, high detail, dramatic film lighting. Absolutely no typography, no letters, no logos, no watermarks, no borders.`, width, height);
  await sharp(posterBuffer).resize(width, height, { fit: "cover" }).png().toFile(poster);
  const scenePaths: string[] = [];
  for (let i = 0; i < scenes.length; i++) {
    const buffer = await generateImage(`Original cinematic documentary scene, shot ${i + 1} of ${scenes.length}. ${scenes[i]!.visualPrompt}. Maintain coherent color grading and visual world. Aspect ratio ${aspect}. No text, letters, logos or watermark.`, width, height);
    const file = path.join(dir, `scene-${String(i + 1).padStart(2, "0")}.jpg`);
    await sharp(buffer).resize(width, height, { fit: "cover" }).jpeg({ quality: 92 }).toFile(file);
    scenePaths.push(file);
  }
  const thumbWidth = aspect === "16:9" ? 1280 : 1080;
  const thumbHeight = aspect === "16:9" ? 720 : 1920;
  const thumbBase = await sharp(posterBuffer).resize(thumbWidth, thumbHeight, { fit: "cover" }).jpeg().toBuffer();
  const fontSize = aspect === "16:9" ? 84 : 100;
  const y = aspect === "16:9" ? Math.round(thumbHeight * 0.79) : Math.round(thumbHeight * 0.75);
  const overlaySvg = Buffer.from(`<svg width="${thumbWidth}" height="${thumbHeight}" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="shade" x1="0" y1="0" x2="0" y2="1"><stop offset="35%" stop-color="#000" stop-opacity="0"/><stop offset="100%" stop-color="#000" stop-opacity=".78"/></linearGradient></defs><rect width="100%" height="100%" fill="url(#shade)"/><text x="50%" y="${y}" text-anchor="middle" font-family="Arial, sans-serif" font-size="${fontSize}" font-weight="900" fill="#fff" stroke="#111" stroke-width="5" paint-order="stroke" letter-spacing="1">${escapeXml(overlay)}</text></svg>`);
  const thumbnail = path.join(dir, "thumbnail.jpg");
  await sharp(thumbBase).composite([{ input: overlaySvg }]).jpeg({ quality: 94 }).toFile(thumbnail);
  return { poster, scenes: scenePaths, thumbnail };
}
