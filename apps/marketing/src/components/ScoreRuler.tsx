export type Label = "warm" | "cold" | "spam";

const tone: Record<Label, string> = { warm: "var(--color-warm)", cold: "var(--color-cold)", spam: "var(--color-spam)" };

/** Signature detail: a 0-100 ruler with ticks and a marker. */
export function ScoreRuler({ score, label, wide = false, motion }: { score: number; label: Label; wide?: boolean; motion?: "hero" | "scroll" }) {
  return (
    <div className="relative h-5" style={{ width: wide ? "100%" : 112 }} role="img" aria-label={`Score ${score} of 100`}>
      <div className="absolute inset-x-0 top-1/2 h-px bg-line" />
      {Array.from({ length: 11 }, (_, i) => (
        <span key={i} className="absolute top-1/2 w-px -translate-y-1/2 bg-line" style={{ left: `${i * 10}%`, height: i % 5 === 0 ? 8 : 4 }} />
      ))}
      <span data-marker={motion} data-score={score} className="absolute top-1/2 h-4 w-0.5 -translate-x-1/2 -translate-y-1/2 rounded-full" style={{ left: `${score}%`, background: tone[label] }} />
    </div>
  );
}

export function LabelTag({ label }: { label: Label }) {
  const text = { warm: "Warm", cold: "Cold", spam: "Spam" }[label];
  return (
    <span className="inline-flex items-center gap-1.5 text-[13px] text-ink-2">
      <span className="size-1.5 rounded-full" style={{ background: tone[label] }} />
      {text}
    </span>
  );
}
