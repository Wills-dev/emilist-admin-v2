import { expect, it } from 'vitest';
import { readJobPayments } from './readJobPayments';
it('maps supplied payments and totals without inventing a missing reference', () => {
  const result = readJobPayments({
    message: 'success',
    data: {
      payments: [
        {
          id: 'payment-one',
          reference: 'SAMPLE-REF',
          amount: 5000,
          currency: 'NGN',
          recipient: {
            _id: 'sample-recipient',
            firstName: 'Sample',
            lastName: 'Recipient',
          },
          tag: 'milestone',
          date: '2026-11-16T21:28:22.677Z',
          status: 'completed',
        },
        {
          id: 'payment-two',
          amount: 5000,
          currency: 'NGN',
          status: 'completed',
        },
      ],
      log: {
        total: 2,
        milestone: 2,
        additional: 0,
        paid: 2,
        pending: 0,
        overdue: 0,
      },
      completedAmount: 10000,
      upcomingAmount: 0,
    },
  });
  expect(result.mapped).toBe(true);
  expect(result.rows[0]).toMatchObject({
    id: 'payment-one',
    reference: 'SAMPLE-REF',
    recipient: 'Sample Recipient',
    recipientId: 'sample-recipient',
    amount: 5000,
    currency: 'NGN',
    status: 'completed',
  });
  expect(result.rows[1]?.reference).toBeUndefined();
  expect(result).toMatchObject({
    completedAmount: 10000,
    upcomingAmount: 0,
    currency: 'NGN',
    totals: [2, 2, 0, 2, 0, 0],
  });
});
it('does not assign one currency to mixed-currency summaries', () => {
  expect(
    readJobPayments({
      data: {
        payments: [
          { id: 'one', currency: 'NGN' },
          { id: 'two', currency: 'USD' },
        ],
      },
    }).currency,
  ).toBeUndefined();
});
it('preserves real empty results and leaves invalid fields unavailable', () => {
  expect(
    readJobPayments({
      data: { payments: [], completedAmount: 0, upcomingAmount: 0 },
    }),
  ).toMatchObject({
    mapped: true,
    rows: [],
    completedAmount: 0,
    upcomingAmount: 0,
  });
  expect(
    readJobPayments({
      data: { payments: [{ id: 'one', amount: -1, date: 'invalid' }] },
    }).rows[0],
  ).toMatchObject({ amount: undefined, date: undefined });
  expect(readJobPayments({ data: { unknown: [] } }).mapped).toBe(false);
});
