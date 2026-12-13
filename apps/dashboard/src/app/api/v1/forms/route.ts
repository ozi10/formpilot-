import { emailSchema, sanitizeFields, softFormCap, templateFields, type FormField } from "@formpilot/shared";
import { authenticate, json, unauthorized } from "@/lib/apitoken";
import { withUser } from "@/lib/db";
import { listForms } from "@/lib/forms";
import { formJson } from "@/lib/api-forms";
import { newAccessKey } from "@/lib/keys";
import { sendVerification } from "@/lib/mail";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const ctx = await authenticate(req);
  if (!ctx) return unauthorized();
  const forms = await listForms(ctx.userId);
  return json({ forms: forms.map((f) => ({ ...formJson(f), submissions_total: f.total, submissions_this_month: f.this_month, last_submission_at: f.last_at })) });
}

export async function POST(req: Request) {
  const ctx = await authenticate(req);
  if (!ctx) return unauthorized();
  let b: { name?: unknown; destination_email?: unknown; template?: unknown; fields?: unknown; scoring_criteria?: unknown };
  try { b = await req.json(); } catch { return json({ error: "bad_request", message: "Body must be JSON." }, 400); }
  const name = typeof b.name === "string" ? b.name.trim() : "";
  if (name.length < 1 || name.length > 120) return json({ error: "bad_request", message: "name must be 1 to 120 characters." }, 400);
  const email = emailSchema.safeParse(b.destination_email);
  if (!email.success) return json({ error: "bad_request", message: "destination_email must be a valid email address." }, 400);
  const criteria = typeof b.scoring_criteria === "string" ? b.scoring_criteria.slice(0, 2000) : "";
  let fields: FormField[];
  if (b.fields !== undefined) {
    const r = sanitizeFields(b.fields);
    if (!r.ok) return json({ error: "bad_request", message: `fields: ${r.error}` }, 400);
    fields = r.fields;
  } else fields = templateFields(typeof b.template === "string" ? b.template : "contact");

  const out = await withUser(ctx.userId, async (c) => {
    const cap = softFormCap((await c.query<{ plan: "free" | "pro" | "business" }>("select plan from workspaces where id = $1", [ctx.workspaceId])).rows[0]!.plan);
    if (cap !== null && (await c.query<{ n: number }>("select count(*)::int as n from forms")).rows[0]!.n >= cap) return null;
    const r = await c.query<{ id: string; access_key: string }>(
      "insert into forms (workspace_id, access_key, name, destination_email, criteria, settings) values ($1,$2,$3,$4,$5,$6) returning id, access_key",
      [ctx.workspaceId, newAccessKey(), name, email.data, criteria, JSON.stringify({ fields })]);
    await c.query("insert into audit_logs (workspace_id, actor, action, meta) values ($1,$2,'form.create',$3)", [ctx.workspaceId, ctx.userId, JSON.stringify({ form: r.rows[0]!.id, via: "api" })]);
    return r.rows[0]!;
  });
  if (!out) return json({ error: "limit", message: "Fair-use limit for forms on this plan reached." }, 403);
  const sent = await sendVerification(out.id, email.data, name);
  return json({ form: { id: out.id, name, destination_email: email.data, destination_verified: sent === "verified", questions: fields.length, ...(await import("@/lib/api-forms")).shareInfo(out.access_key) }, verification_email_sent: sent === "sent", destination_verified: sent === "verified" }, 201);
}
