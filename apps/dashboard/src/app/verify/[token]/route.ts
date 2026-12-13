import { readToken } from "@formpilot/shared";
import { pool } from "@/lib/db";
import { authSecret, confirmDestination } from "@/lib/mail";

export const dynamic = "force-dynamic";

const page = (title: string, body: string, status = 200) =>
  new Response(
    `<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${title}</title><body style="font:16px/1.5 -apple-system,Segoe UI,sans-serif;background:#faf9f7;color:#1b1a17;display:grid;place-items:center;min-height:100vh;margin:0"><main style="max-width:420px;padding:24px"><h1 style="font-weight:500;font-size:28px;margin:0 0 12px">${title}</h1>${body}</main>`,
    { status, headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store", "referrer-policy": "no-referrer" } },
  );

type P = { f: string; e: string };

/** The link only shows a button. Mail scanners that open links therefore cannot confirm an address for anyone. */
export async function GET(_: Request, { params }: { params: Promise<{ token: string }> }) {
  const p = await readToken<P>(authSecret(), (await params).token);
  if (!p) return page("Link expired", "<p>This confirmation link is invalid or has expired. Open the form’s Settings in the dashboard and ask for a new one.</p>", 400);
  return page("Confirm your address", `<p>Confirm <strong>${p.e.replace(/[<>&"]/g, "")}</strong> to receive lead alerts.</p><form method="post"><button style="background:#c8460a;color:#fff;border:0;border-radius:8px;padding:10px 16px;font:inherit;cursor:pointer">Confirm address</button></form>`);
}

export async function POST(_: Request, { params }: { params: Promise<{ token: string }> }) {
  const p = await readToken<P>(authSecret(), (await params).token);
  if (!p) return page("Link expired", "<p>This confirmation link is invalid or has expired.</p>", 400);
  // The address must still be the form's current destination, so an old link cannot confirm a changed address.
  const n = await confirmDestination(p.f, p.e);
  if (n === null) {
    const cur = await pool.query("select 1 from forms where id = $1 and lower(destination_email) = $2 and destination_verified", [p.f, p.e]);
    if (cur.rowCount) return page("Address confirmed", "<p>This address is already confirmed. Lead alerts will arrive here.</p>");
    return page("Link no longer valid", "<p>The form was deleted or its notification address changed after this email was sent.</p>", 400);
  }
  return page("Address confirmed", `<p>Lead alerts for this form will now arrive at this address.${n ? ` We’re also sending the ${n} lead${n === 1 ? "" : "s"} that came in before you confirmed.` : ""} You can close this tab.</p>`);
}
