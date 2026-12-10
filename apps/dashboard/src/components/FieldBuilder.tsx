"use client";
import { useState } from "react";
import { ArrowDown, ArrowUp, Plus, X } from "lucide-react";
import { DEFAULT_FIELDS, FIELD_TYPES, FIELD_TYPE_LABEL, HAS_OPTIONS, MAX_FORM_FIELDS, type FieldType, type FormField } from "@formpilot/shared";

interface Row { key: number; name?: string; label: string; type: FieldType; required: boolean; options: string; placeholder: string }
let seq = 0;
const toRow = (f: FormField): Row => ({ key: ++seq, name: f.name, label: f.label, type: f.type, required: f.required, options: (f.options ?? []).join("\n"), placeholder: f.placeholder ?? "" });

export function FieldBuilder({ initial = DEFAULT_FIELDS }: { initial?: FormField[] }) {
  const [rows, setRows] = useState<Row[]>(() => initial.map(toRow));
  const [adding, setAdding] = useState<FieldType>("text");
  const set = (key: number, p: Partial<Row>) => setRows((r) => r.map((x) => (x.key === key ? { ...x, ...p } : x)));
  const move = (i: number, d: -1 | 1) => setRows((r) => { const n = [...r]; const j = i + d; if (j < 0 || j >= n.length) return r; [n[i], n[j]] = [n[j]!, n[i]!]; return n; });
  const payload = rows.map((r) => ({ name: r.name, label: r.label, type: r.type, required: r.required, options: r.options.split("\n") }));

  return (
    <fieldset className="space-y-3">
      <legend className="mb-1 text-[13px] font-medium">Fields on your form</legend>
      <p className="text-[13px] text-ink-3">Each row is one question on your form. Start from Name, Email and Message, or change, reorder and remove them. Use “Add field” for anything else.</p>
      <input type="hidden" name="fields_json" value={JSON.stringify(payload)} />
      <div className="hidden grid-cols-[minmax(0,1fr)_150px_96px_104px] gap-2 px-3 text-[12px] text-ink-3 sm:grid"><span>Label</span><span>Type</span><span>Required</span><span /></div>
      <ul className="space-y-2">
        {rows.map((r, i) => (
          <li key={r.key} className="rounded-xl border border-line bg-card p-3">
            <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2 sm:grid-cols-[minmax(0,1fr)_150px_96px_104px]">
              <input aria-label={`Label for field ${i + 1}`} className="input" value={r.label} maxLength={120} placeholder="Question or label" onChange={(e) => set(r.key, { label: e.target.value })} />
              <div className="flex items-center gap-0.5 sm:order-last sm:justify-end">
                <IconBtn label="Move up" disabled={i === 0} onClick={() => move(i, -1)}><ArrowUp size={15} strokeWidth={1.5} /></IconBtn>
                <IconBtn label="Move down" disabled={i === rows.length - 1} onClick={() => move(i, 1)}><ArrowDown size={15} strokeWidth={1.5} /></IconBtn>
                <IconBtn label={`Remove ${r.label || "field"}`} disabled={rows.length === 1} onClick={() => setRows((x) => x.filter((y) => y.key !== r.key))}><X size={15} strokeWidth={1.5} /></IconBtn>
              </div>
              <select aria-label={`Type for ${r.label || `field ${i + 1}`}`} className="input col-span-2 sm:col-span-1" value={r.type} onChange={(e) => set(r.key, { type: e.target.value as FieldType })}>
                {FIELD_TYPES.map((t) => <option key={t} value={t}>{FIELD_TYPE_LABEL[t]}</option>)}
              </select>
              {r.type !== "checkboxes" ? (
                <label className="col-span-2 flex w-fit cursor-pointer items-center gap-2 text-[13px] text-ink-2 sm:col-span-1">
                  <input type="checkbox" checked={r.required} onChange={(e) => set(r.key, { required: e.target.checked })} className="size-4 accent-[var(--color-warm)]" />
                  {r.type === "checkbox" ? "Must tick" : "Required"}
                </label>
              ) : <span className="hidden text-[12px] text-ink-3 sm:block">Optional</span>}
            </div>
            {HAS_OPTIONS.has(r.type) && (
              <div className="mt-2.5">
                <label className="mb-1 block text-[12px] text-ink-3" htmlFor={`opt-${r.key}`}>Options, one per line</label>
                <textarea id={`opt-${r.key}`} aria-label={`Options for ${r.label}`} className="input font-mono text-[13px]" rows={Math.min(8, Math.max(3, r.options.split("\n").length))} value={r.options} onChange={(e) => set(r.key, { options: e.target.value })} />
              </div>
            )}
          </li>
        ))}
      </ul>
      <div className="flex flex-wrap items-center gap-2">
        <select aria-label="Type of field to add" className="input !w-auto" value={adding} onChange={(e) => setAdding(e.target.value as FieldType)}>
          {FIELD_TYPES.map((t) => <option key={t} value={t}>{FIELD_TYPE_LABEL[t]}</option>)}
        </select>
        <button type="button" disabled={rows.length >= MAX_FORM_FIELDS}
          onClick={() => setRows((r) => [...r, { key: ++seq, label: "", type: adding, required: false, options: HAS_OPTIONS.has(adding) ? "Option 1\nOption 2" : "", placeholder: "" }])}
          className="inline-flex h-10 items-center gap-1.5 rounded-[10px] border border-line bg-card px-3.5 text-[14px] transition-[background-color,transform] duration-150 hover:bg-white active:scale-[0.97] disabled:opacity-50">
          <Plus size={15} strokeWidth={1.75} />Add field
        </button>
        <span className="text-[12px] text-ink-3 tnum">{rows.length} of {MAX_FORM_FIELDS}</span>
      </div>
    </fieldset>
  );
}

function IconBtn({ label, children, ...p }: { label: string; children: React.ReactNode; disabled?: boolean; onClick: () => void }) {
  return <button type="button" aria-label={label} title={label} {...p} className="grid size-8 place-items-center rounded-lg text-ink-3 transition-[background-color,color,transform] duration-150 hover:bg-raised hover:text-ink active:scale-[0.94] disabled:pointer-events-none disabled:opacity-30">{children}</button>;
}
