import { describe, expect, it, vi } from "vitest";
import { alertPrefsFromSettings, effectiveAlerts } from "./fields";
import { mailLimitUntil, sendMailResult } from "./mail";
import { digestEmail, leadEmail, readToken, sendMail, signToken, verificationEmail } from "./mail";

describe("tokens", () => {
  it("round-trips and rejects tampering, wrong secret and expiry", async () => {
    const t = await signToken("s3cret", { f: "form1", e: "a@b.co" });
    expect(await readToken("s3cret", t)).toMatchObject({ f: "form1", e: "a@b.co" });
    expect(await readToken("other", t)).toBeNull();
    expect(await readToken("s3cret", t.replace(/^./, (c) => (c === "A" ? "B" : "A")))).toBeNull();
    expect(await readToken("s3cret", await signToken("s3cret", { f: "x" }, -1000))).toBeNull();
    expect(await readToken("s3cret", "garbage")).toBeNull();
  });
});

describe("lead email", () => {
  const entries = [{ label: "Full name", value: "Jordan Ellis" }, { label: "Email", value: "jordan@example.com" }, { label: "Message", value: "<b>hi</b>\nneed 40 seats" }];
  it("puts the label in the subject, the visitor in Reply-To and escapes html", () => {
    const m = leadEmail({ formName: "Demo", to: "owner@x.co", entries, label: "warm", score: 91, reason: "Names a deadline" });
    expect(m.subject).toBe("[WARM] New lead from Jordan Ellis");
    expect(m.replyTo).toBe("jordan@example.com");
    expect(m.html).toContain("&lt;b&gt;hi&lt;/b&gt;");
    expect(m.html).not.toContain("<b>hi</b>");
    expect(m.text.startsWith("WARM · score 91")).toBe(true);
  });
  it("has no tag before scoring and cannot be header-injected", () => {
    const m = leadEmail({ formName: "Demo", to: "o@x.co", entries: [{ label: "Name", value: "Eve\r\nBcc: evil@x.co" }] });
    expect(m.subject).toBe("New lead from Eve Bcc: evil@x.co");
    expect(m.subject).not.toMatch(/[\r\n]/);
    expect(m.replyTo).toBeUndefined();
  });
});

describe("sendMail", () => {
  const mail = verificationEmail("a@b.co", "Quote form", "https://app/verify/t");
  it("posts to Resend with reply_to and never throws", async () => {
    const f = vi.fn().mockResolvedValue(new Response("{}", { status: 200 }));
    expect(await sendMail("key", "Fillin <x@y.co>", { ...mail, replyTo: "v@x.co" }, f as never)).toBe(true);
    const body = JSON.parse((f.mock.calls[0]![1] as RequestInit).body as string);
    expect(body).toMatchObject({ to: ["a@b.co"], reply_to: "v@x.co", from: "Fillin <x@y.co>" });
    expect(await sendMail("key", "f", mail, (() => Promise.reject(new Error("down"))) as never)).toBe(false);
    expect(await sendMail(undefined, "f", mail)).toBe(false);
  });
});

describe("late lead note", () => {
  it("shows the note in text and html", () => {
    const m = leadEmail({ formName: "F", to: "o@x.co", entries: [{ label: "Name", value: "A" }], note: "Received before you confirmed this address." });
    expect(m.text.startsWith("Received before")).toBe(true);
    expect(m.html).toContain("Received before you confirmed");
  });
});

describe("fix-the-label link", () => {
  const base = { formName: "F", to: "o@x.in", entries: [{ label: "Name", value: "Priya" }], label: "warm" as const, score: 80, reason: "r" };
  it("appears in both versions when the lead has a label", () => {
    const m = leadEmail({ ...base, fixUrl: "https://app.example/fix/abc" });
    expect(m.text).toContain("https://app.example/fix/abc");
    expect(m.html).toContain('href="https://app.example/fix/abc"');
  });
  it("is left out when the lead has no label, so a paused form has nothing to correct", () => {
    expect(leadEmail({ ...base, label: null, fixUrl: "https://app.example/fix/abc" }).text).not.toContain("/fix/");
  });
  it("is escaped in the HTML", () => {
    expect(leadEmail({ ...base, fixUrl: 'https://a.example/"><script>' }).html).not.toContain("<script>");
  });
});

