import { z } from "zod";

export const MAX_BODY_BYTES = 100_000;
export const MAX_FIELDS = 50;
export const MAX_VALUE_CHARS = 5_000;
const MAX_REDIRECT_CHARS = 2_048;
const MAX_LIST = 50;

export const accessKeySchema = z.string().regex(/^[A-Za-z0-9_-]{16,64}$/);

const RESERVED = new Set(["access_key", "botcheck", "cf-turnstile-response", "redirect"]);

export type ParsedSubmission = {
  ok: true;
  accessKey: string;
  fields: Record<string, string>;
  honeypot: string | null;
  turnstileToken: string | null;
  redirect: string | null;
};
export type ParseResult = ParsedSubmission | { ok: false; error: "bad_request" | "too_large" };

const bad = { ok: false, error: "bad_request" } as const;
const big = { ok: false, error: "too_large" } as const;

/** Nothing in `raw` is trusted until this returns ok. */
export function parseSubmission(raw: Record<string, unknown>): ParseResult {
  if (raw === null || typeof raw !== "object" || Array.isArray(raw)) return bad;

  const entries = Object.entries(raw);
  // A value is a string, or a list of strings for ticked boxes. Objects, numbers and null are rejected, not coerced.
  // Lists are joined with ", " so every stored value stays a string.
  const strings: [string, string][] = [];
  for (const [k, v] of entries) {
    if (typeof v === "string") strings.push([k, v]);
    else if (Array.isArray(v) && !RESERVED.has(k) && v.length <= MAX_LIST && v.every((x) => typeof x === "string")) strings.push([k, v.join(", ")]);
    else return bad;
  }
  const joined = Object.fromEntries(strings);

  const key = accessKeySchema.safeParse(joined["access_key"]);
  if (!key.success) return bad;

  const fieldEntries = strings.filter(([k]) => !RESERVED.has(k));
  if (fieldEntries.length > MAX_FIELDS) return big;
  if (strings.some(([, v]) => v.length > MAX_VALUE_CHARS)) return big;

  const reserved = (k: string) => {
    const v = joined[k];
    return typeof v === "string" && v !== "" ? v : null;
  };

  return {
    ok: true,
    accessKey: key.data,
    // fromEntries defines own properties, so a "__proto__" key stays plain data.
    fields: Object.fromEntries(fieldEntries),
    honeypot: reserved("botcheck"),
    turnstileToken: reserved("cf-turnstile-response"),
    redirect: reserved("redirect"),
  };
}

/** https only, no credentials, bounded length. */
export function isSafeRedirect(u: string): boolean {
  if (typeof u !== "string" || u.length > MAX_REDIRECT_CHARS) return false;
  try {
    const url = new URL(u);
    return url.protocol === "https:" && url.username === "" && url.password === "";
  } catch {
    return false;
  }
}

/** Trimmed, lowercased, RFC-ish email with the 254-char SMTP limit. */
export const emailSchema = z.string().trim().toLowerCase().max(254).email();
export const waitlistPlanSchema = z.enum(["free", "pro", "business"]);
