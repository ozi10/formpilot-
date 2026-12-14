import { withUser } from "@/lib/db";
import { requireCtx } from "@/lib/session";

export const dynamic = "force-dynamic";
const MAX_SUBMISSIONS = 100_000;

/** Everything we hold about the signed-in person, as one JSON file. Read through row level security, like the dashboard. */
export async function GET() {
  const ctx = await requireCtx();
  const data = await withUser(ctx.userId, async (c) => ({
    forms: (await c.query("select id, name, destination_email, criteria, redirect_url, settings, disabled, created_at from forms order by created_at")).rows,
    submissions: (await c.query(
      "select id, form_id, fields, label, score, reason, status, created_at from submissions order by created_at limit $1", [MAX_SUBMISSIONS])).rows,
    api_tokens: (await c.query("select name, created_at, last_used_at, revoked_at from api_keys order by created_at")).rows,
  }));
  const body = JSON.stringify({
    exported_at: new Date().toISOString(),
    account: { name: ctx.name, email: ctx.email, plan: ctx.plan, workspace: ctx.workspaceName },
    ...data,
    note: data.submissions.length >= MAX_SUBMISSIONS ? `Only the oldest ${MAX_SUBMISSIONS} submissions are included. Use each form's CSV export or the API for the rest.` : undefined,
  }, null, 2);
  return new Response(body, { headers: {
    "content-type": "application/json; charset=utf-8",
    "content-disposition": `attachment; filename="fillin-data-${new Date().toISOString().slice(0, 10)}.json"`,
    "cache-control": "no-store",
  } });
}
