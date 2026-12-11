import { expect, it } from 'vitest';
import { readPaymentSummary } from './readPaymentSummary';
import { paymentSummaryFixture } from '../test/paymentSummaryFixture';
it('maps amounts, zero counts, notes and negative and flat changes', () => {
  const cards = readPaymentSummary(paymentSummaryFixture());
  expect(cards[0]).toMatchObject({
    value: '₦1,200.5',
    note: '8 active records',
    change: '+100%',
    direction: 'up',
    improvement: true,
  });
  expect(cards[1]).toMatchObject({
    value: '₦600.5',
    note: '20 wallets',
    change: '-2.91%',
    direction: 'down',
    improvement: false,
  });
  expect(cards[2]).toMatchObject({
    value: '₦0',
    note: '0 pending requests',
    change: '0%',
    direction: 'flat',
  });
  expect(cards[3]).toMatchObject({ value: '0', note: 'Value: ₦0' });
  expect(cards[4]).toMatchObject({ value: '₦1,500', note: '10 transactions' });
});
it.each(['NGN', 'GBP', 'USD', 'EUR'])(
  'formats the response currency %s',
  (currency) => {
    const expected = new Intl.NumberFormat('en-NG', {
      style: 'currency',
      currency,
      minimumFractionDigits: 0,
      maximumFractionDigits: 2,
    }).format(1200.5);
    expect(readPaymentSummary(paymentSummaryFixture(currency))[0]?.value).toBe(
      expected,
    );
  },
);
it('keeps unfamiliar responses and invalid values unavailable without inventing totals', () => {
  expect(
    readPaymentSummary({ data: { unconfirmed: true } }).every(
      (card) => card.value === '—',
    ),
  ).toBe(true);
  const result = readPaymentSummary({
    data: {
      totalEscrowBalance: { amount: -1, change: Infinity },
      failedTransactions: { count: 1.5 },
    },
  });
  expect(result[0]).toMatchObject({ value: '—', change: undefined });
  expect(result[3]?.value).toBe('—');
});
