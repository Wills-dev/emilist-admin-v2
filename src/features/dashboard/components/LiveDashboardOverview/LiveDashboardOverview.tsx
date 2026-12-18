'use client';
import { readOverview } from '@/features/dashboard/helpers/readOverview';
import { useGetOverview } from '@/features/dashboard/hooks/useGetOverview/useGetOverview';
import { OverviewSkeleton } from '@/features/dashboard/components/OverviewSkeleton/OverviewSkeleton';
import { OverviewToolbar } from '@/features/dashboard/components/OverviewToolbar/OverviewToolbar';
import { DashboardAnalytics } from '@/features/dashboard/components/DashboardAnalytics/DashboardAnalytics';
import { PageError } from '@/components/molecules/PageError/PageError';
export function LiveDashboardOverview() {
  const { query, range, updateRange, invalidFilters } = useGetOverview();
  const data = readOverview(query.data);
  if (invalidFilters)
    return (
      <PageError message="Choose a valid overview range in the page URL." />
    );
  if (query.isPending) return <OverviewSkeleton />;
  if (query.isError) return <PageError message="Unable to load overview." />;
  return (
    <div className="space-y-3 xl:space-y-4">
      <OverviewToolbar live selectedRange={range} onRangeChange={updateRange} />
      <DashboardAnalytics live data={data} />
      {query.isFetching && (
        <p role="status" className="text-xs text-slate-500">
          Updating overview…
        </p>
      )}
    </div>
  );
}
