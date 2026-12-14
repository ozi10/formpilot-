"use client";
import { useActionState } from "react";
import { Btn, Field } from "@/components/ui";
import { deleteAccount } from "./actions";

export function DeleteAccount({ email, hasPassword }: { email: string; hasPassword: boolean }) {
  const [state, run, pending] = useActionState(deleteAccount, undefined);
  return (
    <form action={run} className="space-y-4">
      <Field label={`Type ${email} to confirm`} htmlFor="del-email">
        <input id="del-email" name="email" type="email" required autoComplete="off" placeholder={email} className="input" aria-invalid={!!state?.error} />
      </Field>
      {hasPassword && (
        <Field label="Your password" htmlFor="del-pw">
          <input id="del-pw" name="password" type="password" required autoComplete="current-password" className="input" aria-invalid={!!state?.error} />
        </Field>
      )}
      <div className="flex flex-wrap items-center gap-4">
        <Btn type="submit" variant="danger" loading={pending} loadingLabel="Deleting">Delete my account forever</Btn>
        <p role="alert" className="text-[13px] text-warm-deep">{state?.error ?? ""}</p>
      </div>
    </form>
  );
}
