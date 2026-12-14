import { describe, expect, it, vi } from "vitest";
import { leadEmailsFromSettings } from "./fields";
import { digestEmail, leadEmail, limitEmail, readToken, sendMail, signToken, verificationEmail } from "./mail";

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

describe("leadEmailsFromSettings", () => {
  it("defaults to instant and only accepts daily explicitly", () => {
    expect(leadEmailsFromSettings(null)).toBe("instant");
    expect(leadEmailsFromSettings({})).toBe("instant");
    expect(leadEmailsFromSettings({ leadEmails: "weekly" })).toBe("instant");
    expect(leadEmailsFromSettings({ leadEmails: "daily" })).toBe("daily");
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

describe("limitEmail", () => {
  it("says what happened, that nothing is lost, and where to look", () => {
    const m = limitEmail({ to: "o@x.in", cap: 100, dashboardUrl: "https://app.example/forms" });
    expect(m.subject).toBe("You have used all 100 lead emails for this month");
    expect(m.text).toContain("Nothing is lost");
    expect(m.html).toContain("https://app.example/forms");
  });
});
