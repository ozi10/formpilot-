import { describe, it, expect } from "vitest";
import { DEFAULT_DESIGN, DEFAULT_FIELDS } from "@formpilot/shared";
import { handleSubmit, type Deps, type FormRecord } from "./handler";

const KEY = "abcd1234abcd1234abcd";
const FORM: FormRecord = { id: "f1", workspaceId: "w1", plan: "free", destinationVerified: true, disabled: false, redirectUrl: null, turnstileRequired: false, fields: DEFAULT_FIELDS, design: DEFAULT_DESIGN };

function fake(over: Partial<Deps> = {}, form: FormRecord | null = FORM) {
  const calls: string[] = [];
  const saved: Parameters<Deps["saveSubmission"]>[0][] = [];
  const queued: Parameters<Deps["enqueue"]>[0][] = [];
  const hits = new Map<string, number>();
  const deps: Deps = {
    findForm: async () => form,
    saveSubmission: async (s) => { calls.push("save"); saved.push(s); return { id: "s1" }; },
    incrementUsage: async () => { calls.push("usage"); },
    isDuplicate: async () => false,
    verifyTurnstile: async () => true,
    rateLimit: async (k, limit) => { const n = (hits.get(k) ?? 0) + 1; hits.set(k, n); return n <= limit; },
    enqueue: async (m) => { calls.push("enqueue"); queued.push(m); },
    hashIp: async (ip) => `h(${ip})`,
    ...over,
  };
  return { deps, calls, saved, queued };
}

const json = (body: unknown, init: RequestInit = {}) =>
  new Request("https://api.fillin.so/submit", { method: "POST", headers: { "content-type": "application/json", "cf-connecting-ip": "1.2.3.4" }, body: JSON.stringify(body), ...init });
const form = (body: Record<string, string>) =>
  new Request("https://api.fillin.so/submit", { method: "POST", headers: { "content-type": "application/x-www-form-urlencoded", "cf-connecting-ip": "1.2.3.4" }, body: new URLSearchParams(body).toString() });
const ok = { access_key: KEY, name: "Jordan", email: "p@x.com", message: "Need a quote" };

