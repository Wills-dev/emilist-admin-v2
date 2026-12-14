import { it, expect } from 'vitest';
import { readReports } from './readReports';
it('maps daily zeros, job counts and rate, items sold and actual month-plan rows', () => {
  const data = readReports({
    data: {
      range: { startDate: '2026-11-15', endDate: '2026-12-14' },
      definitions: { platformChurn: 'Inactive accounts' },
      platformChurn: [{ date: '2026-11-15', value: 0 }],
      userAcquisition: [{ date: '2026-11-25', value: 4 }],
      dailyActiveUsers: [{ date: '2026-11-25', value: 4 }],
      jobSuccess: {
        averageSuccessRate: 33.3,
        total: 6,
        breakdown: { listed: 3, completed: 2, active: 1 },
      },
      materialSales: [
        { category: 'Sample cement', itemsSold: 1, salesValue: 5000 },
      ],
      subscriptionPerformance: [
        { month: '2026-11', plan: 'Basic', subscribers: 4 },
      ],
    },
  });
  expect(data.churn).toEqual([{ date: '2026-11-15', value: 0 }]);
  expect(data.jobRows.map(({ name, value }) => ({ name, value }))).toEqual([
    { name: 'listed', value: 3 },
    { name: 'completed', value: 2 },
    { name: 'active', value: 1 },
  ]);
  expect(data.averageSuccessRate).toBe(33.3);
  expect(data.materialRows[0]).toMatchObject({
    name: 'Sample cement',
    value: 1,
  });
  expect(data.subscriptionRows).toEqual([
    { month: '2026-11', plan: 'Basic', subscribers: 4 },
  ]);
});
it('tolerates unknown response shapes and omits invalid series values without synthetic metrics', () => {
  expect(readReports(null)).toMatchObject({
    churn: [],
    jobRows: [],
    materialRows: [],
    subscriptionRows: [],
  });
  expect(
    readReports({
      data: {
        platformChurn: [
          { date: 'invalid', value: 2 },
          { date: '2026-12-01', value: -1 },
        ],
        jobSuccess: { averageSuccessRate: 0, breakdown: { completed: 0 } },
      },
    }),
  ).toMatchObject({
    churn: [],
    averageSuccessRate: 0,
    jobRows: [{ name: 'completed', value: 0 }],
  });
});
