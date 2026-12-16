import { useEffect, useRef, useState } from "react";
import { Check } from "lucide-react";
import { PLANS, type PlanId } from "@formpilot/shared/src/limits";
import { Pill, Stamp } from "./ui";
import { PLAN_EVENT } from "./plan-event";
import { SIGNUP_URL } from "./app-url";

type Billing = "monthly" | "yearly";
type Currency = "USD" | "EUR" | "INR" | "SAR" | "JPY";

/** Monthly prices. INR is the real price. The others are approximate conversions (about ₹88 per USD, ₹101 per EUR, 3.75 SAR per USD, ¥150 per USD), hand-rounded to tidy numbers. Yearly is ten months. */
const MONTHLY: Record<Currency, Record<PlanId, number>> = {
  INR: { free: 0, pro: 399, business: 1499 },
  USD: { free: 0, pro: 5, business: 17 },
  EUR: { free: 0, pro: 4, business: 15 },
  SAR: { free: 0, pro: 17, business: 64 },
  JPY: { free: 0, pro: 680, business: 2550 },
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
    <div className="seg" role="group" aria-label={label}>
      {options.map((o) => <button type="button" key={o.v} aria-pressed={o.v === value} onClick={() => onChange(o.v)}>{o.t}</button>)}
    </div>
  );
}

const copy: Record<PlanId, { name: string; blurb: string; cta: string }> = {
  free: { name: "Free", blurb: "Everything you need to collect and rank leads.", cta: "Start free" },
  pro: { name: "Pro", blurb: "For a business that lives on enquiries.", cta: "Join the waitlist" },
  business: { name: "Business", blurb: "For a team sharing one inbox.", cta: "Coming soon" },
};

function Price({ plan, billing, currency }: { plan: PlanId; billing: Billing; currency: Currency }) {
  const base = MONTHLY[currency][plan];
  const total = billing === "yearly" ? base * 10 : base;
  const shown = useTween(total);
  return (
    <div>
      <div className="flex items-baseline gap-1.5">
        <span className="font-chonk text-[56px] leading-none tnum">{money(shown, currency)}</span>
        <span className="text-[14px] opacity-75">{plan === "free" ? "forever" : billing === "yearly" ? "a year" : "a month"}</span>
      </div>
      <p className="mt-2 h-5 text-[13px] opacity-75">
        {plan !== "free" && billing === "yearly" ? "2 months free compared with paying monthly" : plan !== "free" ? "Billed monthly" : "No card needed"}
      </p>
    </div>
  );
}

