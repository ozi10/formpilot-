import type { Metadata } from "next";
import { ForgotForm } from "@/components/PasswordForms";
import { Logo } from "@/components/Logo";

export const metadata: Metadata = { title: "Reset password" };

export default function Page() {
  return (
    <main className="mx-auto flex min-h-dvh max-w-[400px] flex-col justify-center px-6 py-16">
      <div className="rise mb-10"><Logo /></div>
      <h1 className="rise text-[28px] leading-[1.1] tracking-[-0.02em]">Reset your password</h1>
      <p className="rise mb-8 mt-2 text-[15px] text-ink-2">Enter your email and we’ll send a link to choose a new one.</p>
      <div className="rise"><ForgotForm /></div>
    </main>
  );
}
