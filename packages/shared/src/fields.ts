/** Custom form fields. Stored on forms.settings.fields. An empty list means the default Name, Email, Message form. */
export const FIELD_TYPES = ["text", "email", "tel", "number", "date", "url", "textarea", "select", "radio", "checkbox", "checkboxes", "rating", "scale", "smiley"] as const;
export type FieldType = (typeof FIELD_TYPES)[number];
export const FIELD_TYPE_LABEL: Record<FieldType, string> = {
  text: "Short text", email: "Email", tel: "Phone", number: "Number", date: "Date", url: "Web address",
  textarea: "Long text", select: "Dropdown", radio: "Choose one", checkbox: "Single tick box", checkboxes: "Choose several",
  rating: "Star rating", scale: "Opinion scale (0–10)", smiley: "Satisfaction",
};
/** Customer satisfaction blocks. Answers are stored as plain text: a number for rating and scale, a word for smiley. */
export const SCORE_TYPES = new Set<FieldType>(["rating", "scale", "smiley"]);
export const SMILEYS = ["Very unhappy", "Unhappy", "Neutral", "Happy", "Very happy"] as const;
export const SMILEY_FACES = ["😞", "🙁", "😐", "🙂", "😄"] as const;
export interface ScaleSpec { min: number; max: number; low?: string; high?: string }
/** Defaults: 5 stars; a 0–10 scale (the NPS question). */
export function scaleOf(f: Pick<FormField, "type" | "scale">): ScaleSpec {
  if (f.type === "rating") return { min: 1, max: f.scale?.max ?? 5 };
  if (f.type === "smiley") return { min: 1, max: 5 };
  return { min: f.scale?.min ?? 0, max: f.scale?.max ?? 10, low: f.scale?.low ?? "Not likely", high: f.scale?.high ?? "Very likely" };
}
/** The ordered answers a score block offers. */
export function scoreChoices(f: Pick<FormField, "type" | "scale">): string[] {
  if (f.type === "smiley") return [...SMILEYS];
  const { min, max } = scaleOf(f);
  return Array.from({ length: max - min + 1 }, (_, i) => String(min + i));
}
export const HAS_OPTIONS = new Set<FieldType>(["select", "radio", "checkboxes"]);

export const MAX_FORM_FIELDS = 30;
export const MAX_OPTIONS = 50;
const RESERVED = new Set(["access_key", "botcheck", "cf-turnstile-response", "redirect"]);

export const CONDITION_OPS = ["equals", "not_equals", "contains", "is_filled", "gte", "lte"] as const;
/** Rules that compare numbers: "is at least" and "is at most". Smiley answers compare by position, Very unhappy = 1. */
export const NUMERIC_OPS = new Set<ConditionOp>(["gte", "lte"]);
export function answerNumber(v: string): number { const i = (SMILEYS as readonly string[]).indexOf(v); return i > -1 ? i + 1 : v.trim() === "" ? NaN : Number(v); }
export type ConditionOp = (typeof CONDITION_OPS)[number];
/** Show a field only when an earlier field's answer matches. Works in the script embed and hosted page, not in pasted HTML. */
export interface Condition { field: string; op: ConditionOp; value?: string }

export interface FormField { name: string; label: string; type: FieldType; required: boolean; options?: string[]; placeholder?: string; showIf?: Condition; scale?: Partial<ScaleSpec> }

export const DEFAULT_FIELDS: FormField[] = [
  { name: "name", label: "Name", type: "text", required: true, placeholder: "Name" },
  { name: "email", label: "Email", type: "email", required: true, placeholder: "Email" },
  { name: "message", label: "Message", type: "textarea", required: false, placeholder: "Message" },
];

export const slugName = (s: string) => s.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "_").replace(/^_+|_+$/g, "").slice(0, 40);

