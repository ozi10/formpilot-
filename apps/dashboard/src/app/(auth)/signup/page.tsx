import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { FORM_TEMPLATES } from "@formpilot/shared";
import { AuthForm } from "@/components/AuthForm";
import { AuthShell } from "@/components/AuthShell";
import { enabledProviders } from "@/lib/providers";
import { getSession } from "@/lib/session";

export const metadata: Metadata = { title: "Create your account" };

export default async function Page({ searchParams }: { searchParams: Promise<{ template?: string }> }) {
  const t = (await searchParams).template;
  const next = t && FORM_TEMPLATES.some((x) => x.id === t) ? `/forms/new?template=${t}` : "/forms";
  if (await getSession()) redirect(next);
  return (
    <AuthShell side="signup" title="Create your account" sub="Free plan, no card. Your first form takes a minute.">
      <AuthForm mode="signup" next={next} providers={enabledProviders()} />
    </AuthShell>
  );
}
