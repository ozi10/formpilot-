import { FIELD_TYPE_LABEL, SMILEY_FACES, scaleOf, type FormField } from "@formpilot/shared";

/** A static picture of a form, drawn from its real fields. */
function Control({ f }: { f: FormField }) {
  const box = "mt-1.5 rounded-lg border-2 border-ink/15 bg-white px-3 py-2 text-[14px] text-ink-3";
  if (f.type === "textarea") return <div className={`${box} h-16`}>{f.placeholder ?? ""}</div>;
  if (f.type === "select") return <div className={`${box} flex justify-between`}><span>Choose one</span><span aria-hidden="true">▾</span></div>;
  if (f.type === "radio" || f.type === "checkboxes") return (
    <div className="mt-1.5 flex flex-wrap gap-2">{(f.options ?? []).map((o) => <span key={o} className="rounded-full border-2 border-ink/20 bg-white px-3 py-1 text-[13px]">{o}</span>)}</div>
  );
  if (f.type === "checkbox") return <div className="mt-1.5 flex items-center gap-2 text-[14px] text-ink-2"><span className="size-4 rounded border-2 border-ink/30 bg-white" aria-hidden="true" />Tick to agree</div>;
  if (f.type === "smiley") return <div className="mt-1.5 flex gap-2 text-[22px]" aria-hidden="true">{SMILEY_FACES.map((s) => <span key={s}>{s}</span>)}</div>;
  if (f.type === "rating") return <div className="mt-1.5 text-[20px] tracking-widest text-sun" aria-hidden="true">{"★".repeat(scaleOf(f).max)}</div>;
  if (f.type === "scale") { const { min, max } = scaleOf(f); return <div className="mt-1.5 flex flex-wrap gap-1.5" aria-hidden="true">{Array.from({ length: max - min + 1 }, (_, i) => <span key={i} className="grid size-7 place-items-center rounded-md border-2 border-ink/20 bg-white text-[12px]">{min + i}</span>)}</div>; }
  return <div className={box}>{f.placeholder ?? FIELD_TYPE_LABEL[f.type]}</div>;
}

export function FormPreview({ title, fields }: { title: string; fields: FormField[] }) {
  return (
    <div className="sticker rounded-2xl bg-white p-6" role="img" aria-label={`Preview of the ${title} form with ${fields.length} questions`}>
      <p className="text-[20px] font-bold">{title}</p>
      <div className="mt-4 space-y-4">
        {fields.map((f) => (
          <div key={f.name}>
            <p className="text-[14px] font-semibold">{f.label}{f.required && <span className="text-warm-ink"> *</span>}</p>
            <Control f={f} />
          </div>
        ))}
      </div>
      <div className="mt-5 inline-block rounded-lg bg-ink px-5 py-2.5 text-[14px] font-bold text-white">Send</div>
    </div>
  );
}
