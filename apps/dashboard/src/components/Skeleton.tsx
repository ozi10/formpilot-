/** Grey placeholders shaped like the content that is loading. The pulse switches off for people who prefer less motion. */
export const Bone = ({ className = "" }: { className?: string }) => <div aria-hidden="true" className={`rounded-md bg-raised motion-safe:animate-pulse ${className}`} />;

export function RowsSkeleton({ rows = 5 }: { rows?: number }) {
  return (
    <div role="status" aria-label="Loading" className="divide-y divide-line border-y border-line">
      {Array.from({ length: rows }, (_, i) => (
        <div key={i} className="flex items-center justify-between gap-6 py-4"><Bone className="h-4 w-1/3" /><Bone className="h-4 w-16" /></div>
      ))}
    </div>
  );
}
