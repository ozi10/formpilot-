import { useEffect, useState } from "react";
import { OPEN_EVENT, applyConsent, getConsent, setConsent } from "../consent";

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
  const btn = "pill pill-sm flex-1 bg-white sm:flex-none";
  return (
    <div role="dialog" aria-label="Cookie preferences" className="sticker fixed inset-x-3 bottom-3 z-50 mx-auto max-w-[640px] rounded-2xl bg-white p-4 sm:p-5">
      <p className="text-[14px] leading-[22px] text-ink-2">
        <span className="font-bold text-ink">Your choice on cookies.</span> We always use essential storage to keep the site working. With your OK we also use privacy-friendly analytics (Umami) and error reporting (Sentry) to improve Fillinn. Nothing else is shared, and you can change this any time from “Cookie settings” in the footer.
      </p>
      <div className="mt-4 flex gap-3 sm:justify-end">
        <button type="button" onClick={() => choose(false)} className={btn}>Reject</button>
        <button type="button" onClick={() => choose(true)} className={btn}>Accept</button>
      </div>
    </div>
  );
}
