"use client";
import { useActionState, useEffect, useMemo, useRef, useState } from "react";
import { ArrowDown, ArrowUp, GitBranch, GripVertical, Plus, SlidersHorizontal, X } from "lucide-react";
import {
  CONDITION_OPS, FIELD_TYPES, FIELD_TYPE_LABEL, FONTS, HAS_OPTIONS, HIDDEN_SUGGESTIONS, MAX_FORM_FIELDS, NUMERIC_OPS, RADII, SCORE_TYPES, WALL_KINDS, WALL_LABEL, BOLD_PRESETS, WALL_PRESETS, sanitizeFields, scaleOf, scoreChoices, slugName, themeCss,
  type ConditionOp, type FieldType, type FontChoice, type FormDesign, type FormField, type Wall, type WallKind,
} from "@formpilot/shared";
import { Btn } from "./ui";
import type { FormState } from "@/app/(app)/forms/actions";

interface Row { key: number; name?: string; label: string; type: FieldType; required: boolean; options: string; scale: { min: number; max: number; low: string; high: string }; cond: { on: boolean; field: string; op: ConditionOp; value: string } }
let seq = 0;
const OP_LABEL: Record<ConditionOp, string> = { equals: "is", not_equals: "is not", contains: "contains", is_filled: "is answered", gte: "is at least", lte: "is at most" };
const DEFAULT_SCALE = { min: 0, max: 10, low: "Not likely", high: "Very likely" };
const STAR_DEFAULT = 5;
/** Satisfaction blocks get a ready-made question, so adding one is a single click. */
const STARTER: Partial<Record<FieldType, string>> = { rating: "How would you rate us?", scale: "How likely are you to recommend us to a friend?", smiley: "How satisfied are you with our service?" };
const FONT_LABEL: Record<FontChoice, string> = { inherit: "Match my site", sans: "Sans serif", serif: "Serif", mono: "Monospace", chunky: "Chunky (bold titles)" };
const RADIUS_LABEL: Record<number, string> = { 0: "Square", 8: "Soft", 16: "Round" };
const SWATCHES = ["#17150f", "#ff5b14", "#ff4fa3", "#2f6bff", "#ffd23f", "#2fd598", "#8b5cf6", "#c2410c", "#059669"];

const blank = (type: FieldType, label = ""): Row => ({ key: ++seq, label: label || STARTER[type] || "", type, required: false, options: HAS_OPTIONS.has(type) ? "Option 1\nOption 2" : "", scale: { ...DEFAULT_SCALE, max: type === "rating" ? STAR_DEFAULT : 10 }, cond: { on: false, field: "", op: "equals", value: "" } });

function fromFields(fields: FormField[]): Row[] {
  const rows: Row[] = fields.map((f) => ({ key: ++seq, name: f.name, label: f.label, type: f.type, required: f.required, options: (f.options ?? []).join("\n"), scale: f.type === "rating" ? { ...DEFAULT_SCALE, max: scaleOf(f).max } : { ...DEFAULT_SCALE, ...scaleOf(f), low: scaleOf(f).low ?? DEFAULT_SCALE.low, high: scaleOf(f).high ?? DEFAULT_SCALE.high }, cond: { on: false, field: "", op: "equals", value: "" } }));
  fields.forEach((f, i) => {
    if (!f.showIf) return;
    const parent = rows.find((r) => r.name === f.showIf!.field);
    if (parent) rows[i]!.cond = { on: true, field: String(parent.key), op: f.showIf.op, value: f.showIf.value ?? "" };
  });
  return rows;
}

/** Names are derived from labels but stay fixed once saved, so old submissions keep their columns. */
function toFields(rows: Row[]): { fields: unknown[]; names: Map<number, string> } {
  const used = new Set<string>(), names = new Map<number, string>();
  for (const r of rows) {
    let n = r.name ?? (slugName(r.label) || "field"), k = n, i = 2;
    while (used.has(k)) k = `${n}_${i++}`;
    used.add(k); names.set(r.key, k);
  }
  const fields = rows.map((r, idx) => {
    const parentIdx = r.cond.on ? rows.findIndex((p) => String(p.key) === r.cond.field) : -1;
    return {
      name: names.get(r.key), label: r.label, type: r.type, required: r.required, options: r.options.split("\n"),
      scale: r.type === "rating" ? { max: r.scale.max } : r.type === "scale" ? r.scale : undefined,
      showIf: r.cond.on && parentIdx > -1 && parentIdx < idx ? { field: names.get(rows[parentIdx]!.key), op: r.cond.op, value: r.cond.value } : undefined,
    };
  });
  return { fields, names };
}