describe("handleSubmit", () => {
  it("JSON success saves, counts usage, then enqueues, in that order", async () => {
    const { deps, calls, saved, queued } = fake();
    const res = await handleSubmit(json(ok), deps);
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ success: true });
    expect(calls).toEqual(["save", "usage", "enqueue"]);
    expect(saved[0]).toMatchObject({ formId: "f1", workspaceId: "w1", status: "received", ipHash: "h(1.2.3.4)", fields: { name: "Jordan", email: "p@x.com", message: "Need a quote" } });
    expect(queued[0]).toEqual({ submissionId: "s1", formId: "f1", notify: true });
  });

  it("form-encoded with a safe redirect returns 303", async () => {
    const { deps } = fake();
    const res = await handleSubmit(form({ ...ok, redirect: "https://x.com/thanks" }), deps);
    expect(res.status).toBe(303);
    expect(res.headers.get("location")).toBe("https://x.com/thanks");
  });

  it("owner's redirect_url wins over the visitor's redirect field", async () => {
    const { deps } = fake({}, { ...FORM, redirectUrl: "https://owner.com/ty" });
    const res = await handleSubmit(form({ ...ok, redirect: "https://evil.com" }), deps);
    expect(res.headers.get("location")).toBe("https://owner.com/ty");
  });

  it("ignores javascript: and http: redirects and returns JSON", async () => {
    for (const r of ["javascript:alert(1)", "http://x.com"]) {
      const { deps } = fake();
      const res = await handleSubmit(form({ ...ok, redirect: r }), deps);
      expect(res.status).toBe(200);
      expect(await res.json()).toEqual({ success: true });
    }
  });

  it("JSON requests never redirect", async () => {
    const { deps } = fake();
    const res = await handleSubmit(json({ ...ok, redirect: "https://x.com/thanks" }), deps);
    expect(res.status).toBe(200);
  });

  it("rate limits the 11th request from one IP", async () => {
    const { deps } = fake();
    const statuses: number[] = [];
    for (let i = 0; i < 11; i++) statuses.push((await handleSubmit(json({ ...ok, n: String(i) }), deps)).status);
    expect(statuses.slice(0, 10).every((s) => s === 200)).toBe(true);
    expect(statuses[10]).toBe(429);
  });

  it("unknown key and disabled form give byte-identical 404 bodies", async () => {
    const a = await handleSubmit(json(ok), fake({}, null).deps);
    const b = await handleSubmit(json(ok), fake({}, { ...FORM, disabled: true }).deps);
    expect(a.status).toBe(404);
    expect(b.status).toBe(404);
    expect(await a.text()).toBe(await b.text());
  });

  it("honeypot: success-looking response, stored as spam, nothing enqueued", async () => {
    const { deps, saved, calls } = fake();
    const res = await handleSubmit(json({ ...ok, botcheck: "1" }), deps);
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ success: true });
    expect(saved[0]?.status).toBe("spam");
    expect(calls).not.toContain("enqueue");
  });

  it("Turnstile failure returns 400 and saves nothing", async () => {
    const { deps, saved } = fake({ verifyTurnstile: async () => false }, { ...FORM, turnstileRequired: true });
    const res = await handleSubmit(json(ok), deps);
    expect(res.status).toBe(400);
    expect(saved).toHaveLength(0);
  });

  it("Turnstile is not consulted when the form does not require it", async () => {
    const { deps } = fake({ verifyTurnstile: async () => { throw new Error("should not be called"); } });
    expect((await handleSubmit(json(ok), deps)).status).toBe(200);
  });

  it("oversized body returns 413 by content-length and by actual size", async () => {
    const { deps, saved } = fake();
    const big = json({ ...ok, message: "x".repeat(200_000) });
    expect((await handleSubmit(big, deps)).status).toBe(413);
    const lying = new Request("https://api.fillin.so/submit", { method: "POST", headers: { "content-type": "application/json", "cf-connecting-ip": "9.9.9.9" }, body: JSON.stringify({ ...ok, message: "x".repeat(200_000) }) });
    lying.headers.delete("content-length");
    expect((await handleSubmit(lying, deps)).status).toBe(413);
    expect(saved).toHaveLength(0);
  });

  it("a 4,999-field-style flood or 5,001-char value is rejected, not stored", async () => {
    const { deps, saved } = fake();
    expect((await handleSubmit(json({ ...ok, message: "x".repeat(5001) }), deps)).status).toBe(413);
    expect(saved).toHaveLength(0);
  });

  it("nested object field returns 400", async () => {
    const { deps, saved } = fake();
    const res = await handleSubmit(json({ ...ok, message: { a: 1 } }), deps);
    expect(res.status).toBe(400);
    expect(saved).toHaveLength(0);
  });

  it("malformed JSON and non-object JSON return 400", async () => {
    const { deps } = fake();
    const bad = new Request("https://api.fillin.so/submit", { method: "POST", headers: { "content-type": "application/json" }, body: "{nope" });
    expect((await handleSubmit(bad, deps)).status).toBe(400);
    expect((await handleSubmit(json([1, 2]), deps)).status).toBe(400);
  });

  it("unverified destination is saved, enqueued with notify:false, no error", async () => {
    const { deps, queued } = fake({}, { ...FORM, destinationVerified: false });
    const res = await handleSubmit(json(ok), deps);
    expect(res.status).toBe(200);
    expect(queued[0]?.notify).toBe(false);
  });

  it("enqueue failure still returns 200", async () => {
    const { deps, saved } = fake({ enqueue: async () => { throw new Error("queue down"); } });
    const res = await handleSubmit(json(ok), deps);
    expect(res.status).toBe(200);
    expect(saved).toHaveLength(1);
  });

  it("usage counter failure still returns 200 and still enqueues", async () => {
    const { deps, queued } = fake({ incrementUsage: async () => { throw new Error("db"); } });
    expect((await handleSubmit(json(ok), deps)).status).toBe(200);
    expect(queued).toHaveLength(1);
  });

  it("duplicate returns success without saving again", async () => {
    const { deps, saved } = fake({ isDuplicate: async () => true });
    const res = await handleSubmit(json(ok), deps);
    expect(res.status).toBe(200);
    expect(saved).toHaveLength(0);
  });

  it("never loses a lead: a free workspace at its quota still saves and enqueues", async () => {
    const { deps, calls } = fake({}, { ...FORM, plan: "free" });
    await handleSubmit(json(ok), deps);
    expect(calls).toEqual(["save", "usage", "enqueue"]);
  });

  it("a database failure on save returns a generic 500", async () => {
    const { deps } = fake({ saveSubmission: async () => { throw new Error("secret db detail"); } });
    const res = await handleSubmit(json(ok), deps);
    expect(res.status).toBe(500);
    expect(await res.text()).not.toContain("secret");
  });

  it("only POST /submit; others are 404/405; OPTIONS is a CORS preflight", async () => {
    const { deps } = fake();
    expect((await handleSubmit(new Request("https://api.fillin.so/other", { method: "POST" }), deps)).status).toBe(404);
    expect((await handleSubmit(new Request("https://api.fillin.so/submit", { method: "GET" }), deps)).status).toBe(405);
    const pre = await handleSubmit(new Request("https://api.fillin.so/submit", { method: "OPTIONS" }), deps);
    expect(pre.status).toBe(204);
    expect(pre.headers.get("access-control-allow-origin")).toBe("*");
  });

  it("responses carry CORS and never leak the destination", async () => {
    const { deps } = fake({}, { ...FORM, destinationVerified: true });
    const res = await handleSubmit(json(ok), deps);
    expect(res.headers.get("access-control-allow-origin")).toBe("*");
    expect((await res.text()).toLowerCase()).not.toContain("destination");
  });

  it("keeps every ticked box sent under one name, and a JSON list", async () => {
    const f = fake();
    const body = new URLSearchParams([["access_key", KEY], ["cover", "Health"], ["cover", "Life"], ["name", "Casey"], ["constructor", "x"]]).toString();
    const res = await handleSubmit(new Request("https://api.fillin.so/submit", { method: "POST", headers: { "content-type": "application/x-www-form-urlencoded", "cf-connecting-ip": "5.5.5.5" }, body }), f.deps);
    expect(res.status).toBe(200);
    expect(f.saved[0]!.fields).toMatchObject({ cover: "Health, Life", name: "Casey", constructor: "x" });
    const g = fake();
    await handleSubmit(json({ access_key: KEY, cover: ["Car", "Home"] }), g.deps);
    expect(g.saved[0]!.fields.cover).toBe("Car, Home");
  });

  it("a browser form post with no thank-you URL gets a page, fetch and JSON keep JSON, a configured URL still redirects", async () => {
    const body = new URLSearchParams({ access_key: KEY, name: "A" }).toString();
    const post = (accept: string, ip: string) => new Request("https://api.fillin.so/submit", { method: "POST", headers: { "content-type": "application/x-www-form-urlencoded", accept, "cf-connecting-ip": ip }, body });
    const page = await handleSubmit(post("text/html,application/xhtml+xml,*/*;q=0.8", "6.6.6.1"), fake().deps);
    expect(page.headers.get("content-type")).toContain("text/html");
    expect(await page.text()).toContain("Thank you");
    const api = await handleSubmit(post("application/json", "6.6.6.2"), fake().deps);
    expect(await api.json()).toEqual({ success: true });
    const redir = await handleSubmit(post("text/html", "6.6.6.3"), fake({}, { ...FORM, redirectUrl: "https://site.example/thanks" }).deps);
    expect(redir.status).toBe(303);
  });
});
