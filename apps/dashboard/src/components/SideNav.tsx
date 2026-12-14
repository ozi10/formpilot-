"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ExternalLink, FileText, KeyRound, UserRound } from "lucide-react";

const item = "flex h-10 items-center gap-2.5 rounded-xl border-2 px-3 text-[14px] font-semibold transition-colors duration-150";

export function SideNav({ site }: { site: string }) {
  const path = usePathname();
  const links = [
    { href: "/forms", label: "Forms", Icon: FileText, on: path.startsWith("/forms") },
    { href: "/settings", label: "API access", Icon: KeyRound, on: path.startsWith("/settings") },
    { href: "/account", label: "Account", Icon: UserRound, on: path.startsWith("/account") },
  ];
  return (
    <nav aria-label="Main" className="hidden space-y-1.5 md:block">
      {links.map(({ href, label, Icon, on }) => (
        <Link key={href} href={href} aria-current={on ? "page" : undefined}
          className={`${item} ${on ? "border-ink bg-sun shadow-[3px_3px_0_var(--color-ink)]" : "border-transparent text-ink-2 [@media(hover:hover)]:hover:border-ink/15 [@media(hover:hover)]:hover:bg-white [@media(hover:hover)]:hover:text-ink"}`}>
          <Icon size={17} strokeWidth={2} />{label}
        </Link>
      ))}
      <a href={site} className={`${item} border-transparent text-ink-2 [@media(hover:hover)]:hover:border-ink/15 [@media(hover:hover)]:hover:bg-white [@media(hover:hover)]:hover:text-ink`}>
        <ExternalLink size={17} strokeWidth={2} />Website
      </a>
    </nav>
  );
}

/** The same links as a row under the header on phones, where the sidebar is hidden. Scrolls sideways if it ever runs out of room. */
export function MobileNav({ site }: { site: string }) {
  const path = usePathname();
  const links = [
    { href: "/forms", label: "Forms", on: path.startsWith("/forms") },
    { href: "/settings", label: "API access", on: path.startsWith("/settings") },
    { href: "/account", label: "Account", on: path.startsWith("/account") },
  ];
  const pill = "inline-flex h-10 shrink-0 items-center rounded-full border-2 px-4 text-[14px] font-semibold";
  return (
    <nav aria-label="Main" className="flex gap-2 overflow-x-auto border-b-2 border-ink bg-paper px-4 py-2.5 md:hidden">
      {links.map(({ href, label, on }) => (
        <Link key={href} href={href} aria-current={on ? "page" : undefined}
          className={`${pill} ${on ? "border-ink bg-sun shadow-[2px_2px_0_var(--color-ink)]" : "border-transparent text-ink-2"}`}>{label}</Link>
      ))}
      <a href={site} className={`${pill} border-transparent text-ink-2`}>Website</a>
    </nav>
  );
}
