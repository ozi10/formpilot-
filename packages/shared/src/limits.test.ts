import { describe, it, expect } from "vitest";
import { PLANS, checkLimit, enforcement, softFormCap, type Usage } from "./limits";

const u = (o: Partial<Usage> = {}): Usage => ({ submissions: 0, aiScores: 0, whatsapp: 0, ...o });

describe("plans", () => {
  it("matches the spec", () => {
    expect(PLANS.free.limits).toEqual({ submissions: null, aiScores: 50, whatsapp: 0 });
    expect(PLANS.pro.limits).toEqual({ submissions: null, aiScores: 2000, whatsapp: 200 });
    expect(PLANS.business.limits).toEqual({ submissions: null, aiScores: 10000, whatsapp: 1000 });
    expect([PLANS.free, PLANS.pro, PLANS.business].map((p) => p.recipients)).toEqual([1, 5, 10]);
    expect([PLANS.free, PLANS.pro, PLANS.business].map((p) => p.historyDays)).toEqual([30, 365, null]);
  });
  it("only the free plan shows our branding", () => {
    expect([PLANS.free, PLANS.pro, PLANS.business].map((p) => p.branding)).toEqual([true, false, false]);
  });
  it("submissions are unlimited on every plan", () => {
    for (const p of ["free", "pro", "business"] as const) expect(checkLimit(p, "submissions", u({ submissions: 10_000_000 }))).toEqual({ allowed: true, remaining: null, warning: null });
  });
  it("warns at 80% and 100%", () => {
    expect(checkLimit("free", "aiScores", u({ aiScores: 39 })).warning).toBeNull();
    expect(checkLimit("free", "aiScores", u({ aiScores: 40 })).warning).toBe("80%");
    const full = checkLimit("free", "aiScores", u({ aiScores: 50 }));
    expect(full.warning).toBe("100%");
    expect(full.allowed).toBe(false);
  });
  it("never blocks submissions, only AI scoring", () => {
    expect(enforcement("free", "submissions", u({ submissions: 9999 }))).toBe("proceed");
    expect(enforcement("pro", "aiScores", u({ aiScores: 2000 }))).toBe("skip-ai-only");
  });
  it("free whatsapp is disallowed without a warning", () => {
    expect(checkLimit("free", "whatsapp", u())).toEqual({ allowed: false, remaining: 0, warning: null });
  });
  it("soft form cap only on free", () => {
    expect(softFormCap("free")).toBe(50);
    expect(softFormCap("pro")).toBeNull();
  });
});

describe("daily summary", () => {
  it("is a paid feature: off on Free, on for Pro and Business", () => {
    expect(PLANS.free.dailySummary).toBe(false);
    expect(PLANS.pro.dailySummary).toBe(true);
    expect(PLANS.business.dailySummary).toBe(true);
  });
});

describe("custom scoring criteria", () => {
  it("Free gets a small monthly taste; paid plans have no separate limit", () => {
    expect(PLANS.free.criteriaScores).toBe(5);
    expect(PLANS.pro.criteriaScores).toBeNull();
    expect(PLANS.business.criteriaScores).toBeNull();
  });
});

describe("lead email cap", () => {
  it("Free has a monthly cap, paid plans none", () => {
    expect(PLANS.free.leadEmails).toBe(100);
    expect(PLANS.pro.leadEmails).toBeNull();
    expect(PLANS.business.leadEmails).toBeNull();
  });
});
