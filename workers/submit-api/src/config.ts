import { accessKeySchema, type FormField } from "@formpilot/shared";
import type { FormRecord } from "./handler";
import * as r from "./respond";
import { EMBED_JS } from "./embed-js";

const CORS = { "access-control-allow-origin": "*", "access-control-allow-methods": "GET, OPTIONS", "access-control-max-age": "86400" };

/** Public by design: only what a visitor's form needs. Never the destination email, criteria or workspace. */
export async function handleFormConfig(req: Request, deps: { findForm(key: string): Promise<FormRecord | null> }): Promise<Response> {
  if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: CORS });
  if (req.method !== "GET") return r.json(405, { success: false, error: "method_not_allowed" });
  try {
    const key = decodeURIComponent(new URL(req.url).pathname.replace(/^\/form\//, ""));
    const parsed = accessKeySchema.safeParse(key);
    // One answer for malformed, unknown and disabled keys, as on /submit.
    const form = parsed.success ? await deps.findForm(parsed.data) : null;
    if (!form || form.disabled) return r.notFound();
    const fields: FormField[] = form.fields;
    return new Response(JSON.stringify({ success: true, fields, redirectUrl: form.redirectUrl }), {
      status: 200,
      // Short cache so edits in the dashboard appear within a minute without a database read per page view.
      headers: { ...CORS, "content-type": "application/json", "cache-control": "public, max-age=30" },
    });
  } catch (err) {
    console.error("form config failed", err instanceof Error ? err.name : "unknown");
    return r.serverError();
  }
}

export const embedScript = () =>
  new Response(EMBED_JS, { status: 200, headers: { ...CORS, "content-type": "text/javascript; charset=utf-8", "cache-control": "public, max-age=300", "x-content-type-options": "nosniff" } });
