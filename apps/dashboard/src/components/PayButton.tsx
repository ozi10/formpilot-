"use client";
import { useState } from "react";

type Razorpay = { open(): void; on(event: string, cb: (r: { error?: { description?: string } }) => void): void };
declare global { interface Window { Razorpay?: new (options: Record<string, unknown>) => Razorpay } }

const loadCheckout = () => new Promise<boolean>((resolve) => {
  if (window.Razorpay) return resolve(true);
  const s = document.createElement("script");
  s.src = "https://checkout.razorpay.com/v1/checkout.js";
  s.onload = () => resolve(true);
  s.onerror = () => resolve(false);
  document.body.appendChild(s);
});

/** Opens the Razorpay window for one month of a plan, then asks the server to confirm the payment before anything changes. */
export function PayButton({ plan, label, name, email }: { plan: "pro" | "business"; label: string; name: string; email: string }) {
  const [state, setState] = useState<"idle" | "working" | "done">("idle");
  const [error, setError] = useState("");
  async function pay() {
    setError(""); setState("working");
    if (!(await loadCheckout()) || !window.Razorpay) { setError("Couldn’t load the payment window. Check your connection and try again."); return setState("idle"); }
    const res = await fetch("/api/billing/create-order", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ plan }) }).catch(() => null);
    const order = await res?.json().catch(() => null);
    if (!res?.ok || !order) { setError(order?.error ?? "Couldn’t start the payment. Try again."); return setState("idle"); }
    const rz = new window.Razorpay({
      key: order.keyId, order_id: order.orderId, amount: order.amount, currency: order.currency,
      name: "Fillinn", description: `${plan === "pro" ? "Pro" : "Business"} plan, 30 days`,
      prefill: { name, email }, theme: { color: "#ff5b14" },
      modal: { ondismiss: () => setState((s) => (s === "done" ? s : "idle")) },
      handler: async (r: Record<string, string>) => {
        const v = await fetch("/api/billing/verify-payment", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ razorpay_order_id: r.razorpay_order_id, razorpay_payment_id: r.razorpay_payment_id, razorpay_signature: r.razorpay_signature }) }).catch(() => null);
        if (v?.ok) { setState("done"); window.location.reload(); }
        else { setError("Your payment went through but we couldn’t confirm it yet. Refresh in a minute, or email us if your plan hasn’t changed."); setState("idle"); }
      },
    });
    rz.on("payment.failed", (e) => { setError(e.error?.description ?? "The payment failed. You haven’t been charged."); setState("idle"); });
    rz.open();
  }
  return (
    <div className="space-y-2">
      <button type="button" onClick={pay} disabled={state !== "idle"} className="btn btn-primary">{state === "idle" ? label : "Opening payment"}</button>
      {error && <p role="alert" className="text-[13px] font-semibold text-spam">{error}</p>}
    </div>
  );
}
