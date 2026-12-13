"use client";
import { useState } from "react";
import { authClient } from "@/lib/auth-client";

/** Shown until the account email is confirmed. Confirming it also confirms every form that sends to that address. */
export function VerifyEmailBanner({ email }: { email: string }) {
  const [state, setState] = useState<"idle" | "sending" | "sent" | "failed">("idle");
  async function send() {
    setState("sending");
    const { error } = await authClient.sendVerificationEmail({ email, callbackURL: "/forms" });
    setState(error ? "failed" : "sent");
  }
  return (
    <div role="status" className="mb-8 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-line bg-card px-4 py-3 text-[14px]">
      <p className="text-ink-2"><span className="font-medium text-ink">Confirm your email.</span> {state === "sent" ? `We sent a link to ${email}.` : state === "failed" ? "Couldn’t send it. Try again in a minute." : `Forms that send leads to ${email} start emailing you once it’s confirmed.`}</p>
      {state !== "sent" && <button type="button" onClick={send} disabled={state === "sending"} className="btn btn-ghost btn-sm">{state === "sending" ? "Sending" : "Send confirmation email"}</button>}
    </div>
  );
}
