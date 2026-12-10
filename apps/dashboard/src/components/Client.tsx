"use client";
import { useState, useTransition } from "react";
import { Check, Copy } from "lucide-react";
import { Btn } from "./ui";

export function CopyButton({ text, label = "Copy" }: { text: string; label?: string }) {
  const [done, setDone] = useState(false);
  return (
    <button type="button" aria-label={label}
      onClick={async () => { try { await navigator.clipboard.writeText(text); setDone(true); setTimeout(() => setDone(false), 1500); } catch { /* clipboard blocked: the text is selectable */ } }}
      className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-line bg-card px-2.5 text-[13px] text-ink-2 transition-[background-color,color,transform] duration-150 hover:bg-white hover:text-ink active:scale-[0.97]">
      {done ? <Check size={14} strokeWidth={1.75} className="text-ok" /> : <Copy size={14} strokeWidth={1.5} />}
      {done ? "Copied" : label}
    </button>
  );
}

/** Two-step destructive button: the first click arms it, the second does the work. */
export function ConfirmButton({ action, children, confirmLabel = "Confirm", size = "sm" }: { action: () => Promise<void>; children: string; confirmLabel?: string; size?: "sm" | "md" }) {
  const [armed, setArmed] = useState(false);
  const [pending, start] = useTransition();
  return armed ? (
    <span className="inline-flex items-center gap-2">
      <Btn type="button" variant="danger" size={size} loading={pending} loadingLabel="Deleting" onClick={() => start(async () => { await action(); })}>{confirmLabel}</Btn>
      <button type="button" className="text-[13px] text-ink-2 hover:text-ink" onClick={() => setArmed(false)}>Cancel</button>
    </span>
  ) : (
    <Btn type="button" variant="ghost" size={size} onClick={() => { setArmed(true); setTimeout(() => setArmed(false), 6000); }}>{children}</Btn>
  );
}

export function RunButton({ action, children, doneLabel }: { action: () => Promise<{ ok: boolean; message: string } | void>; children: string; doneLabel?: string }) {
  const [pending, start] = useTransition();
  const [msg, setMsg] = useState<{ ok: boolean; message: string } | null>(null);
  return (
    <span className="inline-flex flex-wrap items-center gap-3">
      <Btn type="button" variant="ghost" loading={pending} loadingLabel="Sending" onClick={() => start(async () => { setMsg((await action()) ?? { ok: true, message: doneLabel ?? "Done" }); })}>{children}</Btn>
      <span role="status" aria-live="polite" className={`text-[13px] ${msg?.ok ? "text-ok" : "text-warm"}`}>{msg?.message}</span>
    </span>
  );
}
