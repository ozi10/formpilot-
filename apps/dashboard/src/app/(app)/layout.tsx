import Link from "next/link";
import { MobileNav, SideNav } from "@/components/SideNav";
import { Logo } from "@/components/Logo";
import { SignOut } from "@/components/SignOut";
import { CookieSettingsButton } from "@/components/CookieBanner";
import { VerifyEmailBanner } from "@/components/VerifyEmailBanner";
import { MailLimitNotice } from "@/components/MailLimitNotice";
import { activeMailLimit } from "@/lib/mail";
import { requireCtx } from "@/lib/session";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const ctx = await requireCtx();
  const limit = await activeMailLimit();
  return (
    <div className="min-h-dvh md:grid md:grid-cols-[240px_1fr]">
      <aside className="flex items-center justify-between border-b-2 border-ink bg-white px-4 py-3 md:sticky md:top-0 md:h-dvh md:flex-col md:items-stretch md:justify-start md:gap-7 md:border-b-0 md:border-r-2 md:px-4 md:py-6">
        <Link href="/forms" className="px-2"><Logo /></Link>
        <SideNav site={process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:5173"} />
        <div className="md:mt-auto md:border-t-2 md:border-ink md:pt-4">
          <div className="hidden px-2 pb-2 md:block">
            <p className="truncate text-[13px] font-medium">{ctx.name}</p>
            <p className="truncate text-[13px] text-ink-3" title={ctx.email}>{ctx.email}</p>
            <p className="mt-1 text-[12px] capitalize text-ink-3">{ctx.plan} plan</p>
          </div>
          <div className="hidden md:block"><CookieSettingsButton /></div>
          <SignOut />
        </div>
      </aside>
      <MobileNav site={process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:5173"} />
      <main className="min-w-0 px-5 py-8 md:px-12 md:py-12"><div className="mx-auto max-w-[1040px]">{limit && <MailLimitNotice until={limit.until} />}{!ctx.emailVerified && <VerifyEmailBanner email={ctx.email} />}{children}</div></main>
    </div>
  );
}
