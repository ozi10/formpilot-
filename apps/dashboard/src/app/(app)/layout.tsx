import Link from "next/link";
import { ExternalLink, FileText, KeyRound } from "lucide-react";
import { Logo } from "@/components/Logo";
import { SignOut } from "@/components/SignOut";
import { CookieSettingsButton } from "@/components/CookieBanner";
import { VerifyEmailBanner } from "@/components/VerifyEmailBanner";
import { requireCtx } from "@/lib/session";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const ctx = await requireCtx();
  return (
    <div className="min-h-dvh md:grid md:grid-cols-[240px_1fr]">
      <aside className="flex items-center justify-between border-b border-line px-4 py-3 md:sticky md:top-0 md:h-dvh md:flex-col md:items-stretch md:justify-start md:gap-6 md:border-b-0 md:border-r md:px-3 md:py-5">
        <Link href="/forms" className="px-2"><Logo /></Link>
        <nav aria-label="Main" className="hidden md:block">
          <Link href="/forms" className="flex h-9 items-center gap-2.5 rounded-lg bg-raised px-2.5 text-[14px] font-medium">
            <FileText size={16} strokeWidth={1.5} className="text-ink-3" />Forms
          </Link>
          <Link href="/settings" className="mt-0.5 flex h-9 items-center gap-2.5 rounded-lg px-2.5 text-[14px] text-ink-2 transition-colors duration-150 [@media(hover:hover)]:hover:bg-raised [@media(hover:hover)]:hover:text-ink">
            <KeyRound size={16} strokeWidth={1.5} className="text-ink-3" />API access
          </Link>
          <a href={process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:5173"} className="mt-0.5 flex h-9 items-center gap-2.5 rounded-lg px-2.5 text-[14px] text-ink-2 transition-colors duration-150 [@media(hover:hover)]:hover:bg-raised [@media(hover:hover)]:hover:text-ink">
            <ExternalLink size={16} strokeWidth={1.5} className="text-ink-3" />Website
          </a>
        </nav>
        <div className="md:mt-auto md:border-t md:border-line md:pt-3">
          <div className="hidden px-2 pb-2 md:block">
            <p className="truncate text-[13px] font-medium">{ctx.name}</p>
            <p className="truncate text-[13px] text-ink-3" title={ctx.email}>{ctx.email}</p>
            <p className="mt-1 text-[12px] capitalize text-ink-3">{ctx.plan} plan</p>
          </div>
          <div className="hidden md:block"><CookieSettingsButton /></div>
          <SignOut />
        </div>
      </aside>
      <main className="min-w-0 px-5 py-8 md:px-12 md:py-12"><div className="mx-auto max-w-[1040px]">{!ctx.emailVerified && <VerifyEmailBanner email={ctx.email} />}{children}</div></main>
    </div>
  );
}
