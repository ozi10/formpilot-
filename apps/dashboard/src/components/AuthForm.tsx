"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";
import { Btn, Field } from "./ui";

export function AuthForm({ mode, next = "/forms" }: { mode: "login" | "signup"; next?: string }) {
  const router = useRouter();
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);
  const signup = mode === "signup";

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const email = String(fd.get("email")), password = String(fd.get("password")), name = String(fd.get("name") ?? "").trim();
    setError(""); setPending(true);
    const { error } = signup ? await authClient.signUp.email({ email, password, name: name || email.split("@")[0]!, callbackURL: "/forms" }) : await authClient.signIn.email({ email, password });
    if (error) { setPending(false); setError(error.message ?? "Something went wrong. Try again."); return; }
    router.push(next); router.refresh();
  }

  return (
    <form onSubmit={submit} className="space-y-4">
      {signup && <Field label="Name" htmlFor="name"><input id="name" name="name" autoComplete="name" required className="input" placeholder="Jordan Raman" /></Field>}
      <Field label="Email" htmlFor="email"><input id="email" name="email" type="email" autoComplete="email" required className="input" placeholder="you@company.com" /></Field>
      <Field label="Password" htmlFor="password" hint={signup ? "At least 8 characters." : undefined}>
        <input id="password" name="password" type="password" autoComplete={signup ? "new-password" : "current-password"} required minLength={8} className="input" />
      </Field>
      <p role="alert" className="text-[13px] text-warm empty:hidden">{error}</p>
      <Btn type="submit" arrow loading={pending} loadingLabel={signup ? "Creating account" : "Signing in"} className="w-full">{signup ? "Create account" : "Sign in"}</Btn>
      <p className="pt-1 text-center text-[13px] text-ink-2">
        {signup ? <>Already have an account? <Link href="/login" className="font-medium text-ink underline underline-offset-4">Sign in</Link></> : <>New here? <Link href="/signup" className="font-medium text-ink underline underline-offset-4">Create an account</Link></>}
      </p>
    </form>
  );
}
