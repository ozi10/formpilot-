import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { FORM_TEMPLATES } from "@formpilot/shared";
import { AuthForm } from "@/components/AuthForm";
import { Logo } from "@/components/Logo";
import { enabledProviders } from "@/lib/providers";
import { getSession } from "@/lib/session";

export const metadata: Metadata = { title: "Sign in" };

export default async function Page({ searchParams }: { searchParams: Promise<{ template?: string; reset?: string }> }) {
  const sp = await searchParams;
  const t = sp.template;
  const next = t && FORM_TEMPLATES.some((x) => x.id === t) ? `/forms/new?template=${t}` : "/forms";
  if (await getSession()) redirect(next);
  return (
    <main className="mx-auto flex min-h-dvh max-w-[400px] flex-col justify-center px-6 py-16">
      <div className="rise mb-10"><Logo /></div>
      <h1 className="rise text-[28px] leading-[1.1] tracking-[-0.02em]" style={{ "--d": 1 } as React.CSSProperties}>Sign in</h1>
      <p className="rise mb-8 mt-2 text-[15px] text-ink-2" style={{ "--d": 2 } as React.CSSProperties}>Welcome back. Your forms are where you left them.</p>
      {sp.reset && <p role="status" className="rise mb-6 rounded-xl bg-warm-soft px-4 py-3 text-[14px]">Password updated. Sign in with the new one.</p>}
      <div className="rise" style={{ "--d": 3 } as React.CSSProperties}><AuthForm mode="login" next={next} providers={enabledProviders()} /></div>
    </main>
  );
}
