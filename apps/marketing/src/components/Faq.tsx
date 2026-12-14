import { Plus } from "lucide-react";

export const faqItems = [
  ["What happens when I pass my limit?", "Nothing is lost. Submissions are unlimited on every plan, so they are still saved and emailed. Only AI scoring pauses until the month resets or you upgrade, and the email says so."],
  ["Does scoring slow down my visitors?", "Slightly. The submission is saved first, then scored, so the confirmation can take a couple of seconds longer than a plain form. If scoring ever fails, the lead is still saved and emailed unscored."],
  ["Is my email address exposed in my HTML?", "No. Your form carries only a public access key. The destination address is stored on our side, and you verify it before the first send."],
  ["What if a real lead is marked spam?", "Spam is never deleted. It goes to a review folder, and only high-confidence results are filtered. You can correct any label."],
  ["Who reads my submissions?", "An open AI model hosted by Groq classifies each one. It is listed as a subprocessor, alongside Resend, Neon and AWS."],
  ["Can I use it from Claude or my own code?", "Yes. Create a token under API access in the dashboard, then add the fillin-mcp server to Claude or Cursor, or call the REST API directly. A token acts as you and can be revoked any time."],
  ["Can people scan a QR code to fill my form?", "Yes. Every form has a hosted page, and the Share tab shows a QR code for it that you can download as PNG or SVG for flyers, menus or shop windows."],
  ["How does it know what a good lead is?", "You write the criteria per form, for example “project budget over ₹50,000”. On the free plan your own criteria are used for 5 scored leads a month. Paid plans use them on every scored lead."],
];

export function Faq() {
  return (
    <section id="faq" className="border-t-[2.5px] border-ink bg-paper-2">
      <div className="mx-auto grid max-w-[1180px] gap-12 px-6 py-28 lg:grid-cols-[4fr_7fr]">
        <h2 className="chonk text-[clamp(52px,7vw,104px)]">Good<br /><span className="text-grape">questions</span></h2>
        <div className="space-y-4">
          {faqItems.map(([q, a]) => (
            <details key={q} className="sticker-sm group rounded-2xl bg-white px-5 py-4 open:bg-sun">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-6 text-[17px] font-bold">
                {q}
                <span className="grid size-8 shrink-0 place-items-center rounded-full border-[2.5px] border-ink bg-white transition-transform duration-300 ease-[var(--ease-out)] group-open:rotate-45"><Plus size={16} strokeWidth={3} /></span>
              </summary>
              <p className="mt-3 max-w-[40rem] text-[15px] leading-6">{a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
