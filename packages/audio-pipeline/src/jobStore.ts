import fs from "node:fs/promises";
import path from "node:path";
export type JobStatus = "pending" | "audio_ready" | "assets_generated" | "rendered" | "uploaded" | "scheduled" | "failed";
export interface PipelineJob {
  id: string; sourceUrl: string; aspect: "16:9" | "9:16"; status: JobStatus;
  createdAt: string; updatedAt: string; publishAt?: string; error?: string;
  source?: { title: string; description: string; tags: string[] };
  metadata?: { title: string; description: string; tags: string[]; overlay: string; scenes: { visualPrompt: string; caption: string }[] };
  assets?: { audio: string; poster: string; scenes: string[]; thumbnail: string; video?: string };
  youtube?: { videoId: string; url: string; publishAt: string | null };
}
const root = path.resolve(process.env.PIPELINE_STATE_DIR ?? "output/audio-pipeline/jobs");
export async function saveJob(job: PipelineJob) {
  await fs.mkdir(root, { recursive: true });
  job.updatedAt = new Date().toISOString();
  const temp = path.join(root, `${job.id}.json.tmp`);
  await fs.writeFile(temp, JSON.stringify(job, null, 2));
  await fs.rename(temp, path.join(root, `${job.id}.json`));
}
export async function findJob(id: string): Promise<PipelineJob | null> {
  try { return JSON.parse(await fs.readFile(path.join(root, `${id}.json`), "utf8")) as PipelineJob; }
  catch { return null; }
}
