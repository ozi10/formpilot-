import { describe, expect, it } from "vitest";
import { bodySignature, paymentSignature, sameSignature } from "./billing-sig";

describe("Razorpay signatures", () => {
  const secret = "test_secret";
  it("signs order_id|payment_id", () => {
    expect(paymentSignature("order_ABC", "pay_XYZ", secret)).toBe("15656b40fea6f2159b578efa459e969de9f5e223fb8a08393e274ac578d9d005"); // computed independently with openssl
    expect(paymentSignature("order_ABC", "pay_XYZ", secret)).toMatch(/^[0-9a-f]{64}$/);
  });
  it("changes when the order, the payment or the secret changes", () => {
    const base = paymentSignature("order_ABC", "pay_XYZ", secret);
    expect(paymentSignature("order_ABD", "pay_XYZ", secret)).not.toBe(base);
    expect(paymentSignature("order_ABC", "pay_XYY", secret)).not.toBe(base);
    expect(paymentSignature("order_ABC", "pay_XYZ", "other")).not.toBe(base);
  });
  it("accepts only an exact match", () => {
    const sig = paymentSignature("order_ABC", "pay_XYZ", secret);
    expect(sameSignature(sig, sig)).toBe(true);
    expect(sameSignature(sig, sig.slice(0, -1) + (sig.endsWith("0") ? "1" : "0"))).toBe(false);
    expect(sameSignature(sig, sig.slice(0, -2))).toBe(false);
    expect(sameSignature(sig, undefined)).toBe(false);
    expect(sameSignature(null, sig)).toBe(false);
    expect(sameSignature("", "")).toBe(true);
  });
  it("signs a webhook body", () => {
    expect(bodySignature('{"event":"order.paid"}', "whsec")).not.toBe(bodySignature('{"event":"order.paid" }', "whsec"));
  });
});
