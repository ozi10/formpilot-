import { describe, expect, it, vi } from "vitest";
import { leadEmail, readToken, sendMail, signToken, verificationEmail } from "./mail";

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
