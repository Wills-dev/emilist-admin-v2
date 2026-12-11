import { expect, it } from 'vitest';
import { readPayments } from './readPayments';
import { paymentsFixture } from '../test/paymentsFixture';
it('maps normalized fields and pagination without substituting default currency', () => {
  const result = readPayments(paymentsFixture());
  expect(result.mapped).toBe(true);
  expect(result.pagination).toEqual({ page: 1, pages: 3, total: 29 });
  expect(result.rows[0]).toMatchObject({
    id: 'sample-1-1',
    transactionId: 'PS-SAMPLE-1-1',
    currency: 'NGN',
    direction: 'outflow',
    status: 'completed',
    amount: 150,
  });
  expect(result.rows[1]).toMatchObject({
    currency: 'USD',
    amount: 25.5,
    paymentMethod: 'BankTransfer',
  });
});
it('preserves empty results, missing currencies and zero amounts without rejection', () => {
  expect(readPayments({ data: { transactions: [] } })).toMatchObject({
    mapped: true,
    rows: [],
  });
  expect(readPayments({ data: { unexpected: true } }).mapped).toBe(false);
  expect(
    readPayments({
      data: { transactions: [{ id: 'zero', amount: 0, date: 'invalid' }] },
    }).rows[0],
  ).toMatchObject({ amount: 0, currency: undefined, date: undefined });
});

it('resolves names against sender and receiver rather than assuming direction', () => {
  const rows = readPayments(paymentsFixture()).rows;
  expect(rows[0]?.counterpartyId).toBe('sample-buyer');
  expect(rows[1]?.counterpartyId).toBe('sample-customer');
  const row = {
    counterparty: 'Same Name',
    sender: { _id: 'one', firstName: 'Same', lastName: 'Name' },
    receiver: { _id: 'two', firstName: 'Same', lastName: 'Name' },
  };
  expect(
    readPayments({ data: { transactions: [row] } }).rows[0]?.counterpartyId,
  ).toBeUndefined();
  expect(
    readPayments({ data: { transactions: [{ counterparty: 'Unknown' }] } })
      .rows[0]?.counterpartyId,
  ).toBeUndefined();
});

it('maps withdrawal requester and balances separately from bank counterparty', async () => {
  const { withdrawalsFixture } = await import('../test/withdrawalsFixture');
  const result = readPayments(withdrawalsFixture());
  expect(result.rows[0]).toMatchObject({
    senderId: 'sample-requester',
    senderName: 'Sample Requester',
    counterparty: 'Sample Bank - SAMPLE ACCOUNT',
    counterpartyId: undefined,
    amount: 100000,
    balanceBefore: 595000,
    balanceAfter: 495000,
    status: 'pending',
  });
  expect(result.pagination).toEqual({ page: 1, total: 1, pages: 1 });
});
