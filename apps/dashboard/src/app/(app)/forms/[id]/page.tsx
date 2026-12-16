import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { RowsSkeleton } from "@/components/Skeleton";
import { Download, Check } from "lucide-react";
import { Btn, timeAgo } from "@/components/ui";
import { ConfirmButton, CopyButton, RunButton } from "@/components/Client";
import { Builder } from "@/components/Builder";
import { FormEditor } from "@/components/FormEditor";
import { LabelTag, ScoreRuler } from "@/components/ScoreRuler";
import { displayValue, orderedEntries, type FormField, type PlanId, PLANS } from "@formpilot/shared";
import { PAGE_SIZE, getForm, listSubmissions, monthUsage, type FormRow } from "@/lib/forms";
import { embedSnippet, fetchSnippet, htmlSnippet } from "@/lib/snippets";
import { requireCtx } from "@/lib/session";
import { CriteriaNote } from "@/components/CriteriaNote";
import { hostedUrl } from "@/lib/hosted";
import { QrCode } from "@/components/QrCode";
import { deleteForm, deleteSubmission, regenerateKey, resendVerification, saveBuild, sendTest, setDisabled, setScoringPaused, setAlert, updateForm } from "../actions";

type Props = { params: Promise<{ id: string }>; searchParams: Promise<{ tab?: string; filter?: string; page?: string; new?: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params; const ctx = await requireCtx();
  return { title: (await getForm(ctx.userId, id))?.name ?? "Form" };
}

const API = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8787";

export default async function FormPage({ params, searchParams }: Props) {
  const { id } = await params; const sp = await searchParams;
  const ctx = await requireCtx();
  const form = await getForm(ctx.userId, id);
  if (!form) notFound();
  const tab = sp.tab === "setup" || sp.tab === "settings" || sp.tab === "build" ? sp.tab : "submissions";

  return (
    <div>
      <div className="mb-2 text-[13px] text-ink-3"><Link href="/forms" className="[@media(hover:hover)]:hover:text-ink">Forms</Link><span aria-hidden="true" className="mx-1.5">/</span></div>
      <div className="flex flex-wrap items-center gap-3">
        <h1 className="title-user text-[32px]">{form.name}</h1>
        {form.disabled && <span className="rounded-md bg-raised px-2 py-0.5 text-[13px] text-ink-3">Disabled</span>}
        {form.scoringPaused && <span className="rounded-md bg-raised px-2 py-0.5 text-[13px] text-ink-3">Scoring paused</span>}
      </div>

      <nav aria-label="Form sections" className="mt-6 flex gap-6 border-b border-line text-[14px]">
        {([["submissions", "Submissions"], ["build", "Build"], ["setup", "Share"], ["settings", "Settings"]] as const).map(([k, t]) => (
          <Link key={k} href={`/forms/${id}${k === "submissions" ? "" : `?tab=${k}`}`} aria-current={tab === k ? "page" : undefined}
            className={`-mb-px border-b-2 pb-3 transition-colors duration-150 ${tab === k ? "border-warm font-medium text-ink" : "border-transparent text-ink-3 hover:text-ink"}`}>{t}</Link>
        ))}
      </nav>

      <div className="mt-8">
        {tab === "submissions" && form.scoringPaused && (
          <form action={setScoringPaused.bind(null, form.id, false)} className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl sticker bg-sun px-4 py-3 text-[14px]">
            <p><span className="font-semibold">AI scoring is paused.</span> New submissions are saved and emailed without a label.</p>
            <Btn type="submit" size="sm" variant="ghost">Resume scoring</Btn>
          </form>
        )}
        {tab === "submissions" && <Suspense key={`${sp.filter}-${sp.page}`} fallback={<RowsSkeleton rows={6} />}><Submissions id={id} userId={ctx.userId} defs={form.fields} filter={sp.filter === "spam" ? "spam" : "all"} page={Math.max(1, Number(sp.page) || 1)} /></Suspense>}
        {tab === "build" && <Builder action={saveBuild.bind(null, form.id)} initialFields={form.fields} initialDesign={form.design} api={API} fresh={sp.new === "1"} branding={ctx.plan === "free"} />}
        {tab === "setup" && <Setup form={form} fresh={sp.new === "1"} />}
        {tab === "settings" && <Settings form={form} plan={ctx.plan} criteriaUsed={(await monthUsage(ctx.userId, ctx.workspaceId)).criteria_scores} />}
      </div>
    </div>
  );
}

async function Submissions({ id, userId, defs, filter, page }: { id: string; userId: string; defs: FormField[]; filter: "all" | "spam"; page: number }) {
  const { rows, total, spam } = await listSubmissions(userId, id, filter, page);
  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const q = (o: Record<string, string>) => `/forms/${id}?${new URLSearchParams(o)}`;
  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex rounded-lg bg-raised p-0.5 text-[13px]" role="group" aria-label="Filter">
          <Link href={`/forms/${id}`} aria-current={filter === "all" ? "true" : undefined} className={`rounded-md px-3 py-1.5 transition-colors duration-150 ${filter === "all" ? "bg-card font-medium shadow-sm" : "text-ink-3 hover:text-ink"}`}>Inbox</Link>
          <Link href={q({ filter: "spam" })} aria-current={filter === "spam" ? "true" : undefined} className={`rounded-md px-3 py-1.5 transition-colors duration-150 ${filter === "spam" ? "bg-card font-medium shadow-sm" : "text-ink-3 hover:text-ink"}`}>Spam review <span className="tnum text-ink-3">{spam}</span></Link>
        </div>
        <a href={`/forms/${id}/export`} className="btn btn-ghost btn-sm text-[13px] text-ink-2 transition-[background-color,color,transform] duration-150 [@media(hover:hover)]:hover:bg-white [@media(hover:hover)]:hover:text-ink active:scale-[0.97]"><Download size={14} strokeWidth={1.5} />Export CSV</a>
      </div>

      {rows.length === 0 ? (
        <div className="rounded-2xl border-2 border-dashed border-ink/40 bg-white/50 px-6 py-14 text-center">
          <p className="font-medium">{filter === "spam" ? "Nothing in spam review" : "No submissions yet"}</p>
          <p className="mx-auto mt-1.5 max-w-[26rem] text-[14px] text-ink-2">{filter === "spam" ? "Submissions caught by the honeypot appear here. Nothing is deleted automatically." : <>Paste the snippet from the <Link href={`/forms/${id}?tab=setup`} className="font-medium text-ink underline underline-offset-4">Setup tab</Link> into your site, or send a test from there.</>}</p>
        </div>
      ) : (
        <ul className="border-y border-line">
          {rows.map((s, i) => {
            const entries = orderedEntries(s.fields, defs);
            const title = s.fields.name ?? s.fields.email ?? entries[0]?.value ?? "Submission";
            const preview = s.fields.message ?? entries.find((e) => e.key !== "name" && e.value !== title)?.value ?? "";
            return (
              <li key={s.id} className={i > 0 ? "border-t border-line" : ""}>
                <details className="group">
                  <summary className="grid cursor-pointer grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 px-2 py-4 transition-colors duration-150 [@media(hover:hover)]:hover:bg-card sm:grid-cols-[minmax(0,1fr)_112px_88px]">
                    <span className="min-w-0">
                      <span className="flex items-center gap-3"><span className="truncate font-medium">{title}</span>{s.label ? <LabelTag label={s.label} /> : <span className="text-[13px] text-ink-3">Not scored</span>}</span>
                      <span className="block truncate text-[13px] text-ink-2">{preview}</span>
                    </span>
                    <span className="hidden sm:block">{s.label && s.score !== null && <ScoreRuler score={s.score} label={s.label} />}</span>
                    <span className="text-right text-[13px] text-ink-3">{timeAgo(s.created_at)}</span>
                  </summary>
                  <div className="border-t border-line bg-card px-2 py-5 sm:px-6">
                    {s.reason && <p className="mb-3 text-[14px]"><span className="text-ink-3">Why: </span>{s.reason}</p>}
                    <dl className="grid grid-cols-[110px_minmax(0,1fr)] gap-x-4 gap-y-2 text-[14px]">
                      {entries.map((e) => <div key={e.key} className="contents"><dt className="text-ink-3" title={e.label}>{e.label}</dt><dd className="whitespace-pre-wrap break-words">{displayValue(defs.find((d) => d.name === e.key), e.value)}</dd></div>)}
                    </dl>
                    <div className="mt-4 flex items-center justify-between">
                      <span className="text-[12px] text-ink-3">{new Date(s.created_at).toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short", timeZone: "UTC" })} UTC</span>
                      <span className="flex items-center gap-3">
                        {s.label && <a href={`/fix/${s.id}`} target="_blank" rel="noopener" className="rounded-md px-2 py-1 text-[13px] text-ink-2 underline underline-offset-4 [@media(hover:hover)]:hover:text-ink">Change label</a>}
                        <ConfirmButton action={deleteSubmission.bind(null, id, s.id)} confirmLabel="Delete submission">Delete</ConfirmButton>
                      </span>
                    </div>
                  </div>
                </details>
              </li>
            );
          })}
        </ul>
      )}

      {pages > 1 && (
        <div className="mt-4 flex items-center justify-between text-[13px] text-ink-2">
          <span className="tnum">Page {page} of {pages}</span>
          <span className="flex gap-2">
            {page > 1 && <Link className="btn btn-ghost btn-sm" href={q({ ...(filter === "spam" ? { filter } : {}), page: String(page - 1) })}>Previous</Link>}
            {page < pages && <Link className="btn btn-ghost btn-sm" href={q({ ...(filter === "spam" ? { filter } : {}), page: String(page + 1) })}>Next</Link>}
          </span>
        </div>
      )}
    </div>
  );
}

function Code({ title, code }: { title: string; code: string }) {
  return (
    <div className="overflow-hidden rounded-2xl sticker bg-card">
      <div className="flex h-11 items-center justify-between border-b border-line pl-4 pr-2"><span className="font-mono text-[12px] text-ink-3">{title}</span><CopyButton text={code} /></div>
      <pre className="overflow-x-auto p-4 font-mono text-[12.5px] leading-[20px] text-ink-2"><code>{code}</code></pre>
    </div>
  );
}

function Setup({ form, fresh }: { form: FormRow; fresh: boolean }) {
  return (
    <div className="max-w-[760px] space-y-8">
      {fresh && <p className="rise flex items-center gap-2 rounded-2xl sticker bg-mint px-4 py-3 text-[14px]"><Check size={16} strokeWidth={1.75} className="text-warm-deep" />Form created. Copy the snippet below into your site.</p>}
      <section>
        <h2 className="text-[16px]">Access key</h2>
        <p className="mb-3 mt-1 text-[14px] text-ink-2">Public by design. It only lets people send submissions to this form.</p>
        <div className="flex items-center justify-between gap-3 rounded-2xl sticker bg-card py-2 pl-4 pr-2">
          <code className="min-w-0 truncate font-mono text-[13px]" data-testid="access-key">{form.access_key}</code><CopyButton text={form.access_key} />
        </div>
      </section>
      <section className="space-y-4">
        <section className="space-y-3">
          <div><h2 className="text-[16px]">Share a link</h2><p className="mt-1 text-[14px] text-ink-2">A page for this form with your title, logo and colours. Use it in an Instagram bio, a text message or an email, with no website needed. Add <span className="font-mono">?utm_source=instagram</span> to see where leads come from, once you’ve added that hidden field in Build.</p></div>
          <div className="flex items-center justify-between gap-3 rounded-2xl sticker bg-card py-2 pl-4 pr-2"><code className="min-w-0 truncate font-mono text-[13px]" data-testid="hosted-link">{hostedUrl(form.access_key)}</code><CopyButton text={hostedUrl(form.access_key)} /></div>
        </section>
        <section className="space-y-3">
          <div><h2 className="text-[16px]">Share a QR code</h2><p className="mt-1 text-[14px] text-ink-2">The same hosted page, as a code people can scan.</p></div>
          <QrCode url={hostedUrl(form.access_key)} name={form.name} />
        </section>
        <div><h2 className="text-[16px]">Add it to your site</h2><p className="mt-1 text-[14px] text-ink-2">Paste the script where the form should appear. It draws your fields, so changes you make here show up on your site within a minute, with nothing to paste again.</p></div>
        <Code title="Script embed (recommended)" code={embedSnippet(form.access_key, API)} />
        <div><p className="text-[14px] text-ink-2">Prefer plain HTML you can style yourself, or your own code? Use one of these instead. They don’t update when you edit fields, and “show only if” rules and themes only work with the link and the script embed.</p></div>
        <Code title="HTML form" code={htmlSnippet(form.fields, form.access_key, API)} />
        <Code title="JavaScript" code={fetchSnippet(form.fields, form.access_key, API)} />
      </section>
      <section>
        <h2 className="text-[16px]">Try it</h2>
        <p className="mb-3 mt-1 text-[14px] text-ink-2">Sends a real submission through the public API, the same way a visitor’s browser would.</p>
        <RunButton action={sendTest.bind(null, form.id)}>Send test submission</RunButton>
      </section>
      <section className="rounded-2xl sticker bg-card px-4 py-3 text-[14px] text-ink-2">
        {form.destination_verified
          ? <p><span className="font-medium text-ink">Email alerts are on.</span> New submissions are emailed to {form.destination_email}, with the visitor’s address in Reply-To.</p>
          : <div className="space-y-3"><p><span className="font-medium text-ink">Confirm {form.destination_email} to start receiving alerts.</span> Submissions are saved either way. We emailed a confirm link when you created the form.</p><RunButton action={resendVerification.bind(null, form.id)}>Send confirmation email</RunButton></div>}
      </section>
    </div>
  );
}

function AlertToggle({ on, locked, title, body, action }: { on: boolean; locked?: boolean; title: string; body: string; action: () => Promise<void> }) {
  return (
    <div className={`flex items-start justify-between gap-4 rounded-xl border-2 px-4 py-3 ${on ? "border-ink bg-card shadow-[3px_3px_0_var(--color-ink)]" : "border-line"}`}>
      <div className="min-w-0 max-w-[420px]">
        <p className="text-[15px] font-medium">{title}{locked && <span className="ml-2 rounded-md bg-raised px-1.5 py-0.5 align-middle text-[12px] font-normal text-ink-2">Pro</span>}</p>
        <p className="mt-0.5 text-[13px] text-ink-2">{body}</p>
      </div>
      {locked
        ? <span className="mt-0.5 shrink-0 text-[13px] text-ink-2">Off</span>
        : <form action={action} className="shrink-0">
            <button type="submit" role="switch" aria-checked={on} aria-label={title} className={`relative mt-0.5 h-7 w-12 rounded-full border-2 border-ink transition-colors ${on ? "bg-ink" : "bg-card"}`}>
              <span className={`absolute top-0.5 h-5 w-5 rounded-full transition-[left] ${on ? "left-[22px] bg-white" : "left-0.5 bg-ink"}`} />
            </button>
          </form>}
    </div>
  );
}

function Settings({ form, plan, criteriaUsed }: { form: FormRow; plan: PlanId; criteriaUsed: number }) {
  return (
    <div className="max-w-[640px] space-y-10">
      <FormEditor action={updateForm.bind(null, form.id)} criteriaNote={<CriteriaNote plan={plan} used={criteriaUsed} />} initial={form} submitLabel="Save changes" loadingLabel="Saving" />
      <section className="space-y-4 border-t border-line pt-8">
        <h2 className="text-[16px]">Email alerts</h2>
        <p className="text-[14px] text-ink-2">Pick how Fillinn tells you about new leads. The two switches work separately, so you can keep both on, either one, or neither. Every lead is saved in your dashboard either way, and spam is never emailed.</p>
        <div className="space-y-3">
          <AlertToggle on={form.alerts.instant} title="Email for every lead" body="One email per new lead, as it arrives, with its label and score. No limit." action={setAlert.bind(null, form.id, "instant", !form.alerts.instant)} />
          <AlertToggle on={form.alerts.daily && PLANS[plan].dailySummary} locked={!PLANS[plan].dailySummary} title="Daily summary" body="A single email with the last 24 hours of leads, warm ones first. Spam is counted, not listed." action={setAlert.bind(null, form.id, "daily", !form.alerts.daily)} />
        </div>
        <div className="rounded-xl bg-raised px-4 py-3 text-[13px] text-ink-2">
          <p className="mb-1.5 font-medium text-ink">How the daily summary works</p>
          <ul className="list-disc space-y-1 pl-5">
            <li>It is sent once a day at <strong className="font-medium text-ink">8:00 am IST</strong>, which is <strong className="font-medium text-ink">2:30 am UTC</strong>. The time is the same for every account for now.</li>
            <li>It covers the 24 hours before it is sent. Switching on mid-day can include leads you were already emailed about.</li>
            <li>No new leads means no email that day.</li>
            <li>It does not replace the per-lead emails. With both switches on you get each lead as it arrives and the summary in the morning. With both off you get no emails, and leads still appear in your dashboard.</li>
            <li>Forms in your workspace that send to the same address share one summary email.</li>
          </ul>
        </div>
        {!PLANS[plan].dailySummary && <a href="/account?tab=plan" className="inline-block rounded-lg border-2 border-ink px-4 py-2 text-[14px] font-medium shadow-[2px_2px_0_var(--color-ink)]">Upgrade to Pro for daily summaries</a>}
      </section>
      <section className="space-y-4 border-t border-line pt-8">
        <h2 className="text-[16px]">AI scoring</h2>
        <form action={setScoringPaused.bind(null, form.id, !form.scoringPaused)}>
          <p className="mb-3 text-[14px] text-ink-2">{form.scoringPaused
            ? "Scoring is paused. New submissions are still saved and emailed, just without a warm, cold or spam label, and they don’t use your monthly scoring allowance. Submissions already scored keep their labels."
            : "Each new submission is read by AI and labelled warm, cold or spam. Pause it to stop scoring for this form. Leads are still saved and emailed."}</p>
          <Btn type="submit" variant="ghost">{form.scoringPaused ? "Resume scoring" : "Pause scoring"}</Btn>
        </form>
      </section>
      <section className="space-y-4 border-t border-line pt-8">
        <h2 className="text-[16px]">Form status</h2>
        <form action={setDisabled.bind(null, form.id, !form.disabled)}>
          <p className="mb-3 text-[14px] text-ink-2">{form.disabled ? "This form is disabled. The API answers “not found” and nothing is saved." : "Disable the form to stop accepting submissions. Existing ones are kept."}</p>
          <Btn type="submit" variant="ghost">{form.disabled ? "Enable form" : "Disable form"}</Btn>
        </form>
      </section>
      <section className="space-y-4 border-t border-line pt-8">
        <h2 className="text-[16px]">Danger zone</h2>
        <div>
          <p className="mb-3 text-[14px] text-ink-2">Generate a new access key. The old one stops working immediately, so update your site first or right after.</p>
          <ConfirmButton action={regenerateKey.bind(null, form.id)} confirmLabel="Replace key" size="md">Regenerate key</ConfirmButton>
        </div>
        <div>
          <p className="mb-3 text-[14px] text-ink-2">Delete this form and all of its submissions. This can’t be undone.</p>
          <ConfirmButton action={deleteForm.bind(null, form.id)} confirmLabel="Delete form and submissions" size="md">Delete form</ConfirmButton>
        </div>
      </section>
    </div>
  );
}
