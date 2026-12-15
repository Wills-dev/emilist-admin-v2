'use client';
import { useGetReports } from '@/features/reports/hooks/useGetReports/useGetReports';
import { ReportsToolbar } from '@/features/reports/components/ReportsToolbar/ReportsToolbar';
import { ReportsSkeleton } from '@/features/reports/components/ReportsSkeleton/ReportsSkeleton';
import { TrendReport } from '@/features/reports/components/TrendReport/TrendReport';
import { DonutReport } from '@/features/reports/components/DonutReport/DonutReport';
import { SubscriptionReport } from '@/features/reports/components/SubscriptionReport/SubscriptionReport';
import { readReports } from '@/features/reports/helpers/readReports';
import { PageError } from '@/components/molecules/PageError/PageError';
export function LiveReports() {
  const { query, invalidFilters } = useGetReports();
  const data = readReports(query.data);
  if (query.isPending && !invalidFilters) return <ReportsSkeleton />;
  return (
    <>
      {query.isError && <PageError message="Unable to load reports." />}
      <div className="space-y-4">
        <ReportsToolbar live />
        {invalidFilters ? (
          <div role="alert" className="rounded-lg bg-white p-6 text-sm">
            Choose a valid report date interval.
          </div>
        ) : (
          <div className="overview-stagger grid min-w-0 gap-4 md:grid-cols-2 min-[72rem]:grid-cols-3">
            <TrendReport
              kind="churn"
              series={data.churn}
              description={data.definitions.churn}
            />
            <TrendReport kind="acquisition" series={data.acquisition} />
            <DonutReport
              kind="jobs"
              data={data.jobRows}
              average={data.averageSuccessRate}
              description={data.definitions.jobs}
            />
            <TrendReport
              kind="active"
              series={data.active}
              description={data.definitions.active}
            />
            <DonutReport kind="materials" data={data.materialRows} />
            <SubscriptionReport series={data.subscriptionRows} />
          </div>
        )}
        {query.isFetching && !query.isPending && (
          <p role="status" className="text-xs text-slate-500">
            Updating reports…
          </p>
        )}
      </div>
    </>
  );
}
