'use client';
import { PageError } from '@/components/molecules/PageError/PageError';
import { readMaterialSummary } from '@/features/materials/helpers/readMaterialSummary';
import { SummaryMetrics } from '@/components/molecules/SummaryMetrics/SummaryMetrics';
import { DateRangePicker } from '@/components/molecules/DateRangePicker/DateRangePicker';
import { MaterialSummarySkeleton } from '@/features/materials/components/MaterialSummarySkeleton/MaterialSummarySkeleton';
import { Button } from '@/components/ui/Button/Button';
import { useGetMaterialSummary } from '@/features/materials/hooks/useGetMaterialSummary/useGetMaterialSummary';

export function MaterialSummary() {
  const { query, filters, invalidFilters, update } = useGetMaterialSummary();
  const cards = readMaterialSummary(query.data);
  const startDate = 'startDate' in filters ? filters.startDate : undefined;
  const endDate = 'endDate' in filters ? filters.endDate : undefined;
  return (
    <>
      {query.isError && (
        <PageError message="Unable to load material summary." />
      )}
      <section aria-label="Material summary" className="space-y-3">
        <div className="flex flex-wrap justify-end gap-3">
          <label className="flex items-center gap-2 text-xs text-slate-600">
            Summary period
            <select
              aria-label="Summary period"
              value={'range' in filters ? filters.range : 'custom'}
              onChange={(event) => update({ range: event.target.value })}
              className="rounded-lg border border-slate-200 bg-white p-2 focus-visible:outline-2 focus-visible:outline-emerald-600"
            >
              <option value="7d">Last 7 days</option>
              <option value="30d">Last 30 days</option>
              <option value="90d">Last 90 days</option>
              <option value="12m">Last 12 months</option>
              {startDate && (
                <option value="custom" disabled>
                  Custom interval
                </option>
              )}
            </select>
          </label>
          <DateRangePicker
            value={{ from: startDate ?? '', to: endDate ?? '' }}
            caption={
              startDate && endDate
                ? `${startDate} – ${endDate}`
                : 'Custom dates'
            }
            label="Summary custom dates"
            onChange={({ from, to }) =>
              update({ startDate: from, endDate: to })
            }
          />
        </div>
        {query.isPending && !invalidFilters ? (
          <MaterialSummarySkeleton />
        ) : (
          <SummaryMetrics metrics={cards} />
        )}
        {invalidFilters ? (
          <div role="alert" className="flex items-center gap-3 text-xs">
            <p>Choose a valid summary date interval.</p>
            <Button variant="outline" onClick={() => update({ range: '30d' })}>
              Reset summary period
            </Button>
          </div>
        ) : query.isError ? (
          <div role="alert" className="flex items-center gap-3 text-xs">
            <p>Unable to load material summary.</p>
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
            Updating material summary…
          </p>
        ) : null}
      </section>
    </>
  );
}
