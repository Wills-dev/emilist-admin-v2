import { expect, it } from 'vitest';
import { readOverview } from './readOverview';
import { OVERVIEW_RESPONSE_FIXTURE } from '@/features/dashboard/test/overviewResponseFixture';
it('maps supplied totals, statuses, growth, trade and revenue points without inventing a currency', () => {
  const data = readOverview(OVERVIEW_RESPONSE_FIXTURE);
  expect(
    data.metrics.map((metric) => [metric.title, metric.value, metric.change]),
  ).toEqual([
    ['New Sign-ups', '4', '+100%'],
    ['Pending Transactions', '6', '-33.33%'],
    ['Paused Milestones', '0', undefined],
    ['Orders in Transit', '0', '0%'],
  ]);
  expect(data.transactions).toMatchObject({
    total: 30,
    footerValue: '1,773,987.5',
  });
  expect(
    data.jobs.segments.find((segment) => segment.key === 'paused')?.value,
  ).toBe(0);
  expect(
    data.jobs.segments.some((segment) => segment.key === 'cancelled'),
  ).toBe(false);
  expect(data.customers.others).toEqual([
    { label: 'Experts', value: 8 },
    { label: 'Merchants', value: 5 },
  ]);
  expect(data.revenue).toMatchObject({
    current: 249300,
    previous: 970000,
    percentageChange: -74.3,
    allTime: 1773987.5,
  });
  expect(data.revenue.trend[0]).toEqual({
    period: '2026-11-20',
    value: 225000,
  });
  expect(data.trade).toMatchObject({ grossSales: 734375 });
  expect(data.quickActions[3]).toMatchObject({ count: 0 });
  expect(data).not.toHaveProperty('currency');
});
it('keeps missing and unavailable data distinct from zero without rejecting partial responses', () => {
  const data = readOverview({
    data: {
      headline: { newSignUps: { count: 0 } },
      quickActions: { customerSupport: { count: 7, available: false } },
      revenueSummary: {
        trend: [
          { date: 'invalid', amount: 1 },
          { date: '2026-12-01', amount: 0 },
        ],
      },
    },
  });
  expect(data.metrics[0]?.value).toBe('0');
  expect(data.metrics[1]?.value).toBe('—');
  expect(data.quickActions[3]?.count).toBeUndefined();
  expect(data.transactions.total).toBeUndefined();
  expect(data.revenue.trend).toEqual([{ period: '2026-12-01', value: 0 }]);
  expect(readOverview(null).revenue.current).toBeUndefined();
});
