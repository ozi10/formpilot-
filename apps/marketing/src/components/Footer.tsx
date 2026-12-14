import { OPEN_EVENT } from "../consent";
import { CONTACT_URL, FEEDBACK_URL } from "./app-url";
import { Logo } from "./Nav";

const link = "underline-offset-4 [@media(hover:hover)]:hover:text-ink [@media(hover:hover)]:hover:underline";

export function Footer() {
  return (
    <footer className="border-t border-line">
      <div className="mx-auto flex max-w-[1100px] flex-col justify-between gap-5 px-6 py-8 text-[14px] text-ink-3 md:flex-row md:items-center">
        <Logo />
        <nav aria-label="Footer" className="flex flex-wrap items-center gap-x-6 gap-y-2">
          <a href={CONTACT_URL} className={link}>Contact us</a>
          <a href={FEEDBACK_URL} className={link}>Give feedback</a>
          <button type="button" onClick={() => window.dispatchEvent(new Event(OPEN_EVENT))} className={link}>Cookie settings</button>
          <span>© 2026 Fillin</span>
        </nav>
      </div>
    </footer>
  );
}
