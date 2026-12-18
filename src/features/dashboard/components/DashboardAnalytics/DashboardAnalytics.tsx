import type { OverviewPresentation } from '@/features/dashboard/helpers/readOverview';
import { OverviewMetrics } from '@/features/dashboard/components/OverviewMetrics/OverviewMetrics';
import { OverviewCharts } from '@/features/dashboard/components/OverviewCharts/OverviewCharts';
import { QuickActions } from '@/features/dashboard/components/QuickActions/QuickActions';
import { TradeSummary } from '@/features/dashboard/components/TradeSummary/TradeSummary';
export function DashboardAnalytics({
  jobTotal,
  live = false,
  data,
}: {
  jobTotal?: number;
  live?: boolean;
  data?: OverviewPresentation;
}) {
  return (
    <>
      <OverviewMetrics live={live} metrics={data?.metrics} />
      <div className="grid min-w-0 items-start gap-4 min-[70rem]:grid-cols-[2.08fr_1fr]">
        <OverviewCharts jobTotal={jobTotal} live={live} data={data} />
        <div className="overview-stagger grid min-w-0 gap-4 md:grid-cols-2 min-[70rem]:grid-cols-1">
          <QuickActions live={live} actions={data?.quickActions} />
          <TradeSummary live={live} data={data?.trade} />
        </div>
      </div>
    </>
  );
}
