import type { Metadata } from "next";
import { FormEditor } from "@/components/FormEditor";
import { requireCtx } from "@/lib/session";
import { createForm } from "../actions";

export const metadata: Metadata = { title: "New form" };

export default async function NewForm() {
  const ctx = await requireCtx();
  return (
    <div className="max-w-[640px]">
      <h1 className="text-[28px] leading-[1.15] tracking-[-0.02em]">New form</h1>
      <p className="mb-8 mt-2 text-[15px] text-ink-2">You’ll get an access key and a snippet to paste into your site.</p>
      <FormEditor action={createForm} submitLabel="Create form" loadingLabel="Creating" defaultEmail={ctx.email} />
    </div>
  );
}
