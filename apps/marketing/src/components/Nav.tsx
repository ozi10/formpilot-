import { useEffect, useState } from "react";
import { Menu, X } from "lucide-react";
import { LOGIN_URL, SIGNUP_URL } from "./app-url";
import { Pill } from "./ui";

const links: [string, string][] = [["Product", "#product"], ["How it works", "#how"], ["Agents", "#connect"], ["Pricing", "#pricing"], ["FAQ", "#faq"]];

export function Logo() {
  return (
    <a href="#top" className="flex items-center gap-2.5 text-[20px] font-bold tracking-[-0.02em]">
      <span className="grid size-9 place-items-center rounded-lg border-[2.5px] border-ink bg-warm font-chonk text-[18px] text-white shadow-[3px_3px_0_var(--color-ink)]">F</span>Fillin
    </a>
  );
}

export function Nav() {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    if (!open) return;
    const esc = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    window.addEventListener("keydown", esc);
    return () => window.removeEventListener("keydown", esc);
  }, [open]);

  return (
    <header id="top" className="sticky top-0 z-40 border-b-[2.5px] border-ink bg-paper">
      <div className="mx-auto flex h-[72px] max-w-[1240px] items-center justify-between gap-6 px-6">
        <Logo />
        <nav aria-label="Main" className="hidden items-center gap-7 text-[13px] font-bold uppercase tracking-[0.06em] lg:flex">
          {links.map(([t, h]) => <a key={h} href={h} className="underline-offset-[6px] decoration-[2.5px] [@media(hover:hover)]:hover:underline">{t}</a>)}
        </nav>
        <div className="flex items-center gap-5">
          <a href={LOGIN_URL} className="hidden text-[13px] font-bold uppercase tracking-[0.06em] sm:inline">Sign in</a>
          <Pill href={SIGNUP_URL} small className="max-sm:!hidden">Get started</Pill>
          <button type="button" onClick={() => setOpen((o) => !o)} aria-expanded={open} aria-controls="mobile-menu" aria-label={open ? "Close menu" : "Open menu"}
            className="sticker-sm grid size-11 place-items-center rounded-xl bg-white lg:hidden">
            {open ? <X size={20} strokeWidth={2.5} /> : <Menu size={20} strokeWidth={2.5} />}
          </button>
        </div>
      </div>
      <div id="mobile-menu" hidden={!open} className="border-t-[2.5px] border-ink bg-sun px-6 pb-6 pt-3 lg:hidden">
        {links.map(([t, h]) => <a key={h} href={h} onClick={() => setOpen(false)} className="chonk block py-2.5 text-[34px]">{t}</a>)}
        <div className="mt-4 flex flex-wrap items-center gap-4">
          <Pill href={SIGNUP_URL} tone="ink">Start free</Pill>
          <a href={LOGIN_URL} className="font-bold uppercase tracking-[0.06em]">Sign in</a>
        </div>
      </div>
    </header>
  );
}
