import { afterEach, describe, expect, it, vi } from "vitest";
import { flushReports, initReporting, parseDsn, reportError, scrub } from "./report";

afterEach(() => { vi.unstubAllGlobals(); initReporting({ environment: "x" }); });

describe("error reporting", () => {
  it("parses a DSN and rejects junk", () => {
    expect(parseDsn("https://abc123@o99.ingest.de.sentry.io/4501")).toEqual({ url: "https://o99.ingest.de.sentry.io/api/4501/envelope/", key: "abc123" });
    expect(parseDsn("nonsense")).toBeNull();
    expect(parseDsn("https://abc@host/notanumber")).toBeNull();
  });
  it("scrubs addresses, tokens and ids from messages", () => {
    expect(scrub("duplicate key (email)=(sana@example.com) fpk_abcDEF123 12345678901")).toBe("duplicate key <email> <token> <n>");
    expect(scrub("word ".repeat(100)).length).toBe(200);
  });
  it("does nothing without a DSN", async () => {
    const f = vi.fn(); vi.stubGlobal("fetch", f); initReporting({ environment: "test" });
    reportError("submit", new Error("boom")); await flushReports(); expect(f).not.toHaveBeenCalled();
  });
  it("posts one envelope with the place and a scrubbed message", async () => {
    const f = vi.fn().mockResolvedValue(new Response("{}")); vi.stubGlobal("fetch", f);
    initReporting({ dsn: "https://abc123@o99.ingest.sentry.io/4501", environment: "production", release: "r1" });
    reportError("submit", new Error("failed for sana@example.com")); await flushReports();
    expect(f).toHaveBeenCalledTimes(1);
    const [url, init] = f.mock.calls[0]!;
    expect(url).toContain("/api/4501/envelope/?sentry_key=abc123");
    const body = String((init as RequestInit).body);
    expect(body).not.toContain("sana@example.com");
    expect(body).toContain('"where":"submit"');
    expect(body).toContain("<email>");
  });
});
