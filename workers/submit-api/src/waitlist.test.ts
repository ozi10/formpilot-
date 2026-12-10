import { describe, it, expect } from "vitest";
import { handleWaitlist, type WaitlistDeps } from "./waitlist";

function fake(over: Partial<WaitlistDeps> = {}) {
  const saved: { email: string; plan: string | null }[] = [];
  const hits = new Map<string, number>();
  const deps: WaitlistDeps = {
    rateLimit: async (k, limit) => { const n = (hits.get(k) ?? 0) + 1; hits.set(k, n); return n <= limit; },
    addToWaitlist: async (email, plan) => { saved.push({ email, plan }); },
    ...over,
  };
  return { deps, saved };
}
const post = (body: unknown, ip = "1.2.3.4") =>
  new Request("https://api.formpilot.com/waitlist", { method: "POST", headers: { "content-type": "application/json", "cf-connecting-ip": ip }, body: typeof body === "string" ? body : JSON.stringify(body) });

describe("handleWaitlist", () => {
  it("stores a normalized email and plan", async () => {
    const { deps, saved } = fake();
    const res = await handleWaitlist(post({ email: "  Priya@Example.com ", plan: "pro" }), deps);
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ success: true });
    expect(saved).toEqual([{ email: "priya@example.com", plan: "pro" }]);
  });
  it("unknown plan is stored as null, not rejected", async () => {
    const { deps, saved } = fake();
    expect((await handleWaitlist(post({ email: "a@b.co", plan: "enterprise" }), deps)).status).toBe(200);
    expect(saved[0]?.plan).toBeNull();
  });
  it("invalid or missing email returns 400 and stores nothing", async () => {
    const { deps, saved } = fake();
    const bodies = [{ email: "nope" }, {}, { email: 5 }, { email: { a: 1 } }, "{bad", "[]"];
    for (const [i, b] of bodies.entries()) expect((await handleWaitlist(post(b, `10.0.0.${i}`), deps)).status).toBe(400);
    expect(saved).toHaveLength(0);
  });
  it("honeypot looks like success and stores nothing", async () => {
    const { deps, saved } = fake();
    const res = await handleWaitlist(post({ email: "a@b.co", company: "Acme" }), deps);
    expect(res.status).toBe(200);
    expect(saved).toHaveLength(0);
  });
  it("rate limits per IP", async () => {
    const { deps } = fake();
    const codes: number[] = [];
    for (let i = 0; i < 6; i++) codes.push((await handleWaitlist(post({ email: `a${i}@b.co` }), deps)).status);
    expect(codes.slice(0, 5).every((c) => c === 200)).toBe(true);
    expect(codes[5]).toBe(429);
  });
  it("oversized body returns 413", async () => {
    const { deps, saved } = fake();
    expect((await handleWaitlist(post({ email: "a@b.co", pad: "x".repeat(5000) }), deps)).status).toBe(413);
    expect(saved).toHaveLength(0);
  });
  it("an already-listed email gets the same success (no enumeration)", async () => {
    const { deps } = fake({ addToWaitlist: async () => {} });
    const a = await handleWaitlist(post({ email: "a@b.co" }), deps);
    const b = await handleWaitlist(post({ email: "a@b.co" }), deps);
    expect(await a.text()).toBe(await b.text());
  });
  it("database failure returns a generic 500", async () => {
    const { deps } = fake({ addToWaitlist: async () => { throw new Error("secret detail"); } });
    const res = await handleWaitlist(post({ email: "a@b.co" }), deps);
    expect(res.status).toBe(500);
    expect(await res.text()).not.toContain("secret");
  });
  it("preflight, method check and CORS", async () => {
    const { deps } = fake();
    const pre = await handleWaitlist(new Request("https://api.formpilot.com/waitlist", { method: "OPTIONS" }), deps);
    expect(pre.status).toBe(204);
    expect((await handleWaitlist(new Request("https://api.formpilot.com/waitlist", { method: "GET" }), deps)).status).toBe(405);
    expect((await handleWaitlist(post({ email: "a@b.co" }), deps)).headers.get("access-control-allow-origin")).toBe("*");
  });
});
