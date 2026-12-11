import { Skeleton } from '@/components/ui/Skeleton/Skeleton';
export function PaymentsTableSkeleton({
  withdrawals = false,
}: {
  withdrawals?: boolean;
}) {
  return (
    <div
      role="status"
      aria-label={
        withdrawals ? 'Loading withdrawal requests' : 'Loading payments'
      }
      className="overflow-x-auto bg-white p-3"
    >
      <div className="min-w-240">
        <div className="grid grid-cols-10 gap-3 py-4">
          {Array.from({ length: 10 }, (_, i) => (
            <Skeleton key={i} className="h-3 w-full" />
          ))}
        </div>
        {Array.from({ length: 8 }, (_, i) => (
          <div
            key={i}
            className="grid h-16 grid-cols-10 items-center gap-3 odd:bg-neutral-50"
          >
            {Array.from({ length: 10 }, (_, j) => (
              <Skeleton
                key={j}
                className={j === 8 ? 'h-5 w-16 rounded-full' : 'h-4 w-full'}
              />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
