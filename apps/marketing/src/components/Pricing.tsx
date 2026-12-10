import { useEffect, useRef, useState } from "react";
import { Check } from "lucide-react";
import { PLANS, type PlanId } from "@formpilot/shared";
import { Button } from "./Button";
import { PLAN_EVENT } from "./plan-event";
import { SIGNUP_URL } from "./app-url";

type Currency = "INR" | "USD";
type Billing = "monthly" | "yearly";

const n = (v: number) => v.toLocaleString("en-IN");

/** Tween a number toward its target so toggles feel physical. */
function useTween(target: number) {
  const [v, setV] = useState(target);
  const from = useRef(target);
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) { setV(target); from.current = target; return; }
    const start = performance.now(), a = from.current;
    let raf = 0;
    const tick = (t: number) => {
      const p = Math.min(1, (t - start) / 360), e = 1 - Math.pow(1 - p, 4);
      const cur = a + (target - a) * e;
      setV(cur); from.current = cur;
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target]);
  return v;
}

export function Segmented<T extends string>({ value, onChange, options, label }: { value: T; onChange: (v: T) => void; options: { v: T; t: string }[]; label: string }) {
  return (
    <div className="seg" role="group" aria-label={label} style={{ "--n": options.length, "--i": options.findIndex((o) => o.v === value) } as React.CSSProperties}>
      <span className="thumb" />
      {options.map((o) => <button key={o.v} aria-pressed={o.v === value} onClick={() => onChange(o.v)}>{o.t}</button>)}
    </div>
  );
}

const copy: Record<PlanId, { name: string; blurb: string; cta: string }> = {
  free: { name: "Free", blurb: "For a portfolio or a side project.", cta: "Start free" },
  pro: { name: "Pro", blurb: "For a business that lives on enquiries.", cta: "Join the waitlist" },
  business: { name: "Business", blurb: "For a team sharing one inbox.", cta: "Join the waitlist" },
};

function Price({ plan, cur, billing }: { plan: PlanId; cur: Currency; billing: Billing }) {
  const p = PLANS[plan];
  const base = cur === "INR" ? p.priceInr : p.priceUsd;
  const monthly = billing === "yearly" ? (base * 10) / 12 : base;
  const shown = useTween(monthly);
  const sym = cur === "INR" ? "₹" : "$";
  const text = cur === "INR" ? n(Math.round(shown)) : shown.toFixed(shown % 1 < 0.005 || shown % 1 > 0.995 ? 0 : 2);
  return (
    <div>
      <div className="flex items-baseline gap-1.5">
        <span className="text-[40px] font-medium leading-none tracking-[-0.03em] tnum">{sym}{text}</span>
        <span className="text-[14px] text-ink-3">{plan === "free" ? "forever" : "a month"}</span>
      </div>
      <p className="mt-2 h-5 text-[13px] text-ink-3">
        {plan !== "free" && billing === "yearly" ? `${sym}${cur === "INR" ? n(base * 10) : base * 10} billed yearly, 2 months free` : plan !== "free" ? "Billed monthly" : "No card needed"}
      </p>
    </div>
  );
}

export function Pricing() {
  const [cur, setCur] = useState<Currency>("INR");
  const [billing, setBilling] = useState<Billing>("yearly");

  const rows = (id: PlanId): [string, string, boolean?][] => {
    const p = PLANS[id];
    return [
      ["Forms", "Unlimited"],
      ["Submissions a month", n(p.limits.submissions)],
      ["AI-scored leads a month", n(p.limits.aiScores)],
      ["Scoring criteria", p.customCriteria ? "Custom per form" : "Basic"],
      ["Notification email", `${p.recipients} recipient${p.recipients > 1 ? "s" : ""}`],
      ["History", p.historyDays === null ? "Unlimited" : p.historyDays === 365 ? "1 year" : `${p.historyDays} days`],
    ];
  };
  const extras: Record<PlanId, string[]> = {
    free: ["Spam filter with review folder"],
    pro: ["Spam filter with review folder", "Webhooks and Google Sheets (soon)", "WhatsApp alerts for warm leads, 200 a month (soon)"],
    business: ["Everything in Pro", "Team seats and priority support (soon)", "WhatsApp alerts for warm leads, 1,000 a month (soon)"],
  };

  return (
    <section id="pricing" className="border-t border-line">
      <div className="mx-auto max-w-[1200px] px-6 py-24">
        <div data-group className="flex flex-col justify-between gap-8 md:flex-row md:items-end">
          <div>
            <h2 className="text-[32px] leading-[1.1] tracking-[-0.02em] md:text-[40px]">Priced by usage, never by forms</h2>
            <p className="mt-4 max-w-[34rem] text-[17px] leading-[27px] text-ink-2">Every plan has unlimited forms. Limits sit on submissions and scoring only.</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Segmented label="Billing" value={billing} onChange={setBilling} options={[{ v: "monthly", t: "Monthly" }, { v: "yearly", t: "Yearly" }]} />
            <Segmented label="Currency" value={cur} onChange={setCur} options={[{ v: "INR", t: "₹ INR" }, { v: "USD", t: "$ USD" }]} />
          </div>
        </div>

        <div data-group className="mt-12 grid gap-4 lg:grid-cols-3">
          {(["free", "pro", "business"] as PlanId[]).map((id) => {
            const featured = id === "pro";
            return (
              <div key={id} className={`flex flex-col rounded-2xl p-7 ${featured ? "border border-ink bg-card shadow-[0_8px_24px_rgb(27_26_23/0.08)]" : "border border-line bg-card"}`}>
                <div className="flex items-center justify-between">
                  <h3 className="text-[18px]">{copy[id].name}</h3>
                  {featured && <span className="text-[13px] text-warm">Most chosen for small teams</span>}
                </div>
                <p className="mt-1 text-[14px] text-ink-2">{copy[id].blurb}</p>
                <div className="mt-7"><Price plan={id} cur={cur} billing={billing} /></div>
                <div className="mt-6"><Button href={id === "free" ? SIGNUP_URL : "#early-access"} onClick={id === "free" ? undefined : () => window.dispatchEvent(new CustomEvent(PLAN_EVENT, { detail: id }))} variant={featured ? "warm" : "ghost"} arrow className="w-full justify-center">{copy[id].cta}</Button></div>
                <dl className="mt-7 divide-y divide-line border-t border-line text-[14px]">
                  {rows(id).map(([k, v]) => (
                    <div key={k} className="flex justify-between gap-4 py-2.5"><dt className="text-ink-2">{k}</dt><dd className="text-right font-medium tnum">{v}</dd></div>
                  ))}
                </dl>
                <ul className="mt-5 space-y-2.5 border-t border-line pt-5 text-[14px] text-ink-2">
                  {extras[id].map((e) => <li key={e} className="grid grid-cols-[16px_1fr] gap-2.5"><Check size={16} strokeWidth={1.5} className="mt-[3px] text-ink-3" />{e}</li>)}
                </ul>
              </div>
            );
          })}
        </div>

        <p className="mt-8 max-w-[44rem] text-[15px] leading-6 text-ink-2">
          <span className="font-medium text-ink">Over your limit, leads keep coming.</span> We still save and email every submission. Only AI scoring pauses, and we warn you at 80% and 100% of the quota.
        </p>
      </div>
    </section>
  );
}
