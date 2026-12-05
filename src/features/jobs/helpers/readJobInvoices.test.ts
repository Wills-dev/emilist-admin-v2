import { expect, it } from 'vitest';
import { readJobInvoices } from './readJobInvoices';
it('maps supplied invoice fields, nullable due dates and independent invoice log totals', () => {
  const result = readJobInvoices({
    message: 'success',
    data: {
      invoices: [
        {
          id: 'sample-invoice',
          number: 'sample-number',
          title: 'Invoice 1',
          tag: 'Complete sample installation',
          issuedAt: '2026-11-26T11:55:40.942Z',
          dueAt: null,
          subtotal: 20000,
          currency: 'NGN',
          status: 'paid',
        },
      ],
      log: {
        total: 1,
        milestone: 1,
        additional: 0,
        paid: 1,
        pending: 0,
        overdue: 0,
      },
      totalPayable: 20000,
    },
  });
  expect(result.mapped).toBe(true);
  expect(result.rows[0]).toMatchObject({
    id: 'sample-invoice',
    number: 'sample-number',
    title: 'Invoice 1',
    tag: 'Complete sample installation',
    issuedAt: '2026-11-26T11:55:40.942Z',
    dueAt: undefined,
    subtotal: 20000,
    currency: 'NGN',
    status: 'paid',
  });
  expect(result.totals).toEqual([1, 1, 0, 1, 0, 0]);
  expect(result.totalPayable).toBe(20000);
  expect(result.rows[0]).not.toHaveProperty('billedTo');
  expect(result.rows[0]).not.toHaveProperty('total');
});
it('preserves real empty results and zero totals', () => {
  expect(
    readJobInvoices({
      data: { invoices: [], log: { total: 0 }, totalPayable: 0 },
    }),
  ).toMatchObject({ mapped: true, rows: [], totalPayable: 0 });
});
it('leaves unknown shapes and invalid dates unavailable without rejecting responses', () => {
  expect(readJobInvoices({ data: { unknown: [] } }).mapped).toBe(false);
  expect(
    readJobInvoices({
      data: { invoices: [{ id: 'sample', subtotal: -1, issuedAt: 'invalid' }] },
    }).rows[0],
  ).toMatchObject({ subtotal: undefined, issuedAt: undefined });
});
