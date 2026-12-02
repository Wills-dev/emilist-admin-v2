import { Skeleton } from '@/components/ui/Skeleton/Skeleton';

export function JobsSkeleton({ tableOnly = false }: { tableOnly?: boolean }) {
  return (
    <div role="status" aria-label="Loading jobs" className="space-y-4">
      <span className="sr-only">Loading jobs</span>
      {!tableOnly && (
        <>
          <Skeleton className="h-7 w-24" />
          <Skeleton className="h-4 w-3/4" />
          <div className="flex justify-between gap-4 bg-white p-3">
            <Skeleton className="h-9 w-32" />
            <Skeleton className="h-9 w-56" />
          </div>
        </>
      )}
      <div className="space-y-2 bg-white p-3">
        <div className="grid grid-cols-4 gap-3 py-4">
          {Array.from({ length: 4 }, (_, index) => (
            <Skeleton key={index} className="h-4" />
          ))}
        </div>
        {Array.from({ length: 10 }, (_, index) => (
          <div key={index} className="grid h-16 grid-cols-4 items-center gap-3">
            {Array.from({ length: 4 }, (_, cell) => (
              <Skeleton key={cell} className="h-4" />
            ))}
          </div>
        ))}
        <div className="flex justify-between gap-3">
          <Skeleton className="h-10 w-24" />
          <Skeleton className="h-10 w-32" />
          <Skeleton className="h-10 w-24" />
        </div>
      </div>
    </div>
  );
}
