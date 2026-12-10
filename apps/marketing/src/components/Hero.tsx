import { Button } from "./Button";
import { SIGNUP_URL } from "./app-url";
import { LabelTag, ScoreRuler, type Label } from "./ScoreRuler";

const rows: { name: string; note: string; label: Label; score: number; t: string }[] = [
  { name: "Priya Raman", note: "Need a quote for a 12-page site, launch in March", label: "warm", score: 91, t: "2m" },
  { name: "Daniel Okafor", note: "Budget around 4L, want a call this week", label: "warm", score: 84, t: "14m" },
  { name: "Meera Iyer", note: "Do you also do logo design later on?", label: "cold", score: 38, t: "1h" },
  { name: "Tom Becker", note: "What are your office hours", label: "cold", score: 22, t: "3h" },
  { name: "seo-rank-boost", note: "Buy 5000 backlinks cheap, click here", label: "spam", score: 3, t: "5h" },
];

export function Hero() {
  return (
    <section id="top" className="mx-auto grid max-w-[1200px] items-center gap-14 px-6 pb-24 pt-16 md:pt-24 lg:grid-cols-[5fr_7fr]">
      <div>
        <h1 data-hero="h1" className="text-[40px] leading-[1.04] tracking-[-0.03em] md:text-[64px]">
          Know which leads to answer first
        </h1>
        <p data-hero="p" className="mt-6 max-w-[34rem] text-[18px] leading-[28px] text-ink-2">
          Point your form at FormPilot. Every submission is saved, scored spam, warm or cold, and emailed to you with the label in the subject.
        </p>
        <div data-hero="cta" className="mt-9 flex flex-wrap items-center gap-3">
          <Button href={SIGNUP_URL} arrow>Start free</Button>
          <Button href="#how" variant="ghost">See how it works</Button>
        </div>
        <p data-hero="note" className="mt-5 text-[13px] text-ink-3">The free plan includes 250 submissions a month, no card.</p>
      </div>

      <div data-parallax>
        <div data-hero="card" className="overflow-hidden rounded-2xl border border-line bg-card shadow-[0_8px_24px_rgb(27_26_23/0.06)]">
          <div className="flex h-12 items-center justify-between border-b border-line px-5">
            <span className="text-[14px] font-medium">Contact form</span>
            <span className="font-mono text-[12px] text-ink-3">Sorted by score</span>
          </div>
          <ul>
            {rows.map((r, i) => (
              <li key={r.name} data-hero="row" className={`grid grid-cols-[1fr_auto] items-center gap-x-6 gap-y-1 px-5 py-4 sm:grid-cols-[minmax(0,1fr)_112px_72px] ${i < rows.length - 1 ? "border-b border-line" : ""} ${i === 0 ? "bg-warm-soft/60" : ""}`}>
                <div className="min-w-0">
                  <div className="flex items-center gap-3">
                    <span className="text-[14px] font-medium">{r.name}</span>
                    <LabelTag label={r.label} />
                  </div>
                  <p className="mt-0.5 truncate text-[14px] text-ink-2">{r.note}</p>
                </div>
                <div className="hidden sm:block"><ScoreRuler score={r.score} label={r.label} motion="hero" /></div>
                <div className="whitespace-nowrap text-right font-mono text-[12px] text-ink-3 tnum"><span className="text-ink-2">{r.score}</span> · {r.t}</div>
              </li>
            ))}
          </ul>
        </div>
        <p className="mt-3 text-[12px] text-ink-3">Sample submissions, scored against the criteria “web projects over ₹50,000”.</p>
      </div>
    </section>
  );
}
