import { useEffect, useState } from "react";
import { Check } from "lucide-react";
import { SubmitButton } from "./Button";
import { Segmented } from "./Pricing";
import { PLAN_EVENT } from "./plan-event";

type Plan = "pro" | "business";
type Status = "idle" | "sending" | "done" | "error";

const API = import.meta.env.VITE_API_URL ?? "https://api.formpilot.com";

export function EarlyAccess() {
  const [email, setEmail] = useState("");
  const [plan, setPlan] = useState<Plan>("pro");
  const [status, setStatus] = useState<Status>("idle");
  const [message, setMessage] = useState("");

  useEffect(() => {
    const on = (e: Event) => setPlan((e as CustomEvent<Plan>).detail);
    window.addEventListener(PLAN_EVENT, on);
    return () => window.removeEventListener(PLAN_EVENT, on);
  }, []);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const company = String(new FormData(e.currentTarget).get("company") ?? "");
    setStatus("sending"); setMessage("");
    try {
      const res = await fetch(`${API}/waitlist`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ email, plan, company }) });
      if (res.status === 400) { setStatus("error"); setMessage("That email doesn’t look right. Check it and try again."); return; }
      if (res.status === 429) { setStatus("error"); setMessage("Too many attempts. Wait a minute and try again."); return; }
      if (!res.ok) throw new Error(String(res.status));
      setStatus("done");
    } catch {
      setStatus("error"); setMessage("Couldn’t reach the server. Your email wasn’t saved, so try again in a moment.");
    }
  }

  return (
    <section id="early-access" className="border-t border-line">
      <div data-group className="mx-auto grid max-w-[1200px] items-end gap-12 px-6 py-24 lg:grid-cols-[7fr_5fr] lg:gap-14">
        <div>
          <h2 className="max-w-[14ch] text-[40px] leading-[1.04] tracking-[-0.03em] md:text-[56px]">Pro and Business open soon</h2>
          <p className="mt-5 max-w-[32rem] text-[17px] leading-[27px] text-ink-2">
            The free plan is open now. Paid plans start once billing is connected. Leave your email and we’ll write to you the day they do.
          </p>
        </div>

        <div aria-live="polite">
          {status === "done" ? (
            <div className="rise flex items-start gap-3 rounded-2xl border border-line bg-card p-6">
              <span className="mt-0.5 grid size-6 shrink-0 place-items-center rounded-full bg-warm text-white"><Check size={14} strokeWidth={2} /></span>
              <div>
                <p className="font-medium">You’re on the list</p>
                <p className="mt-1 text-[14px] text-ink-2">We’ll write to {email} when paid plans open.</p>
              </div>
            </div>
          ) : (
            <form onSubmit={submit} noValidate className="space-y-4">
              <div>
                <label htmlFor="ea-email" className="mb-1.5 block text-[14px] text-ink-2">Email</label>
                <input
                  id="ea-email" name="email" type="email" required autoComplete="email" inputMode="email" placeholder="you@company.com"
                  value={email} onChange={(e) => { setEmail(e.target.value); if (status === "error") setStatus("idle"); }}
                  aria-invalid={status === "error"} aria-describedby={status === "error" ? "ea-error" : undefined}
                  className="h-11 w-full rounded-[10px] border border-line bg-card px-3.5 text-[15px] transition-[border-color,box-shadow] duration-150 placeholder:text-ink-3 hover:border-ink/25 focus-visible:border-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-warm/30 aria-[invalid=true]:border-warm"
                />
              </div>
              <div>
                <span className="mb-1.5 block text-[14px] text-ink-2">Plan you’re interested in</span>
                <Segmented label="Plan" value={plan} onChange={setPlan} options={[{ v: "pro", t: "Pro" }, { v: "business", t: "Business" }]} />
              </div>
              {/* Honeypot: invisible to people, tempting to bots. */}
              <input name="company" tabIndex={-1} autoComplete="off" aria-hidden="true" className="absolute -left-[9999px] size-px opacity-0" />
              <div className="flex flex-wrap items-center gap-4 pt-1">
                <SubmitButton loading={status === "sending"}>Join the waitlist</SubmitButton>
                <p id="ea-error" role="alert" className="text-[14px] text-warm empty:hidden">{status === "error" ? message : ""}</p>
              </div>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
