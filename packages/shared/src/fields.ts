/** Custom form fields. Stored on forms.settings.fields. An empty list means the default Name, Email, Message form. */
export const FIELD_TYPES = ["text", "email", "tel", "number", "date", "url", "textarea", "select", "radio", "checkbox", "checkboxes"] as const;
export type FieldType = (typeof FIELD_TYPES)[number];
export const FIELD_TYPE_LABEL: Record<FieldType, string> = {
  text: "Short text", email: "Email", tel: "Phone", number: "Number", date: "Date", url: "Web address",
  textarea: "Long text", select: "Dropdown", radio: "Choose one", checkbox: "Single tick box", checkboxes: "Choose several",
};
export const HAS_OPTIONS = new Set<FieldType>(["select", "radio", "checkboxes"]);

export const MAX_FORM_FIELDS = 30;
export const MAX_OPTIONS = 50;
const RESERVED = new Set(["access_key", "botcheck", "cf-turnstile-response", "redirect"]);

export interface FormField { name: string; label: string; type: FieldType; required: boolean; options?: string[]; placeholder?: string }

export const DEFAULT_FIELDS: FormField[] = [
  { name: "name", label: "Name", type: "text", required: true, placeholder: "Name" },
  { name: "email", label: "Email", type: "email", required: true, placeholder: "Email" },
  { name: "message", label: "Message", type: "textarea", required: false, placeholder: "Message" },
];

const slug = (s: string) => s.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "_").replace(/^_+|_+$/g, "").slice(0, 40);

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
    let name = typeof f.name === "string" && /^[a-z0-9_]{1,40}$/.test(f.name) ? f.name : slug(label) || "field";
    if (RESERVED.has(name)) name = `${name}_field`;
    let n = name, i = 2;
    while (used.has(n)) n = `${name}_${i++}`;
    used.add(n);
    const field: FormField = { name: n, label, type, required: type === "checkboxes" ? false : f.required === true };
    if (HAS_OPTIONS.has(type)) {
      // Commas would be ambiguous once several ticked values are joined into one cell.
      const opts = [...new Set((Array.isArray(f.options) ? f.options : []).map((o) => String(o).replace(/,/g, " ").replace(/\s+/g, " ").trim().slice(0, 120)).filter(Boolean))];
      if (opts.length < 2) return { ok: false, error: `“${label}” needs at least two options.` };
      if (opts.length > MAX_OPTIONS) return { ok: false, error: `“${label}” can have up to ${MAX_OPTIONS} options.` };
      field.options = opts;
    }
    if (typeof f.placeholder === "string" && f.placeholder.trim() && !HAS_OPTIONS.has(type) && type !== "checkbox") field.placeholder = f.placeholder.trim().slice(0, 120);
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
      text: f.name === "name" ? "Priya Raman" : "Sample text", email, tel: "+91 98765 43210", number: "42", date: "2026-12-10", url: "https://example.com",
      textarea: "Need a quote for a 12-page site, launch in March", select: f.options?.[0] ?? "", radio: f.options?.[0] ?? "", checkbox: "Yes",
      checkboxes: f.options?.slice(0, 2) ?? [],
    } as Record<string, string | string[]>)[f.type]!;
  }
  return out;
}
