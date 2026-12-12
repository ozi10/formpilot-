import { describe, it, expect } from "vitest";
import { parseSubmission, isSafeRedirect, accessKeySchema, MAX_FIELDS, MAX_VALUE_CHARS } from "./schemas";

const KEY = "abcd1234abcd1234abcd";

describe("parseSubmission", () => {
  it("returns fields without reserved keys", () => {
    const r = parseSubmission({ access_key: KEY, name: "Jordan", email: "p@x.com", botcheck: "", "cf-turnstile-response": "tok", redirect: "https://x.com/thanks" });
    expect(r).toEqual({ ok: true, accessKey: KEY, fields: { name: "Jordan", email: "p@x.com" }, honeypot: null, turnstileToken: "tok", redirect: "https://x.com/thanks" });
  });
  it("reports a filled honeypot", () => {
    const r = parseSubmission({ access_key: KEY, name: "bot", botcheck: "1" });
    expect(r.ok && r.honeypot).toBe("1");
  });
  it("rejects missing or malformed access keys", () => {
    for (const k of [undefined, "", "short", "has spaces in it 1234", "a".repeat(65), 12345678901234567]) {
      expect(parseSubmission({ access_key: k, name: "x" })).toEqual({ ok: false, error: "bad_request" });
    }
  });
  it("rejects non-string values (object, array, number, null)", () => {
    for (const v of [{ a: 1 }, [1, 2], 5, null, true]) {
      expect(parseSubmission({ access_key: KEY, message: v })).toEqual({ ok: false, error: "bad_request" });
    }
  });
  it("joins a list of strings from ticked boxes, and rejects lists elsewhere", () => {
    const r = parseSubmission({ access_key: KEY, cover: ["Health", "Life"] });
    expect(r.ok && r.fields.cover).toBe("Health, Life");
    expect(parseSubmission({ access_key: [KEY] })).toEqual({ ok: false, error: "bad_request" });
    expect(parseSubmission({ access_key: KEY, botcheck: ["x"] })).toEqual({ ok: false, error: "bad_request" });
    expect(parseSubmission({ access_key: KEY, cover: ["a", 1] })).toEqual({ ok: false, error: "bad_request" });
  });
  it("rejects too many fields and over-long values", () => {
    const many = Object.fromEntries(Array.from({ length: MAX_FIELDS + 1 }, (_, i) => [`f${i}`, "x"]));
    expect(parseSubmission({ access_key: KEY, ...many })).toEqual({ ok: false, error: "too_large" });
    expect(parseSubmission({ access_key: KEY, message: "x".repeat(MAX_VALUE_CHARS + 1) })).toEqual({ ok: false, error: "too_large" });
    expect(parseSubmission({ access_key: KEY, message: "x".repeat(MAX_VALUE_CHARS) }).ok).toBe(true);
  });
  it("keeps a __proto__ key as plain data, never touching the prototype", () => {
    const raw = JSON.parse(`{"access_key":"${KEY}","__proto__":"x"}`);
    const r = parseSubmission(raw);
    expect(r.ok).toBe(true);
    expect(Object.getPrototypeOf(r.ok ? r.fields : {})).toBe(Object.prototype);
    expect(({} as Record<string, unknown>)["x"]).toBeUndefined();
  });
  it("rejects a body that is not an object", () => {
    expect(parseSubmission([] as never)).toEqual({ ok: false, error: "bad_request" });
    expect(parseSubmission(null as never)).toEqual({ ok: false, error: "bad_request" });
  });
});

describe("isSafeRedirect", () => {
  it("allows https only", () => {
    expect(isSafeRedirect("https://x.com/thanks")).toBe(true);
    expect(isSafeRedirect("http://x.com")).toBe(false);
    expect(isSafeRedirect("javascript:alert(1)")).toBe(false);
    expect(isSafeRedirect("data:text/html,hi")).toBe(false);
    expect(isSafeRedirect("//evil.com")).toBe(false);
    expect(isSafeRedirect("/relative")).toBe(false);
    expect(isSafeRedirect("https://user:pw@x.com")).toBe(false);
    expect(isSafeRedirect("https://x.com/" + "a".repeat(3000))).toBe(false);
  });
});

describe("accessKeySchema", () => {
  it("accepts 16-64 url-safe chars", () => {
    expect(accessKeySchema.safeParse(KEY).success).toBe(true);
    expect(accessKeySchema.safeParse("a".repeat(15)).success).toBe(false);
  });
});

import { emailSchema, waitlistPlanSchema } from "./schemas";
describe("emailSchema", () => {
  it("normalizes and validates", () => {
    expect(emailSchema.parse("  Jordan@Example.COM ")).toBe("jordan@example.com");
    for (const bad of ["", "nope", "a@", "@b.com", "a b@c.com", "a@b.com".padEnd(260, "x")]) expect(emailSchema.safeParse(bad).success).toBe(false);
  });
  it("plan enum", () => {
    expect(waitlistPlanSchema.safeParse("pro").success).toBe(true);
    expect(waitlistPlanSchema.safeParse("enterprise").success).toBe(false);
  });
});
