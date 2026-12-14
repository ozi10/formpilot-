import { describe, expect, it } from "vitest";
import { scoringPausedFromSettings, BOLD_PRESETS, DEFAULT_FIELDS, MAX_FORM_FIELDS, answerNumber, buildHtml, displayValue, fieldsFromSettings, orderedEntries, sanitizeFields, scoreChoices, themeCss, WALL_KINDS, type FormField } from "./fields";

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

import { designFromSettings, sanitizeDesign, DEFAULT_DESIGN } from "./fields";
describe("conditions", () => {
  it("keeps a rule that looks at an earlier field", () => {
    const f = ok([{ label: "Cover", type: "select", options: ["Health", "Motor"] }, { label: "Vehicle number", type: "text", showIf: { field: "cover", op: "equals", value: "Motor" } }]);
    expect(f[1]!.showIf).toEqual({ field: "cover", op: "equals", value: "Motor" });
  });
  it("drops rules that look forward, at themselves, at nothing, or have a bad operator or empty value", () => {
    const f = ok([
      { label: "A", type: "text", showIf: { field: "b", op: "equals", value: "x" } },
      { label: "B", type: "text", showIf: { field: "b", op: "equals", value: "x" } },
      { label: "C", type: "text", showIf: { field: "zzz", op: "equals", value: "x" } },
      { label: "D", type: "text", showIf: { field: "a", op: "regex", value: "x" } },
      { label: "E", type: "text", showIf: { field: "a", op: "equals", value: "  " } },
      { label: "F", type: "text", showIf: { field: "a", op: "is_filled" } },
    ]);
    expect(f.map((x) => x.showIf)).toEqual([undefined, undefined, undefined, undefined, undefined, { field: "a", op: "is_filled" }]);
  });
});

describe("sanitizeDesign", () => {
  it("defaults when empty or junk", () => {
    expect(sanitizeDesign(undefined)).toEqual(DEFAULT_DESIGN);
    expect(sanitizeDesign("x")).toEqual(DEFAULT_DESIGN);
    expect(designFromSettings(null)).toEqual(DEFAULT_DESIGN);
  });
  it("accepts good values and fixes bad ones one by one", () => {
    const d = sanitizeDesign({ theme: { accent: "#C2410C", bg: "red", radius: 99, font: "serif", logoUrl: "http://x.com/a.png" }, page: { title: "  Get a quote  ", description: "d".repeat(900) } });
    expect(d.theme).toMatchObject({ accent: "#c2410c", bg: DEFAULT_DESIGN.theme.bg, radius: 8, font: "serif", logoUrl: "" });
    expect(d.page.title).toBe("Get a quote");
    expect(d.page.description).toHaveLength(500);
    expect(sanitizeDesign({ theme: { logoUrl: "https://x.com/a.png" } }).theme.logoUrl).toBe("https://x.com/a.png");
  });
  it("hidden fields: valid names only, no clashes with fields or reserved keys, deduped, capped", () => {
    const d = sanitizeDesign({ hidden: ["utm_source", "utm_source", "access_key", "1bad", "has space", "email", "<x>"] }, ["email"]);
    expect(d.hidden).toEqual(["utm_source"]);
    expect(sanitizeDesign({ hidden: Array.from({ length: 30 }, (_, i) => `p${i}`) }).hidden).toHaveLength(10);
  });
});

describe("satisfaction blocks", () => {
  const base = [{ label: "Name", type: "text" }];
  it("rating keeps 3–10 stars and defaults to 5", () => {
    const r = sanitizeFields([{ label: "Rate us", type: "rating", required: true, scale: { max: 7 } }, { label: "Again", type: "rating", scale: { max: 99 } }]);
    expect(r.ok && r.fields.map((f) => f.scale)).toEqual([{ max: 7 }, { max: 5 }]);
    expect(r.ok && r.fields[0]!.required).toBe(true);
  });
  it("scale defaults to the 0–10 NPS question with end labels", () => {
    const r = sanitizeFields([{ label: "How likely are you to recommend us?", type: "scale", scale: { min: 1, max: 5, low: "Never", high: "" } }, { label: "Plain", type: "scale" }]);
    expect(r.ok && r.fields.map((f) => f.scale)).toEqual([{ min: 1, max: 5, low: "Never", high: "Very likely" }, { min: 0, max: 10, low: "Not likely", high: "Very likely" }]);
  });
  it("lists the choices each block offers", () => {
    expect(scoreChoices({ type: "rating", scale: { max: 3 } })).toEqual(["1", "2", "3"]);
    expect(scoreChoices({ type: "scale" })).toHaveLength(11);
    expect(scoreChoices({ type: "smiley" })).toEqual(["Very unhappy", "Unhappy", "Neutral", "Happy", "Very happy"]);
  });
  it("keeps 'is at least' and 'is at most' rules only with a number or a smiley answer", () => {
    const r = sanitizeFields([...base, { label: "Score", type: "scale" },
      { label: "What went wrong?", type: "textarea", showIf: { field: "score", op: "lte", value: "6" } },
      { label: "Mood", type: "smiley" },
      { label: "Tell us more", type: "textarea", showIf: { field: "mood", op: "gte", value: "Happy" } },
      { label: "Bad rule", type: "text", showIf: { field: "score", op: "gte", value: "lots" } }]);
    expect(r.ok && r.fields.map((f) => f.showIf?.op ?? null)).toEqual([null, null, "lte", null, "gte", null]);
    expect(answerNumber("Happy")).toBe(4);
    expect(answerNumber("9")).toBe(9);
  });
  it("reads well in the inbox and in plain HTML", () => {
    const [rating, scale, smiley] = (sanitizeFields([{ label: "Stars", type: "rating" }, { label: "NPS", type: "scale" }, { label: "Mood", type: "smiley" }]) as { ok: true; fields: FormField[] }).fields;
    expect(displayValue(rating, "4")).toBe("4 of 5 ★");
    expect(displayValue(scale, "9")).toBe("9 of 10");
    expect(displayValue(smiley, "Happy")).toBe("🙂 Happy");
    const html = buildHtml([rating!, scale!, smiley!], "k", "https://api.example");
    expect(html).toContain('<input type="radio" name="nps" value="10">');
    expect(html).toContain("0 = Not likely, 10 = Very likely");
    expect(html).toContain('value="Very happy"> 😄 Very happy');
  });
});

