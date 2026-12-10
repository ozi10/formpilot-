const CORS = {
  "access-control-allow-origin": "*", // Origin is never authentication; the access key is public by design.
  "access-control-allow-methods": "POST, OPTIONS",
  "access-control-allow-headers": "content-type",
  "access-control-max-age": "86400",
};

export const json = (status: number, body: unknown) =>
  new Response(JSON.stringify(body), { status, headers: { ...CORS, "content-type": "application/json" } });

export const preflight = () => new Response(null, { status: 204, headers: CORS });
export const redirect = (url: string) => new Response(null, { status: 303, headers: { ...CORS, location: url } });

/** What a visitor sees after a plain HTML form post when the owner set no thank-you URL. Static: nothing from the request is echoed. */
const THANKS = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>Thank you</title>
<style>body{margin:0;min-height:100vh;display:grid;place-items:center;background:#f6f5f2;color:#1b1a17;font:16px/1.5 system-ui,sans-serif}main{max-width:26rem;padding:32px;text-align:center}
.tick{width:44px;height:44px;border-radius:50%;background:#1b1a17;color:#fff;display:grid;place-items:center;margin:0 auto 20px;font-size:22px}h1{font-size:24px;margin:0 0 8px;font-weight:500}p{margin:0 0 24px;color:#57534b}a{color:#1b1a17}</style></head>
<body><main><div class="tick" aria-hidden="true">✓</div><h1>Thank you</h1><p>Your message was sent. We’ll be in touch soon.</p><a href="javascript:history.back()">Go back</a></main></body></html>`;
export const thanksPage = () => new Response(THANKS, { status: 200, headers: { ...CORS, "content-type": "text/html; charset=utf-8", "cache-control": "no-store" } });

export const success = () => json(200, { success: true });
// One body for unknown, malformed and disabled keys: reveals nothing about which keys exist.
export const notFound = () => json(404, { success: false, error: "not_found" });
export const badRequest = () => json(400, { success: false, error: "bad_request" });
export const tooLarge = () => json(413, { success: false, error: "too_large" });
export const tooMany = () => json(429, { success: false, error: "rate_limited" });
export const serverError = () => json(500, { success: false, error: "server_error" });
