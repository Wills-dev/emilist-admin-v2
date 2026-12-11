import { it, expect } from 'vitest';
import { readCustomers } from './readCustomers';
import { customerListFixture } from '../test/customerListFixture';
it('maps supplied customers, phone, address and pagination preserving absent names', () => {
  const result = readCustomers(customerListFixture());
  expect(result.pagination).toEqual({ page: 1, total: 19, pages: 2 });
  expect(result.rows[0]).toMatchObject({
    id: 'sample-customer-1',
    name: 'Sample Customer',
    uniqueId: 'sample123',
    username: undefined,
    phone: '+234 1234567890',
    complete: true,
  });
  expect(result.rows[1]).toMatchObject({
    name: undefined,
    complete: false,
    uniqueId: 'incomplete123',
  });
});
it('accepts empty and unfamiliar responses without inventing rows', () => {
  expect(
    readCustomers({
      data: { customers: [], page: 1, total: 0, totalPages: 0 },
    }),
  ).toMatchObject({
    mapped: true,
    rows: [],
    pagination: { page: 1, total: 0, pages: 0 },
  });
  expect(readCustomers(null)).toMatchObject({ mapped: false, rows: [] });
});
