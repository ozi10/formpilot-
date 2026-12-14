export type Label = "warm" | "cold" | "spam";
const tone: Record<Label, string> = { warm: "var(--color-warm)", cold: "var(--color-cold)", spam: "var(--color-spam)" };

/** The 0-100 score as a chunky bar in the label's colour. */
export function ScoreRuler({ score, label }: { score: number; label: Label }) {
  return (
    <div className="h-3 w-28 overflow-hidden rounded-full border-2 border-ink bg-white" role="img" aria-label={`Score ${score} of 100`}>
      <div className="h-full" style={{ width: `${Math.max(4, Math.min(100, score))}%`, background: tone[label] }} />
    </div>
  );
}

export function LabelTag({ label }: { label: Label }) {
  return (
    <span className="stamp" style={{ color: tone[label] }}>{{ warm: "Warm", cold: "Cold", spam: "Spam" }[label]}</span>
  );
}
