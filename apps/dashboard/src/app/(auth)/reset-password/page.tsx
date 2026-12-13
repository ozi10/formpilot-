import type { Metadata } from "next";
import Link from "next/link";
import { ResetForm } from "@/components/PasswordForms";
import { Logo } from "@/components/Logo";

export const metadata: Metadata = { title: "Choose a new password" };

export default async function Page({ searchParams }: { searchParams: Promise<{ token?: string; error?: string }> }) {
  const sp = await searchParams;
  const bad = !sp.token || sp.error;
  return (
    <main className="mx-auto flex min-h-dvh max-w-[400px] flex-col justify-center px-6 py-16">
      <div className="rise mb-10"><Logo /></div>
      <h1 className="rise text-[28px] leading-[1.1] tracking-[-0.02em]">{bad ? "Link expired" : "Choose a new password"}</h1>
      <div className="rise mt-6">
        {bad
          ? <p className="text-[15px] text-ink-2">This reset link is invalid or has expired. <Link href="/forgot-password" className="font-medium text-ink underline underline-offset-4">Ask for a new one</Link>.</p>
          : <ResetForm token={sp.token!} />}
      </div>
    </main>
  );
}
