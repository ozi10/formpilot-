import { useEffect, useRef, useState } from "react";
import { Check } from "lucide-react";
import { PLANS, type PlanId } from "@formpilot/shared/src/limits";
import { Button } from "./Button";
import { PLAN_EVENT } from "./plan-event";
import { SIGNUP_URL } from "./app-url";
import { Mark, Stamp } from "./Sketch";

type Billing = "monthly" | "yearly";
type Currency = "USD" | "EUR" | "INR" | "SAR" | "JPY";

/** Monthly prices, hand-rounded to tidy numbers. Yearly is ten months, as in USD. Reference only: billing is in USD. */
const MONTHLY: Record<Currency, Record<PlanId, number>> = {
  USD: { free: 0, pro: 9, business: 19 },
  EUR: { free: 0, pro: 8, business: 17 },
  INR: { free: 0, pro: 749, business: 1599 },
  SAR: { free: 0, pro: 34, business: 71 },
  JPY: { free: 0, pro: 1350, business: 2850 },
};
const money = (v: number, c: Currency) => new Intl.NumberFormat("en-US", { style: "currency", currency: c, maximumFractionDigits: 0, currencyDisplay: c === "SAR" ? "code" : "narrowSymbol" }).format(Math.round(v)).replace(/\u00a0/g, " ");

const n = (v: number) => v.toLocaleString("en-US");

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
  free: { name: "Free", blurb: "Everything you need to collect and rank leads.", cta: "Start free" },
  pro: { name: "Pro", blurb: "For a business that lives on enquiries.", cta: "Join the waitlist" },
  business: { name: "Business", blurb: "For a team sharing one inbox.", cta: "Join the waitlist" },
};

function Price({ plan, billing, currency }: { plan: PlanId; billing: Billing; currency: Currency }) {
  const base = MONTHLY[currency][plan];
  const total = billing === "yearly" ? base * 10 : base;
  const shown = useTween(total);
  return (
    <div>
      <div className="flex items-baseline gap-1.5">
        <span className="text-[40px] font-medium leading-none tracking-[-0.03em] tnum">{money(shown, currency)}</span>
        <span className="text-[14px] text-ink-3">{plan === "free" ? "forever" : billing === "yearly" ? "a year" : "a month"}</span>
      </div>
      <p className="mt-2 h-5 text-[13px] text-ink-3">
        {plan !== "free" && billing === "yearly" ? "2 months free compared with paying monthly" : plan !== "free" ? "Billed monthly" : "No card needed"}
      </p>
    </div>
  );
}

export function Pricing() {
  const [billing, setBilling] = useState<Billing>("yearly");
  const [currency, setCurrency] = useState<Currency>("USD");

  const rows = (id: PlanId): [string, string, boolean?][] => {
    const p = PLANS[id];
    return [
      ["Forms", "Unlimited"],
      ["Submissions", "Unlimited"],
      ["AI-scored leads a month", n(p.limits.aiScores ?? 0)],
      ["Scoring criteria", p.customCriteria ? "Custom per form" : "Basic"],
      ["Notification email", `${p.recipients} recipient${p.recipients > 1 ? "s" : ""}`],
      ["History", p.historyDays === null ? "Unlimited" : p.historyDays === 365 ? "1 year" : `${p.historyDays} days`],
    ];
  };
  const extras: Record<PlanId, string[]> = {
    free: ["Hosted form link and script embed", "Conditional logic and hidden fields", "Spam filter with review folder", "A small “Powered by Fillin” link on your forms"],
    pro: ["Everything in Free, with no Fillin branding", "Custom domain for form links (soon)", "Webhooks and Google Sheets (soon)", "Slack alerts for warm leads (soon)"],
    business: ["Everything in Pro", "Team seats and priority support (soon)", "Slack alerts for warm leads (soon)", "Verified visitor emails, data retention controls and EU data processing terms (soon)"],
  };

  return (
    <section id="pricing" className="border-t border-line">
      <div className="mx-auto max-w-[1100px] px-6 py-24">
        <div data-group className="flex flex-col items-center gap-8 text-center">
          <div>
            <h2 className="text-[38px] leading-[1.05] md:text-[56px]">Free forever. Pay to remove our branding</h2>
            <p className="mx-auto mt-4 max-w-[34rem] text-[17px] leading-[27px] text-ink-2">Every plan has unlimited forms and submissions. Free forms carry a small “Powered by Fillin” link. Paid plans remove it and add more AI scoring.</p>
          </div>
          <div className="flex flex-wrap justify-center gap-3">
            <Segmented label="Billing" value={billing} onChange={setBilling} options={[{ v: "monthly", t: "Monthly" }, { v: "yearly", t: "Yearly" }]} />
            <Segmented label="Currency" value={currency} onChange={setCurrency} options={[{ v: "USD", t: "USD" }, { v: "EUR", t: "EUR" }, { v: "INR", t: "INR" }, { v: "SAR", t: "SAR" }, { v: "JPY", t: "JPY" }]} />
          </div>
          {currency !== "USD" && <p className="-mt-4 text-[13px] text-ink-3">{currency} prices are approximate, for reference. You’re billed in USD.</p>}
        </div>

        <div data-group className="mt-12 grid gap-4 lg:grid-cols-3">
          {(["free", "pro", "business"] as PlanId[]).map((id) => {
            const featured = id === "pro";
            return (
              <div key={id} className={`relative flex flex-col rounded-2xl p-7 ${featured ? "border-2 border-accent bg-card shadow-[0_12px_32px_-8px_rgb(200_70_10/0.22)]" : "border border-ink/12 bg-card"}`}>
                <div className="flex items-center justify-between">
                  <h3 className="text-[18px]">{copy[id].name}</h3>
                  {featured && <span className="absolute -top-7 right-5 z-10"><Stamp tone="warm" rotate={-4} size={12}>Most picked</Stamp></span>}
                </div>
                <p className="mt-1 text-[14px] text-ink-2">{copy[id].blurb}</p>
                <div className="mt-7"><Price plan={id} billing={billing} currency={currency} /></div>
                <div className="mt-6"><Button href={id === "free" ? SIGNUP_URL : "#early-access"} onClick={id === "free" ? undefined : () => window.dispatchEvent(new CustomEvent(PLAN_EVENT, { detail: id }))} variant={featured ? "primary" : "ghost"} arrow className="w-full justify-center">{copy[id].cta}</Button></div>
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
          <span className="font-medium text-ink">Over your scoring limit, leads keep coming.</span> We still save and email every submission. Only AI scoring pauses, and we warn you at 80% and 100% of the quota.
        </p>
      </div>
    </section>
  );
}
