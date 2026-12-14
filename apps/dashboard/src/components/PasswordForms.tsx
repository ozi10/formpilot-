"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";
import { Btn, Field } from "./ui";

export function ForgotForm() {
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const email = String(new FormData(e.currentTarget).get("email"));
    setError(""); setPending(true);
    const { error } = await authClient.requestPasswordReset({ email, redirectTo: "/reset-password" });
    setPending(false);
    // Always the same answer, so this form can't be used to find out who has an account.
    if (error && error.status !== 400) { setError("Something went wrong. Try again."); return; }
    setSent(true);
  }
  if (sent) return <p role="status" className="rounded-2xl sticker bg-card px-4 py-3 text-[14px] text-ink-2">If an account exists for that address, a reset link is on its way. It works for 1 hour.</p>;
  return (
    <form onSubmit={submit} className="space-y-4">
      <Field label="Email" htmlFor="email"><input id="email" name="email" type="email" autoComplete="email" required className="input" placeholder="you@company.com" /></Field>
      <p role="alert" className="text-[13px] text-warm-deep empty:hidden">{error}</p>
      <Btn type="submit" loading={pending} loadingLabel="Sending" className="w-full">Send reset link</Btn>
      <p className="pt-1 text-center text-[13px]"><Link href="/login" className="font-medium text-ink underline underline-offset-4">Back to sign in</Link></p>
    </form>
  );
}

export function ResetForm({ token }: { token: string }) {
  const router = useRouter();
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const password = String(fd.get("password"));
    if (password !== String(fd.get("confirm"))) { setError("The two passwords don’t match."); return; }
    setError(""); setPending(true);
    const { error } = await authClient.resetPassword({ newPassword: password, token });
    if (error) { setPending(false); setError("This link has expired or was already used. Ask for a new one."); return; }
    router.push("/login?reset=1");
  }
  return (
    <form onSubmit={submit} className="space-y-4">
      <Field label="New password" htmlFor="password" hint="At least 8 characters."><input id="password" name="password" type="password" autoComplete="new-password" required minLength={8} className="input" /></Field>
      <Field label="Confirm password" htmlFor="confirm"><input id="confirm" name="confirm" type="password" autoComplete="new-password" required minLength={8} className="input" /></Field>
      <p role="alert" className="text-[13px] text-warm-deep empty:hidden">{error}</p>
      <Btn type="submit" loading={pending} loadingLabel="Saving" className="w-full">Set new password</Btn>
    </form>
  );
}
