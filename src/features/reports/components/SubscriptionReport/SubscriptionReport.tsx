'use client';
import { useState } from 'react';
import { Bar, BarChart, CartesianGrid, Tooltip, XAxis, YAxis } from 'recharts';
import {
  ChartContainer,
  ChartTooltipContent,
} from '@/components/ui/Chart/Chart';
import { REPORT_PLANS } from '@/features/reports/fixtures/reportFixtures';
import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion/usePrefersReducedMotion';
import { ReportsChartCard } from '@/features/reports/components/ReportsChartCard/ReportsChartCard';
export function SubscriptionReport({
  series,
}: {
  series?: readonly { month: string; plan: string; subscribers: number }[];
}) {
  const live = series !== undefined;
  const months = series
    ? [...new Set(series.map((row) => row.month))].sort()
    : ['October', 'September'];
  const colors = ['#20c46b', '#ff992b', '#7773ff', '#23b6b2', '#ff625e'];
  const rows = series
    ? [...new Set(series.map((row) => row.plan))].map((plan) => ({
        plan,
        ...Object.fromEntries(
          months.map((month) => [
            month,
            series
              .filter((row) => row.plan === plan && row.month === month)
              .reduce((sum, row) => sum + row.subscribers, 0),
          ]),
        ),
      }))
    : REPORT_PLANS;
  const monthLabel = (month: string) =>
    live
      ? new Intl.DateTimeFormat('en-GB', {
          month: 'long',
          year: 'numeric',
          timeZone: 'UTC',
        }).format(new Date(`${month}-01T00:00:00Z`))
      : month;
  const reduced = usePrefersReducedMotion();
  const [animated, setAnimated] = useState(false);
  return (
    <ReportsChartCard
      title="Subscription Plan Performance"
      description={
        live
          ? 'Subscriber count for each plan by month'
          : 'Subscriber count for each plan for 60 days'
      }
      jobs
    >
      <div className="mb-3 flex justify-around gap-2 text-[10px] text-[#66728b]">
        {months.map((month, index) => (
          <span key={month} className="flex items-center gap-2">
            <svg aria-hidden="true" className="size-2" viewBox="0 0 8 8">
              <circle
                cx="4"
                cy="4"
                r="4"
                fill={colors[index % colors.length]}
              />
            </svg>
            {monthLabel(month)}
          </span>
        ))}
      </div>
      {live && !rows.length ? (
        <div className="flex h-48 items-center justify-center text-xs text-slate-500">
          No subscription data for this period.
        </div>
      ) : (
        <ChartContainer
          config={Object.fromEntries(
            months.map((month, index) => [
              month,
              {
                label: monthLabel(month),
                color: colors[index % colors.length]!,
              },
            ]),
          )}
          className="h-48 w-full"
          aria-label={`Subscription Plan Performance, ${live ? 'reported subscriber counts' : 'synthetic subscriber counts'}`}
        >
          <BarChart
            accessibilityLayer
            data={rows}
            margin={{ top: 4, left: 0, right: 0, bottom: 0 }}
          >
            <CartesianGrid vertical={false} />
            <YAxis hide domain={live ? [0, 'auto'] : [0, 200]} />
            <XAxis
              dataKey="plan"
              tickLine={false}
              axisLine={false}
              fontSize={9}
            />
            <Tooltip content={<ChartTooltipContent />} />
            {months.map((month, index) => (
              <Bar
                key={month}
                dataKey={month}
                fill={colors[index % colors.length]}
                radius={[3, 3, 0, 0]}
                maxBarSize={20}
                isAnimationActive={!reduced && !animated}
                animationDuration={600}
                onAnimationEnd={() => setAnimated(true)}
              />
            ))}
          </BarChart>
        </ChartContainer>
      )}
    </ReportsChartCard>
  );
}
