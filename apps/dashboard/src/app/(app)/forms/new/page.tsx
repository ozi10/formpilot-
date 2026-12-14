import type { Metadata } from "next";
import { TemplatePicker } from "@/components/TemplatePicker";
import { FormEditor } from "@/components/FormEditor";
import { requireCtx } from "@/lib/session";
import { CriteriaNote } from "@/components/CriteriaNote";
import { createForm } from "../actions";

export const metadata: Metadata = { title: "New form" };

export default async function NewForm({ searchParams }: { searchParams: Promise<{ template?: string }> }) {
  const ctx = await requireCtx();
  const template = (await searchParams).template;
  return (
    <div className="max-w-[640px]">
      <h1 className="text-[28px] leading-[1.15] tracking-[-0.02em]">New form</h1>
      <p className="mb-8 mt-2 text-[15px] text-ink-2">Pick a starting point and name it. On the next screen you add, remove and customize every question: dropdowns, tick boxes, star ratings, 0–10 scores, satisfaction faces and “show only if” rules.</p>
      <FormEditor action={createForm} submitLabel="Create and open the builder" loadingLabel="Creating" defaultEmail={ctx.email} criteriaNote={<CriteriaNote plan={ctx.plan} />} top={
        <TemplatePicker initial={template} />
      } />
    </div>
  );
}
