import crypto from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { extractMp3 } from "./ovdClient";
import { generateMetadata, type SourceMetadata } from "./metadataGenerator";
import { generateAssets } from "./imageGenerator";
import { renderCinematicVideo } from "./renderVideo";
import { publishVideo } from "./youtubePublisher";
import { saveJob, type PipelineJob } from "./jobStore";
import type { CinematicAudioProps } from "../../../engines/cinematic-audio/src/model";
import { dimensionsForAspect } from "../../../engines/cinematic-audio/src/model";

function videoIdFromUrl(url: string) {
  const parsed = new URL(url);
  const id = parsed.hostname.includes("youtu.be") ? parsed.pathname.slice(1) : parsed.searchParams.get("v") ?? parsed.pathname.split("/").filter(Boolean).pop();
  if (!id || !/^[\w-]{11}$/.test(id)) throw new Error("Invalid YouTube video URL");
  return id;
}
async function sourceMetadata(url: string): Promise<SourceMetadata> {
  const key = process.env.YOUTUBE_API_KEY;
  if (!key) throw new Error("YOUTUBE_API_KEY is required to retrieve source title, description and tags");
  const id = videoIdFromUrl(url);
  const response = await fetch(`https://www.googleapis.com/youtube/v3/videos?part=snippet&id=${id}&key=${key}`);
  if (!response.ok) throw new Error(`YouTube source metadata failed: HTTP ${response.status}`);
  const data = await response.json() as { items?: { snippet?: { title?: string; description?: string; tags?: string[] } }[] };
  const snippet = data.items?.[0]?.snippet;
  if (!snippet) throw new Error("Source video metadata not found or unavailable");
  return { title: snippet.title ?? "", description: snippet.description ?? "", tags: snippet.tags ?? [] };
}
const retry = async <T>(label: string, fn: () => Promise<T>): Promise<T> => {
  let error: unknown;
  const count = Number(process.env.PIPELINE_RETRIES ?? 3);
  for (let attempt = 1; attempt <= count; attempt++) {
    try { return await fn(); }
    catch (e) { error = e; console.error(`[${label}] attempt ${attempt}/${count}: ${(e as Error).message}`); if (attempt < count) await new Promise((r) => setTimeout(r, attempt * 2500)); }
  }
  throw error;
};
const rel = (file: string) => path.relative(path.resolve("public"), path.resolve(file)).split(path.sep).join("/");
function zonedTime(local: string, timezone: string) {
  const [date, time] = local.split("T");
  if (!date || !time) throw new Error("publishAt local time must use YYYY-MM-DDTHH:mm[:ss]");
  const desired = new Date(`${date}T${time}Z`);
  const parts = new Intl.DateTimeFormat("en-CA", { timeZone: timezone, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", second: "2-digit", hourCycle: "h23" }).formatToParts(desired);
  const fields = Object.fromEntries(parts.map((p) => [p.type, p.value]));
  const represented = Date.UTC(Number(fields.year), Number(fields.month) - 1, Number(fields.day), Number(fields.hour), Number(fields.minute), Number(fields.second));
  return new Date(desired.getTime() + (desired.getTime() - represented)).toISOString();
}
export function normalizePublishAt(value?: string, timezone = "Asia/Kolkata") {
  if (!value) return undefined;
  if (/[zZ]|[+-]\d{2}:?\d{2}$/.test(value)) return new Date(value).toISOString();
  return zonedTime(value, timezone);
}
function verifyRender(video: string, audio: string, aspect: "16:9" | "9:16") {
  const videoInfo = JSON.parse(execFileSync("ffprobe", ["-v", "error", "-show_streams", "-show_format", "-of", "json", video]).toString()) as {
    streams: { codec_type: string; codec_name: string; width?: number; height?: number }[];
    format: { duration?: string };
  };
  const audioInfo = JSON.parse(execFileSync("ffprobe", ["-v", "error", "-show_format", "-of", "json", audio]).toString()) as { format: { duration?: string } };
  const v = videoInfo.streams.find((s) => s.codec_type === "video");
  const a = videoInfo.streams.find((s) => s.codec_type === "audio");
  const expected = dimensionsForAspect(aspect);
  if (!v || !a) throw new Error("QA failed: MP4 must contain both video and audio streams");
  if (v.codec_name !== "h264" || a.codec_name !== "aac") throw new Error(`QA failed: expected H.264/AAC, received ${v.codec_name}/${a.codec_name}`);
  if (v.width !== expected.width || v.height !== expected.height) throw new Error(`QA failed: expected ${expected.width}x${expected.height}, received ${v.width}x${v.height}`);
  const videoDuration = Number(videoInfo.format.duration ?? 0);
  const audioDuration = Number(audioInfo.format.duration ?? 0);
  if (!videoDuration || !audioDuration || Math.abs(videoDuration - audioDuration) > 0.2) throw new Error(`QA failed: audio/video duration mismatch (${audioDuration}s vs ${videoDuration}s)`);
  if (process.env.PIPELINE_FULL_DECODE_QA !== "false") execFileSync("ffmpeg", ["-v", "error", "-i", video, "-f", "null", "-"], { stdio: "pipe" });
}
export async function runPipeline(input: { sourceUrl: string; aspect?: "16:9" | "9:16"; publishAt?: string; timezone?: string; jobId?: string }) {
  const aspect = input.aspect ?? "9:16";
  const id = input.jobId ?? crypto.randomUUID();
  const root = path.resolve("output/audio-pipeline", id);
  const publicRoot = path.resolve("public/audio-pipeline", id);
  await fs.mkdir(root, { recursive: true });
  await fs.mkdir(publicRoot, { recursive: true });
  const normalizedPublishAt = normalizePublishAt(input.publishAt, input.timezone);
  const job: PipelineJob = { id, sourceUrl: input.sourceUrl, aspect, status: "pending", createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(), ...(normalizedPublishAt ? { publishAt: normalizedPublishAt } : {}) };
  await saveJob(job);
  try {
    job.source = await retry("source-metadata", () => sourceMetadata(input.sourceUrl));
    const audio = await retry("ovd-audio", () => extractMp3(input.sourceUrl, root));
    const publicAudio = path.join(publicRoot, "audio.mp3");
    await fs.copyFile(audio, publicAudio);
    job.assets = { audio: rel(publicAudio), poster: "", scenes: [], thumbnail: "" };
    job.status = "audio_ready"; await saveJob(job);

    job.metadata = await retry("metadata", () => generateMetadata(job.source!, aspect));
    const generated = await retry("images", () => generateAssets(job.metadata!.scenes, job.metadata!.overlay, aspect, publicRoot));
    job.assets.poster = rel(generated.poster);
    job.assets.scenes = generated.scenes.map(rel);
    job.assets.thumbnail = generated.thumbnail;
    job.status = "assets_generated"; await saveJob(job);

    const props: CinematicAudioProps = {
      audioSrc: job.assets.audio, posterSrc: job.assets.poster, title: job.metadata.title, aspect,
      showSpectrum: true, showCaptions: true, durationInFrames: 300,
      scenes: generated.scenes.map((file, index) => ({
        image: rel(file), caption: job.metadata!.scenes[index]?.caption ?? "",
        startFrame: index * 300, durationFrames: 300,
        camera: (["push", "pan-left", "pull", "pan-right"] as const)[index % 4]!,
      })),
    };
    const video = path.join(root, "final.mp4");
    await retry("render", () => renderCinematicVideo(props, video));
    const stat = await fs.stat(video);
    if (stat.size < 100_000) throw new Error("Rendered MP4 is unexpectedly small; refusing to publish");
    verifyRender(video, publicAudio, aspect);
    job.assets.video = video;
    job.status = "rendered"; await saveJob(job);

    const published = await retry("youtube-publish", () => publishVideo({ video, thumbnail: generated.thumbnail, metadata: job.metadata!, jobId: id, ...(job.publishAt ? { publishAt: job.publishAt } : {}) }));
    job.youtube = published;
    job.status = job.publishAt ? "scheduled" : "uploaded";
    await saveJob(job);
    if (process.env.PIPELINE_KEEP_ASSETS !== "true") {
      await fs.rm(publicRoot, { recursive: true, force: true });
      await fs.rm(path.join(root, "source.mp3"), { force: true });
    }
    return job;
  } catch (error) {
    job.status = "failed"; job.error = (error as Error).message;
    await saveJob(job);
    throw error;
  }
}
