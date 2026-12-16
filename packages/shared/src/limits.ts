export type PlanId = "free" | "pro" | "business";
export type Metric = "submissions" | "aiScores" | "whatsapp";
export type Usage = Record<Metric, number>;

export interface Plan {
  /** Monthly price in Indian rupees. Other currencies on the website are approximate conversions of this. */
  priceInr: number;
  /** null means unlimited. Saving a lead costs almost nothing, so submissions are never capped; AI scoring is the real limit. */
  limits: Record<Metric, number | null>;
  /** Free forms carry a small "Powered by Fillinn" link. Paid plans remove it. */
  branding: boolean;
  recipients: number;
  historyDays: number | null;
  /** Leads a month that are scored with the owner's own criteria. null means no separate limit: only the monthly AI allowance applies. */
  criteriaScores: number | null;
  /** One summary email a day instead of an email for every lead. */
  dailySummary: boolean;
}

export const PLANS: Record<PlanId, Plan> = {
  free: { priceInr: 0, limits: { submissions: null, aiScores: 50, whatsapp: 0 }, branding: true, recipients: 1, historyDays: 30, criteriaScores: 5, dailySummary: false },
  pro: { priceInr: 399, limits: { submissions: null, aiScores: 2000, whatsapp: 200 }, branding: false, recipients: 5, historyDays: 365, criteriaScores: null, dailySummary: true },
  business: { priceInr: 1499, limits: { submissions: null, aiScores: 10000, whatsapp: 1000 }, branding: false, recipients: 10, historyDays: null, criteriaScores: null, dailySummary: true },
};

export type Decision = { allowed: boolean; remaining: number | null; warning: null | "80%" | "100%" }; // remaining: null = unlimited

/** "Would one more fit?" Integer math only. */
export function checkLimit(plan: PlanId, metric: Metric, usage: Usage): Decision {
  const limit = PLANS[plan].limits[metric];
  const used = usage[metric];
  if (limit === null) return { allowed: true, remaining: null, warning: null };
  const remaining = Math.max(0, limit - used);
  if (limit === 0) return { allowed: false, remaining: 0, warning: null };
  const warning = used >= limit ? "100%" : used * 100 >= limit * 80 ? "80%" : null;
  return { allowed: used < limit, remaining, warning };
}

/** Never lose a lead: only AI scoring (and chat alerts) pauses over quota. */
export function enforcement(plan: PlanId, metric: Metric, usage: Usage): "proceed" | "skip-ai-only" | "proceed-warn" {
  if (metric === "submissions") return "proceed";
  const d = checkLimit(plan, metric, usage);
  if (!d.allowed) return "skip-ai-only";
  return d.warning ? "proceed-warn" : "proceed";
}

export function softFormCap(plan: PlanId): number | null {
  return plan === "free" ? 50 : null;
}

/** Most AI scores one form gets in 24 hours. Stops a flood on one form from using the whole workspace's monthly allowance. Leads past it are still saved and emailed. */
export const FORM_DAILY_AI_CAP = 300;
