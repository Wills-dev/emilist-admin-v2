import { expect, it } from 'vitest';
import { readCustomerTransactions } from './readCustomerTransactions';
it('maps internal IDs, optional references, creation dates and direct pagination', () => {
  const result = readCustomerTransactions({
    data: {
      transactions: [
        {
          _id: 'internal-id',
          userId: 'owner',
          type: 'DEBIT',
          direction: 'inflow',
          amount: 20000,
          currency: 'NGN',
          reference: 'external-reference',
          status: 'completed',
          createdAt: '2026-11-26T13:41:13.440Z',
          dateCompleted: '2026-11-26T13:41:47.370Z',
          recieverId: 'owner',
          paymentMethod: 'Card',
        },
        {
          _id: 'wallet-id',
          type: 'DEBIT',
          direction: 'outflow',
          amount: 0,
          balanceBefore: 0,
          balanceAfter: 0,
          status: 'pending',
        },
      ],
      total: 19,
      page: 1,
      totalPages: 2,
    },
  });
  expect(result.rows[0]).toMatchObject({
    id: 'internal-id',
    transactionId: 'external-reference',
    direction: 'inflow',
    type: 'DEBIT',
    amount: 20000,
    currency: 'NGN',
    date: '2026-11-26T13:41:13.440Z',
    counterparty: undefined,
    counterpartyId: undefined,
  });
  expect(result.rows[1]).toMatchObject({
    id: 'wallet-id',
    transactionId: undefined,
    currency: undefined,
    amount: 0,
    balanceBefore: 0,
    balanceAfter: 0,
  });
  expect(result.pagination).toEqual({ page: 1, total: 19, pages: 2 });
});
it('preserves empty and unknown responses without schema rejection or invented rows', () => {
  expect(readCustomerTransactions(null)).toMatchObject({
    mapped: false,
    rows: [],
  });
  expect(
    readCustomerTransactions({
      data: { transactions: [], total: 0, page: 1, totalPages: 0 },
    }),
  ).toMatchObject({
    mapped: true,
    rows: [],
    pagination: { total: 0, page: 1, pages: 0 },
  });
  expect(
    readCustomerTransactions({
      data: {
        transactions: [
          null,
          { _id: 'invalid', createdAt: 'invalid', amount: '100' },
        ],
      },
    }).rows[0],
  ).toMatchObject({ id: 'invalid', date: undefined, amount: undefined });
});