export function Pricing() {
  const [billing, setBilling] = useState<Billing>("yearly");
  const [currency, setCurrency] = useState<Currency>("INR");

  const rows = (id: PlanId): [string, string, boolean?][] => {
    const p = PLANS[id];
    return [
      ["Forms", "Unlimited"],
      ["Submissions", "Unlimited"],
      ["AI-scored leads a month", n(p.limits.aiScores ?? 0)],
      ["Scoring criteria", p.criteriaScores === null ? "Custom per form" : `Custom for ${p.criteriaScores} leads a month`],
      ["Notification email", `${p.recipients} recipient${p.recipients > 1 ? "s" : ""}`],
      ["Email alerts", p.dailySummary ? "Unlimited, or a daily summary" : "Unlimited"],
      ["History", p.historyDays === null ? "Unlimited" : p.historyDays === 365 ? "1 year" : `${p.historyDays} days`],
    ];
  };
  const extras: Record<PlanId, string[]> = {
    free: ["Hosted form link and script embed", "Conditional logic and hidden fields", "Spam filter with review folder", "A small “Powered by Fillinn” link on your forms"],
    pro: ["Everything in Free, with no Fillinn branding", "Custom domain for form links (soon)", "Webhooks and Google Sheets (soon)", "Slack alerts for warm leads (soon)"],
    business: ["Everything in Pro", "Team seats and priority support (soon)", "Slack alerts for warm leads (soon)", "Verified visitor emails, data retention controls and EU data processing terms (soon)"],
  };

  return (
    <section id="pricing" className="border-t-[2.5px] border-ink">
      <div className="mx-auto max-w-[1180px] px-6 py-28">
        <div className="flex flex-col gap-8">
          <div>
            <h2 className="chonk text-[clamp(52px,8.5vw,124px)]">Free.<br /><span className="text-pink">Then cheap.</span></h2>
            <p className="mt-6 max-w-[38rem] text-[18px] text-ink-2">Every plan has unlimited forms and submissions. Free forms carry a small “Powered by Fillinn” link. Paid plans remove it and add more AI scoring.</p>
          </div>
          <div className="flex flex-wrap gap-4">
            <Segmented label="Billing" value={billing} onChange={setBilling} options={[{ v: "monthly", t: "Monthly" }, { v: "yearly", t: "Yearly" }]} />
            <Segmented label="Currency" value={currency} onChange={setCurrency} options={[{ v: "INR", t: "INR" }, { v: "USD", t: "USD" }, { v: "EUR", t: "EUR" }, { v: "SAR", t: "SAR" }, { v: "JPY", t: "JPY" }]} />
          </div>
          {currency !== "INR" && <p className="-mt-3 text-[14px] text-ink-2">Prices are set in INR. {currency} amounts are approximate conversions, for reference.</p>}
        </div>

        <div className="mt-16 grid gap-8 lg:grid-cols-[1fr_1.2fr_1fr]">
          {(["free", "pro", "business"] as PlanId[]).map((id) => {
            const featured = id === "pro";
            return (
              <div key={id} className={`sticker relative flex flex-col rounded-2xl p-7 ${featured ? "bg-warm text-ink" : "bg-white"}`}>
                {featured && <span className="absolute -top-5 right-5"><span className="stamp bg-sun !text-[18px] text-ink">Most picked</span></span>}
                <h3 className="font-chonk text-[30px] uppercase leading-none">{copy[id].name}</h3>
                <p className={`mt-2 text-[15px] ${featured ? "text-ink/80" : "text-ink-2"}`}>{copy[id].blurb}</p>
                <div className="mt-7"><Price plan={id} billing={billing} currency={currency} /></div>
                <div className="mt-7">{id === "business" ? <span aria-disabled="true" className="pill w-full cursor-default justify-center bg-paper-2 text-ink-3">Coming soon</span> : <Pill href={id === "free" ? SIGNUP_URL : "#early-access"} onClick={id === "free" ? undefined : () => window.dispatchEvent(new CustomEvent(PLAN_EVENT, { detail: id }))} tone={featured ? "ink" : id === "free" ? "sun" : "white"} arrow className="w-full">{copy[id].cta}</Pill>}</div>
                <dl className={`mt-7 divide-y text-[14px] ${featured ? "divide-ink/20 border-t border-ink/20" : "divide-ink/10 border-t border-ink/10"}`}>
                  {rows(id).map(([k, v]) => (
                    <div key={k} className="flex justify-between gap-4 py-2.5"><dt className={featured ? "text-ink/80" : "text-ink-2"}>{k}</dt><dd className="text-right font-semibold tnum">{v}</dd></div>
                  ))}
                </dl>
                <ul className={`mt-5 space-y-2.5 pt-1 text-[14px] ${featured ? "text-ink/85" : "text-ink-2"}`}>
                  {extras[id].map((e) => <li key={e} className="grid grid-cols-[16px_1fr] gap-2.5"><Check size={16} strokeWidth={2.5} className="mt-1" />{e}</li>)}
                </ul>
              </div>
            );
          })}
        </div>

        <p className="sticker-sm mt-12 max-w-[46rem] rounded-2xl bg-mint p-5 text-[15px] leading-6">
          <span className="font-bold">Over your scoring limit, leads keep coming.</span> We still save and email every submission. Only AI scoring pauses, and we warn you at 80% and 100% of the quota.
        </p>
        <p className="sticker-sm mt-6 max-w-[46rem] rounded-2xl bg-white p-5 text-[15px] leading-6">
          <span className="font-bold">What are scoring criteria?</span> Per form, you write in plain words what a good lead looks like, for example “budget over ₹50,000, based in India, wants a website”. Paid plans score every submission against your words. Free forms use our built-in rules: a real person with a clear need is warm, a vague one is cold, and bots and ads are spam.
        </p>
      </div>
    </section>
  );
}
