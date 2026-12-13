import { Bone, RowsSkeleton } from "@/components/Skeleton";

export default function Loading() {
  return (
    <div>
      <Bone className="h-4 w-24" />
      <Bone className="mt-4 h-8 w-64" />
      <div className="mt-6 flex gap-6 border-b border-line pb-3"><Bone className="h-4 w-20" /><Bone className="h-4 w-12" /><Bone className="h-4 w-12" /><Bone className="h-4 w-16" /></div>
      <div className="mt-8"><RowsSkeleton rows={6} /></div>
    </div>
  );
}
