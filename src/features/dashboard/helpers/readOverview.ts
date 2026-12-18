import type { DonutSummary } from '@/features/dashboard/types/overviewTypes';
function record(value: unknown): Record<string, unknown> {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : {};
}
function number(value: unknown) {
  return typeof value === 'number' && Number.isFinite(value)
    ? value
    : undefined;
}
function count(value: unknown) {
  const result = number(value);
  return result !== undefined && result >= 0 ? result : undefined;
}
export function overviewNumber(value: number | undefined) {
  return value?.toLocaleString('en-NG') ?? '—';
}
export function overviewChange(value: number | undefined) {
  return value === undefined
    ? undefined
    : `${value > 0 ? '+' : ''}${value.toLocaleString('en-NG')}%`;
}
const colors: Record<string, string> = {
  successful: '#00ad59',
  listed: '#00ad59',
  active: '#00ad59',
  completed: '#51ca82',
  pending: '#ff9e00',
  pendingKyc: '#ff9e00',
  paused: '#94a3b8',
  failed: '#ff4048',
  overdue: '#ff4048',
  inactive: '#94a3b8',
  cancelled: '#94a3b8',
};
function donut(
  source: Record<string, unknown>,
  title: string,
  description: string,
  label: string,
  entries: readonly (readonly [string, string])[],
  footerLabel: string,
  footerValue: string,
): DonutSummary {
  return {
    title,
    description,
    label,
    total: count(source.total),
    segments: entries.map(([key, label]) => ({
      key,
      label,
      value: count(source[key]),
      fill: colors[key] ?? '#94a3b8',
    })),
    footerLabel,
    footerValue,
  };
}
// Tolerant presentation adapter for the supplied overview response, not response-schema rejection.
export function readOverview(body: unknown) {
  const data = record(record(body).data),
    headline = record(data.headline),
    transactions = record(data.transactionSummary),
    jobs = record(data.jobSummary),
    customers = record(data.customerSummary),
    revenue = record(data.revenueSummary),
    actions = record(data.quickActions),
    trade = record(data.tradeSummary),
    support = record(actions.customerSupport);
  const metrics = (
    [
      ['newSignUps', 'New Sign-ups', 'New Customers', 'View Customers'],
      [
        'pendingTransactions',
        'Pending Transactions',
        'Awaiting completion',
        'View Transactions',
      ],
      [
        'pausedMilestones',
        'Paused Milestones',
        'Paused Milestones',
        'View Jobs',
      ],
      [
        'ordersInTransit',
        'Orders in Transit',
        'Deliveries in progress',
        'View Orders',
      ],
    ] as const
  ).map(([key, title, note, action]) => {
    const metric = record(headline[key]);
    return {
      title,
      note,
      action,
      value: overviewNumber(count(metric.count)),
      change: overviewChange(number(metric.percentageChange)),
    };
  });
  const customerChart = donut(
    customers,
    'Customer Summary',
    'An overview of all Emilist customers',
    'Customers',
    [
      ['active', 'Active'],
      ['pendingKyc', 'Pending KYC'],
      ['inactive', 'Inactive'],
    ],
    'Customer growth:',
    overviewChange(number(customers.growthPercentage)) ?? '—',
  );
  customerChart.others = (
    [
      ['experts', 'Experts'],
      ['merchants', 'Merchants'],
    ] as const
  ).map(([key, label]) => ({ label, value: count(customers[key]) }));
  return {
    range: typeof data.range === 'string' ? data.range : '',
    metrics,
    transactions: donut(
      transactions,
      'Transaction Summary',
      'All user transactions on Emilist',
      'Transactions',
      [
        ['successful', 'Successful'],
        ['pending', 'Pending'],
        ['failed', 'Failed'],
        ['cancelled', 'Cancelled'],
      ],
      'Total value:',
      overviewNumber(count(transactions.totalValue)),
    ),
    jobs: donut(
      jobs,
      'Job Summary',
      'Jobs moving through the marketplace',
      'Jobs',
      [
        ['listed', 'Listed'],
        ['completed', 'Completed'],
        ['pending', 'Pending'],
        ['overdue', 'Overdue'],
        ['paused', 'Paused'],
      ],
      'Applications received:',
      overviewNumber(count(jobs.applicationsReceived)),
    ),
    customers: customerChart,
    revenue: {
      current: count(revenue.current),
      previous: count(revenue.previous),
      percentageChange: number(revenue.percentageChange),
      allTime: count(revenue.allTime),
      trend: (Array.isArray(revenue.trend) ? revenue.trend : []).flatMap(
        (value) => {
          const point = record(value);
          return typeof point.date === 'string' &&
            /^\d{4}-\d{2}-\d{2}$/.test(point.date) &&
            Number.isFinite(Date.parse(point.date)) &&
            count(point.amount) !== undefined
            ? [{ period: point.date, value: count(point.amount)! }]
            : [];
        },
      ),
    },
    quickActions: [
      {
        title: 'Overdue jobs',
        description: 'Review overdue jobs',
        count: count(actions.overdueJobs),
        tone: 'red',
      },
      {
        title: 'Paused jobs',
        description: 'Review pause reasons',
        count: count(actions.pausedJobs),
        tone: 'amber',
      },
      {
        title: 'Failed transactions',
        description: 'Review failed transactions',
        count: count(actions.failedTransactions),
        tone: 'red',
      },
      {
        title: 'Customer support',
        description:
          support.available === false ? 'Unavailable' : 'Support tickets',
        count: support.available === true ? count(support.count) : undefined,
        tone: 'slate',
      },
    ],
    trade: {
      rows: [
        ['Verified merchants', count(trade.verifiedMerchants)],
        ['Product categories', count(trade.productCategories)],
        ['New orders', count(record(trade.newOrders).count)],
        ['Deliveries in progress', count(trade.deliveriesInProgress)],
        ['Cancelled orders', count(trade.cancelledOrders)],
        ['Returned orders', count(trade.returnedOrders)],
        ['Completed Orders', count(trade.completedOrders)],
      ] as [string, number | undefined][],
      grossSales: count(trade.grossSalesVolume),
    },
  };
}
export type OverviewPresentation = ReturnType<typeof readOverview>;
