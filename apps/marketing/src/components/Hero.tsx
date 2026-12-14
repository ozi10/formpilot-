import { SIGNUP_URL } from "./app-url";
import { Pill, Stamp, type Label } from "./ui";

const LEADS: { name: string; line: string; label: Label; score: number; rot: string; bg: string; delay: number }[] = [
  { name: "Priya Raman", line: "Need a quote for 40 seats, starting next month", label: "warm", score: 92, rot: "-2deg", bg: "bg-white", delay: 700 },
  { name: "Tom Becker", line: "Just looking around for now, thanks", label: "cold", score: 31, rot: "1.5deg", bg: "bg-white", delay: 1000 },
  { name: "SEO Rocket", line: "We can rank you #1 on Google in 7 days!!!", label: "spam", score: 2, rot: "-1deg", bg: "bg-white", delay: 1300 },
];

function LeadCard({ lead, className = "" }: { lead: (typeof LEADS)[number]; className?: string }) {
  return (
    <div className={`sticker relative w-[300px] shrink-0 rounded-2xl p-5 ${lead.bg} ${className}`} style={{ transform: `rotate(${lead.rot})` }}>
      <span className="land absolute -right-4 -top-5" style={{ animationDelay: `${lead.delay}ms` }}><Stamp label={lead.label} className="!text-[20px]" /></span>
      <p className="pr-14 font-semibold">{lead.name}</p>
      <p className="mt-1.5 text-[15px] leading-snug text-ink-2">{lead.line}</p>
      <p className="mt-3 font-mono text-[13px] text-ink-2 tnum">Score {lead.score}/100</p>
    </div>
  );
}

export function Hero() {
  return (
    <section className="relative overflow-hidden">
      {/* Loud colour sits in small shapes around the edges, never behind the text. */}
      <span aria-hidden="true" className="bob absolute -left-10 top-[58%] hidden size-28 rounded-full border-[2.5px] border-ink bg-pink lg:block" style={{ "--r": "0deg" } as React.CSSProperties} />
      <span aria-hidden="true" className="bob absolute right-[4%] top-[62%] hidden size-20 rotate-12 rounded-2xl border-[2.5px] border-ink bg-mint lg:block" style={{ "--r": "12deg", animationDelay: "1.2s" } as React.CSSProperties} />
      <span aria-hidden="true" className="bob absolute right-[30%] top-6 hidden size-10 rounded-full border-[2.5px] border-ink bg-cold lg:block" style={{ animationDelay: "2s" }} />

      <div className="relative mx-auto grid max-w-[1240px] gap-10 px-6 pb-12 pt-10 lg:grid-cols-[1fr_340px] lg:pt-16">
        <h1 className="chonk rise text-[clamp(84px,15vw,220px)]">
          Who’s<br /><span className="text-warm">warm</span><span className="text-pink">?</span>
        </h1>
        <div className="rise flex flex-col justify-end gap-6 lg:pb-6" style={{ animationDelay: "120ms" }}>
          <p className="text-[20px] font-semibold leading-snug">
            A form backend that saves every answer, reads it with AI and stamps it warm, cold or spam. You reply to the right people first.
          </p>
          <div className="flex flex-wrap gap-4">
            <Pill href={SIGNUP_URL} tone="warm" arrow>Make a free form</Pill>
            <Pill href="#product" tone="sun">See it sort</Pill>
          </div>
          <p className="text-[14px] text-ink-2">Free forever. Unlimited forms and submissions. No card.</p>
        </div>
      </div>

      <div aria-hidden="true" className="relative mx-auto max-w-[1240px] overflow-hidden px-6 pb-24 pt-10">
        <div className="flex items-start justify-center gap-6 max-md:flex-col max-md:items-center max-md:gap-10">
          <div className="relative">
            <div className="press absolute -top-20 right-8 z-10 hidden md:block">
              <div className="mx-auto h-12 w-7 rounded-t-full border-[2.5px] border-ink bg-warm" />
              <div className="sticker-sm -mt-1 h-9 w-24 rounded-lg bg-ink" />
            </div>
            <LeadCard lead={LEADS[0]!} />
          </div>
          <LeadCard lead={LEADS[1]!} className="md:mt-10" />
          <LeadCard lead={LEADS[2]!} className="md:mt-4" />
        </div>
      </div>
    </section>
  );
}

export function Marquee() {
  const words: [string, string][] = [["Build it.", "text-cold"], ["Share it.", "text-pink"], ["Score it.", "text-warm"], ["Reply first.", "text-mint"]];
  const row = [...words, ...words, ...words, ...words];
  return (
    <div aria-hidden="true" className="overflow-hidden border-y-[2.5px] border-ink bg-ink py-7">
      <div className="marquee flex w-max gap-14 whitespace-nowrap">
        {row.map(([w, c], i) => <span key={i} className={`chonk text-[clamp(52px,8vw,116px)] ${c}`}>{w}</span>)}
      </div>
    </div>
  );
}
