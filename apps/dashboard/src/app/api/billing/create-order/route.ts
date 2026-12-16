import { NextResponse } from "next/server";
import { getSession, requireCtx } from "@/lib/session";
import { billingEnabled, higherThan, isPaidPlan, isPurchasable, planPaise, razorpayClient } from "@/lib/billing";
import { pool } from "@/lib/db";

const json = (body: Record<string, unknown>, status = 200) => NextResponse.json(body, { status, headers: { "cache-control": "no-store" } });

/** Starts a checkout: creates a Razorpay order for one month of a plan. The price comes from the plan table. */
export async function POST(req: Request) {
  if (!billingEnabled()) return json({ error: "Billing isn’t open yet." }, 503);
  if (!(await getSession())) return json({ error: "Sign in to upgrade." }, 401);
  const ctx = await requireCtx();
  const body = (await req.json().catch(() => null)) as { plan?: unknown } | null;
  const plan = body?.plan;
  if (!isPaidPlan(plan)) return json({ error: "Choose Pro or Business." }, 400);
  if (!isPurchasable(plan)) return json({ error: "Business is coming soon." }, 400);
  if (higherThan(ctx.plan, plan)) return json({ error: "You’re already on a higher plan." }, 400);
  const amount = planPaise(plan);
  if (!Number.isInteger(amount) || amount < 100) return json({ error: "That plan has no price yet." }, 400);
  const recent = (await pool.query<{ n: number }>("select count(*)::int as n from payments where workspace_id = $1 and created_at > now() - interval '1 hour'", [ctx.workspaceId])).rows[0]!.n;
  if (recent >= 10) return json({ error: "Too many attempts. Try again in an hour." }, 429);
  try {
    const order = await razorpayClient().orders.create({ amount, currency: "INR", receipt: `fp_${ctx.workspaceId.slice(0, 8)}_${Date.now()}`, notes: { workspace_id: ctx.workspaceId, plan } });
    await pool.query("insert into payments (workspace_id, user_id, plan, amount_paise, currency, order_id) values ($1,$2,$3,$4,'INR',$5)", [ctx.workspaceId, ctx.userId, plan, amount, order.id]);
    return json({ orderId: order.id, amount, currency: "INR", keyId: process.env.RAZORPAY_KEY_ID, plan });
  } catch (e) {
    const status = (e as { statusCode?: number }).statusCode;
    console.error("razorpay order failed", status, (e as { error?: { description?: string } }).error?.description ?? "");
    return status === 401 ? json({ error: "Payments are misconfigured on our side." }, 401) : json({ error: "Couldn’t start the payment. Try again." }, 500);
  }
}