declare global { interface Window { FillinEmbed?: { render(host: HTMLElement, cfg: unknown, o?: Record<string, unknown>): void } } }

export function Builder({ action, initialFields, initialDesign, api, fresh, branding }: { action: (s: FormState, fd: FormData) => Promise<FormState>; initialFields: FormField[]; initialDesign: FormDesign; api: string; fresh: boolean; branding: boolean }) {
  const [state, run, pending] = useActionState(action, undefined);
  const [rows, setRows] = useState<Row[]>(() => fromFields(initialFields));
  const [design, setDesign] = useState<FormDesign>(initialDesign);
  const [openKey, setOpenKey] = useState<number | null>(null);
  const [focusKey, setFocusKey] = useState<number | null>(null);
  const [cmd, setCmd] = useState(""); const [hi, setHi] = useState(0);
  const [mode, setMode] = useState<"form" | "page">("form");
  const [ready, setReady] = useState(false);
  const dragFrom = useRef<number | null>(null);
  const previewHost = useRef<HTMLDivElement>(null);
  const [customHidden, setCustomHidden] = useState("");

  const { fields: rawFields, names } = useMemo(() => toFields(rows), [rows]);
  const checked = useMemo(() => sanitizeFields(rawFields), [rawFields]);
  const build = useMemo(() => JSON.stringify({ fields: rawFields, design }), [rawFields, design]);
  const [savedBuild, setSavedBuild] = useState(build);
  const lastGood = useRef<FormField[]>(initialFields);
  if (checked.ok) lastGood.current = checked.fields;
  const dirty = build !== savedBuild;

  // After a successful save, lock names so later label edits cannot change a stored column.
  useEffect(() => {
    if (state?.fields?.saved === "1") { setSavedBuild(build); setRows((r) => r.map((x) => ({ ...x, name: names.get(x.key) }))); }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state]);

  // The preview is drawn by the same script visitors get, so it cannot drift from the real form.
  useEffect(() => {
    if (window.FillinEmbed) { setReady(true); return; }
    const s = document.createElement("script");
    s.src = `${api}/embed.js`; s.setAttribute("data-preview", ""); s.onload = () => setReady(true);
    document.head.appendChild(s);
  }, [api]);
  useEffect(() => {
    if (!ready || !previewHost.current || !window.FillinEmbed) return;
    window.FillinEmbed.render(previewHost.current, { fields: lastGood.current, hidden: design.hidden, theme: { ...design.theme, css: themeCss(design.theme) }, page: design.page, branding: branding ? { text: "Powered by Fillinn", url: "#" } : null }, { preview: true, hosted: mode === "page" });
  }, [ready, build, mode, design, branding]);
  useEffect(() => { if (focusKey !== null) { document.querySelector<HTMLInputElement>(`[data-label="${focusKey}"]`)?.focus(); setFocusKey(null); } }, [focusKey]);

  const set = (key: number, p: Partial<Row>) => setRows((r) => r.map((x) => (x.key === key ? { ...x, ...p } : x)));
  const move = (from: number, to: number) => setRows((r) => { if (to < 0 || to >= r.length || from === to) return r; const n = [...r]; const [m] = n.splice(from, 1); n.splice(to, 0, m!); return n; });
  const add = (type: FieldType, label = "") => { if (rows.length >= MAX_FORM_FIELDS) return; const b = blank(type, label); setRows((r) => [...r, b]); setOpenKey(HAS_OPTIONS.has(type) ? b.key : null); setFocusKey(b.key); setCmd(""); setHi(0); };
  const remove = (key: number) => setRows((r) => r.filter((x) => x.key !== key).map((x) => (x.cond.field === String(key) ? { ...x, cond: { ...x.cond, on: false, field: "" } } : x)));

  const matches = cmd.startsWith("/") ? FIELD_TYPES.filter((t) => `${FIELD_TYPE_LABEL[t]} ${t}`.toLowerCase().includes(cmd.slice(1).toLowerCase())) : [];
  const css = useMemo(() => themeCss(design.theme), [design.theme]);
  const setWall = (p: Partial<Wall>) => setDesign((d) => ({ ...d, theme: { ...d.theme, wall: { ...d.theme.wall, ...p } } }));
  const setGlass = (p: Partial<FormDesign["theme"]["glass"]>) => setDesign((d) => ({ ...d, theme: { ...d.theme, glass: { ...d.theme.glass, ...p } } }));
  /** A random palette from one base hue plus neighbours, so a shuffle always lands on colours that belong together. */
  const shuffle = () => {
    const h = Math.floor(Math.random() * 360), dark = Math.random() < 0.3, spread = 30 + Math.random() * 60;
    const hsl = (hh: number, sat: number, l: number) => { const a = (sat / 100) * Math.min(l / 100, 1 - l / 100); const f = (n: number) => { const k = (n + hh / 30) % 12; return Math.round(255 * (l / 100 - a * Math.max(-1, Math.min(k - 3, 9 - k, 1)))).toString(16).padStart(2, "0"); }; return `#${f(0)}${f(8)}${f(4)}`; };
    const colors = [hsl(h, 60, dark ? 10 : 94), hsl(h + spread, 80, dark ? 55 : 78), hsl(h + spread * 2, 80, dark ? 60 : 80), hsl(h - spread, 75, dark ? 55 : 82)];
    const kinds: WallKind[] = ["mesh", "aurora", "linear", "flow", "radial"];
    setWall({ kind: kinds[Math.floor(Math.random() * kinds.length)]!, colors, angle: Math.floor(Math.random() * 360), grain: Math.random() < 0.5 });
  };
  const setTheme = (p: Partial<FormDesign["theme"]>) => setDesign((d) => ({ ...d, theme: { ...d.theme, ...p } }));
  const setPage = (p: Partial<FormDesign["page"]>) => setDesign((d) => ({ ...d, page: { ...d.page, ...p } }));
  const toggleHidden = (h: string) => setDesign((d) => ({ ...d, hidden: d.hidden.includes(h) ? d.hidden.filter((x) => x !== h) : [...d.hidden, h].slice(0, 10) }));
  const addCustomHidden = () => { const h = customHidden.trim(); if (/^[a-zA-Z][\w.-]{0,39}$/.test(h)) toggleHidden(h); setCustomHidden(""); };

  return (
    <form action={run} className="grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_400px]">
      <input type="hidden" name="build_json" value={build} />
      <div className="min-w-0 space-y-6">
        {fresh && <p className="rounded-2xl sticker bg-card px-4 py-3 text-[14px] text-ink-2">Your form is ready. Add, remove or change any question here, then open the <span className="font-medium text-ink">Share</span> tab to get the link or embed.</p>}

        <ul className="space-y-2" aria-label="Form blocks">
          {rows.map((r, i) => {
            const open = openKey === r.key;
            const parent = rows.find((p) => String(p.key) === r.cond.field);
            const earlier = rows.slice(0, i);
            const parentOpts = !parent ? null : HAS_OPTIONS.has(parent.type) ? parent.options.split("\n").map((o) => o.trim()).filter(Boolean) : SCORE_TYPES.has(parent.type) ? scoreChoices({ type: parent.type, scale: parent.scale }) : null;
            const ops = CONDITION_OPS.filter((o) => !NUMERIC_OPS.has(o) || (parent && (SCORE_TYPES.has(parent.type) || parent.type === "number")));
            return (
              <li key={r.key} onDragOver={(e) => e.preventDefault()} onDrop={() => { if (dragFrom.current !== null) move(dragFrom.current, i); dragFrom.current = null; }}
                className={`rounded-2xl border-2 border-ink bg-card transition-[box-shadow] duration-150 ${open ? "shadow-[4px_4px_0_var(--color-warm)]" : ""}`}>
                <div className="flex items-center gap-1 p-2">
                  <span draggable aria-hidden="true" title="Drag to reorder" onDragStart={(e) => { dragFrom.current = i; e.dataTransfer.effectAllowed = "move"; const li = (e.target as HTMLElement).closest("li"); if (li) e.dataTransfer.setDragImage(li, 20, 20); }}
                    className="grid size-8 shrink-0 cursor-grab place-items-center rounded-md text-ink-3 hover:bg-raised active:cursor-grabbing"><GripVertical size={16} strokeWidth={1.5} /></span>
                  <input data-label={r.key} aria-label={`Label for block ${i + 1}`} value={r.label} maxLength={120} placeholder="Type a question" onChange={(e) => set(r.key, { label: e.target.value })}
                    className="min-w-0 flex-1 rounded-md border border-transparent bg-transparent px-2 py-1.5 text-[15px] font-medium outline-none transition-colors duration-150 placeholder:font-normal hover:border-line focus-visible:border-warm focus-visible:bg-white" />
                  {r.required && <span aria-label="Required" className="text-warm-deep">*</span>}
                  {r.cond.on && parent && <span className="grid size-6 shrink-0 place-items-center rounded-md bg-warm-soft text-ink-2" title={`Shown only if “${parent.label}” ${OP_LABEL[r.cond.op]}${r.cond.op === "is_filled" ? "" : ` ${r.cond.value}`}`}><GitBranch size={13} strokeWidth={1.75} /><span className="sr-only">Has a show-only-if rule</span></span>}
                  <span className="hidden shrink-0 text-[12px] text-ink-3 2xl:block">{FIELD_TYPE_LABEL[r.type]}</span>
                  <IconBtn label={open ? "Close block settings" : "Block settings"} hint={FIELD_TYPE_LABEL[r.type]} pressed={open} onClick={() => setOpenKey(open ? null : r.key)}><SlidersHorizontal size={15} strokeWidth={1.5} /></IconBtn>
                  <IconBtn label="Move up" disabled={i === 0} onClick={() => move(i, i - 1)}><ArrowUp size={15} strokeWidth={1.5} /></IconBtn>
                  <IconBtn label="Move down" disabled={i === rows.length - 1} onClick={() => move(i, i + 1)}><ArrowDown size={15} strokeWidth={1.5} /></IconBtn>
                  <IconBtn label={`Remove ${r.label || "block"}`} disabled={rows.length === 1} onClick={() => remove(r.key)}><X size={15} strokeWidth={1.5} /></IconBtn>
                </div>
                {open && (
                  <div className="space-y-4 border-t border-line px-4 py-4 text-[14px]">
                    <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
                      <label className="flex items-center gap-2"><span className="text-ink-3">Type</span>
                        <select className="input !h-9 !w-auto" value={r.type} onChange={(e) => { const t = e.target.value as FieldType; set(r.key, { type: t, label: r.label || STARTER[t] || "", options: HAS_OPTIONS.has(t) && !r.options.trim() ? "Option 1\nOption 2" : r.options, required: t === "checkboxes" ? false : r.required, scale: t === "rating" ? { ...r.scale, max: STAR_DEFAULT } : t === "scale" ? { ...DEFAULT_SCALE } : r.scale }); }}>
                          {FIELD_TYPES.map((t) => <option key={t} value={t}>{FIELD_TYPE_LABEL[t]}</option>)}
                        </select></label>
                      {r.type !== "checkboxes" && <label className="flex cursor-pointer items-center gap-2"><input type="checkbox" checked={r.required} onChange={(e) => set(r.key, { required: e.target.checked })} className="size-4 accent-[var(--color-warm)]" />{r.type === "checkbox" ? "Must be ticked" : "Required"}</label>}
                    </div>
                    {r.type === "rating" && (
                      <label className="flex items-center gap-2"><span className="text-ink-3">Stars</span>
                        <select className="input !h-9 !w-auto" value={r.scale.max} onChange={(e) => set(r.key, { scale: { ...r.scale, max: Number(e.target.value) } })}>{[3, 4, 5, 6, 7, 8, 9, 10].map((n) => <option key={n}>{n}</option>)}</select></label>
                    )}
                    {r.type === "scale" && (
                      <div className="flex flex-wrap items-center gap-x-4 gap-y-3">
                        <label className="flex items-center gap-2"><span className="text-ink-3">From</span>
                          <select aria-label="Lowest number" className="input !h-9 !w-auto" value={r.scale.min} onChange={(e) => set(r.key, { scale: { ...r.scale, min: Number(e.target.value) } })}>{[0, 1].map((n) => <option key={n}>{n}</option>)}</select></label>
                        <label className="flex items-center gap-2"><span className="text-ink-3">to</span>
                          <select aria-label="Highest number" className="input !h-9 !w-auto" value={r.scale.max} onChange={(e) => set(r.key, { scale: { ...r.scale, max: Number(e.target.value) } })}>{[5, 7, 10].map((n) => <option key={n}>{n}</option>)}</select></label>
                        <input aria-label="Label for the lowest number" className="input !h-9 !w-36" maxLength={40} value={r.scale.low} placeholder="Not likely" onChange={(e) => set(r.key, { scale: { ...r.scale, low: e.target.value } })} />
                        <input aria-label="Label for the highest number" className="input !h-9 !w-36" maxLength={40} value={r.scale.high} placeholder="Very likely" onChange={(e) => set(r.key, { scale: { ...r.scale, high: e.target.value } })} />
                      </div>
                    )}
                    {r.type === "smiley" && <p className="text-[13px] text-ink-3">Five faces, from Very unhappy to Very happy. Use “show only if… is at most Unhappy” to ask what went wrong.</p>}
                    {HAS_OPTIONS.has(r.type) && (
                      <div><label className="mb-1 block text-[12px] text-ink-3" htmlFor={`opt-${r.key}`}>Options, one per line</label>
                        <textarea id={`opt-${r.key}`} className="input font-mono text-[13px]" rows={Math.min(8, Math.max(3, r.options.split("\n").length))} value={r.options} onChange={(e) => set(r.key, { options: e.target.value })} /></div>
                    )}
                    <div>
                      <label className="flex w-fit cursor-pointer items-center gap-2"><input type="checkbox" checked={r.cond.on} disabled={earlier.length === 0}
                        onChange={(e) => set(r.key, { cond: { ...r.cond, on: e.target.checked, field: e.target.checked ? (r.cond.field || String(earlier[earlier.length - 1]!.key)) : r.cond.field } })} className="size-4 accent-[var(--color-warm)]" />Show only if…</label>
                      {earlier.length === 0 && <p className="mt-1 text-[12px] text-ink-3">The first block is always shown.</p>}
                      {r.cond.on && (
                        <div className="mt-2 flex flex-wrap items-center gap-2">
                          <select aria-label="Condition field" className="input !h-9 !w-auto max-w-[12rem]" value={r.cond.field} onChange={(e) => set(r.key, { cond: { ...r.cond, field: e.target.value, value: "" } })}>
                            {earlier.map((p) => <option key={p.key} value={p.key}>{p.label || "Untitled"}</option>)}
                          </select>
                          <select aria-label="Condition" className="input !h-9 !w-auto" value={r.cond.op} onChange={(e) => set(r.key, { cond: { ...r.cond, op: e.target.value as ConditionOp } })}>
                            {ops.map((o) => <option key={o} value={o}>{OP_LABEL[o]}</option>)}
                          </select>
                          {r.cond.op !== "is_filled" && (parentOpts
                            ? <select aria-label="Condition value" className="input !h-9 !w-auto max-w-[12rem]" value={r.cond.value} onChange={(e) => set(r.key, { cond: { ...r.cond, value: e.target.value } })}><option value="">Choose</option>{parentOpts.map((o) => <option key={o}>{o}</option>)}</select>
                            : <input aria-label="Condition value" className="input !h-9 !w-40" value={r.cond.value} maxLength={120} placeholder="Value" onChange={(e) => set(r.key, { cond: { ...r.cond, value: e.target.value } })} />)}
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </li>
            );
          })}
        </ul>

        <div className="relative">
          <div className="flex items-center gap-2 rounded-xl border-2 border-dashed border-ink/40 bg-card/60 px-3 transition-colors duration-150 focus-within:border-warm focus-within:bg-card">
            <Plus size={16} strokeWidth={1.5} className="text-ink-3" />
            <input aria-label="Add a block" aria-controls="slash-menu" aria-expanded={matches.length > 0} role="combobox" value={cmd} disabled={rows.length >= MAX_FORM_FIELDS}
              placeholder={rows.length >= MAX_FORM_FIELDS ? `Up to ${MAX_FORM_FIELDS} blocks` : "Type a question and press Enter, or type / for block types"}
              onChange={(e) => { setCmd(e.target.value); setHi(0); }}
              onKeyDown={(e) => {
                if (e.key === "ArrowDown" && matches.length) { e.preventDefault(); setHi((h) => (h + 1) % matches.length); }
                else if (e.key === "ArrowUp" && matches.length) { e.preventDefault(); setHi((h) => (h - 1 + matches.length) % matches.length); }
                else if (e.key === "Escape") setCmd("");
                else if (e.key === "Enter") { e.preventDefault(); if (cmd.startsWith("/")) { if (matches[hi]) add(matches[hi]!); } else if (cmd.trim()) add("text", cmd.trim()); }
              }}
              className="h-11 min-w-0 flex-1 bg-transparent text-[14px] outline-none placeholder:text-ink-3" />
            <span className="hidden text-[12px] text-ink-3 tnum sm:block">{rows.length} of {MAX_FORM_FIELDS}</span>
          </div>
          {matches.length > 0 && (
            <ul id="slash-menu" role="listbox" className="absolute z-10 mt-1 w-full max-w-sm overflow-hidden rounded-2xl sticker bg-card p-1">
              {matches.map((t, i) => (
                <li key={t} role="option" aria-selected={i === hi}>
                  <button type="button" onMouseEnter={() => setHi(i)} onClick={() => add(t)} className={`flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-[14px] ${i === hi ? "bg-raised" : ""}`}>{FIELD_TYPE_LABEL[t]}<span className="font-mono text-[12px] text-ink-3">{t}</span></button>
                </li>
              ))}
            </ul>
          )}
          <div className="mt-2 flex flex-wrap gap-1.5">
            {(["text", "textarea", "select", "radio", "checkboxes", "checkbox", "date", "tel", "rating", "scale", "smiley"] as FieldType[]).map((t) => (
              <button key={t} type="button" disabled={rows.length >= MAX_FORM_FIELDS} onClick={() => add(t)} className="rounded-lg border border-line bg-card px-2.5 py-1 text-[13px] text-ink-2 transition-[background-color,transform] duration-150 hover:bg-white active:scale-[0.97] disabled:opacity-50">{FIELD_TYPE_LABEL[t]}</button>
            ))}
          </div>
        </div>

        <details className="group rounded-2xl sticker bg-card">
          <summary className="flex cursor-pointer list-none items-center justify-between px-4 py-3.5 text-[15px] font-medium [&::-webkit-details-marker]:hidden">Design and page<span className="text-[13px] font-normal text-ink-3">Colours, font, title, thank-you message</span></summary>
          <div className="space-y-5 border-t border-line px-4 py-5 text-[14px]">
            <div className="grid gap-4 sm:grid-cols-2">
              <Lbl l="Page title"><input className="input" value={design.page.title} maxLength={120} placeholder="Get a free quote" onChange={(e) => setPage({ title: e.target.value })} /></Lbl>
              <Lbl l="Logo address (https)"><input className="input" value={design.theme.logoUrl} maxLength={500} placeholder="https://yoursite.com/logo.png" onChange={(e) => setTheme({ logoUrl: e.target.value })} /></Lbl>
            </div>
            <Lbl l="Intro text"><textarea className="input" rows={2} value={design.page.description} maxLength={500} placeholder="Tell us what you need and an advisor will reply today." onChange={(e) => setPage({ description: e.target.value })} /></Lbl>
            <Lbl l="Thank-you message"><input className="input" value={design.page.thanks} maxLength={300} placeholder="Your message was sent. We will be in touch soon." onChange={(e) => setPage({ thanks: e.target.value })} /></Lbl>
            <div>
              <span className="mb-2 block text-[13px] font-medium">Accent colour</span>
              <div className="flex flex-wrap items-center gap-2">
                {SWATCHES.map((c) => <button key={c} type="button" aria-label={`Accent ${c}`} aria-pressed={design.theme.accent === c} onClick={() => setTheme({ accent: c })} style={{ background: c }} className={`size-7 rounded-full transition-transform duration-150 active:scale-90 ${design.theme.accent === c ? "ring-2 ring-warm ring-offset-2 ring-offset-card" : ""}`} />)}
                <input type="color" aria-label="Custom accent colour" value={design.theme.accent} onChange={(e) => setTheme({ accent: e.target.value })} className="size-7 cursor-pointer rounded-full border border-line bg-transparent p-0" />
              </div>
            </div>
            <div className="grid gap-4 sm:grid-cols-3">
              <Lbl l="Corners"><div className="inline-flex rounded-lg bg-raised p-0.5">{RADII.map((r) => <button key={r} type="button" aria-pressed={design.theme.radius === r} onClick={() => setTheme({ radius: r })} className={`rounded-md px-3 py-1.5 text-[13px] transition-colors duration-150 ${design.theme.radius === r ? "bg-card font-medium shadow-sm" : "text-ink-3"}`}>{RADIUS_LABEL[r]}</button>)}</div></Lbl>
              <Lbl l="Font"><select className="input" value={design.theme.font} onChange={(e) => setTheme({ font: e.target.value as FontChoice })}>{FONTS.map((f) => <option key={f} value={f}>{FONT_LABEL[f]}</option>)}</select></Lbl>
              <Lbl l="Page colour"><input type="color" value={design.theme.bg} onChange={(e) => setTheme({ bg: e.target.value })} className="h-10 w-full cursor-pointer rounded-[10px] border border-line bg-card p-1" aria-label="Page background colour" /></Lbl>
            </div>
            <div className="space-y-4 border-t border-line pt-5">
              <div className="flex items-center justify-between"><span className="text-[13px] font-medium">Page background</span><button type="button" onClick={shuffle} className="rounded-md px-2 py-1 text-[13px] text-ink-2 underline underline-offset-4 [@media(hover:hover)]:hover:text-ink">Shuffle colours</button></div>
              <div>
                <span className="mb-2 block text-[13px] font-medium">Bold looks</span>
                <div className="flex flex-wrap gap-2" role="group" aria-label="Bold presets">
                  {BOLD_PRESETS.map((p) => (
                    <button key={p.name} type="button" title={p.name} aria-label={`${p.name}: bold look`}
                      onClick={() => setDesign((d) => ({ ...d, theme: { ...d.theme, wall: p.wall, bg: p.wall.colors[0]!, accent: p.accent ?? d.theme.accent, font: p.font ?? d.theme.font, bold: p.bold ?? d.theme.bold, glass: { ...d.theme.glass, on: false } } }))}
                      style={{ background: p.wall.colors[0] }}
                      className="grid h-10 w-14 place-items-center rounded-lg border-2 border-ink font-display text-[15px] shadow-[2px_2px_0_var(--color-ink)] transition-transform duration-150 active:translate-x-0.5 active:translate-y-0.5 active:shadow-none">
                      <span style={{ color: p.accent }}>Aa</span>
                    </button>
                  ))}
                </div>
              </div>
              <span className="block text-[13px] font-medium">Soft backgrounds</span>
              <div className="flex flex-wrap gap-2" role="group" aria-label="Background presets">
                {WALL_PRESETS.map((p) => { const t = { ...design.theme, wall: p.wall, bg: p.wall.kind === "solid" ? p.wall.colors[0]! : design.theme.bg, glass: { ...design.theme.glass, on: p.glass } }; const c = themeCss(t); return (
                  <button key={p.name} type="button" aria-label={`${p.name} background`} title={p.name} onClick={() => setDesign((d) => ({ ...d, theme: { ...d.theme, wall: p.wall, glass: { ...d.theme.glass, on: p.glass }, bg: p.wall.kind === "solid" ? p.wall.colors[0]! : d.theme.bg } }))}
                    style={{ background: c.wall, backgroundSize: c.size }} className="h-10 w-14 rounded-lg border border-ink/10 transition-transform duration-150 active:scale-95" />
                ); })}
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <Lbl l="Style"><select className="input" value={design.theme.wall.kind} onChange={(e) => setWall({ kind: e.target.value as WallKind })}>{WALL_KINDS.map((k) => <option key={k} value={k}>{WALL_LABEL[k]}</option>)}</select></Lbl>
                {design.theme.wall.kind !== "solid" && design.theme.wall.kind !== "radial" && <Lbl l={`Direction ${design.theme.wall.angle}°`}><input type="range" min={0} max={360} value={design.theme.wall.angle} onChange={(e) => setWall({ angle: Number(e.target.value) })} className="w-full accent-[#1b1a17]" /></Lbl>}
              </div>
              {design.theme.wall.kind === "solid"
                ? <p className="text-[12px] text-ink-3">Solid uses the page colour below. Pick a style above to mix colours.</p>
                : <div className="flex flex-wrap items-center gap-2"><span className="text-[13px] text-ink-2">Colours</span>
                    {design.theme.wall.colors.map((c, i) => (
                      <span key={i} className="inline-flex items-center gap-1">
                        <input type="color" aria-label={`Colour ${i + 1}`} value={c} onChange={(e) => setWall({ colors: design.theme.wall.colors.map((x, j) => (j === i ? e.target.value : x)) })} className="size-8 cursor-pointer rounded-full border border-line bg-transparent p-0" />
                        {design.theme.wall.colors.length > 2 && <button type="button" aria-label={`Remove colour ${i + 1}`} onClick={() => setWall({ colors: design.theme.wall.colors.filter((_, j) => j !== i) })} className="text-ink-3 [@media(hover:hover)]:hover:text-ink"><X size={14} strokeWidth={1.5} /></button>}
                      </span>
                    ))}
                    {design.theme.wall.colors.length < 4 && <button type="button" aria-label="Add a colour" onClick={() => setWall({ colors: [...design.theme.wall.colors, "#ffffff"] })} className="grid size-8 place-items-center rounded-full border border-dashed border-ink/30 text-ink-2"><Plus size={14} strokeWidth={1.5} /></button>}
                  </div>}
              {design.theme.wall.kind !== "solid" && <label className="flex cursor-pointer items-center gap-2"><input type="checkbox" checked={design.theme.wall.grain} onChange={(e) => setWall({ grain: e.target.checked })} />Soft film grain</label>}
              <label className="flex cursor-pointer items-center gap-2 rounded-lg bg-raised p-3 font-medium"><input type="checkbox" checked={design.theme.bold} onChange={(e) => setTheme({ bold: e.target.checked })} />Bold outlines<span className="font-normal text-ink-3">thick borders and a solid shadow on the card, fields and button</span></label>
              <div className="rounded-lg bg-raised p-3">
                <label className="flex cursor-pointer items-center gap-2 font-medium"><input type="checkbox" checked={design.theme.glass.on} onChange={(e) => setGlass({ on: e.target.checked })} />Glass form card</label>
                {design.theme.glass.on && <div className="mt-3 grid gap-4 sm:grid-cols-2">
                  <Lbl l={`Blur ${design.theme.glass.blur}px`}><input type="range" min={0} max={40} value={design.theme.glass.blur} onChange={(e) => setGlass({ blur: Number(e.target.value) })} className="w-full accent-[#1b1a17]" /></Lbl>
                  <Lbl l={`Frost ${design.theme.glass.opacity}%`}><input type="range" min={40} max={95} value={design.theme.glass.opacity} onChange={(e) => setGlass({ opacity: Number(e.target.value) })} className="w-full accent-[#1b1a17]" /></Lbl>
                </div>}
              </div>
            </div>
            {branding && <p className="rounded-lg bg-raised px-3 py-2 text-[12px] text-ink-2">Forms on the Free plan show a small “Powered by Fillinn” link under the form. Paid plans remove it.</p>}
            <p className="text-[12px] text-ink-3">The font and colour apply to the hosted link and the script embed. “Match my site” uses your page’s own font. Background and title show on the hosted link only.</p>
            <div>
              <span className="mb-1 block text-[13px] font-medium">Hidden fields</span>
              <p className="mb-2 text-[12px] text-ink-3">Addresses like <span className="font-mono">yoursite.com/quote?utm_source=google</span> carry values into the lead without the visitor seeing a question. Pick what to capture.</p>
              <div className="flex flex-wrap items-center gap-1.5">
                {[...HIDDEN_SUGGESTIONS, ...design.hidden.filter((h) => !HIDDEN_SUGGESTIONS.includes(h))].map((h) => (
                  <button key={h} type="button" aria-pressed={design.hidden.includes(h)} onClick={() => toggleHidden(h)} className={`rounded-lg border px-2.5 py-1 font-mono text-[12px] transition-colors duration-150 ${design.hidden.includes(h) ? "border-warm bg-warm text-white" : "border-line bg-card text-ink-2 hover:bg-white"}`}>{h}</button>
                ))}
                <input aria-label="Add another parameter" value={customHidden} placeholder="other_param" onChange={(e) => setCustomHidden(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); addCustomHidden(); } }} onBlur={addCustomHidden} className="h-8 w-32 rounded-lg border border-line bg-card px-2 font-mono text-[12px] outline-none focus-visible:border-warm" />
              </div>
            </div>
          </div>
        </details>

        <div className="sticky bottom-4 z-10 flex flex-wrap items-center gap-4 rounded-2xl sticker bg-white px-4 py-3">
          <Btn type="submit" arrow loading={pending} loadingLabel="Saving" disabled={!checked.ok}>Save changes</Btn>
          <p role="status" aria-live="polite" className={`text-[13px] ${!checked.ok || state?.error ? "text-warm-deep" : dirty ? "text-ink-3" : "text-ok"}`}>
            {state?.error ?? (!checked.ok ? checked.error : dirty ? "Unsaved changes" : state?.fields?.saved ? "Saved. Live on your site within a minute." : "")}
          </p>
        </div>
      </div>

      <aside className="lg:sticky lg:top-6" aria-label="Live preview">
        <div className="mb-2 flex items-center justify-between">
          <span className="text-[13px] font-medium">Live preview</span>
          <div className="inline-flex rounded-lg bg-raised p-0.5 text-[13px]" role="group" aria-label="Preview mode">
            {(["form", "page"] as const).map((m) => <button key={m} type="button" aria-pressed={mode === m} onClick={() => setMode(m)} className={`rounded-md px-3 py-1 transition-colors duration-150 ${mode === m ? "bg-card font-medium shadow-sm" : "text-ink-3"}`}>{m === "form" ? "Form" : "Hosted page"}</button>)}
          </div>
        </div>
        <div className="overflow-hidden rounded-2xl sticker" style={mode === "page" ? { background: css.wall, backgroundSize: css.size, animation: css.animate ? "fp-drift 22s ease-in-out infinite" : undefined } : { background: "#fff" }}>
          <div className={mode === "page" ? "p-6" : "p-5"}><div ref={previewHost} data-testid="preview" />{!ready && <p className="text-[13px] text-ink-3">Loading preview. It needs the API running at {api}.</p>}</div>
        </div>
        <p className="mt-2 text-[12px] text-ink-3">Nothing is sent from the preview. Conditional blocks appear and disappear as you answer.</p>
      </aside>
    </form>
  );
}

const Lbl = ({ l, children }: { l: string; children: React.ReactNode }) => <label className="block"><span className="mb-1.5 block text-[13px] font-medium">{l}</span>{children}</label>;
function IconBtn({ label, hint, children, pressed, ...p }: { label: string; hint?: string; children: React.ReactNode; disabled?: boolean; pressed?: boolean; onClick: () => void }) {
  return <button type="button" aria-label={label} title={hint ? `${label} · ${hint}` : label} aria-pressed={pressed} {...p} className={`grid size-8 shrink-0 place-items-center rounded-lg transition-[background-color,color,transform] duration-150 hover:bg-raised hover:text-ink active:scale-[0.94] disabled:pointer-events-none disabled:opacity-30 ${pressed ? "bg-raised text-ink" : "text-ink-3"}`}>{children}</button>;
}
