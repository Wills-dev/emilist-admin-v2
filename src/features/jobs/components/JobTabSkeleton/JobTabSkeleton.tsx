import { Skeleton } from '@/components/ui/Skeleton/Skeleton';
export function JobTabSkeleton({
  tab = 'details',
  contentOnly = false,
}: {
  contentOnly?: boolean;
  tab?: 'details' | 'applicants' | 'invoices' | 'payments';
}) {
  const financial = tab === 'invoices' || tab === 'payments';
  return (
    <div role="status" aria-label={`Loading job ${tab}`} className="space-y-4">
      {!contentOnly && (
        <>
          <div className="flex justify-between gap-4">
            <Skeleton className="h-9 w-20" />
            <Skeleton className="h-9 w-44" />
          </div>
          <Skeleton className="h-16 w-full" />
        </>
      )}
      <div
        className={`grid min-w-0 items-start gap-4 ${financial ? 'min-[80rem]:grid-cols-[minmax(0,3fr)_minmax(12rem,1fr)]' : 'min-[80rem]:grid-cols-[minmax(0,1.8fr)_minmax(16rem,1fr)]'}`}
      >
        {tab === 'details' ? (
          <div className="space-y-5 rounded-xl bg-white p-4">
            <Skeleton className="h-16" />
            <div className="grid gap-4 sm:grid-cols-2">
              <Skeleton className="h-28" />
              <Skeleton className="h-28" />
            </div>
            <Skeleton className="aspect-[2.6/1] min-h-40" />
            <Skeleton className="h-20" />
            <Skeleton className="h-36" />
          </div>
        ) : tab === 'payments' ? (
          <div className="space-y-6 rounded-xl bg-white p-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <Skeleton className="h-40" />
              <Skeleton className="h-40" />
            </div>
            <Skeleton className="h-10" />
            {Array.from({ length: 3 }, (_, index) => (
              <Skeleton key={index} className="h-16" />
            ))}
            <Skeleton className="h-10 w-32" />
          </div>
        ) : (
          <div className="grid gap-4 rounded-xl bg-white p-3 sm:grid-cols-2">
            {Array.from(
              { length: tab === 'applicants' ? 6 : 4 },
              (_, index) => (
                <div
                  key={index}
                  className="space-y-4 rounded-xl border border-neutral-100 p-4"
                >
                  {tab === 'applicants' && (
                    <Skeleton className="size-14 rounded-full" />
                  )}
                  <Skeleton className="h-5 w-3/4" />
                  <Skeleton className="h-4 w-1/2" />
                  <Skeleton
                    className={tab === 'applicants' ? 'h-24' : 'h-32'}
                  />
                  <Skeleton className="h-9" />
                </div>
              ),
            )}
          </div>
        )}
        <div className="space-y-4 rounded-xl bg-neutral-50 p-4">
          {Array.from({ length: tab === 'details' ? 3 : 2 }, (_, index) => (
            <div key={index} className="space-y-4 rounded-xl bg-white p-3">
              <Skeleton className="h-5 w-3/4" />
              <Skeleton className="h-4 w-1/2" />
              <Skeleton
                className={
                  tab === 'applicants' && index === 1 ? 'h-72' : 'h-36'
                }
              />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
