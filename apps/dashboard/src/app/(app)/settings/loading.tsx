import { Bone, RowsSkeleton } from "@/components/Skeleton";

export default function Loading() {
  return (
    <div>
      <Bone className="h-8 w-48" />
      <Bone className="mt-4 h-4 w-2/3 max-w-md" />
      <div className="mt-8"><RowsSkeleton rows={3} /></div>
    </div>
  );
}
