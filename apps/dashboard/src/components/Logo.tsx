export function Logo({ size = 24 }: { size?: number }) {
  return (
    <span className="inline-flex items-center gap-2.5 text-[16px] font-medium tracking-tight">
      <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true">
        <rect width="32" height="32" rx="8" fill="#1b1a17" /><path d="M9 22V10h9M9 16h7" stroke="#f6f5f2" strokeWidth="2.4" fill="none" strokeLinecap="round" /><circle cx="22" cy="20" r="2.6" fill="#ea6a2a" />
      </svg>
      FormPilot
    </span>
  );
}