describe("form templates", () => {
  it("every template is valid and keeps its rules", async () => {
    const { FORM_TEMPLATES } = await import("./templates");
    expect(FORM_TEMPLATES.length).toBeGreaterThanOrEqual(20);
    expect(new Set(FORM_TEMPLATES.map((t) => t.id)).size).toBe(FORM_TEMPLATES.length);
    expect(FORM_TEMPLATES.slice(0, 3).map((t) => t.id)).toEqual(["contact", "feedback", "quote"]);
    for (const t of FORM_TEMPLATES) {
      const r = sanitizeFields(t.fields);
      expect(r.ok, t.id).toBe(true);
      if (r.ok) expect(r.fields.map((f) => f.showIf ?? null), t.id).toEqual(t.fields.map((f) => f.showIf ?? null));
    }
  });
});

describe("wallpaper and glass", () => {
  it("clamps and cleans untrusted wall input", () => {
    const d = sanitizeDesign({ theme: { wall: { kind: "mesh", colors: ["#FFAA00", "red", "javascript:x", "#00ff00", "#0000ff", "#111111", "#222222"], angle: 9999, grain: true }, glass: { on: true, blur: 500, opacity: 1 } } });
    expect(d.theme.wall.colors).toEqual(["#ffaa00", "#00ff00", "#0000ff", "#111111"]);
    expect(d.theme.wall.angle).toBe(360);
    expect(d.theme.glass).toEqual({ on: true, blur: 40, opacity: 40 });
    expect(sanitizeDesign({ theme: { wall: { kind: "evil" } } }).theme.wall.kind).toBe("solid");
  });
  it("builds css only from validated values, for every kind", () => {
    for (const kind of WALL_KINDS) {
      const t = sanitizeDesign({ theme: { wall: { kind, colors: ["#112233", "#445566", "#778899"], grain: true }, glass: { on: true } } }).theme;
      const css = themeCss(t);
      expect(css.wall).toMatch(/#112233|#f6f5f2/);
      expect(css.wall).not.toMatch(/[;{}<>]/);
      expect(css.card).toContain("backdrop-filter");
    }
    expect(themeCss(sanitizeDesign({ theme: { wall: { kind: "flow" } } }).theme).animate).toBe(true);
  });
  it("keeps the chunky font and bold outlines only when asked, and every bold preset survives sanitizing", () => {
    expect(sanitizeDesign({ theme: { font: "chunky", bold: true } }).theme).toMatchObject({ font: "chunky", bold: true });
    expect(sanitizeDesign({ theme: { bold: "yes" } }).theme.bold).toBe(false);
    expect(themeCss(sanitizeDesign({ theme: { bold: true } }).theme).card).toContain("8px 8px 0 #17150f");
    expect(themeCss(sanitizeDesign({ theme: { bold: true, glass: { on: true } } }).theme).card).toMatch(/backdrop-filter.*8px 8px 0/);
    expect(themeCss(sanitizeDesign({}).theme).card).toBe("");
    for (const p of BOLD_PRESETS) {
      const t = sanitizeDesign({ theme: { wall: p.wall, accent: p.accent, font: p.font, bold: p.bold } }).theme;
      expect(t).toMatchObject({ wall: p.wall, accent: p.accent, font: "chunky", bold: true });
    }
  });
});

describe("scoringPausedFromSettings", () => {
  it("is true only when the flag is exactly true, so a bad value never silently stops scoring", () => {
    expect(scoringPausedFromSettings({ scoringPaused: true })).toBe(true);
    for (const v of [null, undefined, {}, { scoringPaused: false }, { scoringPaused: "true" }, { scoringPaused: 1 }, "x"]) expect(scoringPausedFromSettings(v)).toBe(false);
  });
});
