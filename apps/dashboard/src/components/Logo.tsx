export function Logo({ size = 24 }: { size?: number }) {
  return (
    <span className="inline-flex items-center gap-2.5 text-[16px] font-semibold tracking-[-0.01em]">
      <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true">
        <rect width="32" height="32" rx="8" fill="#c8460a" /><path d="M8 23h16" stroke="#ffffff" strokeWidth="2.4" fill="none" strokeLinecap="round" /><path d="M12 9v9" stroke="#ffffff" strokeWidth="2.4" fill="none" strokeLinecap="round" /><circle cx="19" cy="14.5" r="2.4" fill="#ffd2ad" />
      </svg>
      Fillin
    </span>
  );
}
