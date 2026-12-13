import { Bone, RowsSkeleton } from "@/components/Skeleton";

export default function Loading() {
  return (
    <div>
      <Bone className="h-8 w-32" />
      <div className="mt-8"><RowsSkeleton rows={2} /></div>
      <div className="mt-10"><RowsSkeleton rows={4} /></div>
    </div>
  );
}
