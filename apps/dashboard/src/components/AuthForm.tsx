"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";
import { Btn, Field } from "./ui";

const NAMES = { google: "Google", github: "GitHub" } as const;
const ICONS = {
  google: <svg viewBox="0 0 24 24" className="size-[18px]" aria-hidden="true"><path fill="#4285F4" d="M23 12.3c0-.8-.1-1.5-.2-2.2H12v4.2h6.2a5.3 5.3 0 0 1-2.3 3.5v2.9h3.7c2.2-2 3.4-5 3.4-8.4Z"/><path fill="#34A853" d="M12 23.5c3.1 0 5.7-1 7.6-2.8l-3.7-2.9c-1 .7-2.3 1.1-3.9 1.1-3 0-5.5-2-6.4-4.7H1.8v3A11.5 11.5 0 0 0 12 23.5Z"/><path fill="#FBBC05" d="M5.6 14.2a6.9 6.9 0 0 1 0-4.4v-3H1.8a11.5 11.5 0 0 0 0 10.4l3.8-3Z"/><path fill="#EA4335" d="M12 5.4c1.7 0 3.2.6 4.4 1.7l3.3-3.3A11.5 11.5 0 0 0 1.8 6.8l3.8 3C6.5 7.4 9 5.4 12 5.4Z"/></svg>,
  github: <svg viewBox="0 0 24 24" className="size-[18px]" aria-hidden="true"><path fill="currentColor" d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12"/></svg>,
};

export function AuthForm({ mode, next = "/forms", providers = [] }: { mode: "login" | "signup"; next?: string; providers?: ("google" | "github")[] }) {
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

  async function social(provider: "google" | "github") {
    setError("");
    const { error } = await authClient.signIn.social({ provider, callbackURL: next });
    if (error) setError(error.message ?? "Couldn’t start sign in. Try again.");
  }

  return (
    <div className="space-y-4">
    {providers.length > 0 && (
      <>
        <div className="space-y-2">
          {providers.map((p) => (
            <button key={p} type="button" onClick={() => social(p)} className="btn btn-ghost w-full justify-center gap-2.5">{ICONS[p]}Continue with {NAMES[p]}</button>
          ))}
        </div>
        <div className="flex items-center gap-3 text-[12px] font-bold uppercase tracking-[0.06em] text-ink-3"><span className="h-0.5 flex-1 bg-ink/15" />or with email<span className="h-0.5 flex-1 bg-ink/15" /></div>
      </>
    )}
    <form onSubmit={submit} className="space-y-4">
      {signup && <Field label="Name" htmlFor="name"><input id="name" name="name" autoComplete="name" required className="input" placeholder="Jordan Raman" /></Field>}
      <Field label="Email" htmlFor="email"><input id="email" name="email" type="email" autoComplete="email" required className="input" placeholder="you@company.com" /></Field>
      <Field label="Password" htmlFor="password" hint={signup ? "At least 8 characters." : undefined}>
        <input id="password" name="password" type="password" autoComplete={signup ? "new-password" : "current-password"} required minLength={8} className="input" />
      </Field>
      {!signup && <p className="-mt-2 text-right text-[13px]"><Link href="/forgot-password" className="text-ink-2 underline underline-offset-4">Forgot password?</Link></p>}
      <p role="alert" className="text-[13px] text-warm-deep empty:hidden">{error}</p>
      <Btn type="submit" arrow loading={pending} loadingLabel={signup ? "Creating account" : "Signing in"} className="w-full">{signup ? "Create account" : "Sign in"}</Btn>
      <p className="pt-1 text-center text-[13px] text-ink-2">
        {signup ? <>Already have an account? <Link href="/login" className="font-medium text-ink underline underline-offset-4">Sign in</Link></> : <>New here? <Link href="/signup" className="font-medium text-ink underline underline-offset-4">Create an account</Link></>}
      </p>
    </form>
    </div>
  );
}
