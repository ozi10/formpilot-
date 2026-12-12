"use client";
import { useState } from "react";
import { FORM_TEMPLATES } from "@formpilot/shared";

const groups = [...new Set(FORM_TEMPLATES.map((t) => t.group))];

export function TemplatePicker({ initial }: { initial?: string }) {
  const [id, setId] = useState(FORM_TEMPLATES.some((t) => t.id === initial) ? (initial as string) : (FORM_TEMPLATES[0]?.id ?? "contact"));
  const current = FORM_TEMPLATES.find((t) => t.id === id) ?? FORM_TEMPLATES[0];
  if (!current) return null;
  return (
    <div>
      <label htmlFor="template" className="mb-1.5 block text-[13px] font-medium">Start from</label>
      <select id="template" name="template" value={id} onChange={(e) => setId(e.target.value)} className="input">
        {groups.map((g) => (
          <optgroup key={g} label={g}>
            {FORM_TEMPLATES.filter((t) => t.group === g).map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
          </optgroup>
        ))}
      </select>
      <p className="mt-1.5 text-[13px] text-ink-3" aria-live="polite">{current.blurb} {current.fields.length} questions, all editable afterwards.</p>
    </div>
  );
}
