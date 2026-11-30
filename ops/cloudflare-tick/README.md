# Cloudflare backup tick

Hourly (:37) `repository_dispatch` (`publish-tick`, `maintenance-tick`) to Winplaybox/Remotion — backup for Supabase pg_cron.

Deploy (once, from this folder, on your machine):

    npx wrangler login
    npx wrangler secret put GH_DISPATCH_TOKEN   # paste the GitHub token when prompted (never commit it)
    npx wrangler deploy

Use a fine-grained token limited to Winplaybox/Remotion with Contents: Read and write. Rotate before it expires.
