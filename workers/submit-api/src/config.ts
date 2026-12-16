import { PLANS, accessKeySchema, reportError, themeCss, type FormField } from "@formpilot/shared";
import type { FormRecord } from "./handler";
import * as r from "./respond";
import { EMBED_JS } from "./embed-js";
import { CHUNKY_WOFF2 } from "./font-chunky";

const CORS = { "access-control-allow-origin": "*", "access-control-allow-methods": "GET, OPTIONS", "access-control-max-age": "86400" };

/** Public by design: only what a visitor's form needs. Never the destination email, criteria or workspace. */
export async function handleFormConfig(req: Request, deps: { findForm(key: string): Promise<FormRecord | null> }, siteUrl = "https://www.fillinn.in"): Promise<Response> {
  if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: CORS });
  if (req.method !== "GET") return r.json(405, { success: false, error: "method_not_allowed" });
  try {
    const key = decodeURIComponent(new URL(req.url).pathname.replace(/^\/form\//, ""));
    const parsed = accessKeySchema.safeParse(key);
    // One answer for malformed, unknown and disabled keys, as on /submit.
    const form = parsed.success ? await deps.findForm(parsed.data) : null;
    if (!form || form.disabled) return r.notFound();
    const fields: FormField[] = form.fields;
    return new Response(JSON.stringify({ success: true, fields, hidden: form.design.hidden, theme: { ...form.design.theme, css: themeCss(form.design.theme) }, page: form.design.page, redirectUrl: form.redirectUrl, branding: PLANS[form.plan].branding ? { text: "Powered by Fillinn", url: `${siteUrl}/?ref=powered-by` } : null }), {
      status: 200,
      // Short cache so edits in the dashboard appear within a minute without a database read per page view.
      headers: { ...CORS, "content-type": "application/json", "cache-control": "public, max-age=30" },
    });
  } catch (err) {
    console.error("form config failed", err instanceof Error ? err.name : "unknown");
    reportError("form-config", err);
    return r.serverError();
  }
}

/** The hosted form page: a static shell. The script draws everything, so nothing from the request is echoed except a key that matched the key pattern. */
export function hostedPage(req: Request): Response {
  const key = decodeURIComponent(new URL(req.url).pathname.replace(/^\/f\//, ""));
  const ok = accessKeySchema.safeParse(key).success;
  const body = ok
    ? `<script src="/embed.js" data-key="${key}" data-hosted async></script>`
    : `<p style="font:16px system-ui;color:#57534b">This form is not accepting messages right now.</p>`;
  return new Response(`<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>Form</title><style>html,body{margin:0;min-height:100%}body{display:flex;justify-content:center;align-items:flex-start;padding:40px 16px;background:#f6f5f2}</style></head><body>${body}</body></html>`,
    { status: ok ? 200 : 404, headers: { "content-type": "text/html; charset=utf-8", "cache-control": "public, max-age=60", "referrer-policy": "no-referrer" } });
}

export const embedScript = () =>
  new Response(EMBED_JS, { status: 200, headers: { ...CORS, "content-type": "text/javascript; charset=utf-8", "cache-control": "public, max-age=300", "x-content-type-options": "nosniff" } });

const chunkyBytes = Uint8Array.from(atob(CHUNKY_WOFF2), (c) => c.charCodeAt(0));
/** The "Chunky" form font. Any site may load it (fonts need CORS), and it never changes, so it caches for a year. */
export const chunkyFont = () =>
  new Response(chunkyBytes, { status: 200, headers: { "access-control-allow-origin": "*", "content-type": "font/woff2", "cache-control": "public, max-age=31536000, immutable", "x-content-type-options": "nosniff" } });
