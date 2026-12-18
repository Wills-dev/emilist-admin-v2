import { Skeleton } from '@/components/ui/Skeleton/Skeleton';
export function OverviewSkeleton() {
  return (
    <div role="status" aria-label="Loading overview" className="space-y-4">
      <span className="sr-only">Loading overview</span>
      <div className="flex flex-wrap justify-between gap-4 bg-white p-4">
        <div className="space-y-3">
          <Skeleton className="h-3 w-24" />
          <Skeleton className="h-7 w-52" />
          <Skeleton className="h-3 w-64" />
        </div>
        <Skeleton className="h-10 w-36" />
      </div>
      <div className="grid gap-3 sm:grid-cols-2 min-[70rem]:grid-cols-[1.25fr_repeat(4,minmax(0,1fr))]">
        {Array.from({ length: 5 }, (_, index) => (
          <div key={index} className="space-y-4 rounded-lg bg-white p-3">
            <Skeleton className="h-4 w-3/4" />
            <Skeleton className="h-7 w-1/2" />
            <Skeleton className="h-4 w-3/4" />
          </div>
        ))}
      </div>
      <div className="grid min-w-0 items-start gap-4 min-[70rem]:grid-cols-[2.08fr_1fr]">
        <div className="grid min-w-0 gap-4 md:grid-cols-2">
          {Array.from({ length: 4 }, (_, index) => (
            <div key={index} className="space-y-4 rounded-lg bg-white p-3">
              <Skeleton className="h-5 w-36" />
              <Skeleton className="h-3 w-3/4" />
              <div className="flex h-40 items-center gap-4">
                {index < 3 ? (
                  <>
                    <Skeleton className="size-32 shrink-0 rounded-full" />
                    <div className="w-full space-y-4">
                      {Array.from({ length: 4 }, (_, row) => (
                        <Skeleton key={row} className="h-3 w-full" />
                      ))}
                    </div>
                  </>
                ) : (
                  <Skeleton className="h-36 w-full" />
                )}
              </div>
              <Skeleton className="h-6 w-3/4" />
            </div>
          ))}
        </div>
        <div className="grid min-w-0 gap-4 md:grid-cols-2 min-[70rem]:grid-cols-1">
          {[4, 7].map((rows) => (
            <div key={rows} className="space-y-4 rounded-lg bg-white p-3">
              <Skeleton className="h-5 w-32" />
              <Skeleton className="h-3 w-3/4" />
              {Array.from({ length: rows }, (_, row) => (
                <Skeleton key={row} className="h-4 w-full" />
              ))}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
