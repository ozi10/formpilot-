import { OPEN_EVENT } from "../consent";
import { Logo } from "./Nav";

export function Footer() {
  return (
    <footer className="border-t border-line">
      <div className="mx-auto flex max-w-[1100px] flex-col justify-between gap-4 px-6 py-8 text-[14px] text-ink-3 md:flex-row md:items-center">
        <Logo />
        <span className="flex items-center gap-5"><button type="button" onClick={() => window.dispatchEvent(new Event(OPEN_EVENT))} className="underline underline-offset-4">Cookie settings</button><span>© 2026 Fillin</span></span>
      </div>
    </footer>
  );
}
