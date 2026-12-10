import { DEFAULT_FIELDS } from "@formpilot/shared";
import { describe, expect, it } from "vitest";
import { accessKeySchema } from "@formpilot/shared";
import { newAccessKey } from "./keys";
import { toCsv } from "./csv";
import { embedSnippet, fetchSnippet, htmlSnippet } from "./snippets";

describe("newAccessKey", () => {
  it("is valid for the shared schema, url-safe and unique", () => {
    const keys = new Set(Array.from({ length: 200 }, newAccessKey));
    expect(keys.size).toBe(200);
    for (const k of keys) expect(accessKeySchema.safeParse(k).success).toBe(true);
  });
});

describe("toCsv", () => {
  it("builds a union of field columns and quotes correctly", () => {
    const csv = toCsv([
      { created_at: "2026-12-10T10:00:00Z", status: "received", label: null, score: null, fields: { name: "Priya", message: 'Say "hi", ok\nline2' } },
      { created_at: "2026-12-10T11:00:00Z", status: "spam", label: "spam", score: 3, fields: { name: "bot", url: "x" } },
    ]);
    const [head, ...rest] = csv.trimEnd().split("\r\n");
    expect(head).toBe("received_at,status,label,score,name,message,url");
    expect(csv).toContain('"Say ""hi"", ok\nline2"');
    expect(rest[1]).toBe("2026-12-10T11:00:00Z,spam,spam,3,bot,,x");
  });
  it("neutralises spreadsheet formulas", () => {
    const csv = toCsv([{ created_at: "t", status: "received", label: null, score: null, fields: { a: "=HYPERLINK(\"http://evil\")", b: "+1", c: "-2", d: "@SUM(A1)", e: "\tx", f: "safe" } }]);
    const row = csv.trimEnd().split("\r\n")[1]!;
    expect(row).not.toMatch(/(^|,)"?[=+\-@\t]/);
    expect(row).toContain("safe");
  });
  it("handles no rows", () => {
    expect(toCsv([])).toBe("received_at,status,label,score\r\n");
  });
});

describe("snippets", () => {
  it("the embed is one script tag with the key", () => {
    expect(embedSnippet("K123", "https://api.formpilot.com")).toBe('<script src="https://api.formpilot.com/embed.js" data-key="K123" async></script>');
  });
  it("the fetch snippet includes custom fields, lists as arrays", () => {
    const f = fetchSnippet([{ name: "cover", label: "Cover", type: "checkboxes", required: false, options: ["Health", "Life"] }], "K", "http://a");
    expect(f).toContain('cover: ["Health","Life"]');
  });
  it("embed the key and api url, and escape nothing dangerous", () => {
    const h = htmlSnippet(DEFAULT_FIELDS, "KEY1234567890123456", "https://api.formpilot.com");
    expect(h).toContain('action="https://api.formpilot.com/submit"');
    expect(h).toContain('name="access_key" value="KEY1234567890123456"');
    expect(h).toContain('name="botcheck"');
    const f = fetchSnippet(DEFAULT_FIELDS, "KEY1234567890123456", "https://api.formpilot.com");
    expect(f).toContain("fetch(\"https://api.formpilot.com/submit\"");
    expect(f).toContain("KEY1234567890123456");
  });
});
