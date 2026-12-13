import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Menu, X } from "lucide-react";
import { Button } from "./Button";
import { LOGIN_URL, SIGNUP_URL } from "./app-url";
import { ScrollTrigger } from "../motion";

export function Logo() {
  return (
    <a href="#top" className="flex items-center gap-2.5 text-[18px] font-bold tracking-[-0.02em]">
      <svg width="24" height="24" viewBox="0 0 32 32" aria-hidden="true">
        <rect width="32" height="32" rx="8" fill="#c8460a" /><path d="M8 23h16" stroke="#ffffff" strokeWidth="2.4" fill="none" strokeLinecap="round" /><path d="M12 9v9" stroke="#ffffff" strokeWidth="2.4" fill="none" strokeLinecap="round" /><circle cx="19" cy="14.5" r="2.4" fill="#ffd2ad" />
      </svg>
      Fillin
    </a>
  );
}

const links = [["Features", "#features"], ["How it works", "#how"], ["For AI", "#connect"], ["Pricing", "#pricing"], ["FAQ", "#faq"]] as const;

export function Nav() {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState<string | null>(null);
  const bar = useRef<HTMLSpanElement>(null);
  const header = useRef<HTMLElement>(null);
  const list = useRef<HTMLElement>(null);
  const mark = useRef<HTMLSpanElement>(null);

  // Scroll progress hairline, a solid header once the page moves, and scroll-spy for the links.
  useEffect(() => {
    const triggers = [
      ScrollTrigger.create({ start: 0, end: "max", onUpdate: (s) => { if (bar.current) bar.current.style.transform = `scaleX(${s.progress})`; if (header.current) header.current.dataset.stuck = String(s.scroll() > 8); } }),
      ...links.map(([, h]) => ScrollTrigger.create({ trigger: h, start: "top 45%", end: "bottom 45%", onToggle: (s) => setActive((a) => (s.isActive ? h : a === h ? null : a)) })),
    ];
    return () => triggers.forEach((t) => t.kill());
  }, []);

  // The underline slides between links (transform only, so a quick scroll retargets it).
  useLayoutEffect(() => {
    const m = mark.current, a = list.current?.querySelector<HTMLElement>(`a[href="${active}"]`);
    if (!m) return;
    if (!a) { m.style.opacity = "0"; return; }
    m.style.opacity = "1";
    m.style.transform = `translateX(${a.offsetLeft}px) scaleX(${a.offsetWidth / 100})`;
  }, [active]);

  useEffect(() => {
    if (!open) return;
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    const away = (e: PointerEvent) => { if (!header.current?.contains(e.target as Node)) setOpen(false); };
    addEventListener("keydown", esc); addEventListener("pointerdown", away);
    return () => { removeEventListener("keydown", esc); removeEventListener("pointerdown", away); };
  }, [open]);

  return (
    <header ref={header} data-stuck="false" className="site-header sticky top-0 z-30 border-b border-transparent bg-bg/85 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-[1100px] items-center justify-between px-6">
        <Logo />
        <nav ref={list} className="relative hidden items-center gap-8 md:flex" aria-label="Main">
          {links.map(([t, h]) => (
            <a key={h} href={h} aria-current={active === h ? "location" : undefined} className="link-roll py-2 text-[14px]"><span className="roll"><span>{t}</span><span aria-hidden="true">{t}</span></span></a>
          ))}
          <span ref={mark} aria-hidden="true" className="nav-mark" />
        </nav>
        <div className="hidden items-center gap-5 md:flex">
          <a href={LOGIN_URL} className="link-roll text-[14px]"><span className="roll"><span>Log in</span><span aria-hidden="true">Log in</span></span></a>
          <Button size="sm" href={SIGNUP_URL}>Create form</Button>
        </div>
        <button className="menu-btn grid size-10 place-items-center rounded-lg md:hidden" aria-label={open ? "Close menu" : "Open menu"} aria-expanded={open} aria-controls="mobile-menu" onClick={() => setOpen(!open)}>
          <span className="relative block size-5">
            <Menu size={20} strokeWidth={1.5} className="swap" data-on={!open} />
            <X size={20} strokeWidth={1.5} className="swap" data-on={open} />
          </span>
        </button>
      </div>
      <div id="mobile-menu" data-open={open} inert={!open} className="mobile-menu border-b border-line bg-bg px-6 pb-6 pt-2 md:hidden">
        {links.map(([t, h]) => <a key={h} href={h} onClick={() => setOpen(false)} aria-current={active === h ? "location" : undefined} className="block py-3 text-[16px] aria-[current]:text-accent">{t}</a>)}
        <div className="mt-3 flex items-center gap-4"><Button href={SIGNUP_URL}>Start free</Button><a href={LOGIN_URL} className="text-ink-2">Log in</a></div>
      </div>
      <span ref={bar} aria-hidden="true" className="progress" />
    </header>
  );
}
