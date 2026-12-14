"use server";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { emailSchema, templateFields, isSafeRedirect, sanitizeDesign, sanitizeFields, sampleSubmission, fieldsFromSettings, softFormCap, PLANS, alertPrefsFromSettings } from "@formpilot/shared";
import { withUser } from "@/lib/db";
import { isUuid } from "@/lib/forms";
import { newAccessKey } from "@/lib/keys";
import { sendVerification } from "@/lib/mail";
import { requireCtx } from "@/lib/session";

export type FormState = { error?: string; fields?: Record<string, string> } | undefined;

function parse(fd: FormData) {
  const name = String(fd.get("name") ?? "").trim();
  const email = emailSchema.safeParse(String(fd.get("destination_email") ?? ""));
  const criteria = String(fd.get("criteria") ?? "").trim();
  const redirect_url = String(fd.get("redirect_url") ?? "").trim();
  const fields = { name, destination_email: String(fd.get("destination_email") ?? ""), criteria, redirect_url };
  if (!name || name.length > 120) return { error: "Give the form a name of up to 120 characters.", fields };
  if (!email.success) return { error: "That destination email doesn’t look right.", fields };
  if (criteria.length > 2000) return { error: "Criteria can be up to 2,000 characters.", fields };
  if (redirect_url && !isSafeRedirect(redirect_url)) return { error: "The thank-you URL must start with https://", fields };
  return { value: { name, email: email.data, criteria, redirect_url: redirect_url || null } };
}

export async function createForm(_: FormState, fd: FormData): Promise<FormState> {
  const ctx = await requireCtx();
  const p = parse(fd);
  if (!p.value) return { error: p.error, fields: p.fields };

  const cap = softFormCap(ctx.plan);
  const id = await withUser(ctx.userId, async (c) => {
    if (cap !== null && ((await c.query<{ n: number }>("select count(*)::int as n from forms")).rows[0]!.n) >= cap)
      return "cap" as const;
    // A key collision is astronomically unlikely, but the unique index is the real guard, so retry once.
    for (let i = 0; i < 2; i++) {
      await c.query("savepoint k");
      try {
        const r = await c.query<{ id: string }>(
          `insert into forms (workspace_id, access_key, name, destination_email, criteria, redirect_url, settings) values ($1,$2,$3,$4,$5,$6,$7) returning id`,
          [ctx.workspaceId, newAccessKey(), p.value.name, p.value.email, p.value.criteria, p.value.redirect_url, JSON.stringify({ fields: templateFields(String(fd.get("template") ?? "contact")) })]);
        await c.query("insert into audit_logs (workspace_id, actor, action, meta) values ($1,$2,'form.create',$3)", [ctx.workspaceId, ctx.userId, JSON.stringify({ form: r.rows[0]!.id })]);
        return r.rows[0]!.id;
      } catch (e) { if ((e as { code?: string }).code !== "23505" || i === 1) throw e; await c.query("rollback to savepoint k"); }
    }
    return null;
  });
  if (id === "cap") return { error: "You’ve reached the fair-use limit for forms on this plan. Contact us if you need more.", fields: p.fields };
  if (!id) return { error: "Couldn’t create the form. Try again." };
  await sendVerification(id, p.value.email, p.value.name);
  redirect(`/forms/${id}?tab=build&new=1`);
}

export async function updateForm(id: string, _: FormState, fd: FormData): Promise<FormState> {
  const ctx = await requireCtx();
  if (!isUuid(id)) return { error: "Form not found." };
  const p = parse(fd);
  if (!p.value) return { error: p.error, fields: p.fields };
  const n = await withUser(ctx.userId, async (c) => {
    // Changing the destination address invalidates any earlier verification.
    const r = await c.query(
      `update forms set name=$2, criteria=$4, redirect_url=$5,
              destination_verified = case when destination_email = $3 then destination_verified else false end,
              destination_email=$3 where id=$1`,
      [id, p.value.name, p.value.email, p.value.criteria, p.value.redirect_url]);
    const v = await c.query<{ destination_verified: boolean }>("select destination_verified from forms where id=$1", [id]);
    return r.rowCount ? { verified: v.rows[0]?.destination_verified === true } : null;
  });
  if (!n) return { error: "Form not found." };
  if (!n.verified) await sendVerification(id, p.value.email, p.value.name);
  revalidatePath(`/forms/${id}`);
  return { fields: { saved: "1" } };
}