describe("email alert switches", () => {
  it("default to per-lead emails on and the summary off", () => {
    expect(alertPrefsFromSettings(null)).toEqual({ instant: true, daily: false });
    expect(alertPrefsFromSettings({})).toEqual({ instant: true, daily: false });
  });
  it("read forms saved with the old single choice", () => {
    expect(alertPrefsFromSettings({ leadEmails: "daily" })).toEqual({ instant: false, daily: true });
    expect(alertPrefsFromSettings({ leadEmails: "instant" })).toEqual({ instant: true, daily: false });
    expect(alertPrefsFromSettings({ leadEmails: "weekly" })).toEqual({ instant: true, daily: false });
  });
  it("allow every combination, including both on and both off", () => {
    expect(alertPrefsFromSettings({ alertInstant: true, alertDaily: true })).toEqual({ instant: true, daily: true });
    expect(alertPrefsFromSettings({ alertInstant: false, alertDaily: false })).toEqual({ instant: false, daily: false });
    expect(alertPrefsFromSettings({ alertInstant: false, alertDaily: true })).toEqual({ instant: false, daily: true });
  });
  it("new switches win over the old key", () => {
    expect(alertPrefsFromSettings({ leadEmails: "daily", alertInstant: true, alertDaily: false })).toEqual({ instant: true, daily: false });
  });
  it("on a plan without the summary, only the summary being on falls back to per-lead emails; deliberately off stays off", () => {
    expect(effectiveAlerts({ instant: false, daily: true }, false)).toEqual({ instant: true, daily: false });
    expect(effectiveAlerts({ instant: true, daily: true }, false)).toEqual({ instant: true, daily: false });
    expect(effectiveAlerts({ instant: false, daily: false }, false)).toEqual({ instant: false, daily: false });
    expect(effectiveAlerts({ instant: false, daily: true }, true)).toEqual({ instant: false, daily: true });
  });
});

describe("digestEmail", () => {
  const lead = (name: string, label: "warm" | "cold" | "spam" | null, score: number | null = 50) => ({ name, label, score, snippet: "wants a site", fixUrl: `https://app.example/fix/${name}` });
  it("counts leads and warm ones in the subject, and lists warm before cold", () => {
    const m = digestEmail({ to: "o@x.in", dashboardUrl: "https://app.example/forms", forms: [{ name: "Contact", spam: 3, leads: [lead("Cara", "cold"), lead("Wes", "warm", 90)] }] });
    expect(m.subject).toBe("Fillin daily summary: 2 new leads, 1 warm");
    expect(m.text.indexOf("Wes")).toBeLessThan(m.text.indexOf("Cara"));
    expect(m.text).toContain("3 filtered as spam");
  });
  it("never lists spam leads and escapes names", () => {
    const m = digestEmail({ to: "o@x.in", dashboardUrl: "https://app.example/forms", forms: [{ name: "<b>F</b>", spam: 0, leads: [lead("<img src=x>", "warm")] }] });
    expect(m.html).not.toContain("<img");
    expect(m.html).not.toContain("<b>F");
  });
  it("shows at most 40 leads and says how many more there are", () => {
    const leads = Array.from({ length: 55 }, (_, i) => lead(`L${i}`, "cold"));
    const m = digestEmail({ to: "o@x.in", dashboardUrl: "https://app.example/forms", forms: [{ name: "F", spam: 0, leads }] });
    expect(m.text).toContain("and 15 more in your dashboard");
    expect(m.subject).toContain("55 new leads");
  });
  it("uses the singular for one lead and marks unscored ones", () => {
    const m = digestEmail({ to: "o@x.in", dashboardUrl: "https://app.example/forms", forms: [{ name: "F", spam: 0, leads: [lead("Solo", null, null)] }] });
    expect(m.subject).toBe("Fillin daily summary: 1 new lead");
    expect(m.text).toContain("NOT SCORED");
    expect(m.text).not.toContain("Wrong label?");
  });
});

describe("email quota detection", () => {
  const mail = { to: "a@b.co", subject: "s", text: "t", html: "<p>t</p>" };
  const reply = (status: number, name?: string) => (async () => new Response(name ? JSON.stringify({ name, message: "x" }) : "{}", { status })) as unknown as typeof fetch;
  it("reports a daily quota refusal", async () => {
    expect(await sendMailResult("k", "f@x.co", mail, reply(429, "daily_quota_exceeded"))).toEqual({ ok: false, limit: "daily" });
  });
  it("reports a monthly quota refusal", async () => {
    expect(await sendMailResult("k", "f@x.co", mail, reply(429, "monthly_quota_exceeded"))).toEqual({ ok: false, limit: "monthly" });
  });
  it("does not treat the short per-second limit or other failures as a quota", async () => {
    expect((await sendMailResult("k", "f@x.co", mail, reply(429, "rate_limit_exceeded"))).limit).toBeUndefined();
    expect((await sendMailResult("k", "f@x.co", mail, reply(500, "application_error"))).limit).toBeUndefined();
    expect((await sendMailResult("k", "f@x.co", mail, reply(403, "daily_quota_exceeded"))).limit).toBeUndefined();
  });
  it("succeeds normally and does nothing without a key", async () => {
    expect(await sendMailResult("k", "f@x.co", mail, reply(200))).toEqual({ ok: true });
    expect(await sendMailResult(undefined, "f@x.co", mail)).toEqual({ ok: false });
  });
  it("a daily flag ends at the next UTC midnight, a monthly one is rechecked in 12 hours", () => {
    const now = new Date("2026-12-14T22:30:00Z");
    expect(mailLimitUntil("daily", now).toISOString()).toBe("2026-12-15T00:00:00.000Z");
    expect(mailLimitUntil("monthly", now).toISOString()).toBe("2026-12-15T10:30:00.000Z");
  });
});
