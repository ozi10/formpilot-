import { FORM_TEMPLATES, type Condition, type FormField, type FormTemplate } from "@formpilot/shared";
import { SIGNUP_URL } from "../components/app-url";
import { Pill, Stamp } from "../components/ui";
import { copyOf, slugFor } from "./templateCopy";
import { FormPreview } from "./FormPreview";
import { Crumbs, Shell } from "./Shell";

export const templateTitle = (t: FormTemplate) => copyOf(t.id).title ?? t.name;
export const templateUrl = (t: FormTemplate) => `/templates/${slugFor(t.id)}`;

function describe(c: Condition, fields: FormField[]) {
  const label = fields.find((f) => f.name === c.field)?.label ?? c.field;
  const v = c.value ?? "";
  const rule = c.op === "equals" ? `is "${v}"` : c.op === "not_equals" ? `is not "${v}"` : c.op === "contains" ? `contains "${v}"` : c.op === "gte" ? `is at least ${v}` : c.op === "lte" ? `is at most ${v}` : "has been filled in";
  return `"${label}" ${rule}`;
}

export function faqFor(t: FormTemplate): [string, string][] {
  const name = templateTitle(t).toLowerCase();
  const conditional = t.fields.some((f) => f.showIf);
  return [
    [`Is the ${name} template free?`, "Yes. Fillinn's free plan has unlimited forms and unlimited submissions. Free forms carry a small \"Powered by Fillinn\" link, and AI scoring covers 50 leads a month. After that, submissions are still saved and emailed, just without a score."],
    [`Can I change the questions?`, `Yes. Edit the wording and the options, add or remove questions, and change what is required.${conditional ? " Questions that appear only after a certain answer work on the hosted page and in the script embed, not in a pasted HTML form." : ""}`],
    [`How do I put it on my website?`, "Every form gets a hosted link and a QR code you can share. You can also paste a plain HTML form or call a fetch endpoint. The email address you receive answers at is stored on our side, so it never appears in your HTML."],
  ];
}

