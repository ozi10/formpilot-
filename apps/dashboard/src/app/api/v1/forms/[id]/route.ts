import { emailSchema, sanitizeDesign, sanitizeFields } from "@formpilot/shared";
import { authenticate, json, unauthorized } from "@/lib/apitoken";
import { withUser } from "@/lib/db";
import { getForm, isUuid } from "@/lib/forms";
import { formJson } from "@/lib/api-forms";
import { sendVerification } from "@/lib/mail";

export const dynamic = "force-dynamic";
type Ctx = { params: Promise<{ id: string }> };

export async function GET(req: Request, { params }: Ctx) {
  const ctx = await authenticate(req);
  if (!ctx) return unauthorized();
  const f = await getForm(ctx.userId, (await params).id);
  if (!f) return json({ error: "not_found" }, 404);
  return json({ form: { ...formJson(f), fields: f.fields, design: f.design } });
}

export async function PATCH(req: Request, { params }: Ctx) {
  const ctx = await authenticate(req);
  if (!ctx) return unauthorized();
  const id = (await params).id;
  if (!isUuid(id)) return json({ error: "not_found" }, 404);
  let b: Record<string, unknown>;
  try { b = await req.json(); } catch { return json({ error: "bad_request", message: "Body must be JSON." }, 400); }
  const cur = await getForm(ctx.userId, id);
  if (!cur) return json({ error: "not_found" }, 404);

  let name = cur.name, email = cur.destination_email, criteria = cur.criteria, disabled = cur.disabled, scoringPaused = cur.scoringPaused;
  if (b.name !== undefined) { if (typeof b.name !== "string" || b.name.trim().length < 1 || b.name.length > 120) return json({ error: "bad_request", message: "name must be 1 to 120 characters." }, 400); name = b.name.trim(); }
  if (b.destination_email !== undefined) { const e = emailSchema.safeParse(b.destination_email); if (!e.success) return json({ error: "bad_request", message: "destination_email must be a valid email address." }, 400); email = e.data; }
  if (b.scoring_criteria !== undefined) { if (typeof b.scoring_criteria !== "string") return json({ error: "bad_request", message: "scoring_criteria must be text." }, 400); criteria = b.scoring_criteria.slice(0, 2000); }
  if (b.disabled !== undefined) { if (typeof b.disabled !== "boolean") return json({ error: "bad_request", message: "disabled must be true or false." }, 400); disabled = b.disabled; }
  if (b.scoring_paused !== undefined) { if (typeof b.scoring_paused !== "boolean") return json({ error: "bad_request", message: "scoring_paused must be true or false." }, 400); scoringPaused = b.scoring_paused; }
  let fields = cur.fields, design = cur.design;
  if (b.fields !== undefined) { const r = sanitizeFields(b.fields); if (!r.ok) return json({ error: "bad_request", message: `fields: ${r.error}` }, 400); fields = r.fields; }
  if (b.design !== undefined) design = sanitizeDesign(b.design);

  const changedEmail = email.toLowerCase() !== cur.destination_email.toLowerCase();
  const n = await withUser(ctx.userId, async (c) => (await c.query(
    `update forms set name=$2, destination_email=$3, criteria=$4, disabled=$5, settings = coalesce(settings, '{}'::jsonb) || $6::jsonb,
            destination_verified = case when lower(destination_email) = lower($3) then destination_verified else false end where id=$1`,
    [id, name, email, criteria, disabled, JSON.stringify({ fields, design, scoringPaused })])).rowCount);
  if (!n) return json({ error: "not_found" }, 404);
  if (changedEmail) await sendVerification(id, email, name);
  const f = await getForm(ctx.userId, id);
  return json({ form: { ...formJson(f!), fields: f!.fields, design: f!.design } });
}