/** Validates untrusted JSON from the builder. Names stay stable once set so old submissions keep their columns. */
export function sanitizeFields(input: unknown): { ok: true; fields: FormField[] } | { ok: false; error: string } {
  if (!Array.isArray(input)) return { ok: false, error: "Fields are invalid." };
  if (input.length === 0) return { ok: false, error: "Add at least one field." };
  if (input.length > MAX_FORM_FIELDS) return { ok: false, error: `A form can have up to ${MAX_FORM_FIELDS} fields.` };
  const used = new Set<string>();
  const out: FormField[] = [];
  for (const raw of input) {
    const f = (raw ?? {}) as Record<string, unknown>;
    const label = typeof f.label === "string" ? f.label.trim().slice(0, 120) : "";
    if (!label) return { ok: false, error: "Every field needs a label." };
    const type = f.type as FieldType;
    if (!FIELD_TYPES.includes(type)) return { ok: false, error: `“${label}” has an unknown type.` };
    let name = typeof f.name === "string" && /^[a-z0-9_]{1,40}$/.test(f.name) ? f.name : slugName(label) || "field";
    if (RESERVED.has(name)) name = `${name}_field`;
    let n = name, i = 2;
    while (used.has(n)) n = `${name}_${i++}`;
    const before = new Set(used);
    used.add(n);
    const field: FormField = { name: n, label, type, required: type === "checkboxes" ? false : f.required === true };
    // A rule may only look at fields above it, so rules can never loop. An invalid rule is dropped, not an error.
    const c = (f.showIf ?? null) as Record<string, unknown> | null;
    if (c && typeof c.field === "string" && before.has(c.field) && CONDITION_OPS.includes(c.op as ConditionOp)) {
      const value = typeof c.value === "string" ? c.value.trim().slice(0, 120) : "";
      const numericOk = !NUMERIC_OPS.has(c.op as ConditionOp) || Number.isFinite(answerNumber(value));
      if (numericOk && (c.op === "is_filled" || value)) field.showIf = c.op === "is_filled" ? { field: c.field, op: "is_filled" } : { field: c.field, op: c.op as ConditionOp, value };
    }
    if (HAS_OPTIONS.has(type)) {
      // Commas would be ambiguous once several ticked values are joined into one cell.
      const opts = [...new Set((Array.isArray(f.options) ? f.options : []).map((o) => String(o).replace(/,/g, " ").replace(/\s+/g, " ").trim().slice(0, 120)).filter(Boolean))];
      if (opts.length < 2) return { ok: false, error: `“${label}” needs at least two options.` };
      if (opts.length > MAX_OPTIONS) return { ok: false, error: `“${label}” can have up to ${MAX_OPTIONS} options.` };
      field.options = opts;
    }
    if (type === "rating" || type === "scale") {
      const s = (f.scale ?? {}) as Record<string, unknown>;
      const int = (v: unknown, lo: number, hi: number, d: number) => (Number.isInteger(v) && (v as number) >= lo && (v as number) <= hi ? (v as number) : d);
      const txt = (v: unknown) => (typeof v === "string" ? v.trim().slice(0, 40) : "");
      if (type === "rating") field.scale = { max: int(s.max, 3, 10, 5) };
      else {
        const min = int(s.min, 0, 1, 0), max = int(s.max, 5, 10, 10);
        field.scale = { min, max, low: txt(s.low) || "Not likely", high: txt(s.high) || "Very likely" };
      }
    }
    if (typeof f.placeholder === "string" && f.placeholder.trim() && !HAS_OPTIONS.has(type) && !SCORE_TYPES.has(type) && type !== "checkbox") field.placeholder = f.placeholder.trim().slice(0, 120);
    out.push(field);
  }
  return { ok: true, fields: out };
}

