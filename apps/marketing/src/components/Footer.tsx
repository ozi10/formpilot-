import { Logo } from "./Nav";

export function Footer() {
  return (
    <footer className="border-t border-line">
      <div className="mx-auto flex max-w-[1200px] flex-col justify-between gap-4 px-6 py-8 text-[14px] text-ink-3 md:flex-row md:items-center">
        <Logo />
        <span>© 2026 FormPilot</span>
      </div>
    </footer>
  );
}
