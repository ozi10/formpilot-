import { API_URL } from "./api-url";
import { useEffect, useState } from "react";
import { ArrowRight, Check } from "lucide-react";
import { Segmented } from "./Pricing";
import { PLAN_EVENT } from "./plan-event";

type Plan = "pro" | "business";
type Status = "idle" | "sending" | "done" | "error";

const API = API_URL;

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
    <section id="early-access" className="border-t-[2.5px] border-ink bg-pink">
      <div className="mx-auto grid max-w-[1180px] items-center gap-12 px-6 py-28 lg:grid-cols-2">
        <div>
          <h2 className="chonk text-[clamp(52px,7.5vw,112px)]">Pro and<br />Business<br /><span className="text-white [text-shadow:4px_4px_0_var(--color-ink)]">open soon</span></h2>
          <p className="mt-6 max-w-[32rem] text-[18px] font-medium">The free plan is open now. Paid plans start once billing is connected. Leave your email and we’ll write to you the day they do.</p>
        </div>

        <div aria-live="polite" className="sticker rounded-2xl bg-white p-7">
          {status === "done" ? (
            <div className="flex items-start gap-4">
              <span className="sticker-sm grid size-10 shrink-0 place-items-center rounded-full bg-mint"><Check size={20} strokeWidth={3} /></span>
              <div>
                <p className="font-chonk text-[28px] uppercase leading-none">You’re on the list</p>
                <p className="mt-2 text-ink-2">We’ll write to {email} when paid plans open.</p>
              </div>
            </div>
          ) : (
            <form onSubmit={submit} noValidate className="space-y-5">
              <div>
                <label htmlFor="ea-email" className="mb-2 block text-[14px] font-bold uppercase tracking-[0.06em]">Email</label>
                <input
                  id="ea-email" name="email" type="email" required autoComplete="email" inputMode="email" placeholder="you@company.com"
                  value={email} onChange={(e) => { setEmail(e.target.value); if (status === "error") setStatus("idle"); }}
                  aria-invalid={status === "error"} aria-describedby={status === "error" ? "ea-error" : undefined}
                  className="field placeholder:text-ink-3"
                />
              </div>
              <div>
                <span className="mb-2 block text-[14px] font-bold uppercase tracking-[0.06em]">Plan you’re interested in</span>
                <Segmented label="Plan" value={plan} onChange={setPlan} options={[{ v: "pro", t: "Pro" }, { v: "business", t: "Business" }]} />
              </div>
              {/* Honeypot: invisible to people, tempting to bots. */}
              <input name="company" tabIndex={-1} autoComplete="off" aria-hidden="true" className="absolute -left-[9999px] size-px opacity-0" />
              <div className="flex flex-wrap items-center gap-4 pt-1">
                <button type="submit" disabled={status === "sending"} className="pill bg-warm text-ink">{status === "sending" ? "Sending" : "Join the waitlist"}<ArrowRight size={18} strokeWidth={2.5} aria-hidden="true" /></button>
                <p id="ea-error" role="alert" className="text-[14px] font-semibold text-[#c43d06] empty:hidden">{status === "error" ? message : ""}</p>
              </div>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
