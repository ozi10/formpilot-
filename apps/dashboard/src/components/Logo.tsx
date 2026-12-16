import { Mark } from "./Mark";

export function Logo({ size = 32 }: { size?: number }) {
  return (
    <span className="inline-flex items-center gap-2.5 text-[17px] font-bold tracking-[-0.01em]">
      <Mark size={size} />
      Fillinn
    </span>
  );
}
