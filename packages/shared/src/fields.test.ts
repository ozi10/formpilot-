import { describe, expect, it } from "vitest";
import { DEFAULT_FIELDS, MAX_FORM_FIELDS, buildHtml, fieldsFromSettings, orderedEntries, sanitizeFields } from "./fields";

const ok = (i: unknown) => { const r = sanitizeFields(i); if (!r.ok) throw new Error(r.error); return r.fields; };

describe("sanitizeFields", () => {
  it("derives stable unique names from labels", () => {
    const f = ok([{ label: "Policy type", type: "select", options: ["Health", "Life"] }, { label: "Policy type", type: "text" }, { label: "Já", type: "text" }]);
    expect(f.map((x) => x.name)).toEqual(["policy_type", "policy_type_2", "ja"]);
  });
  it("keeps a given name so old submissions keep their column", () => {
    expect(ok([{ name: "dob", label: "Date of birth", type: "date" }])[0]!.name).toBe("dob");
  });
  it("never lets a field shadow a reserved key", () => {
    expect(ok([{ label: "Access key", type: "text" }, { name: "botcheck", label: "x", type: "text" }]).map((f) => f.name)).toEqual(["access_key_field", "botcheck_field"]);
  });
  it("needs two options for choice fields, strips commas, dedupes", () => {
    expect(sanitizeFields([{ label: "Cover", type: "radio", options: ["Only one"] }]).ok).toBe(false);
    expect(ok([{ label: "Cover", type: "checkboxes", options: ["Car, van", "Car  van", "Home"] }])[0]!.options).toEqual(["Car van", "Home"]);
  });
  it("rejects bad input", () => {
    expect(sanitizeFields("x").ok).toBe(false);
    expect(sanitizeFields([]).ok).toBe(false);
    expect(sanitizeFields([{ label: "", type: "text" }]).ok).toBe(false);
    expect(sanitizeFields([{ label: "a", type: "script" }]).ok).toBe(false);
    expect(sanitizeFields(Array.from({ length: MAX_FORM_FIELDS + 1 }, () => ({ label: "a", type: "text" }))).ok).toBe(false);
  });
  it("a group of tick boxes is never required, since HTML cannot enforce it", () => {
    expect(ok([{ label: "Cover", type: "checkboxes", required: true, options: ["a", "b"] }])[0]!.required).toBe(false);
  });
});

describe("fieldsFromSettings", () => {
  it("falls back to the default form", () => {
    expect(fieldsFromSettings({})).toBe(DEFAULT_FIELDS);
    expect(fieldsFromSettings({ fields: "junk" })).toBe(DEFAULT_FIELDS);
    expect(fieldsFromSettings(null)).toBe(DEFAULT_FIELDS);
  });
});

describe("buildHtml", () => {
  it("default form matches the original snippet's fields", () => {
    const h = buildHtml(DEFAULT_FIELDS, "KEY", "http://api");
    expect(h).toContain('name="access_key" value="KEY"');
    expect(h).toContain('name="botcheck"');
    expect(h).toContain('type="email" name="email" placeholder="Email" required');
    expect(h).toContain('<textarea id="fp-message" name="message"');
  });
  it("renders every type and escapes owner text", () => {
    const h = buildHtml(ok([
      { label: 'Cover "plan"', type: "select", required: true, options: ["A<b>", "B"] },
      { label: "Add-ons", type: "checkboxes", options: ["x", "y"] },
      { label: "Smoker", type: "radio", required: true, options: ["Yes", "No"] },
      { label: "I agree", type: "checkbox", required: true },
    ]), "KEY", "http://api");
    expect(h).toContain("<select");
    expect(h).toContain("A&lt;b&gt;");
    expect(h).toContain("Cover &quot;plan&quot;");
    expect(h.match(/name="addons"|name="add_ons"/g)).toHaveLength(2);
    expect(h).toContain('type="checkbox" name="i_agree" value="Yes" required');
    expect(h.match(/type="radio"[^>]*required/g)).toHaveLength(1);
  });
});

describe("orderedEntries", () => {
  it("orders by definition with labels, then extras", () => {
    const e = orderedEntries({ z: "1", email: "e", name: "n" }, DEFAULT_FIELDS);
    expect(e.map((x) => x.label)).toEqual(["Name", "Email", "z"]);
  });
});
