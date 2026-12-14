import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { FORM_TEMPLATES } from "@formpilot/shared";
import { AuthForm } from "@/components/AuthForm";
import { AuthShell } from "@/components/AuthShell";
import { enabledProviders } from "@/lib/providers";
import { getSession } from "@/lib/session";

export const metadata: Metadata = { title: "Sign in" };

export default async function Page({ searchParams }: { searchParams: Promise<{ template?: string; reset?: string; deleted?: string }> }) {
  const sp = await searchParams;
  const t = sp.template;
  const next = t && FORM_TEMPLATES.some((x) => x.id === t) ? `/forms/new?template=${t}` : "/forms";
  if (await getSession()) redirect(next);
  return (
    <AuthShell side="login" title="Sign in" sub="Welcome back. Your forms are where you left them.">
      {sp.reset && <p role="status" className="mb-6 rounded-2xl sticker bg-mint px-4 py-3 text-[14px]">Password updated. Sign in with the new one.</p>}
      {sp.deleted && <p role="status" className="mb-6 rounded-2xl sticker bg-mint px-4 py-3 text-[14px]">Your account and everything in it have been deleted.</p>}
      <AuthForm mode="login" next={next} providers={enabledProviders()} />
    </AuthShell>
  );
}
