import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AuthForm } from "@/components/AuthForm";
import { Logo } from "@/components/Logo";
import { getSession } from "@/lib/session";

export const metadata: Metadata = { title: "Create your account" };

export default async function Page() {
  if (await getSession()) redirect("/forms");
  return (
    <main className="mx-auto flex min-h-dvh max-w-[400px] flex-col justify-center px-6 py-16">
      <div className="rise mb-10"><Logo /></div>
      <h1 className="rise text-[28px] leading-[1.1] tracking-[-0.02em]" style={{ "--d": 1 } as React.CSSProperties}>Create your account</h1>
      <p className="rise mb-8 mt-2 text-[15px] text-ink-2" style={{ "--d": 2 } as React.CSSProperties}>Free plan, no card. Your first form takes a minute.</p>
      <div className="rise" style={{ "--d": 3 } as React.CSSProperties}><AuthForm mode="signup" /></div>
    </main>
  );
}