export function TemplatePage({ id }: { id: string }) {
  const t = FORM_TEMPLATES.find((x) => x.id === id)!;
  const c = copyOf(t.id);
  const title = templateTitle(t);
  const conditional = t.fields.filter((f) => f.showIf);
  const related = [...FORM_TEMPLATES.filter((x) => x.id !== t.id && x.group === t.group), ...FORM_TEMPLATES.filter((x) => x.id !== t.id && x.group !== t.group)].slice(0, 4);
  return (
    <Shell>
      <article className="mx-auto max-w-[1180px] px-6 py-14 md:py-20">
        <Crumbs items={[["Home", "/"], ["Templates", "/templates"], [title]]} />
        <div className="mt-8 grid gap-12 lg:grid-cols-[1.1fr_1fr] lg:items-start">
          <div>
            <p className="inline-block rounded-full border-2 border-ink bg-sun px-3 py-1 text-[13px] font-bold uppercase tracking-[0.06em]">{t.group}</p>
            <h1 className="chonk mt-5 text-[clamp(44px,7vw,84px)]">{title} <span className="text-warm">template</span></h1>
            <p className="mt-6 max-w-[34rem] text-[19px] text-ink-2">{c.intro}</p>
            <p className="mt-4 max-w-[34rem] text-[17px] text-ink-2"><strong className="text-ink">Made for:</strong> {c.who}</p>
            <div className="mt-8 flex flex-wrap gap-4">
              <Pill href={SIGNUP_URL} tone="warm" arrow>Use this template free</Pill>
              <Pill href="/templates" tone="white">All templates</Pill>
            </div>
          </div>
          <FormPreview title={title} fields={t.fields} />
        </div>

        <section className="mt-20 grid gap-12 lg:grid-cols-2">
          <div>
            <h2 className="text-[28px] font-bold leading-tight">What is in this form</h2>
            <p className="mt-3 text-ink-2">{t.blurb} {t.fields.length} questions, {t.fields.filter((f) => f.required).length} of them required.</p>
            {conditional.length > 0 && (
              <>
                <h3 className="mt-6 text-[18px] font-bold">Questions that appear only when needed</h3>
                <ul className="mt-3 list-disc space-y-2 pl-6 text-ink-2">
                  {conditional.map((f) => <li key={f.name}>"{f.label}" appears only when {describe(f.showIf!, t.fields)}.</li>)}
                </ul>
                <p className="mt-3 text-[14px] text-ink-3">These work on the hosted page and in the script embed, not in a pasted HTML form.</p>
              </>
            )}
          </div>
          <div>
            <h2 className="text-[28px] font-bold leading-tight">How Fillinn handles each answer</h2>
            {c.scored ? (
              <>
                <p className="mt-3 text-ink-2">You write what a good lead looks like for this form. Fillinn reads every submission against it, stamps it warm, cold or spam, and adds a one-line reason to the email.</p>
                <p className="mt-4 rounded-xl border-2 border-ink bg-white p-4 text-[15px]"><strong>Example rule:</strong> {c.scored.criteria}</p>
                <ul className="mt-4 space-y-3">
                  <li className="sticker-sm rounded-xl bg-white p-4"><Stamp label="warm" /> <span className="ml-2 font-bold">{c.scored.warm[0]}</span><p className="mt-2 text-[15px] text-ink-2">"{c.scored.warm[1]}"</p></li>
                  <li className="sticker-sm rounded-xl bg-white p-4"><Stamp label="cold" /> <span className="ml-2 font-bold">{c.scored.cold[0]}</span><p className="mt-2 text-[15px] text-ink-2">"{c.scored.cold[1]}"</p></li>
                </ul>
                <p className="mt-4 text-[14px] text-ink-3">Names and messages above are made up for illustration. On the free plan, AI scoring covers 50 leads a month, and your own rule applies to 5 of them. Spam goes to a review folder and is never deleted.</p>
              </>
            ) : (
              <p className="mt-3 text-ink-2">{c.notScored}</p>
            )}
          </div>
        </section>

        <section className="mt-20">
          <h2 className="text-[28px] font-bold leading-tight">Set it up in about a minute</h2>
          <ol className="mt-6 grid gap-5 md:grid-cols-3">
            {["Pick this template when you make a form. Change any wording you like.", "Choose a look: a plain card or a gradient, mesh, aurora, moving or glass background.", "Share the hosted link or QR code, or paste the form on your site. Answers arrive by email."].map((s, i) => (
              <li key={i} className="sticker-sm rounded-2xl bg-white p-5"><span className="chonk text-[40px] text-warm">{i + 1}</span><p className="mt-2 text-[16px]">{s}</p></li>
            ))}
          </ol>
        </section>

        <section className="mt-20">
          <h2 className="text-[28px] font-bold leading-tight">Questions about this template</h2>
          <div className="mt-6 space-y-4">
            {faqFor(t).map(([q, a]) => (
              <details key={q} className="sticker-sm group rounded-2xl bg-white px-5 py-4 open:bg-sun">
                <summary className="cursor-pointer list-none text-[17px] font-bold">{q}</summary>
                <p className="mt-3 max-w-[44rem] text-[15px] leading-6">{a}</p>
              </details>
            ))}
          </div>
        </section>

        <section className="mt-20">
          <h2 className="text-[28px] font-bold leading-tight">More templates</h2>
          <ul className="mt-6 grid gap-4 sm:grid-cols-2">
            {related.map((r) => (
              <li key={r.id}><a href={templateUrl(r)} className="sticker-sm block rounded-2xl bg-white p-5 [@media(hover:hover)]:hover:bg-sun"><span className="text-[13px] font-bold uppercase tracking-[0.06em] text-ink-3">{r.group}</span><span className="mt-1 block text-[19px] font-bold">{templateTitle(r)}</span><span className="mt-1 block text-[15px] text-ink-2">{r.blurb}</span></a></li>
            ))}
          </ul>
        </section>
      </article>
    </Shell>
  );
}
