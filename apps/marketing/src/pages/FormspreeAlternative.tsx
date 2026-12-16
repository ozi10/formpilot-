import { FORM_TEMPLATES } from "@formpilot/shared";
import { SIGNUP_URL } from "../components/app-url";
import { Pill } from "../components/ui";
import { Crumbs, Shell } from "./Shell";

export const AS_OF = "15 December 2026";

/** Every Formspree cell cites what their own pages say, with the date we read them. "Not listed" means we did not find it on those pages, not that it does not exist. */
export const ROWS: [string, string, string][] = [
  ["Free plan submissions", "Unlimited forms and submissions. AI scoring covers 50 leads a month.", "50 submissions a month, unlimited forms (plans page)."],
  ["History on the free plan", "30 days.", "Submission archive of 30 days on Free. Paid plans list an unlimited archive (plans page)."],
  ["AI lead scoring", "Every lead stamped warm, cold or spam with a one-line reason. Your own rule per form (5 leads a month on Free).", "Not listed on their plans page or home page. They list Formshield, a machine-learning spam filter."],
  ["Spam handling", "AI marks likely spam. It goes to a review folder and is never deleted.", "Formshield, reCAPTCHA and restrict-to-domain on all plans. Custom spam rules and a custom honeypot are listed on Business."],
  ["Form builder", `Visual builder, hosted form pages, QR codes, ${FORM_TEMPLATES.length} templates, and wallpapers such as gradient, mesh, aurora, moving flow and a glass card.`, "Their home page describes forms as your own HTML sent to an endpoint. A visual form builder is not listed on the pages we read."],
  ["Integrations", "Email alerts. We have not shipped other integrations yet.", "Email, Slack, Discord and Telegram notifications on all plans. Google Sheets, HubSpot, Zapier and others on paid plans."],
  ["File uploads", "No file upload question in the builder today.", "Listed on paid plans, from 1 GB on Personal. Free lists 0 GB."],
  ["API and AI agents", "REST API and an MCP server, so Claude or Cursor can build forms and read leads.", "API access is listed on Professional. An MCP server is not listed."],
  ["Security and compliance", "No compliance certifications to claim yet.", "Their home page says SOC 2 Type II certified and GDPR and CCPA compliant."],
  ["Price", "Free forever. Pro is ₹399 a month and Business is ₹1,499 a month. Paid plans are not on sale yet.", "Free, then paid plans in US dollars. Their plan cards show $10, $20 and $60 a month; the same page's text also shows $15, $30 and $90 monthly figures. Check their page."],
];

const faq: [string, string][] = [
  ["Is Fillinn a Formspree alternative?", "For one job, yes: collecting form submissions without writing server code. Fillinn adds a visual builder, hosted pages and AI scoring that stamps each lead warm, cold or spam. Formspree has more integrations, file uploads and compliance statements today, so it depends on what you need."],
  ["Does Formspree have AI lead scoring?", `We did not find lead scoring on their plans page or home page when we read them on ${AS_OF}. They do list Formshield, a machine-learning spam filter. That is spam filtering, not a warm or cold label.`],
  ["Can I use both while I switch?", "Yes. Make a form in Fillinn and point one form at it while the rest stay on Formspree. Compare a week of enquiries, then move the others if it helps."],
  ["Can Fillinn receive file uploads?", "Not today. The builder has no file upload question. If you need uploads, Formspree lists them on paid plans."],
];

