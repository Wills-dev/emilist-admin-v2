import { Skeleton } from '@/components/ui/Skeleton/Skeleton';
import { subscriptionColumns } from '@/features/customers/helpers/customerColumns';
export function CustomerSubscriptionsSkeleton() {
  return (
    <div
      role="status"
      aria-label="Loading customer subscriptions"
      className="min-w-0 space-y-4"
    >
      <div className="flex gap-3 overflow-hidden bg-white p-2">
        {[0, 1, 2].map((index) => (
          <div
            key={index}
            className="w-76 shrink-0 space-y-4 rounded-lg border-8 border-slate-50 p-4"
          >
            <div className="flex items-center gap-2">
              <Skeleton className="size-6" />
              <Skeleton className="h-6 w-32" />
            </div>
            <Skeleton className="h-3 w-24" />
            <Skeleton className="h-8 w-36" />
          </div>
        ))}
      </div>
      <div className="overflow-hidden rounded-xl bg-white p-3">
        <div className="min-w-240">
          <div className="grid grid-cols-7 gap-3 py-3">
            {subscriptionColumns.map((column) => (
              <Skeleton key={column.id} className="h-4" />
            ))}
          </div>
          {Array.from({ length: 6 }, (_, index) => (
            <Skeleton key={index} className="my-3 h-12 w-full" />
          ))}
        </div>
      </div>
    </div>
  );
}
