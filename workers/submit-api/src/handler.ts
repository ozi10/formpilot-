import { MAX_BODY_BYTES, isSafeRedirect, parseSubmission, reportError, type FormDesign, type FormField, type PlanId } from "@formpilot/shared";
import * as r from "./respond";
import { fieldsHash, readCapped } from "./spam";

export interface FormRecord {
  id: string;
  workspaceId: string;
  plan: PlanId;
  destinationVerified: boolean;
  disabled: boolean;
  redirectUrl: string | null;
  turnstileRequired: boolean;
  fields: FormField[];
  design: FormDesign;
}

export interface Deps {
  findForm(accessKey: string): Promise<FormRecord | null>;
  saveSubmission(s: { formId: string; workspaceId: string; fields: Record<string, string>; fieldsHash: string; status: "received" | "spam"; ipHash: string }): Promise<{ id: string }>;
  incrementUsage(workspaceId: string, metric: "submissions"): Promise<void>;
  isDuplicate(formId: string, fieldsHash: string): Promise<boolean>;
  verifyTurnstile(token: string | null, ip: string): Promise<boolean>;
  rateLimit(key: string, limit: number, windowSec: number): Promise<boolean>; // true = allowed
  enqueue(msg: { submissionId: string; formId: string; notify: boolean }): Promise<void>;
  hashIp(ip: string): Promise<string>;
}

const SUBMIT_LIMIT_PER_MIN = 10;

/**
 * Ordered pipeline: method, size, rate limit, parse, form lookup, honeypot,
 * turnstile, duplicate, save, usage, enqueue, respond.
 *
 * Quota is deliberately not checked here. Submissions are never blocked by plan
 * limits ("never lose a lead"); the queue consumer decides whether to skip AI scoring.
 */
export async function handleSubmit(req: Request, deps: Deps): Promise<Response> {
  try {
    return await run(req, deps);
  } catch (err) {
    console.error("submit failed", err instanceof Error ? err.name : "unknown");
    reportError("submit", err);
    return r.serverError();
  }
}

async function run(req: Request, deps: Deps): Promise<Response> {
  const url = new URL(req.url);
  if (url.pathname !== "/submit") return r.notFound();
  if (req.method === "OPTIONS") return r.preflight();
  if (req.method !== "POST") return r.json(405, { success: false, error: "method_not_allowed" });

  const text = await readCapped(req, MAX_BODY_BYTES);
  if (text === null) return r.tooLarge();

  const ip = req.headers.get("cf-connecting-ip") ?? "unknown";
  if (!(await deps.rateLimit(`submit:${ip}`, SUBMIT_LIMIT_PER_MIN, 60))) return r.tooMany();

  const isJson = (req.headers.get("content-type") ?? "").toLowerCase().includes("application/json");
  let raw: Record<string, unknown>;
  if (isJson) {
    try {
      const parsed: unknown = JSON.parse(text);
      if (parsed === null || typeof parsed !== "object" || Array.isArray(parsed)) return r.badRequest();
      raw = parsed as Record<string, unknown>;
    } catch {
      return r.badRequest();
    }
  } else {
    // Ticked boxes with one name arrive as repeated keys. Keep every value instead of the last.
    raw = Object.create(null) as Record<string, unknown>; // no prototype, so a key like "constructor" is plain data
    for (const [k, v] of new URLSearchParams(text)) {
      const prev = raw[k];
      raw[k] = prev === undefined ? v : Array.isArray(prev) ? [...prev, v] : [prev, v];
    }
  }

  const sub = parseSubmission(raw);
  if (!sub.ok) return sub.error === "too_large" ? r.tooLarge() : r.badRequest();

  const form = await deps.findForm(sub.accessKey);
  if (!form || form.disabled) return r.notFound();

  const respond = () => {
    // Redirect only for browser form posts. The owner's configured URL wins over the visitor-supplied one.
    if (!isJson) {
      const target = [form.redirectUrl, sub.redirect].find((u): u is string => !!u && isSafeRedirect(u));
      if (target) return r.redirect(target);
      // A browser navigating straight to us gets a page, not raw JSON. fetch() callers send Accept: application/json or */*.
      if ((req.headers.get("accept") ?? "").includes("text/html")) return r.thanksPage();
    }
    return r.success();
  };

  const hash = await fieldsHash(sub.fields);
  const ipHash = await deps.hashIp(ip);

  if (sub.honeypot) {
    // Looks like success to the bot. Kept for review, never scored, never emailed.
    await deps.saveSubmission({ formId: form.id, workspaceId: form.workspaceId, fields: sub.fields, fieldsHash: hash, status: "spam", ipHash });
    return respond();
  }

  if (form.turnstileRequired && !(await deps.verifyTurnstile(sub.turnstileToken, ip))) return r.badRequest();

  if (await deps.isDuplicate(form.id, hash)) return respond();

  // Save first. Everything after this is best effort: the lead is already safe.
  const { id } = await deps.saveSubmission({ formId: form.id, workspaceId: form.workspaceId, fields: sub.fields, fieldsHash: hash, status: "received", ipHash });

  try { await deps.incrementUsage(form.workspaceId, "submissions"); } catch (e) { console.error("usage increment failed"); reportError("usage-increment", e); }
  try { await deps.enqueue({ submissionId: id, formId: form.id, notify: form.destinationVerified }); } catch (e) { reportError("enqueue", e); console.error("enqueue failed"); }

  return respond();
}
