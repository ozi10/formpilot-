import { pool } from "@/lib/db";

export const dynamic = "force-dynamic";

const LABELS = ["warm", "cold", "spam"] as const;
type Label = (typeof LABELS)[number];
const isUuid = (s: string) => /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(s);
const text = (s: string) => s.replace(/[<>&"']/g, "");

const page = (title: string, body: string, status = 200) =>
  new Response(
    `<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${title}</title><body style="font:16px/1.5 -apple-system,Segoe UI,sans-serif;background:#f6f3ec;color:#1b1a17;display:grid;place-items:center;min-height:100vh;margin:0;padding:16px"><div style="background:#fff;border:2px solid #1b1a17;border-radius:12px;padding:28px;max-width:440px;box-shadow:4px 4px 0 #1b1a17"><h1 style="font-size:20px;margin:0 0 12px">${title}</h1>${body}</div></body>`,
    { status, headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store", "referrer-policy": "no-referrer", "x-robots-tag": "noindex" } },
  );

const btn = (label: Label, current: Label | null) =>
  `<button name="label" value="${label}" ${label === current ? "disabled" : ""} style="margin:0 8px 8px 0;padding:10px 18px;border:2px solid #1b1a17;border-radius:10px;background:${label === current ? "#e9e4d8" : "#fff"};color:#1b1a17;font:600 15px -apple-system,Segoe UI,sans-serif;cursor:${label === current ? "default" : "pointer"}">${label[0]!.toUpperCase() + label.slice(1)}${label === current ? " (now)" : ""}</button>`;

async function load(id: string) {
  if (!isUuid(id)) return null;
  return (await pool.query<{ label: Label | null; name: string | null; form: string }>(
    `select s.label, coalesce(s.fields->>'name', s.fields->>'full_name') as name, f.name as form from submissions s join forms f on f.id = s.form_id where s.id = $1`, [id])).rows[0] ?? null;
}

const gone = () => page("Link no longer valid", "<p>This lead was deleted, so there is nothing to change. You can manage leads in your dashboard.</p>", 404);

/** Opening the link only shows the choices. A mail scanner that fetches it therefore changes nothing. */
export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const l = await load((await params).id);
  if (!l) return gone();
  if (!l.label) return page("Not scored yet", "<p>This lead has no label yet, so there is nothing to change.</p>");
  return page("Change this lead’s label",
    `<p style="margin:0 0 16px;color:#6f6a62">${l.name ? `<strong style="color:#1b1a17">${text(l.name).slice(0, 60)}</strong> on ` : "A lead on "}${text(l.form).slice(0, 80)}. Fillinn called it <strong style="color:#1b1a17">${l.label}</strong>. What should it be?</p><form method="post">${LABELS.map((x) => btn(x, l.label)).join("")}</form>`);
}

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const id = (await params).id;
  const l = await load(id);
  if (!l) return gone();
  const label = String((await req.formData().catch(() => null))?.get("label") ?? "");
  if (!(LABELS as readonly string[]).includes(label)) return page("Choose a label", "<p>Go back and pick warm, cold or spam.</p>", 400);
  if (label === l.label) return page("Already set", `<p>This lead is already marked <strong>${label}</strong>.</p>`);
  const c = await pool.connect();
  try {
    await c.query("begin");
    const r = await c.query<{ workspace_id: string }>("update submissions set label = $2, status = case when $2 = 'spam' then 'spam' else 'scored' end where id = $1 returning workspace_id", [id, label]);
    if (r.rows[0]) await c.query("insert into label_corrections (workspace_id, submission_id, old_label, new_label, corrected_by) values ($1,$2,$3,$4,'email link')", [r.rows[0].workspace_id, id, l.label, label]);
    await c.query("commit");
  } catch (e) {
    await c.query("rollback").catch(() => {});
    throw e;
  } finally {
    c.release();
  }
  return page("Label changed", `<p>Marked <strong>${label}</strong>${label === "spam" ? ". It now sits in Spam review in your dashboard" : ". It is back in your inbox"}.</p>`);
}
