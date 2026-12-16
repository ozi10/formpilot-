import { Check, Minus } from "lucide-react";
import { PLANS, type PlanId } from "@formpilot/shared";
import { Btn } from "@/components/ui";
import { PayButton } from "@/components/PayButton";
import { requestUpgrade, withdrawUpgrade } from "./actions";

const ORDER: PlanId[] = ["free", "pro", "business"];
const NAME: Record<PlanId, string> = { free: "Free", pro: "Pro", business: "Business" };
const TONE: Record<PlanId, string> = { free: "bg-white", pro: "bg-sun", business: "bg-pink" };
const n = (v: number) => v.toLocaleString("en-US");

function rows(id: PlanId): [string, string | boolean][] {
  const p = PLANS[id];
  return [
    ["AI-scored leads a month", n(p.limits.aiScores ?? 0)],
    ["Email recipients", String(p.recipients)],
    ["Submission history", p.historyDays === null ? "Unlimited" : p.historyDays >= 365 ? "1 year" : `${p.historyDays} days`],
    ["Custom scoring criteria", p.criteriaScores === null ? "Every scored lead" : `${p.criteriaScores} leads a month`],
    ["Email alerts for every lead", true],
    ["Daily summary instead of alerts", p.dailySummary],
    ["No “Powered by Fillinn” link", !p.branding],
  ];
}

export function Plans({ current, requested, billing, until, name, email }: { current: PlanId; requested: PlanId | null; billing: boolean; until: string | null; name: string; email: string }) {
  return (
    <div className="grid gap-5 md:grid-cols-3">
      {ORDER.map((id) => {
        const isCurrent = id === current, lower = ORDER.indexOf(id) < ORDER.indexOf(current), asked = requested === id;
        return (
          <section key={id} className={`flex flex-col rounded-2xl sticker p-5 ${isCurrent ? TONE[id] : "bg-white"}`}>
            <div className="flex items-baseline justify-between gap-2">
              <h3 className="text-[20px]">{NAME[id]}</h3>
              {isCurrent && <span className="rounded-md bg-ink px-2 py-0.5 text-[12px] font-bold text-white">Your plan</span>}
            </div>
            <p className="mt-1 text-[26px] font-extrabold tracking-tight">{PLANS[id].priceInr === 0 ? "₹0" : `₹${n(PLANS[id].priceInr)}`}<span className="text-[14px] font-medium text-ink-3"> / month</span></p>
            <ul className="mt-4 flex-1 space-y-2 text-[14px]">
              {rows(id).map(([label, v]) => (
                <li key={label} className="flex items-start gap-2">
                  {v === false ? <Minus size={16} className="mt-0.5 shrink-0 text-ink-3" aria-label="Not included" /> : <Check size={16} strokeWidth={2.5} className="mt-0.5 shrink-0" aria-hidden="true" />}
                  <span className={v === false ? "text-ink-3" : ""}>{typeof v === "string" ? <><strong>{v}</strong> {label.toLowerCase()}</> : label}</span>
                </li>
              ))}
            </ul>
            <div className="mt-5">
              {isCurrent && id === "pro" && billing ? (
                <div className="space-y-2">
                  {until && <p className="text-[13px] text-ink-3">Active until {new Date(until).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })}.</p>}
                  <PayButton plan={id as "pro" | "business"} label={`Add 30 days, ₹${n(PLANS[id].priceInr)}`} name={name} email={email} />
                </div>
              )
                : isCurrent ? <p className="text-[13px] text-ink-3">You’re on this plan.</p>
                : id === "business" ? <p className="text-[14px] font-semibold text-ink-3">Coming soon</p>
                : lower ? <p className="text-[13px] text-ink-3">Included in your plan.</p>
                : billing ? <PayButton plan={id as "pro" | "business"} label={`Get ${NAME[id]} for ₹${n(PLANS[id].priceInr)}`} name={name} email={email} />
                : asked ? (
                  <form action={withdrawUpgrade} className="space-y-2">
                    <p className="text-[13px] font-semibold">Requested. We’ll email you when billing opens.</p>
                    <Btn type="submit" variant="ghost" size="sm">Withdraw request</Btn>
                  </form>
                ) : (
                  <div className="space-y-2"><p className="text-[14px] font-semibold text-ink-3">Coming soon</p>
                  <form action={requestUpgrade.bind(null, id as "pro" | "business")}><Btn type="submit" variant="primary" arrow>{`Request ${NAME[id]}`}</Btn></form></div>
                )}
            </div>
          </section>
        );
      })}
    </div>
  );
}