export function FormspreeAlternative() {
  return (
    <Shell>
      <article className="mx-auto max-w-[1180px] px-6 py-14 md:py-20">
        <Crumbs items={[["Home", "/"], ["Formspree alternative"]]} />
        <h1 className="chonk mt-8 text-[clamp(44px,7vw,88px)]">A Formspree <span className="text-warm">alternative</span> that scores your leads</h1>
        <p className="mt-6 max-w-[42rem] text-[19px] text-ink-2"><strong className="text-ink">The short version:</strong> both tools take a form submission and email it to you. Fillinn also reads each answer and stamps it warm, cold or spam, and it includes a form builder. Formspree has more integrations, file uploads and compliance statements. Pick the one that matches the job.</p>
        <div className="mt-8 flex flex-wrap gap-4">
          <Pill href={SIGNUP_URL} tone="warm" arrow>Try Fillinn free</Pill>
          <Pill href="/templates" tone="white">Browse templates</Pill>
        </div>
        <p className="mt-6 max-w-[42rem] rounded-xl border-2 border-ink bg-white p-4 text-[14px] text-ink-2">Facts about Formspree come from <a className="underline" href="https://formspree.io/plans" rel="nofollow noopener">formspree.io/plans</a> and <a className="underline" href="https://formspree.io" rel="nofollow noopener">formspree.io</a>, read on {AS_OF}. "Not listed" means we did not find it on those pages, not that it does not exist. Their pages show some numbers that differ from each other, so check their site before you decide. Fillinn is not affiliated with Formspree.</p>

        <section className="mt-16">
          <h2 className="text-[28px] font-bold leading-tight">Side by side</h2>
          <div className="mt-6 overflow-x-auto">
            <table className="sticker w-full min-w-[720px] border-separate border-spacing-0 overflow-hidden rounded-2xl bg-white text-left text-[15px]">
              <caption className="sr-only">Fillinn compared with Formspree, with Formspree facts as of {AS_OF}</caption>
              <thead><tr className="bg-sun"><th scope="col" className="p-4">What you are comparing</th><th scope="col" className="p-4">Fillinn</th><th scope="col" className="p-4">Formspree (as of {AS_OF})</th></tr></thead>
              <tbody>
                {ROWS.map(([k, a, b]) => (
                  <tr key={k} className="align-top"><th scope="row" className="border-t-2 border-ink/10 p-4 font-bold">{k}</th><td className="border-t-2 border-ink/10 p-4 text-ink-2">{a}</td><td className="border-t-2 border-ink/10 p-4 text-ink-2">{b}</td></tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="mt-16 grid gap-10 md:grid-cols-2">
          <div className="sticker rounded-2xl bg-white p-6">
            <h2 className="text-[24px] font-bold">Choose Fillinn if</h2>
            <ul className="mt-4 list-disc space-y-2 pl-6 text-ink-2">
              <li>You get enquiries and want the likely buyers sorted before you read anything.</li>
              <li>You want a form builder with hosted pages, a QR code and a bold, branded look.</li>
              <li>You want to write what a good lead looks like in plain words, such as "budget over ₹50,000".</li>
              <li>You want Claude or Cursor to build your forms and read your leads.</li>
              <li>You want pricing in rupees and a free plan with unlimited submissions.</li>
            </ul>
          </div>
          <div className="sticker rounded-2xl bg-white p-6">
            <h2 className="text-[24px] font-bold">Choose Formspree if</h2>
            <ul className="mt-4 list-disc space-y-2 pl-6 text-ink-2">
              <li>You need file uploads.</li>
              <li>You need Google Sheets, HubSpot, Zapier or other integrations working today.</li>
              <li>You need a vendor that states SOC 2 Type II and GDPR compliance.</li>
              <li>You prefer to write your own HTML and use their React or Ajax libraries.</li>
              <li>You want custom spam rules and a rules engine, which they list on Business.</li>
            </ul>
          </div>
        </section>

        <section className="mt-16">
          <h2 className="text-[28px] font-bold leading-tight">Switching, or trying both</h2>
          <ol className="mt-6 grid gap-5 md:grid-cols-3">
            {["Make a form in Fillinn. Pick a template or start blank.", "Replace the endpoint in your form's action with the one Fillinn gives you, or share the hosted link.", "Run both for a week. Compare how long it takes you to find the good leads."].map((s, i) => (
              <li key={i} className="sticker-sm rounded-2xl bg-white p-5"><span className="chonk text-[40px] text-warm">{i + 1}</span><p className="mt-2 text-[16px]">{s}</p></li>
            ))}
          </ol>
        </section>

        <section className="mt-16">
          <h2 className="text-[28px] font-bold leading-tight">Questions</h2>
          <div className="mt-6 space-y-4">
            {faq.map(([q, a]) => (
              <details key={q} className="sticker-sm group rounded-2xl bg-white px-5 py-4 open:bg-sun">
                <summary className="cursor-pointer list-none text-[17px] font-bold">{q}</summary>
                <p className="mt-3 max-w-[44rem] text-[15px] leading-6">{a}</p>
              </details>
            ))}
          </div>
        </section>
      </article>
    </Shell>
  );
}

export const formspreeFaq = faq;
