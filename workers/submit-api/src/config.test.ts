import { describe, expect, it } from "vitest";
import { DEFAULT_DESIGN, DEFAULT_FIELDS } from "@formpilot/shared";
import { chunkyFont, embedScript, handleFormConfig, hostedPage } from "./config";
import type { FormRecord } from "./handler";

const KEY = "abcd1234abcd1234abcd";
const FORM: FormRecord = { id: "f", workspaceId: "w", plan: "free", destinationVerified: true, disabled: false, redirectUrl: "https://x.example/thanks", turnstileRequired: false, fields: DEFAULT_FIELDS, design: DEFAULT_DESIGN };
const get = (path: string, form: FormRecord | null = FORM, method = "GET") => handleFormConfig(new Request(`https://api.fillin.so${path}`, { method }), { findForm: async () => form });

describe("GET /form/:key", () => {
  it("returns only what a visitor's form needs", async () => {
    const res = await get(`/form/${KEY}`);
    expect(res.status).toBe(200);
    expect(res.headers.get("access-control-allow-origin")).toBe("*");
    const body = await res.json() as Record<string, unknown>;
    expect(Object.keys(body).sort()).toEqual(["branding", "fields", "hidden", "page", "redirectUrl", "success", "theme"]);
    expect((body.fields as unknown[]).length).toBe(3);
  });
  it("free forms carry the branding link, paid forms do not", async () => {
    const free = await (await get(`/form/${KEY}`)).json() as { branding: { text: string; url: string } | null };
    expect(free.branding).toEqual({ text: "Powered by Fillinn", url: "https://www.fillinn.in/?ref=powered-by" });
    const pro = await (await get(`/form/${KEY}`, { ...FORM, plan: "pro" })).json() as { branding: unknown };
    expect(pro.branding).toBeNull();
    const custom = await (await handleFormConfig(new Request(`https://a.example/form/${KEY}`), { findForm: async () => FORM }, "http://localhost:5173")).json() as { branding: { url: string } };
    expect(custom.branding.url).toBe("http://localhost:5173/?ref=powered-by");
  });
  it("answers unknown, disabled and malformed keys identically", async () => {
    const a = await get(`/form/${KEY}`, null), b = await get(`/form/${KEY}`, { ...FORM, disabled: true }), c = await get("/form/short!");
    for (const r of [a, b, c]) { expect(r.status).toBe(404); }
    expect(await a.text()).toBe(await b.text());
  });
  it("only allows GET and preflight", async () => {
    expect((await get(`/form/${KEY}`, FORM, "POST")).status).toBe(405);
    expect((await get(`/form/${KEY}`, FORM, "OPTIONS")).status).toBe(204);
  });
  it("a database failure is a generic 500", async () => {
    const res = await handleFormConfig(new Request(`https://a.example/form/${KEY}`), { findForm: async () => { throw new Error("db down"); } });
    expect(res.status).toBe(500);
  });
});

describe("GET /embed.js", () => {
  it("is JavaScript, parses, and never uses innerHTML", async () => {
    const res = embedScript();
    expect(res.headers.get("content-type")).toContain("javascript");
    const code = await res.text();
    expect(() => new Function(code)).not.toThrow();
    expect(code).not.toMatch(/innerHTML|outerHTML|insertAdjacentHTML|document\.write|eval\(/);
  });
});

describe("GET /fonts/chunky.woff2", () => {
  it("is a real woff2 any site may load, cached for a year", async () => {
    const res = chunkyFont();
    expect(res.headers.get("content-type")).toBe("font/woff2");
    expect(res.headers.get("access-control-allow-origin")).toBe("*");
    expect(res.headers.get("cache-control")).toContain("immutable");
    const bytes = new Uint8Array(await res.arrayBuffer());
    expect(String.fromCharCode(...bytes.slice(0, 4))).toBe("wOF2");
    expect(bytes.length).toBeGreaterThan(20000);
  });
});

describe("GET /f/:key (hosted page)", () => {
  const page = (k: string) => hostedPage(new Request(`https://api.fillin.so/f/${k}`));
  it("is a static shell that loads the script with the key", async () => {
    const res = page(KEY);
    expect(res.status).toBe(200);
    expect(res.headers.get("content-type")).toContain("text/html");
    const html = await res.text();
    expect(html).toContain(`<script src="/embed.js" data-key="${KEY}" data-hosted async></script>`);
    expect(html).toContain("noindex");
  });
  it("never reflects anything that is not a valid key", async () => {
    const res = page(encodeURIComponent('"><script>alert(1)</script>'));
    expect(res.status).toBe(404);
    const html = await res.text();
    expect(html).not.toContain("alert(1)");
    expect(html).not.toContain("data-key");
  });
});
