import { Button } from "./Button";
import { SIGNUP_URL } from "./app-url";
import { ScoreRuler, type Label } from "./ScoreRuler";
import { Stamp } from "./Sketch";

const tickets: { name: string; from: string; note: string; label: Label; score: number; t: string; tilt: number }[] = [
  { name: "Jordan Ellis", from: "ellisdesign.co", note: "Need a quote for a 12-page site, launch in March. Budget is set aside.", label: "warm", score: 91, t: "2m", tilt: -1.5 },
  { name: "Taylor Brooks", from: "gmail.com", note: "Do you also do logo design later on?", label: "cold", score: 38, t: "1h", tilt: 1.2 },
  { name: "seo-rank-boost", from: "mail.ru", note: "Buy 5000 backlinks cheap, click here", label: "spam", score: 3, t: "5h", tilt: -0.8 },
];

export function Hero() {
  return (
    <section id="top" className="relative overflow-x-clip">
      <div className="mx-auto grid max-w-[1100px] items-center gap-14 px-6 pb-24 pt-14 md:pt-20 lg:grid-cols-[1fr_480px] lg:gap-12">
        <div>
          <p data-hero="note" className="text-[14px] text-ink-3">Form backend with AI lead triage</p>
          <h1 data-hero="h1" className="mt-5 text-[48px] leading-[1.02] md:text-[76px]">Forms that know who’s <em>warm</em></h1>
          <p data-hero="p" className="mt-6 max-w-[33rem] text-[19px] leading-[29px] text-ink-2">
            Build a form like writing a doc. Every answer is saved, read by AI and stamped warm, cold or spam, so you reply to the right people first.
          </p>
          <div data-hero="cta" className="mt-9 flex flex-wrap items-center gap-3">
            <Button href={SIGNUP_URL} arrow>Create a free form</Button>
            <Button href="#how" variant="ghost">See how it works</Button>
          </div>
          <p data-hero="note" className="mt-5 text-[13px] text-ink-3">Free forever. Unlimited forms and submissions. No card.</p>
        </div>

        {/* The mail room: leads arrive as tickets and get stamped. */}
        <div data-parallax data-hero="card" className="relative">
          <div className="absolute -inset-x-6 -inset-y-8 -z-10 rounded-[32px] bg-paper-2 grain" aria-hidden="true" />
          <div className="mb-4 flex items-baseline justify-between px-1 font-mono text-[12px] text-ink-3"><span>Inbox · quote form</span><span>3 new</span></div>
          <ol className="space-y-4">
            {tickets.map((k) => (
              <li key={k.name} data-hero="row" className="ticket grid grid-cols-[64px_1fr]" style={{ rotate: `${k.tilt}deg` }}>
                <div className="ticket-stub flex flex-col items-center justify-center gap-1 py-4 font-mono text-[11px] text-ink-3">
                  <span className="text-[20px] leading-none text-ink tnum">{k.score}</span>
                  <span>{k.t}</span>
                </div>
                <div className="relative min-w-0 py-4 pl-5 pr-4 sm:pr-28">
                  <p className="text-[15px] font-semibold">{k.name} <span className="font-normal text-ink-3">· {k.from}</span></p>
                  <p className="mt-1 text-[14px] leading-[21px] text-ink-2">{k.note}</p>
                  <div className="mt-3 max-w-[220px]"><ScoreRuler score={k.score} label={k.label} wide motion="hero" /></div>
                  <div className="mt-3 sm:absolute sm:right-4 sm:top-1/2 sm:mt-0 sm:-translate-y-1/2">
                    {k.label === "warm" && <Stamp tone="warm" sub="reply today" rotate={-9}>Warm</Stamp>}
                    {k.label === "cold" && <Stamp tone="cold" sub="when free" rotate={6}>Cold</Stamp>}
                    {k.label === "spam" && <Stamp tone="spam" sub="held" rotate={-4}>Spam</Stamp>}
                  </div>
                </div>
              </li>
            ))}
          </ol>
          <p className="mt-5 px-1 text-[12px] text-ink-3">Sample leads, scored against “web projects over $5,000”.</p>
        </div>
      </div>
    </section>
  );
}
