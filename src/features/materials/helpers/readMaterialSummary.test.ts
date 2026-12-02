import { expect, it } from 'vitest';
import { readMaterialSummary } from './readMaterialSummary';

it('uses headline totals independently of period counts and preserves zeroes', () => {
  const cards = readMaterialSummary({
    message: 'success',
    data: {
      activeListings: 6,
      newOrders: 3,
      deliveriesInProgress: 0,
      returnedOrders: 0,
      cancelledOrders: 2,
      changes: {
        activeListings: { current: 0, previous: 0, percentageChange: 0 },
        newOrders: { current: 3, previous: 0, percentageChange: 100 },
        deliveriesInProgress: { current: 0, previous: 0, percentageChange: 0 },
        returnedOrders: { current: 0, previous: 0, percentageChange: 0 },
        cancelledOrders: { current: 1, previous: 0, percentageChange: 100 },
      },
    },
  });
  expect(cards.map(({ value }) => value)).toEqual(['6', '3', '0', '0', '2']);
  expect(cards[0]).toMatchObject({ change: '0%', direction: 'flat' });
  expect(cards[1]).toMatchObject({
    change: '+100%',
    direction: 'up',
    improvement: true,
  });
  expect(cards[4]).toMatchObject({
    change: '+100%',
    direction: 'up',
    improvement: false,
  });
});
it('shows reductions in cancellations as improvements', () => {
  expect(
    readMaterialSummary({
      data: {
        cancelledOrders: 1,
        changes: { cancelledOrders: { percentageChange: -50 } },
      },
    })[4],
  ).toMatchObject({
    value: '1',
    change: '-50%',
    direction: 'down',
    improvement: true,
  });
});
it('keeps unsupported and invalid data unavailable without inventing zeros', () => {
  for (const body of [
    undefined,
    {
      data: {
        activeListings: -1,
        newOrders: '3',
        changes: { activeListings: { percentageChange: Infinity } },
      },
    },
  ]) {
    expect(
      readMaterialSummary(body).every(
        ({ value, change }) => value === '—' && change === undefined,
      ),
    ).toBe(true);
  }
});
