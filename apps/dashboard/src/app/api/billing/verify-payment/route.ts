import { NextResponse } from "next/server";
import { getSession, requireCtx } from "@/lib/session";
import { applyPaid, billingEnabled } from "@/lib/billing";
import { paymentSignature, sameSignature } from "@/lib/billing-sig";
import { pool } from "@/lib/db";

const json = (body: Record<string, unknown>, status = 200) => NextResponse.json(body, { status, headers: { "cache-control": "no-store" } });

/** Called by the browser after the Razorpay window reports success. The plan changes only if the signature checks out. */
export async function POST(req: Request) {
  if (!billingEnabled()) return json({ error: "Billing isn’t open yet." }, 503);
  if (!(await getSession())) return json({ error: "Sign in again." }, 401);
  const ctx = await requireCtx();
  const b = (await req.json().catch(() => null)) as Record<string, unknown> | null;
  const orderId = b?.razorpay_order_id, paymentId = b?.razorpay_payment_id, signature = b?.razorpay_signature;
  if (typeof orderId !== "string" || typeof paymentId !== "string" || typeof signature !== "string" || !orderId || !paymentId || !signature) return json({ error: "Missing payment details." }, 400);
  // The order must be one this workspace started.
  const own = await pool.query("select 1 from payments where order_id = $1 and workspace_id = $2", [orderId, ctx.workspaceId]);
  if (own.rowCount === 0) return json({ error: "Unknown order." }, 404);
  if (!sameSignature(paymentSignature(orderId, paymentId, process.env.RAZORPAY_KEY_SECRET!), signature)) return json({ error: "Payment could not be verified." }, 400);
  const r = await applyPaid(orderId, paymentId);
  const w = (await pool.query<{ plan: string; plan_until: Date | null }>("select plan, plan_until from workspaces where id = $1", [ctx.workspaceId])).rows[0];
  return json({ ok: true, plan: w?.plan, until: w?.plan_until?.toISOString() ?? null, alreadyApplied: !r.applied });
}
