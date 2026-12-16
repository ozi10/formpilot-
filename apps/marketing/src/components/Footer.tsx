import { OPEN_EVENT } from "../consent";
import { CONTACT_URL, FEEDBACK_URL, LOGIN_URL, SIGNUP_URL } from "./app-url";
import { Pill } from "./ui";

const link = "underline-offset-4 decoration-2 [@media(hover:hover)]:hover:text-white [@media(hover:hover)]:hover:underline";

export function Footer() {
  return (
    <footer className="border-t-[2.5px] border-ink">
      <div className="relative overflow-hidden pb-20 pt-24 md:pb-0">
        <p aria-hidden="true" className="chonk pointer-events-none select-none text-center text-[clamp(120px,30vw,440px)] leading-[0.8]">
          <span className="text-warm">Fill</span> <span className="text-cold">it</span>
        </p>
        <div className="relative -mt-6 flex justify-center px-6 md:absolute md:inset-x-0 md:top-[42%] md:mt-0">
          <div className="sticker max-w-[620px] -rotate-2 rounded-2xl bg-sun px-7 py-6 text-center">
            <p className="text-[19px] font-bold">Still scrolling? Your first form would be live by now.</p>
            <div className="mt-5 flex flex-wrap justify-center gap-4">
              <Pill href={SIGNUP_URL} tone="warm">Make a free form</Pill>
              <Pill href={LOGIN_URL} tone="ink">Sign in</Pill>
            </div>
          </div>
        </div>
      </div>
      <div className="bg-ink text-[14px] text-white/70">
        <div className="mx-auto flex max-w-[1180px] flex-col justify-between gap-4 px-6 py-7 md:flex-row md:items-center">
          <span className="text-[18px] font-bold text-white">Fillinn</span>
          <nav aria-label="Footer" className="flex flex-wrap items-center gap-x-6 gap-y-2">
            <a href="/templates" className={link}>Form templates</a>
            <a href="/form-backend" className={link}>Form backend</a>
            <a href="/html-form-to-email" className={link}>HTML form to email</a>
            <a href="/privacy" className={link}>Privacy</a>
            <a href="/terms" className={link}>Terms</a>
            <a href={CONTACT_URL} className={link}>Contact us</a>
            <a href={FEEDBACK_URL} className={link}>Give feedback</a>
            <button type="button" onClick={() => window.dispatchEvent(new Event(OPEN_EVENT))} className={link}>Cookie settings</button>
            <span>© 2026 Fillinn · Made with love from India</span>
          </nav>
        </div>
      </div>
    </footer>
  );
}
