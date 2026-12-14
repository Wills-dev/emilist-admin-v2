'use client';
import { PageError } from '@/components/molecules/PageError/PageError';
import { readCustomerSummary } from '@/features/customers/helpers/readCustomerSummary';
import { SummaryMetrics } from '@/components/molecules/SummaryMetrics/SummaryMetrics';
import { Skeleton } from '@/components/ui/Skeleton/Skeleton';
import { Button } from '@/components/ui/Button/Button';
import { useGetCustomerSummary } from '@/features/customers/hooks/useGetCustomerSummary/useGetCustomerSummary';
export function CustomerSummary({
  query,
}: {
  query: ReturnType<typeof useGetCustomerSummary>;
}) {
  const { cards } = readCustomerSummary(query.data);
  return (
    <>
      {query.isError && (
        <PageError message="Unable to load customer summary." />
      )}
      <section aria-label="Customer summary" className="space-y-3">
        {query.isPending ? (
          <div
            role="status"
            aria-label="Loading customer summary"
            className="grid gap-3 sm:grid-cols-2 min-[70rem]:grid-cols-5"
          >
            {cards.map((card) => (
              <div key={card.label} className="rounded-lg bg-white p-3">
                <Skeleton className="h-4 w-32" />
                <Skeleton className="mt-5 h-7 w-20" />
              </div>
            ))}
          </div>
        ) : (
          <SummaryMetrics metrics={cards} />
        )}
        {query.isError ? (
          <div role="alert" className="flex items-center gap-3 text-xs">
            <p>Unable to load customer summary.</p>
            <Button
              variant="outline"
              disabled={query.isFetching}
              onClick={() => void query.refetch()}
            >
              Retry customer summary
            </Button>
          </div>
        ) : query.isFetching && !query.isPending ? (
          <p role="status" className="text-xs text-slate-500">
            Updating customer summary…
          </p>
        ) : null}
      </section>
    </>
  );
}
