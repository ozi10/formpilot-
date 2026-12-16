import { CookieBanner } from "../components/CookieBanner";
import { Mark } from "../components/Mark";
import { CONTACT_URL, LOGIN_URL } from "../components/app-url";
import { OPEN_EVENT } from "../consent";
import { PRIVACY, TERMS, UPDATED, type Doc } from "./content";

const link = "underline-offset-4 decoration-2 [@media(hover:hover)]:hover:text-white [@media(hover:hover)]:hover:underline";

export function LegalPage({ kind }: { kind: "privacy" | "terms" }) {
  const doc: Doc = kind === "privacy" ? PRIVACY : TERMS;
  return (
    <div className="flex min-h-screen flex-col">
      <header className="border-b-[2.5px] border-ink">
        <div className="mx-auto flex max-w-[1180px] items-center justify-between px-6 py-4">
          <a href="/" className="flex items-center gap-2.5 text-[20px] font-bold tracking-[-0.02em]"><Mark size={36} />Fillinn</a>
          <nav aria-label="Legal" className="flex items-center gap-5 text-[14px] font-semibold">
            <a href="/privacy" aria-current={kind === "privacy" ? "page" : undefined} className={kind === "privacy" ? "underline decoration-2 underline-offset-4" : ""}>Privacy</a>
            <a href="/terms" aria-current={kind === "terms" ? "page" : undefined} className={kind === "terms" ? "underline decoration-2 underline-offset-4" : ""}>Terms</a>
            <a href={LOGIN_URL} className="hidden sm:inline">Sign in</a>
          </nav>
        </div>
      </header>

      <main className="mx-auto w-full max-w-[1180px] flex-1 px-6 py-14 md:py-20">
        <div className="grid gap-12 lg:grid-cols-[220px_minmax(0,1fr)]">
          <aside className="hidden lg:block">
            <nav aria-label="On this page" className="sticky top-8 text-[14px]">
              <p className="mb-3 font-bold">On this page</p>
              <ol className="space-y-2 text-ink-2">
                {doc.sections.map((s, i) => <li key={s.id}><a href={`#${s.id}`} className="[@media(hover:hover)]:hover:text-ink">{i + 1}. {s.heading}</a></li>)}
              </ol>
            </nav>
          </aside>
          <article className="max-w-[720px] text-[16px] leading-7 text-ink-2 [&_h3]:mb-2 [&_h3]:mt-6 [&_h3]:text-[16px] [&_h3]:font-bold [&_h3]:text-ink [&_li]:pl-1 [&_p]:mt-4 [&_strong]:text-ink [&_ul]:mt-4 [&_ul]:list-disc [&_ul]:space-y-2 [&_ul]:pl-6">
            <h1 className="chonk text-[clamp(40px,7vw,72px)] leading-[0.95] text-ink">{doc.title}</h1>
            <p className="!mt-5 text-[14px] text-ink-3">Last updated {UPDATED}</p>
            <div className="mt-6 text-[17px]">{doc.intro}</div>
            {doc.sections.map((s, i) => (
              <section key={s.id} id={s.id} className="mt-12 scroll-mt-8">
                <h2 className="text-[22px] font-bold leading-tight text-ink">{i + 1}. {s.heading}</h2>
                {s.body}
              </section>
            ))}
          </article>
        </div>
      </main>

      <footer className="bg-ink text-[14px] text-white/70">
        <div className="mx-auto flex max-w-[1180px] flex-col justify-between gap-4 px-6 py-7 md:flex-row md:items-center">
          <a href="/" className="text-[18px] font-bold text-white">Fillinn</a>
          <nav aria-label="Footer" className="flex flex-wrap items-center gap-x-6 gap-y-2">
            <a href="/privacy" className={link}>Privacy</a>
            <a href="/terms" className={link}>Terms</a>
            <a href={CONTACT_URL} className={link}>Contact us</a>
            <button type="button" onClick={() => window.dispatchEvent(new Event(OPEN_EVENT))} className={link}>Cookie settings</button>
            <span>© 2026 Fillinn · Made with love from India</span>
          </nav>
        </div>
      </footer>
      <CookieBanner />
    </div>
  );
}
