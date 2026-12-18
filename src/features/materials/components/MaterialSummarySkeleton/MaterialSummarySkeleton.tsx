import { Skeleton } from '@/components/ui/Skeleton/Skeleton';
export function MaterialSummarySkeleton({
  label = 'Loading material summary',
}: {
  label?: string;
}) {
  return (
    <div
      role="status"
      aria-label={label}
      className="grid gap-3 sm:grid-cols-2 min-[70rem]:grid-cols-5"
    >
      {Array.from({ length: 5 }, (_, index) => (
        <div key={index} className="rounded-lg bg-white p-3">
          <Skeleton className="h-4 w-32" />
          <Skeleton className="mt-5 h-7 w-20" />
        </div>
      ))}
    </div>
  );
}
