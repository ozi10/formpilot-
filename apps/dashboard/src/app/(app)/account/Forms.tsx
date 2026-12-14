"use client";
import { useActionState } from "react";
import { Btn, Field } from "@/components/ui";
import { addPassword, changePassword, updateName, type ActState } from "./actions";

function Status({ s }: { s: ActState }) {
  return <p role="status" aria-live="polite" className={`text-[13px] ${s?.error ? "text-warm-deep" : "text-ok"}`}>{s?.error ?? s?.ok ?? ""}</p>;
}

export function NameForm({ name }: { name: string }) {
  const [s, run, pending] = useActionState(updateName, undefined);
  return (
    <form action={run} className="space-y-4">
      <Field label="Name" htmlFor="acc-name"><input id="acc-name" name="name" required maxLength={80} defaultValue={name} autoComplete="name" className="input" /></Field>
      <div className="flex items-center gap-4"><Btn type="submit" loading={pending} loadingLabel="Saving">Save name</Btn><Status s={s} /></div>
    </form>
  );
}

export function PasswordForm({ hasPassword }: { hasPassword: boolean }) {
  const [s, run, pending] = useActionState(hasPassword ? changePassword : addPassword, undefined);
  return (
    <form key={s?.ok} action={run} className="space-y-4">
      {hasPassword && <Field label="Current password" htmlFor="acc-cur"><input id="acc-cur" name="current" type="password" required autoComplete="current-password" className="input" /></Field>}
      <Field label={hasPassword ? "New password" : "Password"} htmlFor="acc-new" hint="8 characters or more.">
        <input id="acc-new" name="next" type="password" required minLength={8} maxLength={128} autoComplete="new-password" className="input" />
      </Field>
      {hasPassword && (
        <label className="flex items-center gap-2.5 text-[14px]"><input type="checkbox" name="others" defaultChecked className="size-4 accent-ink" />Sign out of my other devices</label>
      )}
      <div className="flex items-center gap-4"><Btn type="submit" loading={pending} loadingLabel="Saving">{hasPassword ? "Change password" : "Add password"}</Btn><Status s={s} /></div>
    </form>
  );
}
