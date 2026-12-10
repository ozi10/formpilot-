export type PlanId = "free" | "pro" | "business";
export type Metric = "submissions" | "aiScores" | "whatsapp";
export type Usage = Record<Metric, number>;

export interface Plan {
  priceInr: number;
  priceUsd: number;
  limits: Record<Metric, number>;
  recipients: number;
  historyDays: number | null;
  customCriteria: boolean;
}

export const PLANS: Record<PlanId, Plan> = {
  free: { priceInr: 0, priceUsd: 0, limits: { submissions: 250, aiScores: 50, whatsapp: 0 }, recipients: 1, historyDays: 30, customCriteria: false },
  pro: { priceInr: 499, priceUsd: 9, limits: { submissions: 5000, aiScores: 2000, whatsapp: 200 }, recipients: 5, historyDays: 365, customCriteria: true },
  business: { priceInr: 1299, priceUsd: 19, limits: { submissions: 25000, aiScores: 10000, whatsapp: 1000 }, recipients: 10, historyDays: null, customCriteria: true },
};

export type Decision = { allowed: boolean; remaining: number; warning: null | "80%" | "100%" };

/** "Would one more fit?" Integer math only. */
export function checkLimit(plan: PlanId, metric: Metric, usage: Usage): Decision {
  const limit = PLANS[plan].limits[metric];
  const used = usage[metric];
  const remaining = Math.max(0, limit - used);
  if (limit === 0) return { allowed: false, remaining: 0, warning: null };
  const warning = used >= limit ? "100%" : used * 100 >= limit * 80 ? "80%" : null;
  return { allowed: used < limit, remaining, warning };
}

/** Never lose a lead: only AI scoring (and WhatsApp) pauses over quota. */
export function enforcement(plan: PlanId, metric: Metric, usage: Usage): "proceed" | "skip-ai-only" | "proceed-warn" {
  if (metric === "submissions") return "proceed";
  const d = checkLimit(plan, metric, usage);
  if (!d.allowed) return "skip-ai-only";
  return d.warning ? "proceed-warn" : "proceed";
}

export function softFormCap(plan: PlanId): number | null {
  return plan === "free" ? 50 : null;
}
