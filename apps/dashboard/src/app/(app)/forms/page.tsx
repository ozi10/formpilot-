import type { Metadata } from "next";
import Link from "next/link";
import { Plus } from "lucide-react";
import { PLANS, checkLimit } from "@formpilot/shared";
import { BtnLink, timeAgo } from "@/components/ui";
import { listForms, monthUsage } from "@/lib/forms";
import { requireCtx } from "@/lib/session";

export const metadata: Metadata = { title: "Forms" };

export default async function FormsPage() {
  const ctx = await requireCtx();
  const [forms, usage] = await Promise.all([listForms(ctx.userId), monthUsage(ctx.userId, ctx.workspaceId)]);
  const limit = PLANS[ctx.plan].limits.aiScores ?? 0;
  const d = checkLimit(ctx.plan, "aiScores", { submissions: usage.submissions, aiScores: usage.ai_scores, whatsapp: 0 });

  return (
    <div>
      <div className="flex items-center justify-between gap-4">
        <h1 className="text-[28px] leading-[1.15] tracking-[-0.02em]">Forms</h1>
        {forms.length > 0 && <BtnLink href="/forms/new" size="sm" arrow>New form</BtnLink>}
      </div>

      {PLANS[ctx.plan].leadEmails !== null && usage.lead_emails > PLANS[ctx.plan].leadEmails! && (
        <div role="status" className="mt-6 rounded-xl border-2 border-ink bg-card px-4 py-3 text-[14px] shadow-[3px_3px_0_var(--color-ink)]">
          <p><strong>You have used all {PLANS[ctx.plan].leadEmails} lead emails for this month.</strong> New leads are still saved and scored here. Emails start again on the 1st. Pro emails every lead, or sends one daily summary.</p>
          <a href="/account?tab=plan" className="mt-2 inline-block rounded-lg border-2 border-ink px-3 py-1.5 text-[13px] font-medium shadow-[2px_2px_0_var(--color-ink)]">See the Pro plan</a>
        </div>
      )}

      <section aria-label="Usage this month" className="mt-8 border-y border-line py-4">
        <div className="flex items-baseline justify-between text-[13px]">
          <span className="text-ink-2">Submissions this month</span>
          <span className="tnum text-ink-3"><span className="font-medium text-ink">{usage.submissions.toLocaleString("en-US")}</span> · unlimited</span>
        </div>
        <div className="mt-4 flex items-baseline justify-between text-[13px]">
          <span className="text-ink-2">AI-scored leads this month</span>
          <span className="tnum text-ink-3"><span className="font-medium text-ink">{usage.ai_scores.toLocaleString("en-US")}</span> of {limit.toLocaleString("en-US")}</span>
        </div>
        <div className="mt-2.5 h-1.5 overflow-hidden rounded-full bg-raised" role="progressbar" aria-valuenow={usage.ai_scores} aria-valuemin={0} aria-valuemax={limit} aria-label="AI scores used">
          <div className="h-full rounded-full transition-[width] duration-500 ease-[var(--ease-out)]" style={{ width: `${Math.min(100, (usage.ai_scores / limit) * 100)}%`, background: d.warning ? "var(--color-warm)" : "var(--color-ink)" }} />
        </div>
        {d.warning && <p className="mt-3 text-[13px] text-ink-2">You’ve used {d.warning === "100%" ? "all" : "80%"} of this month’s AI scoring. Nothing is lost: every lead is still saved and shown here. Only scoring pauses until the month resets or you upgrade.</p>}
        {ctx.plan === "free" && <p className="mt-3 border-t border-line pt-3 text-[13px] text-ink-3">Your forms show a small “Powered by Fillin” link. Paid plans remove it.</p>}
      </section>

      {forms.length === 0 ? (
        <div className="rise mt-6 rounded-2xl border-2 border-dashed border-ink/40 bg-white/50 px-6 py-16 text-center">
          <h2 className="text-[20px] tracking-[-0.01em]">Create your first form</h2>
          <p className="mx-auto mb-6 mt-2 max-w-[28rem] text-[15px] text-ink-2">Get an access key, paste a snippet into your site, and submissions start appearing here.</p>
          <BtnLink href="/forms/new" arrow>New form</BtnLink>
        </div>
      ) : (
        <ul className="mt-6 overflow-hidden rounded-2xl sticker bg-card">
          <li className="hidden grid-cols-[minmax(0,1fr)_100px_100px_120px] gap-4 border-b border-line px-5 py-2.5 text-[12px] text-ink-3 md:grid">
            <span>Form</span><span className="text-right">This month</span><span className="text-right">All time</span><span className="text-right">Last submission</span>
          </li>
          {forms.map((f, i) => (
            <li key={f.id} className={i > 0 ? "border-t border-line" : ""}>
              <Link href={`/forms/${f.id}`} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-1 px-5 py-4 transition-colors duration-150 hover:bg-white md:grid-cols-[minmax(0,1fr)_100px_100px_120px]">
                <span className="min-w-0">
                  <span className="flex items-center gap-2"><span className="truncate font-medium">{f.name}</span>{f.disabled && <span className="rounded-md bg-raised px-1.5 py-0.5 text-[12px] text-ink-3">Disabled</span>}</span>
                  <span className="block truncate text-[13px] text-ink-3">{f.destination_email}</span>
                </span>
                <span className="tnum text-right md:order-none"><span className="md:hidden text-[12px] text-ink-3">This month </span>{f.this_month}</span>
                <span className="tnum hidden text-right md:block">{f.total}</span>
                <span className="hidden text-right text-[13px] text-ink-2 md:block">{f.last_at ? timeAgo(f.last_at) : "None yet"}</span>
              </Link>
            </li>
          ))}
        </ul>
      )}
      {forms.length > 0 && <p className="mt-4 flex items-center gap-1.5 text-[13px] text-ink-3"><Plus size={13} strokeWidth={1.5} />Forms are unlimited on every plan.</p>}
    </div>
  );
}
