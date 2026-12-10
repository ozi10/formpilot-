"use client";
import { useActionState } from "react";
import { Btn, Field } from "./ui";
import { FieldBuilder } from "./FieldBuilder";
import type { FormField } from "@formpilot/shared";
import type { FormState } from "@/app/(app)/forms/actions";

interface Initial { name?: string; destination_email?: string; criteria?: string; redirect_url?: string | null }

export function FormEditor({ action, initial, fields, submitLabel, loadingLabel, defaultEmail }: { action: (s: FormState, fd: FormData) => Promise<FormState>; initial?: Initial; fields?: FormField[]; submitLabel: string; loadingLabel: string; defaultEmail?: string }) {
  const [state, run, pending] = useActionState(action, undefined);
  const v = (k: keyof Initial, fallback = "") => state?.fields?.[k] ?? (initial?.[k] as string | undefined) ?? fallback;
  const saved = state?.fields?.saved === "1";
  return (
    <form action={run} className="space-y-5">
      <Field label="Form name" htmlFor="name" hint="Only you see this. It appears in the email subject."><input id="name" name="name" required maxLength={120} defaultValue={v("name")} className="input" placeholder="Contact form" aria-invalid={!!state?.error} /></Field>
      <Field label="Send notifications to" htmlFor="destination_email" hint="Stored on our side. It never appears in your site’s HTML."><input id="destination_email" name="destination_email" type="email" required defaultValue={v("destination_email", defaultEmail ?? "")} className="input" placeholder="you@company.com" /></Field>
      <FieldBuilder initial={fields} />
      <Field label="What makes a good lead?" htmlFor="criteria" hint="Used to score each submission. For example: project budget over ₹50,000, based in India, wants a website.">
        <textarea id="criteria" name="criteria" rows={4} maxLength={2000} defaultValue={v("criteria")} className="input" placeholder="Optional" />
      </Field>
      <Field label="Thank-you page" htmlFor="redirect_url" hint="Optional. Where to send visitors after a plain HTML form. Must start with https://"><input id="redirect_url" name="redirect_url" type="url" defaultValue={v("redirect_url")} className="input" placeholder="https://yoursite.com/thanks" /></Field>
      <div className="flex flex-wrap items-center gap-4 pt-1">
        <Btn type="submit" arrow loading={pending} loadingLabel={loadingLabel}>{submitLabel}</Btn>
        <p role="status" aria-live="polite" className={`text-[13px] ${state?.error ? "text-warm" : "text-ok"}`}>{state?.error ?? (saved ? "Saved" : "")}</p>
      </div>
    </form>
  );
}
