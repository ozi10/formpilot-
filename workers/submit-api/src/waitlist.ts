import { emailSchema, reportError, waitlistPlanSchema } from "@formpilot/shared";
import * as r from "./respond";
import { readCapped } from "./spam";

export interface WaitlistDeps {
  rateLimit(key: string, limit: number, windowSec: number): Promise<boolean>;
  /** Must be idempotent: a repeat email is a no-op, never an error. */
  addToWaitlist(email: string, plan: "free" | "pro" | "business" | null): Promise<void>;
}

const MAX_BODY = 2_000;
const PER_MIN = 5;

export async function handleWaitlist(req: Request, deps: WaitlistDeps): Promise<Response> {
  try {
    if (req.method === "OPTIONS") return r.preflight();
    if (req.method !== "POST") return r.json(405, { success: false, error: "method_not_allowed" });

    const text = await readCapped(req, MAX_BODY);
    if (text === null) return r.tooLarge();

    const ip = req.headers.get("cf-connecting-ip") ?? "unknown";
    if (!(await deps.rateLimit(`waitlist:${ip}`, PER_MIN, 60))) return r.tooMany();

    let body: unknown;
    try { body = JSON.parse(text); } catch { return r.badRequest(); }
    if (body === null || typeof body !== "object" || Array.isArray(body)) return r.badRequest();
    const b = body as Record<string, unknown>;

    const email = emailSchema.safeParse(b["email"]);
    if (!email.success) return r.badRequest();

    // Hidden "company" field: humans leave it empty. Bots get a success-looking reply and nothing is stored.
    if (typeof b["company"] === "string" && b["company"] !== "") return r.success();

    const plan = waitlistPlanSchema.safeParse(b["plan"]);
    await deps.addToWaitlist(email.data, plan.success ? plan.data : null);
    return r.success();
  } catch (err) {
    console.error("waitlist failed", err instanceof Error ? err.name : "unknown");
    reportError("waitlist", err);
    return r.serverError();
  }
}
