import type { Metadata } from "next";
import Link from "next/link";
import { ResetForm } from "@/components/PasswordForms";
import { AuthShell } from "@/components/AuthShell";

export const metadata: Metadata = { title: "Choose a new password" };

export default async function Page({ searchParams }: { searchParams: Promise<{ token?: string; error?: string }> }) {
  const sp = await searchParams;
  const bad = !sp.token || sp.error;
  return (
    <AuthShell side="password" title={bad ? "Link expired" : "Choose a new password"}>
      {bad
        ? <p className="text-[15px] text-ink-2">This reset link is invalid or has expired. <Link href="/forgot-password" className="font-medium text-ink underline underline-offset-4">Ask for a new one</Link>.</p>
        : <div className="mt-6"><ResetForm token={sp.token!} /></div>}
    </AuthShell>
  );
}
