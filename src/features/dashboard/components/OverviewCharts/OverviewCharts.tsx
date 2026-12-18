'use client';
import type { OverviewPresentation } from '@/features/dashboard/helpers/readOverview';
import dynamic from 'next/dynamic';
import { Skeleton } from '@/components/ui/Skeleton/Skeleton';
import { OVERVIEW_FIXTURES } from '@/features/dashboard/fixtures/overviewFixtures';
const Donut = dynamic(
  () =>
    import('@/features/dashboard/components/DonutSummary/DonutSummary').then(
      (module) => module.DonutSummary,
    ),
  { loading: () => <Skeleton className="h-72 rounded-lg" />, ssr: false },
);
const Revenue = dynamic(
  () =>
    import('@/features/dashboard/components/RevenueSummary/RevenueSummary').then(
      (module) => module.RevenueSummary,
    ),
  { loading: () => <Skeleton className="h-72 rounded-lg" />, ssr: false },
);
export function OverviewCharts({
  jobTotal,
  live = false,
  data,
}: {
  jobTotal?: number;
  live?: boolean;
  data?: OverviewPresentation;
}) {
  return (
    <div className="overview-stagger grid min-w-0 gap-4 md:grid-cols-2">
      <Donut
        data={data?.transactions ?? OVERVIEW_FIXTURES.transactions}
        kind="transactions"
        unavailable={live && !data}
      />
      <Donut
        data={
          data?.jobs ??
          (jobTotal === undefined
            ? OVERVIEW_FIXTURES.jobs
            : { ...OVERVIEW_FIXTURES.jobs, total: jobTotal })
        }
        unavailable={live && !data}
        kind="jobs"
      />
      <Donut
        data={data?.customers ?? OVERVIEW_FIXTURES.customers}
        kind="customers"
        unavailable={live && !data}
      />
      <Revenue unavailable={live && !data} data={data?.revenue} />
    </div>
  );
}
