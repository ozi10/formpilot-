import { accessKeySchema } from "@formpilot/shared";

/**
 * The hosted form page, served from the app's own address. It is a static shell: the script from the submit API draws the
 * form and sends the answers there. Nothing from the request is echoed except a key that matched the key pattern.
 */
export async function GET(_req: Request, { params }: { params: Promise<{ key: string }> }) {
  const { key } = await params;
  const ok = accessKeySchema.safeParse(key).success;
  const api = (process.env.API_URL ?? process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8787").replace(/\/$/, "");
  const body = ok
    ? `<script src="${api}/embed.js" data-key="${key}" data-hosted async></script>`
    : `<p style="font:16px system-ui;color:#57534b">This form is not accepting messages right now.</p>`;
  return new Response(
    `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>Form</title><style>html,body{margin:0;min-height:100%}body{display:flex;justify-content:center;align-items:flex-start;padding:40px 16px;background:#f6f5f2}</style></head><body>${body}</body></html>`,
    { status: ok ? 200 : 404, headers: { "content-type": "text/html; charset=utf-8", "cache-control": "public, max-age=60", "referrer-policy": "no-referrer" } },
  );
}
