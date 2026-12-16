import "server-only";
import Razorpay from "razorpay";
import { PLANS, type PlanId } from "@formpilot/shared";
import { pool } from "./db";

/** Paid plans last this long per payment. Paying again before the end adds to it. */
export const PERIOD_DAYS = 30;
const RANK: Record<PlanId, number> = { free: 0, pro: 1, business: 2 };

/** Hard switch: Razorpay is not set up yet, so paid plans stay "coming soon" even if keys are present. Flip to true when payments go live. */
export const BILLING_OPEN = false;
/** Billing is on only when it is switched open and Razorpay keys are set. Otherwise the plan page stays a waitlist. */
export const billingEnabled = () => BILLING_OPEN && !!(process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET);
export const razorpayClient = () => new Razorpay({ key_id: process.env.RAZORPAY_KEY_ID!, key_secret: process.env.RAZORPAY_KEY_SECRET! });
/** The price of a month, in paise. Always taken from the plan table, never from the browser. */
export const planPaise = (plan: "pro" | "business") => PLANS[plan].priceInr * 100;
export const isPaidPlan = (v: unknown): v is "pro" | "business" => v === "pro" || v === "business";
/** Business is shown as coming soon, so only Pro can be bought for now. */
export const isPurchasable = (plan: "pro" | "business") => plan === "pro";
export const higherThan = (a: PlanId, b: PlanId) => RANK[a] > RANK[b];

/**
 * Marks an order paid and gives the workspace its plan. Safe to call twice for the same order (the browser and the webhook both do):
 * only the first call changes anything.
 */
export async function applyPaid(orderId: string, paymentId: string): Promise<{ applied: boolean; plan?: PlanId; until?: Date }> {
  const c = await pool.connect();
  try {
    await c.query("begin");
    const p = (await c.query<{ workspace_id: string; user_id: string; plan: "pro" | "business"; amount_paise: number }>(
      "update payments set status = 'paid', payment_id = $2, paid_at = now() where order_id = $1 and status = 'created' returning workspace_id, user_id, plan, amount_paise", [orderId, paymentId])).rows[0];
    if (!p) { await c.query("commit"); return { applied: false }; }
    const w = (await c.query<{ plan: PlanId; plan_until: Date | null }>("select plan, plan_until from workspaces where id = $1 for update", [p.workspace_id])).rows[0];
    if (!w) { await c.query("commit"); return { applied: false }; }
    const now = new Date();
    // A payment for a lower plan than the one they hold is recorded but does not downgrade them.
    if (higherThan(w.plan, p.plan) && (!w.plan_until || w.plan_until > now)) {
      await c.query("insert into audit_logs (workspace_id, actor, action, meta) values ($1,$2,$3,$4)", [p.workspace_id, p.user_id, "billing.paid_lower_plan", JSON.stringify({ order: orderId, paid: p.plan, has: w.plan })]);
      await c.query("commit");
      return { applied: false, plan: w.plan, ...(w.plan_until ? { until: w.plan_until } : {}) };
    }
    const base = w.plan === p.plan && w.plan_until && w.plan_until > now ? w.plan_until : now;
    const until = new Date(base.getTime() + PERIOD_DAYS * 86400_000);
    await c.query("update workspaces set plan = $2, plan_until = $3 where id = $1", [p.workspace_id, p.plan, until]);
    await c.query("insert into audit_logs (workspace_id, actor, action, meta) values ($1,$2,$3,$4)", [p.workspace_id, p.user_id, "billing.paid", JSON.stringify({ order: orderId, plan: p.plan, amount_paise: p.amount_paise, until: until.toISOString() })]);
    await c.query("commit");
    return { applied: true, plan: p.plan, until };
  } catch (e) {
    await c.query("rollback").catch(() => {});
    throw e;
  } finally {
    c.release();
  }
}
