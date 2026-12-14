import "server-only";
import { fieldsFromSettings, leadEmail, mailLimitUntil, sendMailResult, signToken, verificationEmail, type Mail } from "@formpilot/shared";
import { pool } from "./db";

export const authSecret = () => process.env.BETTER_AUTH_SECRET ?? "";
const HELD_LIMIT = 20;

/** Sends one email from the dashboard. If the provider refuses because our sending quota is used up, remembers it so the app can tell people why mail is late. */
export async function sendAppMail(mail: Mail): Promise<boolean> {
  const r = await sendMailResult(process.env.RESEND_API_KEY, process.env.MAIL_FROM, mail);
  if (r.limit) {
    await pool.query("insert into service_status (key, active_until, detail) values ('mail_limit', $1, $2) on conflict (key) do update set active_until = excluded.active_until, detail = excluded.detail, updated_at = now()", [mailLimitUntil(r.limit).toISOString(), r.limit]).catch(() => {});
  }
  return r.ok;
}

/** The active email-limit flag, or null. Any failure reads as "no limit" so a broken lookup never hides the app. */
export async function activeMailLimit(): Promise<{ until: string; kind: string } | null> {
  try {
    const r = await pool.query<{ until: Date; detail: string | null }>("select active_until as until, detail from service_status where key = 'mail_limit' and active_until > now()");
    return r.rows[0] ? { until: r.rows[0].until.toISOString(), kind: r.rows[0].detail ?? "daily" } : null;
  } catch { return null; }
}

/**
 * Marks the form's address confirmed and emails the leads that arrived before that, oldest first.
 * Also confirms the workspace's other forms that send to the same address. Returns how many leads were sent, or null when nothing changed (already confirmed, deleted, or the address moved on).
 */
export async function confirmDestination(formId: string, email: string): Promise<number | null> {
  const r = await pool.query<{ name: string; settings: unknown }>(
    "update forms set destination_verified = true where id = $1 and lower(destination_email) = lower($2) and destination_verified = false returning name, settings", [formId, email]);
  const form = r.rows[0];
  if (!form) return null;
  const held = await pool.query<{ fields: Record<string, string>; label: "warm" | "cold" | "spam" | null; score: number | null; reason: string | null }>(
    "select fields, label, score, reason from (select * from submissions where form_id = $1 and status <> 'spam' order by created_at desc limit $2) s order by created_at asc", [formId, HELD_LIMIT]);
  const labelOf = new Map(fieldsFromSettings(form.settings as never).map((d) => [d.name, d.label]));
  for (const h of held.rows) {
    const entries = Object.entries(h.fields).map(([k, v]) => ({ label: labelOf.get(k) ?? k, value: String(v) }));
    await sendAppMail(leadEmail({ formName: form.name, to: email, entries, label: h.label, score: h.score, reason: h.reason, note: "Received before you confirmed this address." }));
  }
  // The address is now proven for this workspace, so its other forms stop waiting too.
  const siblings = await pool.query<{ id: string }>(
    "select o.id from forms o join forms f on f.workspace_id = o.workspace_id where f.id = $1 and o.id <> f.id and not o.destination_verified and lower(o.destination_email) = lower($2)", [formId, email]);
  let sent = held.rows.length;
  for (const o of siblings.rows) sent += (await confirmDestination(o.id, email)) ?? 0;
  return sent;
}

/** After a user confirms their account email, every form of theirs that sends to that address is confirmed too. */
export async function confirmFormsFor(userId: string, email: string) {
  const f = await pool.query<{ id: string }>(
    "select f.id from forms f join members m on m.workspace_id = f.workspace_id where m.user_id = $1 and lower(f.destination_email) = lower($2) and not f.destination_verified", [userId, email]);
  for (const row of f.rows) await confirmDestination(row.id, email);
}

/**
 * Makes sure the form's address gets confirmed.
 * "verified": the address is already proven for this workspace, so no second step is needed.
 * "sent": a confirm link was emailed. "failed": it could not be sent. "limited": too many recent confirmation emails.
 */
export async function sendVerification(formId: string, email: string, formName: string): Promise<"verified" | "sent" | "failed" | "limited"> {
  // No second step when the address is already proven: it is a confirmed account email of a workspace member,
  // or someone in this workspace already confirmed it for another form.
  const known = await pool.query(
    `select 1 from forms f
      where f.id = $1 and (
        exists (select 1 from members m join "user" u on u.id = m.user_id where m.workspace_id = f.workspace_id and lower(u.email) = lower($2) and u."emailVerified")
        or exists (select 1 from forms o where o.workspace_id = f.workspace_id and o.id <> f.id and o.destination_verified and lower(o.destination_email) = lower($2)))`, [formId, email]);
  if (known.rowCount) { await confirmDestination(formId, email); return "verified"; }
  if (!authSecret()) return "failed";
  // At most 8 confirmation emails an hour per workspace, and 2 to the same address.
  const ws = (await pool.query<{ workspace_id: string }>("select workspace_id from forms where id = $1", [formId])).rows[0]?.workspace_id;
  if (!ws) return "failed";
  const used = (await pool.query<{ total: number; same: number }>(
    "select count(*)::int as total, (count(*) filter (where lower(to_email) = lower($2)))::int as same from mail_log where workspace_id = $1 and kind = 'verify' and at > now() - interval '1 hour'", [ws, email])).rows[0]!;
  if (used.total >= 8 || used.same >= 2) return "limited";
  await pool.query("insert into mail_log (workspace_id, to_email, kind) values ($1, $2, 'verify')", [ws, email.toLowerCase()]);
  const token = await signToken(authSecret(), { f: formId, e: email.toLowerCase() });
  const base = (process.env.BETTER_AUTH_URL ?? "http://localhost:3000").replace(/\/$/, "");
  return (await sendAppMail(verificationEmail(email, formName, `${base}/verify/${token}`))) ? "sent" : "failed";
}
