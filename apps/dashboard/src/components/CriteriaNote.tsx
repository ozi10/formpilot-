import { PLANS, type PlanId } from "@formpilot/shared";

/** Under the criteria box. On Free it says how many leads can use the owner's own rules this month, and offers the upgrade. */
export function CriteriaNote({ plan, used }: { plan: PlanId; used?: number }) {
  const cap = PLANS[plan].criteriaScores;
  if (cap === null) return null;
  return (
    <div className="mt-3 rounded-lg bg-raised px-3 py-3 text-[13px] text-ink-2">
      <p>
        On the Free plan your own rules are used for {cap} scored leads a month{used === undefined ? "" : <> (<strong className="font-medium text-ink">{Math.min(used, cap)} of {cap}</strong> used so far)</>}. After that, leads are scored with our standard rules: a real person, a clear need, not spam. Pro has no separate limit.
      </p>
      <a href="/account?tab=plan" className="mt-2 inline-block rounded-lg border-2 border-ink bg-card px-3 py-1.5 text-[13px] font-medium text-ink shadow-[2px_2px_0_var(--color-ink)]">Upgrade for unlimited custom scoring</a>
    </div>
  );
}
