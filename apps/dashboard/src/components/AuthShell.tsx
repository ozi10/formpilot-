import Link from "next/link";
import { Check } from "lucide-react";
import { Logo } from "./Logo";

type Side = "signup" | "login" | "password";

const SITE = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:5173";

function Lead({ name, line, label, score, rotate, className = "" }: { name: string; line: string; label: "warm" | "cold" | "spam"; score: number; rotate: string; className?: string }) {
  const tone = { warm: "var(--color-warm)", cold: "var(--color-cold)", spam: "var(--color-spam)" }[label];
  return (
    <div className={`sticker relative rounded-2xl bg-white p-4 text-ink ${className}`} style={{ rotate }}>
      <span className="stamp absolute -right-3 -top-4 !text-[17px]" style={{ color: tone }}>{label}</span>
      <p className="pr-12 font-semibold">{name}</p>
      <p className="mt-1 text-[14px] leading-snug text-ink-2">{line}</p>
      <p className="mt-2 font-mono text-[12px] text-ink-3 tnum">Score {score}/100</p>
    </div>
  );
}

/** The coloured half: one loud statement and a glimpse of the product. */
function Panel({ side }: { side: Side }) {
  if (side === "signup") return (
    <div className="flex h-full flex-col justify-between gap-8 overflow-hidden bg-warm px-6 py-7 lg:p-12">
      <p className="display text-[clamp(44px,6.5vw,104px)]">Who’s<br /><span className="text-white [text-shadow:4px_4px_0_var(--color-ink)]">warm</span>?</p>
      <ul className="space-y-3 text-[16px] font-semibold max-lg:hidden">
        {["Unlimited forms and submissions", "50 AI-scored leads a month, free", "Hosted link, embed and QR code", "No card needed"].map((t) => (
          <li key={t} className="flex items-center gap-3"><span className="grid size-7 shrink-0 place-items-center rounded-full border-2 border-ink bg-sun"><Check size={15} strokeWidth={3} /></span>{t}</li>
        ))}
      </ul>
      <div className="relative hidden h-[240px] lg:block">
        <Lead name="Priya Raman" line="Need a quote for 40 seats, starting next month" label="warm" score={92} rotate="-3deg" className="absolute left-0 top-2 w-[260px]" />
        <Lead name="SEO Rocket" line="Rank #1 on Google in 7 days!!!" label="spam" score={2} rotate="4deg" className="absolute left-[46%] top-8 w-[230px]" />
      </div>
    </div>
  );
  if (side === "login") return (
    <div className="flex h-full flex-col gap-8 overflow-hidden bg-cold px-6 py-7 text-white lg:p-12">
      <p className="display text-[clamp(44px,6.5vw,104px)]">Your leads<br /><span className="text-sun [text-shadow:4px_4px_0_var(--color-ink)]">waited</span></p>
      <p className="-mt-4 text-[17px] font-semibold text-white max-lg:hidden">Sorted warm, cold and spam while you were away.</p>
      <div className="relative mt-auto mb-4 hidden h-[230px] lg:block">
        <Lead name="Diego Alvarez" line="Can we get a demo on Thursday?" label="warm" score={84} rotate="-2deg" className="absolute left-0 top-0 w-[270px]" />
        <Lead name="Mina Sato" line="Do you have a student discount?" label="cold" score={44} rotate="3deg" className="absolute left-[38%] top-[96px] w-[250px]" />
      </div>
    </div>
  );
  return (
    <div className="flex h-full flex-col justify-end gap-6 overflow-hidden bg-mint px-6 py-7 lg:p-12">
      <p className="display text-[clamp(44px,6.5vw,104px)]">Happens<br /><span className="text-white [text-shadow:4px_4px_0_var(--color-ink)]">to all of us</span></p>
      <p className="text-[16px] font-medium max-lg:hidden">We’ll email a link to choose a new one. Your forms and leads stay exactly where they are.</p>
    </div>
  );
}

export function AuthShell({ side, title, sub, children }: { side: Side; title: string; sub?: React.ReactNode; children: React.ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-col lg:grid lg:grid-cols-2 lg:grid-rows-[auto_1fr]">
      <header className="flex items-center justify-between px-6 py-5 lg:col-start-2 lg:row-start-1 lg:px-12 lg:py-8">
        <a href={SITE} aria-label="Fillin home"><Logo /></a>
        {side === "signup" ? <Link href="/login" className="text-[13px] font-bold uppercase tracking-[0.06em] underline-offset-4 hover:underline">Sign in</Link>
          : side === "login" ? <Link href="/signup" className="text-[13px] font-bold uppercase tracking-[0.06em] underline-offset-4 hover:underline">Create account</Link> : null}
      </header>
      <aside className="border-y-2 border-ink lg:sticky lg:top-0 lg:col-start-1 lg:row-span-2 lg:row-start-1 lg:h-dvh lg:border-y-0 lg:border-r-2">
        <Panel side={side} />
      </aside>
      <main className="mx-auto flex w-full max-w-[420px] flex-1 flex-col justify-center px-6 py-10 lg:col-start-2 lg:row-start-2 lg:pb-24">
        <h1 className="rise text-[clamp(36px,4vw,44px)]">{title}</h1>
        {sub && <div className="rise mb-8 mt-3 text-[15px] text-ink-2" style={{ "--d": 1 } as React.CSSProperties}>{sub}</div>}
        <div className="rise" style={{ "--d": 2 } as React.CSSProperties}>{children}</div>
      </main>
    </div>
  );
}
