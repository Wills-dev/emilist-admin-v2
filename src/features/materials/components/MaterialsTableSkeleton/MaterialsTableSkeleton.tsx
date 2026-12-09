import { Skeleton } from '@/components/ui/Skeleton/Skeleton';

export function MaterialsTableSkeleton({
  tableOnly = false,
  variant = 'catalog',
}: {
  tableOnly?: boolean;
  variant?: 'catalog' | 'orders';
}) {
  return (
    <div
      role="status"
      aria-label={
        variant === 'orders'
          ? 'Loading material orders'
          : 'Loading product catalog'
      }
      className="space-y-4"
    >
      <span className="sr-only">
        {variant === 'orders'
          ? 'Loading material orders'
          : 'Loading product catalog'}
      </span>
      {!tableOnly && (
        <div className="flex flex-wrap items-center justify-between gap-3 bg-white p-3">
          <div className="flex gap-2 rounded-full bg-neutral-50 p-1">
            <Skeleton className="h-9 w-32 rounded-full" />
            <Skeleton className="h-9 w-20 rounded-full" />
          </div>
          <div className="flex gap-3">
            <Skeleton className="size-9 rounded-lg" />
            <Skeleton className="h-9 w-56 rounded-lg" />
          </div>
        </div>
      )}
      <div className="overflow-x-auto bg-white p-3" aria-hidden="true">
        <div className="min-w-256">
          <div className="grid grid-cols-10 gap-4 py-4">
            {Array.from({ length: 10 }, (_, index) => (
              <Skeleton key={index} className="h-3 w-3/4" />
            ))}
          </div>
          {Array.from({ length: 10 }, (_, index) => (
            <div
              key={index}
              className="grid h-16 grid-cols-10 items-center gap-4 odd:bg-neutral-50"
            >
              {Array.from({ length: 10 }, (_, cell) =>
                cell === (variant === 'orders' ? 3 : 2) ? (
                  <div key={cell} className="flex items-center gap-2">
                    <Skeleton className="size-8 shrink-0 rounded-lg" />
                    <Skeleton className="h-3 w-full" />
                  </div>
                ) : (
                  <Skeleton key={cell} className="h-3 w-3/4" />
                ),
              )}
            </div>
          ))}
        </div>
      </div>
      <div
        className="flex justify-between gap-3 border-t border-slate-100 bg-white p-3"
        aria-hidden="true"
      >
        <Skeleton className="h-9 w-24 rounded-lg" />
        <Skeleton className="h-8 w-32 rounded-lg" />
        <Skeleton className="h-9 w-20 rounded-lg" />
      </div>
    </div>
  );
}
