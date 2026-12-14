import { expect, it } from 'vitest';
import { readCustomerSubscriptions } from './readCustomerSubscriptions';
it('marks only the active subscribed plan as current and preserves zero prices and pagination', () => {
  const data = readCustomerSubscriptions({
    data: {
      subscriptions: [
        {
          _id: 'subscription',
          planId: {
            _id: 'basic',
            name: 'Basic',
            price: 0,
            duration: 0,
            isActive: true,
          },
          status: 'active',
          startDate: '2026-06-04T21:47:29.025Z',
        },
      ],
      plans: [
        { _id: 'basic', name: 'Basic', price: 0, duration: 0, isActive: true },
        {
          _id: 'silver',
          name: 'Silver',
          price: 24000,
          duration: 30,
          isActive: true,
        },
      ],
      receipts: [],
      total: 1,
      page: 1,
      totalPages: 1,
    },
  });
  expect(data.plans[0]).toMatchObject({
    id: 'basic',
    active: true,
    amount: '0',
    statusLabel: 'Active',
    pricePeriod: undefined,
    durationLabel: 'Started 04/06/2026',
  });
  expect(data.plans[1]).toMatchObject({
    id: 'silver',
    active: false,
    amount: '24,000',
    statusLabel: 'Available',
    pricePeriod: '/30 days',
  });
  expect(data.rows[0]).toMatchObject({
    id: 'subscription',
    planId: 'basic',
    name: 'Basic',
    price: 0,
    priceLabel: '0',
    currency: undefined,
    status: 'active',
    date: '2026-06-04T21:47:29.025Z',
  });
  expect(data.pagination).toEqual({ page: 1, total: 1, pages: 1 });
});
it('keeps expired subscriptions from marking catalogue plans current and tolerates missing fields', () => {
  const data = readCustomerSubscriptions({
    data: {
      subscriptions: [
        {
          _id: 'expired',
          planId: { _id: 'old' },
          status: 'expired',
          startDate: 'invalid',
        },
      ],
      plans: [{ _id: 'old', name: 'Old', isActive: false }],
      total: 0,
      page: 1,
      totalPages: 0,
    },
  });
  expect(data.plans[0]).toMatchObject({
    active: false,
    amount: '—',
    statusLabel: 'Unavailable',
    pricePeriod: undefined,
  });
  expect(data.rows[0]).toMatchObject({ date: undefined, priceLabel: '—' });
  expect(readCustomerSubscriptions(null)).toMatchObject({
    mapped: false,
    rows: [],
    plans: [],
  });
  expect(
    readCustomerSubscriptions({ data: { subscriptions: [], plans: [] } }),
  ).toMatchObject({ mapped: true, plansMapped: true, rows: [], plans: [] });
});
