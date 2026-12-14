"use client";
import { useEffect, useRef, useState } from "react";

/** Shown while our email provider's sending limit is used up. A pop-up once per browser session, plus a quiet line that stays until the limit clears. */
export function MailLimitNotice({ until }: { until: string }) {
  const ref = useRef<HTMLDialogElement>(null);
  const when = new Date(until).toLocaleString(undefined, { weekday: "short", hour: "numeric", minute: "2-digit" });
  useEffect(() => {
    const key = `mail-limit-seen:${until}`;
    if (sessionStorage.getItem(key)) return;
    sessionStorage.setItem(key, "1");
    ref.current?.showModal();
  }, [until]);
  function close() { ref.current?.close(); }
  return (
    <>
      <div role="status" className="mb-8 rounded-2xl sticker bg-card px-4 py-3 text-[14px] text-ink-2">
        <span className="font-medium text-ink">Email alerts limit hit.</span> Lead alerts and other emails may be delayed or missing until about {when}. Your leads are still saved here.
      </div>
      <dialog ref={ref} aria-labelledby="mail-limit-title" className="m-auto w-[min(92vw,440px)] rounded-2xl border-2 border-ink bg-card p-6 text-ink shadow-[4px_4px_0_var(--color-ink)] backdrop:bg-black/40">
        <h2 id="mail-limit-title" className="text-[18px]">Email alerts limit hit</h2>
        <p className="mt-2 text-[14px] text-ink-2">We have reached our email sending limit for now, so new lead alerts and confirmation emails may not arrive until about <strong className="font-medium text-ink">{when}</strong>.</p>
        <p className="mt-2 text-[14px] text-ink-2">Nothing is lost. Every lead is still saved and scored, and you can see it on your forms page.</p>
        <button type="button" onClick={close} autoFocus className="mt-5 rounded-lg border-2 border-ink bg-ink px-4 py-2 text-[14px] font-medium text-white">Got it</button>
      </dialog>
    </>
  );
}
