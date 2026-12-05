import fs from "node:fs/promises";
import path from "node:path";

type OvdJob = { id?: string; jobId?: string; status?: string; downloadUrl?: string; audioUrl?: string; outputUrl?: string; error?: string };
const required = (key: string) => { const v = process.env[key]; if (!v) throw new Error(`Missing environment variable ${key}`); return v; };
const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));
function authHeaders() {
  const headers = new Headers();
  const token = process.env.OVD_API_TOKEN;
  if (token) headers.set(process.env.OVD_AUTH_HEADER ?? "Authorization", process.env.OVD_AUTH_SCHEME === "raw" ? token : `Bearer ${token}`);
  return headers;
}
async function request(url: string, init: RequestInit = {}) {
  const headers = new Headers(init.headers);
  authHeaders().forEach((value, key) => headers.set(key, value));
  const response = await fetch(url, { ...init, headers, signal: AbortSignal.timeout(Number(process.env.OVD_REQUEST_TIMEOUT_MS ?? 30000)) });
  const text = await response.text();
  if (!response.ok) throw new Error(`OVD HTTP ${response.status}: ${text.slice(0, 500)}`);
  try { return text ? JSON.parse(text) as Record<string, unknown> : {}; }
  catch { throw new Error("OVD endpoint returned non-JSON response"); }
}

/** Adapter boundary for the existing OVD service. No downloader is implemented here. */
export async function extractMp3(sourceUrl: string, jobDir: string): Promise<string> {
  const startUrl = required("OVD_AUDIO_START_URL");
  const method = process.env.OVD_AUDIO_START_METHOD ?? "POST";
  const start = await request(startUrl, {
    method,
    headers: { "content-type": "application/json" },
    ...(method.toUpperCase() === "GET" ? {} : { body: JSON.stringify({ url: sourceUrl, format: "mp3", audioOnly: true }) }),
  }) as OvdJob;
  let result = start;
  const jobId = String(start.jobId ?? start.id ?? "");
  const statusTemplate = process.env.OVD_AUDIO_STATUS_URL_TEMPLATE;
  const deadline = Date.now() + Number(process.env.OVD_POLL_TIMEOUT_MS ?? 20 * 60_000);
  while (!result.downloadUrl && !result.audioUrl && !result.outputUrl && !["completed", "complete", "success", "succeeded"].includes(String(result.status ?? "").toLowerCase())) {
    if (["failed", "error", "cancelled"].includes(String(result.status ?? "").toLowerCase())) throw new Error(`OVD audio job failed: ${result.error ?? result.status}`);
    if (!statusTemplate || !jobId) throw new Error("OVD start response has no audio URL; configure OVD_AUDIO_STATUS_URL_TEMPLATE and return jobId/id");
    if (Date.now() > deadline) throw new Error("OVD audio extraction timed out");
    await sleep(Number(process.env.OVD_POLL_INTERVAL_MS ?? 3000));
    result = await request(statusTemplate.replace("{jobId}", encodeURIComponent(jobId))) as OvdJob;
  }
  const direct = result.downloadUrl ?? result.audioUrl ?? result.outputUrl;
  const url = direct ? String(direct) : process.env.OVD_AUDIO_DOWNLOAD_URL_TEMPLATE?.replace("{jobId}", encodeURIComponent(jobId));
  if (!url) throw new Error("OVD completed without a downloadable MP3 URL");
  const response = await fetch(url, { headers: authHeaders(), signal: AbortSignal.timeout(Number(process.env.OVD_DOWNLOAD_TIMEOUT_MS ?? 10 * 60_000)) });
  if (!response.ok) throw new Error(`OVD MP3 download failed: HTTP ${response.status}`);
  await fs.mkdir(jobDir, { recursive: true });
  const target = path.join(jobDir, "source.mp3");
  await fs.writeFile(target, Buffer.from(await response.arrayBuffer()));
  const stat = await fs.stat(target);
  if (stat.size < 1024) throw new Error("OVD returned an empty or invalid MP3 file");
  return target;
}
