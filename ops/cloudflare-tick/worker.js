// Backup scheduler: every hour sends the same repository_dispatch events as Supabase pg_cron (videobot.github_tick),
// so a Supabase outage/restriction or a skipped GitHub cron cannot stop publishing. publish-channels.yml is idempotent
// (ledger videobot.channel_posts), so a double tick never double-posts.
export default {
  async scheduled(_event, env, ctx) {
    ctx.waitUntil(tick(env));
  },
  // Manual check: GET /?key=<TICK_TEST_KEY> (optional; only if you set that secret)
  async fetch(req, env) {
    const url = new URL(req.url);
    if (!env.TICK_TEST_KEY || url.searchParams.get("key") !== env.TICK_TEST_KEY) return new Response("ok");
    return new Response(JSON.stringify(await tick(env)), { headers: { "content-type": "application/json" } });
  }
};

async function tick(env) {
  const out = [];
  for (const ev of ["publish-tick", "maintenance-tick"]) {
    const r = await fetch("https://api.github.com/repos/Winplaybox/Remotion/dispatches", {
      method: "POST",
      headers: { authorization: `Bearer ${env.GH_DISPATCH_TOKEN}`, accept: "application/vnd.github+json", "user-agent": "cf-tick", "content-type": "application/json" },
      body: JSON.stringify({ event_type: ev, client_payload: { source: "cloudflare-cron" } })
    });
    out.push({ ev, status: r.status });
  }
  return out;
}
