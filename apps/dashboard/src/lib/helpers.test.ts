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
      { created_at: "2026-12-10T10:00:00Z", status: "received", label: null, score: null, fields: { name: "Jordan", message: 'Say "hi", ok\nline2' } },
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
    expect(embedSnippet("K123", "https://api.fillin.so")).toBe('<script src="https://api.fillin.so/embed.js" data-key="K123" async></script>');
  });
  it("the fetch snippet includes custom fields, lists as arrays", () => {
    const f = fetchSnippet([{ name: "cover", label: "Cover", type: "checkboxes", required: false, options: ["Health", "Life"] }], "K", "http://a");
    expect(f).toContain('cover: ["Health","Life"]');
  });
  it("embed the key and api url, and escape nothing dangerous", () => {
    const h = htmlSnippet(DEFAULT_FIELDS, "KEY1234567890123456", "https://api.fillin.so");
    expect(h).toContain('action="https://api.fillin.so/submit"');
    expect(h).toContain('name="access_key" value="KEY1234567890123456"');
    expect(h).toContain('name="botcheck"');
    const f = fetchSnippet(DEFAULT_FIELDS, "KEY1234567890123456", "https://api.fillin.so");
    expect(f).toContain("fetch(\"https://api.fillin.so/submit\"");
    expect(f).toContain("KEY1234567890123456");
  });
});

import { describeAgent } from "./agent";
describe("describeAgent", () => {
  it("names the browser and system, and survives a missing header", () => {
    expect(describeAgent("Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Safari/537.36")).toBe("Chrome on macOS");
    expect(describeAgent("Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1")).toBe("Safari on iOS");
    expect(describeAgent("Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/130.0 Safari/537.36 Edg/130.0")).toBe("Edge on Windows");
    expect(describeAgent(null)).toBe("Unknown device");
  });
});