/** Reads stored settings defensively. Anything invalid falls back to the default form. */
export function fieldsFromSettings(settings: unknown): FormField[] {
  const raw = (settings as { fields?: unknown } | null)?.fields;
  if (!raw) return DEFAULT_FIELDS;
  const r = sanitizeFields(raw);
  return r.ok ? r.fields : DEFAULT_FIELDS;
}

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/** The HTML a site owner pastes. Plain markup, no JavaScript, styled by their own CSS. */
export function buildHtml(fields: FormField[], key: string, api: string): string {
  const req = (f: FormField) => (f.required ? " required" : "");
  const ph = (f: FormField) => ` placeholder="${esc(f.placeholder || f.label)}"`;
  const rows = fields.map((f) => {
    const id = `fp-${f.name}`, n = esc(f.name), l = esc(f.label);
    switch (f.type) {
      case "textarea": return `  <label for="${id}">${l}</label>\n  <textarea id="${id}" name="${n}"${ph(f)}${req(f)}></textarea>`;
      case "select": return `  <label for="${id}">${l}</label>\n  <select id="${id}" name="${n}"${req(f)}>\n    <option value="">Choose</option>\n${f.options!.map((o) => `    <option>${esc(o)}</option>`).join("\n")}\n  </select>`;
      case "radio": return `  <fieldset>\n    <legend>${l}</legend>\n${f.options!.map((o, i) => `    <label><input type="radio" name="${n}" value="${esc(o)}"${i === 0 ? req(f) : ""}> ${esc(o)}</label>`).join("\n")}\n  </fieldset>`;
      case "checkboxes": return `  <fieldset>\n    <legend>${l}</legend>\n${f.options!.map((o) => `    <label><input type="checkbox" name="${n}" value="${esc(o)}"> ${esc(o)}</label>`).join("\n")}\n  </fieldset>`;
      case "checkbox": return `  <label><input type="checkbox" name="${n}" value="Yes"${req(f)}> ${l}</label>`;
      case "rating": case "scale": case "smiley": {
        const s = scaleOf(f), choices = scoreChoices(f);
        const hint = f.type === "scale" ? `\n    <small>${esc(String(s.min))} = ${esc(s.low!)}, ${esc(String(s.max))} = ${esc(s.high!)}</small>` : "";
        const show = (c: string, i: number) => (f.type === "smiley" ? `${SMILEY_FACES[i]} ${c}` : f.type === "rating" ? `${c} ★` : c);
        return `  <fieldset>\n    <legend>${l}</legend>${hint}\n${choices.map((c, i) => `    <label><input type="radio" name="${n}" value="${esc(c)}"${i === 0 ? req(f) : ""}> ${esc(show(c, i))}</label>`).join("\n")}\n  </fieldset>`;
      }
      default: return `  <label for="${id}">${l}</label>\n  <input id="${id}" type="${f.type}" name="${n}"${ph(f)}${req(f)}>`;
    }
  });
  return `<form action="${api}/submit" method="POST">
  <input type="hidden" name="access_key" value="${key}">
  <input type="checkbox" name="botcheck" style="display:none" tabindex="-1" autocomplete="off">

${rows.join("\n\n")}

  <button type="submit">Send</button>
</form>`;
}

/** How an answer reads in the inbox: "4 of 5 ★", "9 of 10", "🙂 Happy". Exports keep the raw value. */
export function displayValue(f: FormField | undefined, v: string): string {
  if (!f || !v) return v;
  if (f.type === "rating") return `${v} of ${scaleOf(f).max} ★`;
  if (f.type === "scale") return `${v} of ${scaleOf(f).max}`;
  if (f.type === "smiley") { const i = (SMILEYS as readonly string[]).indexOf(v); return i > -1 ? `${SMILEY_FACES[i]} ${v}` : v; }
  return v;
}

/** Field values in the owner's order, with labels. Unknown keys (sent through the API) follow. */
export function orderedEntries(values: Record<string, string>, defs: FormField[]): { key: string; label: string; value: string }[] {
  const known = new Set(defs.map((d) => d.name));
  return [
    ...defs.filter((d) => d.name in values).map((d) => ({ key: d.name, label: d.label, value: values[d.name]! })),
    ...Object.entries(values).filter(([k]) => !known.has(k)).map(([k, v]) => ({ key: k, label: k, value: v })),
  ];
}

