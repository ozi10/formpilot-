import { toCsv } from "@/lib/csv";
import { exportRows, getForm } from "@/lib/forms";
import { getSession } from "@/lib/session";

export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await getSession();
  if (!session) return new Response("Unauthorized", { status: 401 });
  const { id } = await params;
  const form = await getForm(session.user.id, id);
  if (!form) return new Response("Not found", { status: 404 });
  const csv = toCsv(await exportRows(session.user.id, id), form.fields);
  const safe = form.name.replace(/[^\w-]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 60) || "form";
  return new Response(csv, { headers: { "content-type": "text/csv; charset=utf-8", "content-disposition": `attachment; filename="${safe}-submissions.csv"`, "cache-control": "no-store" } });
}
