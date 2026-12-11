import { expect, it } from 'vitest';
import { readCustomerSummary } from './readCustomerSummary';
it('maps all supplied totals including zero values', () => {
  const result = readCustomerSummary({
    data: {
      totalCustomers: 19,
      activeCustomers: 19,
      pendingKyc: 0,
      inactiveCustomers: 0,
      experts: 8,
      merchants: 5,
    },
  });
  expect(result.totalCustomers).toBe(19);
  expect(result.cards.map((card) => card.value)).toEqual([
    '19',
    '0',
    '0',
    '8',
    '5',
  ]);
});
it('does not invent totals for missing, invalid, or unfamiliar fields', () => {
  const result = readCustomerSummary({
    data: { totalCustomers: -1, activeCustomers: 1.5, experts: '8' },
  });
  expect(result.totalCustomers).toBeUndefined();
  expect(result.cards.every((card) => card.value === '—')).toBe(true);
  expect(readCustomerSummary(null).cards).toHaveLength(5);
});
