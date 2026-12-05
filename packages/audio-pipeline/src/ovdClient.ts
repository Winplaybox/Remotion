import fs from "node:fs/promises";
import path from "node:path";

type OvdJob = {
  id?: string; jobId?: string; status?: string;
  downloadUrl?: string; download_url?: string; audioUrl?: string; audio_url?: string;
  outputUrl?: string; output_url?: string; token?: string; downloadToken?: string;
  download_token?: string; error?: string;
};
const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));
function authHeaders() {
  const headers = new Headers();
  const token = process.env.OVD_API_TOKEN;
  if (token) headers.set(process.env.OVD_AUTH_HEADER ?? "Authorization", process.env.OVD_AUTH_SCHEME === "raw" ? token : `Bearer ${token}`);
  return headers;
}
function endpoint(pathOrUrl: string, baseUrl = process.env.OVD_BASE_URL ?? "https://ovd.winplaybox.in") {
  return /^https?:\/\//i.test(pathOrUrl) ? pathOrUrl : new URL(pathOrUrl, baseUrl).toString();
}
async function request(url: string, init: RequestInit = {}) {
  const headers = new Headers(init.headers);
  authHeaders().forEach((value, key) => headers.set(key, value));
  const response = await fetch(url, { ...init, headers, signal: AbortSignal.timeout(Number(process.env.OVD_REQUEST_TIMEOUT_MS ?? 30000)) });
  const text = await response.text();
  if (!response.ok) throw new Error(`OVD HTTP ${response.status}: ${text.slice(0, 500)}`);
  try { return text ? JSON.parse(text) as OvdJob : {}; }
  catch {
    if (text.trimStart().startsWith("<")) throw new Error("OVD returned HTML instead of JSON. Check that ovd.winplaybox.in /api/* routes to the backend service, not the frontend.");
    throw new Error("OVD endpoint returned non-JSON response");
  }
}

/**
 * Uses the deployed OVD API. Default contract: POST /api/extract {url}, then
 * GET /api/download?token=<token>. Override paths only when the backend contract changes.
 */
export async function extractMp3(sourceUrl: string, jobDir: string): Promise<string> {
  const baseUrl = process.env.OVD_BASE_URL ?? "https://ovd.winplaybox.in";
  const startPath = process.env.OVD_AUDIO_START_PATH ?? "/api/extract";
  const startUrl = process.env.OVD_AUDIO_START_URL || endpoint(startPath);
  const start = await request(startUrl, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ url: sourceUrl }),
  });
  let result = start;
  const jobId = String(start.jobId ?? start.id ?? "");
  const statusTemplate = process.env.OVD_AUDIO_STATUS_URL_TEMPLATE;
  const deadline = Date.now() + Number(process.env.OVD_POLL_TIMEOUT_MS ?? 20 * 60_000);
  const hasDownload = (v: OvdJob) => v.downloadUrl ?? v.download_url ?? v.audioUrl ?? v.audio_url ?? v.outputUrl ?? v.output_url ?? v.token ?? v.downloadToken ?? v.download_token;
  while (!hasDownload(result) && !["completed", "complete", "success", "succeeded"].includes(String(result.status ?? "").toLowerCase())) {
    if (["failed", "error", "cancelled"].includes(String(result.status ?? "").toLowerCase())) throw new Error(`OVD audio job failed: ${result.error ?? result.status}`);
    if (!statusTemplate || !jobId) throw new Error("OVD /api/extract did not return a download URL/token. Configure OVD_AUDIO_STATUS_URL_TEMPLATE if extraction is asynchronous.");
    if (Date.now() > deadline) throw new Error("OVD audio extraction timed out");
    await sleep(Number(process.env.OVD_POLL_INTERVAL_MS ?? 3000));
    result = await request(endpoint(statusTemplate.replace("{jobId}", encodeURIComponent(jobId))));
  }
  const direct = result.downloadUrl ?? result.download_url ?? result.audioUrl ?? result.audio_url ?? result.outputUrl ?? result.output_url;
  const token = result.token ?? result.downloadToken ?? result.download_token ?? (process.env.OVD_DOWNLOAD_TOKEN || undefined);
  const downloadPath = process.env.OVD_AUDIO_DOWNLOAD_PATH ?? "/api/download";
  const downloadUrl = direct ? endpoint(String(direct)) : token
    ? `${baseUrl.replace(/\/+$/, "")}${downloadPath.startsWith("/") ? downloadPath : `/${downloadPath}`}?token=${encodeURIComponent(String(token))}`
    : process.env.OVD_AUDIO_DOWNLOAD_URL_TEMPLATE ? endpoint(process.env.OVD_AUDIO_DOWNLOAD_URL_TEMPLATE.replace("{jobId}", encodeURIComponent(jobId))) : undefined;
  if (!downloadUrl) throw new Error("OVD extraction completed without a token or downloadable MP3 URL");
  const downloadHeaders = authHeaders();
  downloadHeaders.set("accept", "audio/mpeg, application/octet-stream, */*");
  const response = await fetch(downloadUrl, { headers: downloadHeaders, signal: AbortSignal.timeout(Number(process.env.OVD_DOWNLOAD_TIMEOUT_MS ?? 10 * 60_000)) });
  if (!response.ok) throw new Error(`OVD MP3 download failed: HTTP ${response.status}`);
  await fs.mkdir(jobDir, { recursive: true });
  const target = path.join(jobDir, "source.mp3");
  await fs.writeFile(target, Buffer.from(await response.arrayBuffer()));
  const stat = await fs.stat(target);
  if (stat.size < 1024) throw new Error("OVD returned an empty or invalid MP3 file");
  return target;
}