/** Saves the block builder: fields, look, page copy and hidden URL parameters. Everything is validated again here. */
export async function saveBuild(id: string, _: FormState, fd: FormData): Promise<FormState> {
  const ctx = await requireCtx();
  if (!isUuid(id)) return { error: "Form not found." };
  let raw: { fields?: unknown; design?: unknown };
  try { raw = JSON.parse(String(fd.get("build_json") ?? "null")) ?? {}; } catch { return { error: "Couldn’t read the form. Reload the page and try again." }; }
  const fields = sanitizeFields(raw.fields);
  if (!fields.ok) return { error: fields.error };
  const design = sanitizeDesign(raw.design, fields.fields.map((f) => f.name));
  const n = await withUser(ctx.userId, async (c) =>
    (await c.query(
      "update forms set settings = coalesce(settings, '{}'::jsonb) || jsonb_build_object('fields', $2::jsonb, 'design', $3::jsonb) where id=$1",
      [id, JSON.stringify(fields.fields), JSON.stringify(design)])).rowCount);
  if (!n) return { error: "Form not found." };
  revalidatePath(`/forms/${id}`);
  return { fields: { saved: "1" } };
}

export async function setDisabled(id: string, disabled: boolean) {
  const ctx = await requireCtx();
  if (!isUuid(id)) return;
  await withUser(ctx.userId, (c) => c.query("update forms set disabled=$2 where id=$1", [id, disabled]));
  revalidatePath(`/forms/${id}`); revalidatePath("/forms");
}

/** Pause or resume AI scoring for one form. Leads keep arriving and emailing either way. */
export async function setScoringPaused(id: string, paused: boolean) {
  const ctx = await requireCtx();
  if (!isUuid(id)) return;
  await withUser(ctx.userId, async (c) => {
    const r = await c.query("update forms set settings = coalesce(settings, '{}'::jsonb) || jsonb_build_object('scoringPaused', $2::boolean) where id=$1", [id, paused]);
    if (r.rowCount) await c.query("insert into audit_logs (workspace_id, actor, action, meta) values ($1,$2,$3,$4)", [ctx.workspaceId, ctx.userId, paused ? "form.scoring_pause" : "form.scoring_resume", JSON.stringify({ form: id })]);
  });
  revalidatePath(`/forms/${id}`); revalidatePath("/forms");
}

/** Turn one of the two email alerts on or off for a form: "instant" (an email per lead) or "daily" (one summary a day). Leads are saved either way. */
export async function setAlert(id: string, kind: "instant" | "daily", on: boolean) {
  const ctx = await requireCtx();
  if (!isUuid(id) || (kind !== "instant" && kind !== "daily") || typeof on !== "boolean") return;
  if (kind === "daily" && on && !PLANS[ctx.plan].dailySummary) return; // the daily summary is a Pro feature
  await withUser(ctx.userId, async (c) => {
    const cur = (await c.query<{ settings: unknown }>("select settings from forms where id=$1", [id])).rows[0];
    if (!cur) return;
    const prefs = alertPrefsFromSettings(cur.settings);
    const next = { ...prefs, [kind]: on };
    await c.query("update forms set settings = (coalesce(settings, '{}'::jsonb) - 'leadEmails') || jsonb_build_object('alertInstant', $2::boolean, 'alertDaily', $3::boolean) where id=$1", [id, next.instant, next.daily]);
    await c.query("insert into audit_logs (workspace_id, actor, action, meta) values ($1,$2,$3,$4)", [ctx.workspaceId, ctx.userId, "form.alerts", JSON.stringify({ form: id, ...next })]);
  });
  revalidatePath(`/forms/${id}`);
}

