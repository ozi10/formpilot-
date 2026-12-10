import { describe, expect, it } from "vitest";
import { DEFAULT_FIELDS } from "@formpilot/shared";
import { embedScript, handleFormConfig } from "./config";
import type { FormRecord } from "./handler";

const KEY = "abcd1234abcd1234abcd";
const FORM: FormRecord = { id: "f", workspaceId: "w", plan: "free", destinationVerified: true, disabled: false, redirectUrl: "https://x.example/thanks", turnstileRequired: false, fields: DEFAULT_FIELDS };
const get = (path: string, form: FormRecord | null = FORM, method = "GET") => handleFormConfig(new Request(`https://api.formpilot.com${path}`, { method }), { findForm: async () => form });

describe("GET /form/:key", () => {
  it("returns only what a visitor's form needs", async () => {
    const res = await get(`/form/${KEY}`);
    expect(res.status).toBe(200);
    expect(res.headers.get("access-control-allow-origin")).toBe("*");
    const body = await res.json() as Record<string, unknown>;
    expect(Object.keys(body).sort()).toEqual(["fields", "redirectUrl", "success"]);
    expect((body.fields as unknown[]).length).toBe(3);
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
