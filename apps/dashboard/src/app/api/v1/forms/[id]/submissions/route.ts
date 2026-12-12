import { authenticate, json, unauthorized } from "@/lib/apitoken";
import { withUser } from "@/lib/db";
import { isUuid } from "@/lib/forms";

export const dynamic = "force-dynamic";

export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const ctx = await authenticate(req);
  if (!ctx) return unauthorized();
  const id = (await params).id;
  if (!isUuid(id)) return json({ error: "not_found" }, 404);
  const u = new URL(req.url);
  const limit = Math.min(100, Math.max(1, Number(u.searchParams.get("limit")) || 25));
  const label = u.searchParams.get("label");
  const before = u.searchParams.get("before"); // ISO time of the last row seen, for the next page
  if (label && !["warm", "cold", "spam"].includes(label)) return json({ error: "bad_request", message: "label must be warm, cold or spam." }, 400);
  if (before && Number.isNaN(Date.parse(before))) return json({ error: "bad_request", message: "before must be an ISO time." }, 400);
  const rows = await withUser(ctx.userId, async (c) => {
    if (!(await c.query("select 1 from forms where id = $1", [id])).rowCount) return null;
    return (await c.query(
      `select id, fields, label, score, reason, status, created_at from submissions
        where form_id = $1 and ($2::text is null or label = $2) and ($3::timestamptz is null or created_at < $3)
        order by created_at desc limit $4`, [id, label, before, limit])).rows;
  });
  if (!rows) return json({ error: "not_found" }, 404);
  return json({ submissions: rows, next_before: rows.length === limit ? rows[rows.length - 1].created_at : null });
}
