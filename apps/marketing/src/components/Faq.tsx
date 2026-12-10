import { Plus } from "lucide-react";

const items = [
  ["What happens when I pass my limit?", "Nothing is lost. Submissions are still saved and emailed. AI scoring pauses until the month resets or you upgrade, and the email says so."],
  ["Does scoring slow down my visitors?", "No. The submission is saved first and the visitor gets their response straight away. Scoring runs afterwards in a queue."],
  ["Is my email address exposed in my HTML?", "No. Your form carries only a public access key. The destination address is stored on our side, and you verify it before the first send."],
  ["What if a real lead is marked spam?", "Spam is never deleted. It goes to a review folder, and only high-confidence results are filtered. You can correct any label."],
  ["Who reads my submissions?", "An AI model from Anthropic classifies each one. It is listed as a subprocessor, alongside Resend, Neon and Cloudflare."],
  ["How does it know what a good lead is?", "You write the criteria per form, for example “project budget over ₹50,000”. The free plan uses basic criteria."],
];

export function Faq() {
  return (
    <section id="faq" className="border-t border-line">
      <div data-group className="mx-auto grid max-w-[1200px] gap-12 px-6 py-24 lg:grid-cols-[5fr_7fr] lg:gap-14">
        <h2 className="text-[32px] leading-[1.1] tracking-[-0.02em] md:text-[40px]">Questions</h2>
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
