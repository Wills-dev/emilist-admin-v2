'use client';
import { PageError } from '@/components/molecules/PageError/PageError';
import { readPaymentSummary } from '@/features/payments/helpers/readPaymentSummary';
import { SummaryMetrics } from '@/components/molecules/SummaryMetrics/SummaryMetrics';
import { Skeleton } from '@/components/ui/Skeleton/Skeleton';
import { Button } from '@/components/ui/Button/Button';
import { PAYMENT_CURRENCIES } from '@/features/payments/schemas/paymentSummaryFilters';
import { useGetPaymentSummary } from '@/features/payments/hooks/useGetPaymentSummary/useGetPaymentSummary';
export function PaymentSummary() {
  const { query, filters, invalidFilters, update } = useGetPaymentSummary();
  const cards = readPaymentSummary(query.data);
  return (
    <>
      {query.isError && <PageError message="Unable to load payment summary." />}
      <section aria-label="Payment summary" className="space-y-3">
        <div className="flex flex-wrap justify-end gap-3">
          <label className="flex items-center gap-2 text-xs text-slate-600">
            Summary period
            <select
              aria-label="Payment summary period"
              value={filters.range ?? 'all'}
              onChange={(e) =>
                update({
                  range: e.target.value === 'all' ? undefined : e.target.value,
                })
              }
              className="rounded-lg border border-slate-200 bg-white p-2 focus-visible:outline-2 focus-visible:outline-emerald-600"
            >
              <option value="all">All</option>
              <option value="7d">Last 7 days</option>
              <option value="30d">Last 30 days</option>
              <option value="90d">Last 90 days</option>
              <option value="12m">Last 12 months</option>
              {filters.range &&
                !['all', '7d', '30d', '90d', '12m'].includes(filters.range) && (
                  <option value={filters.range ?? 'all'}>
                    {filters.range}
                  </option>
                )}
            </select>
          </label>
          <label className="flex items-center gap-2 text-xs text-slate-600">
            Currency
            <select
              aria-label="Payment summary currency"
              value={filters.currency}
              onChange={(e) => {
                const currency = PAYMENT_CURRENCIES.find(
                  (value) => value === e.target.value,
                );
                if (currency) update({ currency });
              }}
              className="rounded-lg border border-slate-200 bg-white p-2 focus-visible:outline-2 focus-visible:outline-emerald-600"
            >
              {PAYMENT_CURRENCIES.map((currency) => (
                <option key={currency} value={currency}>
                  {currency}
                </option>
              ))}
            </select>
          </label>
        </div>
        {query.isPending && !invalidFilters ? (
          <div
            role="status"
            aria-label="Loading payment summary"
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
        {invalidFilters ? (
          <div role="alert" className="flex items-center gap-3 text-xs">
            <p>Choose valid payment summary filters.</p>
            <Button
              variant="outline"
              onClick={() => update({ range: '30d', currency: 'NGN' })}
            >
              Reset summary filters
            </Button>
          </div>
        ) : query.isError ? (
          <div role="alert" className="flex items-center gap-3 text-xs">
            <p>Unable to load payment summary.</p>
            <Button
              variant="outline"
              disabled={query.isFetching}
              onClick={() => void query.refetch()}
            >
              Retry summary
            </Button>
          </div>
        ) : query.isFetching && !query.isPending ? (
          <p role="status" className="text-xs text-slate-500">
            Updating payment summary…
          </p>
        ) : null}
      </section>
    </>
  );
}
