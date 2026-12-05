import "dotenv/config";
import fs from "node:fs/promises";
import http from "node:http";
import { runPipeline } from "../../packages/audio-pipeline/src/pipelineOrchestrator";

function arg(name: string) { const i = process.argv.indexOf(`--${name}`); return i < 0 ? undefined : process.argv[i + 1]; }
async function main() {
  if (process.argv.includes("--server")) {
    const secret = process.env.PIPELINE_WEBHOOK_SECRET;
    if (!secret) throw new Error("PIPELINE_WEBHOOK_SECRET is required in server mode");
    const server = http.createServer(async (req, res) => {
      if (req.method !== "POST" || req.url !== "/jobs") { res.writeHead(404).end(); return; }
      if (req.headers.authorization !== `Bearer ${secret}`) { res.writeHead(401).end(); return; }
      try {
        let raw = ""; for await (const chunk of req) raw += chunk;
        const body = JSON.parse(raw) as { urls?: string[]; url?: string; aspect?: "16:9" | "9:16"; publishAt?: string; timezone?: string };
        const urls = body.urls ?? (body.url ? [body.url] : []);
        if (!urls.length) throw new Error("Provide url or urls");
        res.writeHead(202, { "content-type": "application/json" }).end(JSON.stringify({ accepted: urls.length }));
        for (const sourceUrl of urls) {
          try {
            const job = await runPipeline({
              sourceUrl,
              ...(body.aspect ? { aspect: body.aspect } : {}),
              ...(body.publishAt ? { publishAt: body.publishAt } : {}),
              ...(body.timezone ? { timezone: body.timezone } : {}),
            });
            console.log(`[job] ${job.id} ${job.status}`);
          } catch (e) { console.error("[job] failed", e); }
        }
      } catch (e) { res.writeHead(400).end(JSON.stringify({ error: (e as Error).message })); }
    });
    server.listen(Number(process.env.PIPELINE_PORT ?? 8787), () => console.log("Cinematic pipeline listening"));
    return;
  }
  const queue = arg("queue");
  const urls = queue ? (JSON.parse(await fs.readFile(queue, "utf8")) as { urls?: string[] }).urls ?? [] : [arg("url")].filter((x): x is string => Boolean(x));
  if (!urls.length) throw new Error("Usage: npm run pipeline:submit -- --url <YouTube URL> [--aspect 16:9|9:16] [--publish-at YYYY-MM-DDTHH:mm] [--timezone Asia/Kolkata] OR --queue queue.json");
  const aspect = (arg("aspect") ?? "9:16") as "16:9" | "9:16";
  const publishAt = arg("publish-at");
  const timezone = arg("timezone") ?? "Asia/Kolkata";
  for (const sourceUrl of urls) {
    const job = await runPipeline({ sourceUrl, aspect, ...(publishAt ? { publishAt } : {}), timezone });
    console.log(JSON.stringify({ id: job.id, status: job.status, youtube: job.youtube }, null, 2));
  }
}
main().catch((error) => { console.error(error); process.exitCode = 1; });
