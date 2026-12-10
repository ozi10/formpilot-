export type Label = "warm" | "cold" | "spam";
const tone: Record<Label, string> = { warm: "var(--color-warm)", cold: "var(--color-cold)", spam: "var(--color-spam)" };

/** The 0-100 ruler with a marker, as on the marketing site. */
export function ScoreRuler({ score, label }: { score: number; label: Label }) {
  return (
    <div className="relative h-5 w-28" role="img" aria-label={`Score ${score} of 100`}>
      <div className="absolute inset-x-0 top-1/2 h-px bg-line" />
      {Array.from({ length: 11 }, (_, i) => <span key={i} className="absolute top-1/2 w-px -translate-y-1/2 bg-line" style={{ left: `${i * 10}%`, height: i % 5 === 0 ? 8 : 4 }} />)}
      <span className="absolute top-1/2 h-4 w-0.5 -translate-x-1/2 -translate-y-1/2 rounded-full" style={{ left: `${score}%`, background: tone[label] }} />
    </div>
  );
}

export function LabelTag({ label }: { label: Label }) {
  return (
    <span className="inline-flex items-center gap-1.5 text-[13px] text-ink-2">
      <span className="size-1.5 rounded-full" style={{ background: tone[label] }} />{{ warm: "Warm", cold: "Cold", spam: "Spam" }[label]}
    </span>
  );
}
