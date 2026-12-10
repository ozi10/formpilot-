# Deploying the submit API (Cloudflare Workers)

Serves `/submit`, `/form/:key`, `/embed.js` and `/waitlist`. Run from `workers/submit-api`.

1. **Log in** (opens a browser): `npx wrangler login`
2. **Create the queue** the Worker publishes to: `npx wrangler queues create formpilot-score`
3. **Set secrets.** The Worker connects as the restricted `formpilot_worker` login, never the owner.
   Pipe it from `.env.local` so it is not printed or put in shell history:
   ```
   grep '^WORKER_DATABASE_URL=' ../../.env.local | cut -d= -f2- | tr -d '"' | npx wrangler secret put DATABASE_URL
   npx wrangler secret put TURNSTILE_SECRET   # a Cloudflare Turnstile secret; until set, forms with Turnstile required fail closed
   ```
4. **Deploy:** `npm run deploy` (prints `https://formpilot-submit-api.<account>.workers.dev`).
5. **Custom domain:** in the Cloudflare dashboard add `api.formpilot.com` to the Worker (Settings, Domains and Routes). The domain must be on your Cloudflare account.
6. **Point the apps at it:** `NEXT_PUBLIC_API_URL` (dashboard, so snippets show the public URL), `API_URL` (dashboard server, for the test button) and `VITE_API_URL` (marketing waitlist). Rebuild them.
7. **Add a rate rule** in Cloudflare (Security, WAF, Rate limiting) for `GET /form/*`, for example 120 requests per minute per IP. The Worker's own limiter is fixed at 10 a minute, which suits `/submit` only.

Checks after deploy: `curl https://<host>/embed.js` returns JavaScript, `curl https://<host>/form/unknown1234567890` returns `{"success":false,"error":"not_found"}`.
