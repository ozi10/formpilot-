import { SIGNUP_URL } from "../components/app-url";
import { Pill } from "../components/ui";
import { LANDINGS } from "./landingCopy";
import { Crumbs, Shell } from "./Shell";

export function LandingPage({ path }: { path: string }) {
  const l = LANDINGS.find((x) => x.path === path)!;
  const others = LANDINGS.filter((x) => x.path !== path);
  return (
    <Shell>
      <article className="mx-auto max-w-[1180px] px-6 py-14 md:py-20">
        <Crumbs items={[["Home", "/"], [l.h1.join(" ")]]} />
        <div className="mt-8 grid gap-12 lg:grid-cols-[1.1fr_1fr] lg:items-start">
          <div>
            <h1 className="chonk text-[clamp(44px,7vw,84px)]">{l.h1[0]} <span className="text-warm">{l.h1[1]}</span></h1>
            <p className="mt-6 max-w-[36rem] text-[19px] text-ink-2">{l.intro}</p>
            <div className="mt-8 flex flex-wrap gap-4">
              <Pill href={SIGNUP_URL} tone="warm" arrow>Start free</Pill>
              <Pill href="/templates" tone="white">Form templates</Pill>
            </div>
          </div>
          <div className="sticker overflow-hidden rounded-2xl bg-ink">
            <div className="flex h-11 items-center border-b border-white/10 px-5 font-mono text-[12px] text-white/50">{l.code.file}</div>
            <pre className="overflow-x-auto p-5 font-mono text-[13px] leading-[22px] text-white"><code>{l.code.body}</code></pre>
          </div>
        </div>
        <section className="mt-20 grid gap-8 md:grid-cols-2">
          {l.sections.map((s) => (
            <div key={s.h}><h2 className="text-[24px] font-bold leading-tight">{s.h}</h2><p className="mt-3 text-ink-2">{s.p}</p></div>
          ))}
        </section>
        <section className="mt-20">
          <h2 className="text-[28px] font-bold leading-tight">Questions</h2>
          <div className="mt-6 space-y-4">
            {l.faq.map(([q, a]) => (
              <details key={q} className="sticker-sm group rounded-2xl bg-white px-5 py-4 open:bg-sun">
                <summary className="cursor-pointer list-none text-[17px] font-bold">{q}</summary>
                <p className="mt-3 max-w-[44rem] text-[15px] leading-6">{a}</p>
              </details>
            ))}
          </div>
        </section>
        <p className="mt-14 text-ink-2">Also: {others.map((o) => <a key={o.path} href={o.path} className="font-bold underline underline-offset-4">{o.h1.join(" ")}</a>)}, <a href="/templates/customer-feedback-form" className="font-bold underline underline-offset-4">customer feedback form template</a>.</p>
      </article>
    </Shell>
  );
}
