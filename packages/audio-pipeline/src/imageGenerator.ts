import fs from "node:fs/promises";
import path from "node:path";
import { execFileSync } from "node:child_process";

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
function ffmpegPath(value: string) {
  return value.replace(/\\/g, "/").replace(/:/g, "\\:").replace(/'/g, "\\'");
}
export async function generateAssets(scenes: { visualPrompt: string; caption: string }[], overlay: string, aspect: "16:9" | "9:16", dir: string) {
  const width = aspect === "16:9" ? 1920 : 1080;
  const height = aspect === "16:9" ? 1080 : 1920;
  await fs.mkdir(dir, { recursive: true });
  const poster = path.join(dir, "poster.png");
  const posterBuffer = await generateImage(`Create a premium cinematic key art image for this subject: ${scenes[0]?.visualPrompt}. Composition: ${aspect}, high detail, dramatic film lighting. Absolutely no typography, no letters, no logos, no watermarks, no borders.`, width, height);
  await fs.writeFile(poster, posterBuffer);
  const scenePaths: string[] = [];
  for (let i = 0; i < scenes.length; i++) {
    const buffer = await generateImage(`Original cinematic documentary scene, shot ${i + 1} of ${scenes.length}. ${scenes[i]!.visualPrompt}. Maintain coherent color grading and visual world. Aspect ratio ${aspect}. No text, letters, logos or watermark.`, width, height);
    const file = path.join(dir, `scene-${String(i + 1).padStart(2, "0")}.png`);
    await fs.writeFile(file, buffer);
    scenePaths.push(file);
  }
  const thumbWidth = aspect === "16:9" ? 1280 : 720;
  const thumbHeight = aspect === "16:9" ? 720 : 1280;
  const thumbBase = path.join(dir, "thumbnail-base.png");
  await fs.writeFile(thumbBase, posterBuffer);
  const headlineFile = path.join(dir, "thumbnail-headline.txt");
  await fs.writeFile(headlineFile, overlay.replace(/[\r\n]/g, " ").slice(0, 70), "utf8");
  const fontFile = process.env.THUMBNAIL_FONT_FILE;
  const font = fontFile ? `fontfile='${ffmpegPath(fontFile)}'` : "font='Sans'";
  const fontSize = aspect === "16:9" ? Math.max(42, Math.min(76, Math.floor(1260 / Math.max(10, overlay.length * 0.62)))) : Math.max(34, Math.min(58, Math.floor(680 / Math.max(10, overlay.length * 0.62))));
  const y = aspect === "16:9" ? "h*0.76" : "h*0.68";
  const filter = `scale=${thumbWidth}:${thumbHeight}:force_original_aspect_ratio=increase,crop=${thumbWidth}:${thumbHeight},drawtext=textfile='${ffmpegPath(headlineFile)}':expansion=none:${font}:fontcolor=white:fontsize=${fontSize}:borderw=4:bordercolor=black:shadowcolor=black@0.7:shadowx=2:shadowy=3:x=(w-text_w)/2:y=${y}:box=1:boxcolor=black@0.22:boxborderw=22`;
  const thumbnail = path.join(dir, "thumbnail.jpg");
  execFileSync("ffmpeg", ["-y", "-v", "error", "-i", thumbBase, "-vf", filter, "-frames:v", "1", "-q:v", "4", thumbnail], { stdio: "pipe" });
  const thumbStat = await fs.stat(thumbnail);
  if (thumbStat.size > 2 * 1024 * 1024) throw new Error("Thumbnail exceeds YouTube's 2 MB upload limit");
  await fs.rm(thumbBase, { force: true });
  await fs.rm(headlineFile, { force: true });
  return { poster, scenes: scenePaths, thumbnail };
}
