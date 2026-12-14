export function Logo({ size = 32 }: { size?: number }) {
  return (
    <span className="inline-flex items-center gap-2.5 text-[17px] font-bold tracking-[-0.01em]">
      <span aria-hidden="true" className="grid place-items-center rounded-lg border-2 border-ink bg-warm font-display text-ink shadow-[2px_2px_0_var(--color-ink)]" style={{ width: size, height: size, fontSize: size * 0.5 }}>F</span>
      Fillin
    </span>
  );
}
