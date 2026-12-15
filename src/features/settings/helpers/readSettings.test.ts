import { it, expect } from 'vitest';
import { readSettings } from './readSettings';
it('maps platform, zero-price available plans, dual-category candidates and individual admin rows', () => {
  const data = readSettings({
    data: {
      platform: {
        platformCommissionPercent: 5,
        withdrawalCurrency: 'NGN',
        minimumWithdrawalAmount: 0,
      },
      subscriptions: [
        { _id: 'basic', name: 'Basic', price: 0, duration: 0, isActive: true },
      ],
      spotlight: {
        expertUserId: null,
        merchantUserId: 'customer',
        candidates: [
          {
            _id: 'customer',
            firstName: 'Sample',
            lastName: 'Customer',
            uniqueId: 'sample',
            expert: {
              businessName: 'Sample Services',
              averageRating: 0,
              reviewCount: 0,
            },
            merchant: { listings: 1, unitsSold: 0 },
          },
        ],
      },
      roles: [
        {
          _id: 'admin',
          fullName: 'Sample Admin',
          role: 'superAdmin',
          status: 'Active',
          permissions: [],
          createdAt: '2026-12-15T08:00:00Z',
        },
      ],
    },
  });
  expect(data.plans[0]).toMatchObject({
    active: false,
    amount: '0',
    statusLabel: 'Available',
    pricePeriod: undefined,
  });
  expect(data.candidates[0]).toMatchObject({
    id: 'customer',
    expert: { rating: 0, reviews: 0 },
    merchant: { listings: 1, sold: 0 },
  });
  expect(data.expertUserId).toBeUndefined();
  expect(data.merchantUserId).toBe('customer');
  expect(data.roles[0]).toMatchObject({
    name: 'Sample Admin',
    role: 'superAdmin',
    permissions: [],
    department: undefined,
  });
});
it('handles empty and unknown values without fixtures, guessed permissions or metrics', () => {
  expect(readSettings(null)).toMatchObject({
    mapped: false,
    plans: [],
    candidates: [],
    roles: [],
  });
  expect(
    readSettings({
      data: { subscriptions: [], roles: [{ createdAt: 'invalid' }] },
    }).roles[0],
  ).toMatchObject({ date: undefined, permissions: undefined });
});
