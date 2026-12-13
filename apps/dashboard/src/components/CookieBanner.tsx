"use client";
import { useEffect, useState } from "react";
import { OPEN_EVENT, applyConsent, getConsent, setConsent } from "@/lib/consent";

/** Accept and Reject are the same size and weight on purpose: refusing must be as easy as accepting. */
export function CookieBanner() {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    applyConsent();
    if (getConsent() === null) setOpen(true);
    const reopen = () => setOpen(true);
    window.addEventListener(OPEN_EVENT, reopen);
    return () => window.removeEventListener(OPEN_EVENT, reopen);
  }, []);
  // Leave room under the page so the banner never hides the last button or the footer.
  useEffect(() => {
    document.body.style.paddingBottom = open ? "220px" : "";
    return () => { document.body.style.paddingBottom = ""; };
  }, [open]);
  if (!open) return null;
  const choose = (accept: boolean) => { setConsent(accept); setOpen(false); };
  return (
    <div role="dialog" aria-label="Cookie preferences" className="fixed inset-x-3 bottom-3 z-50 mx-auto max-w-[640px] rounded-2xl border border-line bg-white p-4 shadow-[0_8px_32px_rgba(27,26,23,0.14)] sm:p-5">
      <p className="text-[14px] leading-[22px] text-ink-2">
        <span className="font-medium text-ink">Your choice on cookies.</span> We always use the essential cookie that keeps you signed in. With your OK we also use privacy-friendly analytics (Umami) and error reporting (Sentry) to improve Fillin. You can change this any time from “Cookie settings” in the sidebar.
      </p>
      <div className="mt-4 flex gap-3 sm:justify-end">
        <button type="button" onClick={() => choose(false)} className="btn btn-ghost flex-1 sm:flex-none">Reject</button>
        <button type="button" onClick={() => choose(true)} className="btn btn-ghost flex-1 sm:flex-none">Accept</button>
      </div>
    </div>
  );
}

export function CookieSettingsButton() {
  return <button type="button" onClick={() => window.dispatchEvent(new Event(OPEN_EVENT))} className="px-2 pb-2 text-left text-[12px] text-ink-3 underline underline-offset-4">Cookie settings</button>;
}
