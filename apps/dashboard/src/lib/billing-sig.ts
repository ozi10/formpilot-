import { createHmac, timingSafeEqual } from "node:crypto";

/** Razorpay's checkout signature: HMAC-SHA256 of "order_id|payment_id" with the key secret, as hex. */
export const paymentSignature = (orderId: string, paymentId: string, secret: string) =>
  createHmac("sha256", secret).update(`${orderId}|${paymentId}`).digest("hex");

/** A webhook's signature: HMAC-SHA256 of the raw request body with the webhook secret, as hex. */
export const bodySignature = (rawBody: string, secret: string) => createHmac("sha256", secret).update(rawBody).digest("hex");

/** Compares two hex signatures without leaking where they differ. */
export function sameSignature(a: unknown, b: unknown): boolean {
  if (typeof a !== "string" || typeof b !== "string") return false;
  const x = Buffer.from(a), y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
}
