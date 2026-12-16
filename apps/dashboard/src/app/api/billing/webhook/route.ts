import { NextResponse } from "next/server";
import { applyPaid, billingEnabled } from "@/lib/billing";
import { bodySignature, sameSignature } from "@/lib/billing-sig";

/**
 * Razorpay tells us about payments here too, so a customer who pays and then closes the tab still gets their plan.
 * Set the same secret in RAZORPAY_WEBHOOK_SECRET and in the Razorpay dashboard, and subscribe to the order.paid event.
 */
export async function POST(req: Request) {
  if (!billingEnabled()) return NextResponse.json({ error: "Billing isn’t open yet." }, { status: 503 });
  const secret = process.env.RAZORPAY_WEBHOOK_SECRET;
  if (!secret) return NextResponse.json({ error: "Webhook not set up." }, { status: 503 });
  const raw = await req.text();
  if (!sameSignature(bodySignature(raw, secret), req.headers.get("x-razorpay-signature"))) return NextResponse.json({ error: "Bad signature." }, { status: 400 });
  let ev: { event?: string; payload?: { order?: { entity?: { id?: string } }; payment?: { entity?: { id?: string; order_id?: string } } } };
  try { ev = JSON.parse(raw); } catch { return NextResponse.json({ error: "Bad body." }, { status: 400 }); }
  if (ev.event === "order.paid" || ev.event === "payment.captured") {
    const paymentId = ev.payload?.payment?.entity?.id;
    const orderId = ev.payload?.order?.entity?.id ?? ev.payload?.payment?.entity?.order_id;
    if (orderId && paymentId) await applyPaid(orderId, paymentId);
  }
  return NextResponse.json({ ok: true });
}
