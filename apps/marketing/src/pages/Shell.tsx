import { CookieBanner } from "../components/CookieBanner";
import { Footer } from "../components/Footer";
import { Mark } from "../components/Mark";
import { LOGIN_URL, SIGNUP_URL } from "../components/app-url";
import { Pill } from "../components/ui";

const nav = "text-[13px] font-bold uppercase tracking-[0.06em] underline-offset-[6px] decoration-[2.5px] [@media(hover:hover)]:hover:underline";

/** Header and footer for the pages that are not the home page. */
export function Shell({ children }: { children: React.ReactNode }) {
  return (
    <>
      <header className="border-b-[2.5px] border-ink bg-paper">
        <div className="mx-auto flex h-[72px] max-w-[1180px] items-center justify-between gap-6 px-6">
          <a href="/" className="flex items-center gap-2.5 text-[20px] font-bold tracking-[-0.02em]"><Mark size={36} />Fillinn</a>
          <nav aria-label="Main" className="flex items-center gap-5">
            <a href="/templates" className={nav}>Templates</a>
            <a href={LOGIN_URL} className={`${nav} hidden md:inline`}>Sign in</a>
            <Pill href={SIGNUP_URL} small className="max-sm:!hidden">Get started</Pill>
          </nav>
        </div>
      </header>
      <main>{children}</main>
      <Footer />
      <CookieBanner />
    </>
  );
}

export function Crumbs({ items }: { items: [string, string?][] }) {
  return (
    <nav aria-label="Breadcrumb" className="text-[14px] text-ink-3">
      <ol className="flex flex-wrap items-center gap-2">
        {items.map(([label, href], i) => (
          <li key={label} className="flex items-center gap-2">
            {i > 0 && <span aria-hidden="true">/</span>}
            {href ? <a href={href} className="underline-offset-4 [@media(hover:hover)]:hover:underline">{label}</a> : <span aria-current="page" className="text-ink">{label}</span>}
          </li>
        ))}
      </ol>
    </nav>
  );
}