/** Realistic values for each field, used by the test button and the fetch snippet. */
export function sampleSubmission(fields: FormField[], email: string): Record<string, string | string[]> {
  const out: Record<string, string | string[]> = {};
  for (const f of fields) {
    out[f.name] = ({
      text: f.name === "name" ? "Jordan Ellis" : "Sample text", email, tel: "+1 415 555 0132", number: "42", date: "2026-12-10", url: "https://example.com",
      textarea: "Need a quote for a 12-page site, launch in March", select: f.options?.[0] ?? "", radio: f.options?.[0] ?? "", checkbox: "Yes",
      checkboxes: f.options?.slice(0, 2) ?? [],
      rating: String(scaleOf(f).max - 1), scale: String(scaleOf(f).max - 1), smiley: "Happy",
    } as Record<string, string | string[]>)[f.type]!;
  }
  return out;
}

// ---------------------------------------------------------------------------------------------
// Look and page copy. Hosted link and script embed both read this.

export const FONTS = ["inherit", "sans", "serif", "mono", "chunky"] as const;
export type FontChoice = (typeof FONTS)[number];
export const RADII = [0, 8, 16] as const;

export const WALL_KINDS = ["solid", "linear", "radial", "mesh", "aurora", "flow"] as const;
export type WallKind = (typeof WALL_KINDS)[number];
export const WALL_LABEL: Record<WallKind, string> = { solid: "Solid", linear: "Gradient", radial: "Glow", mesh: "Mesh", aurora: "Aurora", flow: "Flow (moves)" };
/** The page behind a hosted form: up to four colours mixed in one of several styles. */
export interface Wall { kind: WallKind; colors: string[]; angle: number; grain: boolean }
/** The form card itself. Glass shows the wallpaper through a frosted pane. */
export interface Glass { on: boolean; blur: number; opacity: number }

export interface FormDesign {
  theme: { accent: string; bg: string; radius: number; font: FontChoice; logoUrl: string; wall: Wall; glass: Glass; bold: boolean };
  page: { title: string; description: string; thanks: string };
  hidden: string[]; // URL parameters to capture with each submission, e.g. utm_source
}

export const DEFAULT_DESIGN: FormDesign = {
  theme: { accent: "#1b1a17", bg: "#f6f5f2", radius: 8, font: "inherit", logoUrl: "", wall: { kind: "solid", colors: ["#fde68a", "#fca5a5", "#c4b5fd"], angle: 135, grain: false }, glass: { on: false, blur: 18, opacity: 65 }, bold: false },
  page: { title: "", description: "", thanks: "" },
  hidden: [],
};
/** A preset sets the page background, and the bold ones also set the accent, font and outlined card. */
export interface WallPreset { name: string; wall: Wall; glass: boolean; accent?: string; font?: FontChoice; bold?: boolean }
const pop = (name: string, bg: string, accent: string): WallPreset => ({ name, wall: { kind: "solid", colors: [bg, bg, bg], angle: 0, grain: false }, glass: false, accent, font: "chunky", bold: true });
export const BOLD_PRESETS: WallPreset[] = [
  pop("Orange pop", "#ff5b14", "#17150f"),
  pop("Hot pink", "#ff4fa3", "#17150f"),
  pop("Electric", "#2f6bff", "#ffd23f"),
  pop("Sunshine", "#ffd23f", "#ff5b14"),
  pop("Mint pop", "#2fd598", "#17150f"),
  pop("Grape", "#8b5cf6", "#ffd23f"),
];
export const WALL_PRESETS: WallPreset[] = [
  { name: "Peach", wall: { kind: "linear", colors: ["#ffecd2", "#fcb69f", "#ff9a9e"], angle: 135, grain: false }, glass: false },
  { name: "Lagoon", wall: { kind: "mesh", colors: ["#e0f7fa", "#67e8f9", "#a5b4fc", "#f0abfc"], angle: 20, grain: true }, glass: true },
  { name: "Aurora", wall: { kind: "aurora", colors: ["#0b1020", "#22d3ee", "#a78bfa", "#34d399"], angle: 0, grain: true }, glass: true },
  { name: "Dusk", wall: { kind: "flow", colors: ["#312e81", "#7c3aed", "#db2777", "#f59e0b"], angle: 120, grain: false }, glass: true },
  { name: "Mint", wall: { kind: "radial", colors: ["#ecfdf5", "#6ee7b7", "#a7f3d0"], angle: 0, grain: false }, glass: false },
  { name: "Candy", wall: { kind: "mesh", colors: ["#fff1f2", "#fbcfe8", "#c4b5fd", "#bae6fd"], angle: 60, grain: false }, glass: true },
  { name: "Ink", wall: { kind: "linear", colors: ["#0f172a", "#1e293b", "#334155"], angle: 160, grain: true }, glass: true },
  { name: "Paper", wall: { kind: "solid", colors: ["#f6f5f2", "#e7e5e4", "#d6d3d1"], angle: 0, grain: false }, glass: false },
];