export async function regenerateKey(id: string) {
  const ctx = await requireCtx();
  if (!isUuid(id)) return;
  await withUser(ctx.userId, async (c) => {
    await c.query("update forms set access_key=$2 where id=$1", [id, newAccessKey()]);
    await c.query("insert into audit_logs (workspace_id, actor, action, meta) values ($1,$2,'form.rotate_key',$3)", [ctx.workspaceId, ctx.userId, JSON.stringify({ form: id })]);
  });
  revalidatePath(`/forms/${id}`);
}

export async function deleteForm(id: string) {
  const ctx = await requireCtx();
  if (!isUuid(id)) return;
  await withUser(ctx.userId, async (c) => {
    await c.query("delete from forms where id=$1", [id]);
    await c.query("insert into audit_logs (workspace_id, actor, action, meta) values ($1,$2,'form.delete',$3)", [ctx.workspaceId, ctx.userId, JSON.stringify({ form: id })]);
  });
  revalidatePath("/forms");
  redirect("/forms");
}

export async function deleteSubmission(formId: string, id: string) {
  const ctx = await requireCtx();
  if (!isUuid(id) || !isUuid(formId)) return;
  await withUser(ctx.userId, (c) => c.query("delete from submissions where id=$1 and form_id=$2", [id, formId]));
  revalidatePath(`/forms/${formId}`);
}

/** Posts a real submission to the public API, exactly as a visitor's browser would. */
export async function sendTest(formId: string): Promise<{ ok: boolean; message: string }> {
  const ctx = await requireCtx();
  if (!isUuid(formId)) return { ok: false, message: "Form not found." };
  const row = await withUser(ctx.userId, async (c) => (await c.query<{ access_key: string; settings: unknown }>("select access_key, settings from forms where id=$1", [formId])).rows[0]);
  const key = row?.access_key;
  if (!key || !row) return { ok: false, message: "Form not found." };
  const api = process.env.API_URL ?? process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8787";
  try {
    const res = await fetch(`${api}/submit`, {
      method: "POST", headers: { "content-type": "application/json" }, cache: "no-store", signal: AbortSignal.timeout(8000),
      body: JSON.stringify({ access_key: key, ...sampleSubmission(fieldsFromSettings(row.settings), ctx.email) }),
    });
    revalidatePath(`/forms/${formId}`);
    if (res.ok) return { ok: true, message: "Test submission sent. It is in the Submissions tab." };
    if (res.status === 404) return { ok: false, message: "The API says this form is disabled or the key is unknown." };
    if (res.status === 429) return { ok: false, message: "Too many requests. Wait a minute and try again." };
    return { ok: false, message: `The API answered ${res.status}.` };
  } catch {
    return { ok: false, message: `Couldn’t reach the API at ${api}. Is it running?` };
  }
}

/** Sends the confirm link again, for a form whose notification address is not verified yet. */
export async function resendVerification(formId: string): Promise<{ ok: boolean; message: string }> {
  const ctx = await requireCtx();
  if (!isUuid(formId)) return { ok: false, message: "Form not found." };
  const f = await withUser(ctx.userId, async (c) => (await c.query<{ name: string; destination_email: string; destination_verified: boolean }>("select name, destination_email, destination_verified from forms where id=$1", [formId])).rows[0]);
  if (!f) return { ok: false, message: "Form not found." };
  if (f.destination_verified) return { ok: true, message: "This address is already confirmed." };
  const r = await sendVerification(formId, f.destination_email, f.name);
  revalidatePath(`/forms/${formId}`);
  if (r === "verified") return { ok: true, message: "Confirmed, since it’s your account email." };
  if (r === "limited") return { ok: false, message: "Too many confirmation emails in the last hour. Try again later." };
  return r === "sent" ? { ok: true, message: `Confirmation email sent to ${f.destination_email}.` } : { ok: false, message: "Couldn’t send the email. Try again in a minute." };
}
