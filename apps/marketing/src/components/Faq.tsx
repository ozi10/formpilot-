import { Plus } from "lucide-react";

const items = [
  ["What happens when I pass my limit?", "Nothing is lost. Submissions are unlimited on every plan, so they are still saved and emailed. Only AI scoring pauses until the month resets or you upgrade, and the email says so."],
  ["Does scoring slow down my visitors?", "Slightly. The submission is saved first, then scored, so the confirmation can take a couple of seconds longer than a plain form. If scoring ever fails, the lead is still saved and emailed unscored."],
  ["Is my email address exposed in my HTML?", "No. Your form carries only a public access key. The destination address is stored on our side, and you verify it before the first send."],
  ["What if a real lead is marked spam?", "Spam is never deleted. It goes to a review folder, and only high-confidence results are filtered. You can correct any label."],
  ["Who reads my submissions?", "An open AI model hosted by Groq classifies each one. It is listed as a subprocessor, alongside Resend, Neon and AWS."],
  ["Can I use it from Claude or my own code?", "Yes. Create a token under API access in the dashboard, then add the fillin-mcp server to Claude or Cursor, or call the REST API directly. A token acts as you and can be revoked any time."],
  ["Can people scan a QR code to fill my form?", "Yes. Every form has a hosted page, and the Share tab shows a QR code for it that you can download as PNG or SVG for flyers, menus or shop windows."],
  ["How does it know what a good lead is?", "You write the criteria per form, for example “project budget over $5,000”. The free plan uses basic criteria."],
];

export function Faq() {
  return (
    <section id="faq" className="border-t border-line">
      <div data-group className="mx-auto max-w-[760px] px-6 py-24">
        <h2 className="mb-12 text-center text-[38px] leading-[1.05] md:text-[56px]">Good questions</h2>
        <div className="divide-y divide-line border-y border-line">
          {items.map(([q, a]) => (
            <details key={q} className="group py-5">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-6 text-[16px] font-medium [&::-webkit-details-marker]:hidden">
                {q}
                <Plus size={18} strokeWidth={1.5} className="shrink-0 text-ink-3 transition-transform duration-300 ease-[var(--ease-out)] group-open:rotate-45" />
              </summary>
              <p className="mt-3 max-w-[36rem] text-[15px] leading-6 text-ink-2">{a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