const GRAIN = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.8' numOctaves='2' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='.08'/%3E%3C/svg%3E")`;

/** Pure CSS for a design, built only from validated hex colours and numbers, so it is safe to hand to a style property. */
export function themeCss(theme: FormDesign["theme"]): { wall: string; size: string; animate: boolean; card: string } {
  const { wall, glass } = theme, c = wall.colors, a = wall.angle;
  const at = (i: number) => { const r = ((a + i * 90) * Math.PI) / 180; return `${Math.round(50 + 42 * Math.cos(r))}% ${Math.round(50 + 42 * Math.sin(r))}%`; };
  let layers: string; let size = "auto"; let animate = false;
  switch (wall.kind) {
    case "linear": layers = `linear-gradient(${a}deg, ${c.join(", ")})`; break;
    case "radial": layers = `radial-gradient(circle at 50% 28%, ${c.join(", ")})`; break;
    case "mesh": layers = [...c.slice(1).map((col, i) => `radial-gradient(at ${at(i)}, ${col} 0px, transparent 58%)`), c[0]].join(", "); break;
    case "aurora": layers = [...c.slice(1).map((col, i) => `radial-gradient(ellipse 70% 50% at ${at(i)}, ${col}cc 0px, transparent 70%)`), c[0]].join(", "); break;
    case "flow": layers = `linear-gradient(${a}deg, ${[...c, c[0]].join(", ")})`; size = "300% 300%"; animate = true; break;
    default: layers = theme.bg;
  }
  const withGrain = wall.grain && wall.kind !== "solid" ? `${GRAIN}, ${layers}` : layers;
  const g = glass;
  const glassCss = g.on
    ? `background:rgba(255,255,255,${g.opacity / 100});backdrop-filter:blur(${g.blur}px) saturate(160%);-webkit-backdrop-filter:blur(${g.blur}px) saturate(160%);border:1px solid rgba(255,255,255,.55);box-shadow:0 8px 40px rgba(0,0,0,.12)`
    : "";
  // Bold: a thick ink outline and a solid offset shadow, as on the Fillin website. Works with or without glass.
  const card = theme.bold ? [glassCss, "border:2.5px solid #17150f;box-shadow:8px 8px 0 #17150f"].filter(Boolean).join(";") : glassCss;
  return { wall: withGrain, size: wall.grain && wall.kind !== "solid" ? `auto, ${size}` : size, animate, card };
}

export const HIDDEN_SUGGESTIONS = ["utm_source", "utm_medium", "utm_campaign", "ref"];
const HEX = /^#[0-9a-fA-F]{6}$/;
const str = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");

const clamp = (v: unknown, lo: number, hi: number, fallback: number) => (typeof v === "number" && Number.isFinite(v) ? Math.min(hi, Math.max(lo, Math.round(v))) : fallback);
function sanitizeWall(input: unknown, fallback: Wall): Wall {
  const w = (input ?? {}) as { kind?: unknown; colors?: unknown; angle?: unknown; grain?: unknown };
  const colors = (Array.isArray(w.colors) ? w.colors : []).filter((x): x is string => typeof x === "string" && HEX.test(x)).map((x) => x.toLowerCase()).slice(0, 4);
  if (colors.length === 0) colors.push(...fallback.colors);
  while (colors.length < 2) colors.push(fallback.colors[colors.length] ?? "#ffffff");
  return { kind: WALL_KINDS.includes(w.kind as WallKind) ? (w.kind as WallKind) : fallback.kind, colors, angle: clamp(w.angle, 0, 360, fallback.angle), grain: w.grain === true };
}
function sanitizeGlass(input: unknown): Glass {
  const g = (input ?? {}) as { on?: unknown; blur?: unknown; opacity?: unknown };
  return { on: g.on === true, blur: clamp(g.blur, 0, 40, 18), opacity: clamp(g.opacity, 40, 95, 65) };
}

/** Untrusted input from the builder. Anything invalid falls back to the default for that one setting. */
export function sanitizeDesign(input: unknown, fieldNames: string[] = []): FormDesign {
  const i = (input ?? {}) as { theme?: Record<string, unknown>; page?: Record<string, unknown>; hidden?: unknown };
  const t = i.theme ?? {}, p = i.page ?? {}, d = DEFAULT_DESIGN;
  const logo = str(t.logoUrl, 500);
  let logoUrl = "";
  try { if (logo && new URL(logo).protocol === "https:") logoUrl = logo; } catch { /* ignore */ }
  const taken = new Set([...fieldNames, "access_key", "botcheck", "cf-turnstile-response", "redirect"]);
  const hidden = [...new Set((Array.isArray(i.hidden) ? i.hidden : []).map((h) => str(h, 40)).filter((h) => /^[a-zA-Z][\w.-]{0,39}$/.test(h) && !taken.has(h)))].slice(0, 10);
  return {
    theme: {
      accent: typeof t.accent === "string" && HEX.test(t.accent) ? t.accent.toLowerCase() : d.theme.accent,
      bg: typeof t.bg === "string" && HEX.test(t.bg) ? t.bg.toLowerCase() : d.theme.bg,
      radius: RADII.includes(t.radius as never) ? (t.radius as number) : d.theme.radius,
      font: FONTS.includes(t.font as FontChoice) ? (t.font as FontChoice) : d.theme.font,
      logoUrl,
      wall: sanitizeWall(t.wall, d.theme.wall),
      glass: sanitizeGlass(t.glass),
      bold: t.bold === true,
    },
    page: { title: str(p.title, 120), description: str(p.description, 500), thanks: str(p.thanks, 300) },
    hidden,
  };
}

export function designFromSettings(settings: unknown): FormDesign {
  const raw = settings as { fields?: unknown; design?: unknown } | null;
  const names = Array.isArray(raw?.fields) ? (raw!.fields as { name?: string }[]).map((f) => String(f?.name ?? "")) : [];
  return sanitizeDesign(raw?.design, names);
}

/** A form's owner can pause AI scoring. Leads are still saved and emailed, just without a label, and they don't use the monthly scoring allowance. */
export const scoringPausedFromSettings = (settings: unknown): boolean => (settings as { scoringPaused?: unknown } | null)?.scoringPaused === true;

/** The two email alerts a form's owner can switch on or off separately: one email per lead, and one summary a day. */
export interface AlertPrefs { instant: boolean; daily: boolean }
export const alertPrefsFromSettings = (settings: unknown): AlertPrefs => {
  const s = settings as { alertInstant?: unknown; alertDaily?: unknown; leadEmails?: unknown } | null;
  if (typeof s?.alertInstant === "boolean" || typeof s?.alertDaily === "boolean") return { instant: s.alertInstant !== false, daily: s.alertDaily === true };
  // Forms saved before there were two switches stored one choice.
  return s?.leadEmails === "daily" ? { instant: false, daily: true } : { instant: true, daily: false };
};
/** What really happens on a plan. If the daily summary was the only alert on and the plan no longer has it, per-lead emails carry on so nothing goes silent by accident. */
export const effectiveAlerts = (p: AlertPrefs, dailyAllowed: boolean): AlertPrefs => ({ daily: p.daily && dailyAllowed, instant: p.instant || (p.daily && !dailyAllowed) });
