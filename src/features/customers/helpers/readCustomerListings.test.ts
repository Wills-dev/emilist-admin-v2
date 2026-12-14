import { it, expect } from 'vitest';
import { readCustomerListings } from './readCustomerListings';
import { customerListingsFixture } from '../test/customerListingsFixture';
it('maps supplied listings and direct pagination preserving zero sales and display status', () => {
  const result = readCustomerListings(customerListingsFixture());
  expect(result.pagination).toEqual({ page: 1, total: 11, pages: 2 });
  expect(result.rows[0]).toMatchObject({
    id: 'sample-product-1',
    name: 'Sample steel',
    category: 'steel & iron',
    stock: 1000,
    sold: 0,
    price: 2000,
    currency: 'NGN',
    status: 'pending',
  });
});
it('keeps empty and unfamiliar response behavior without rejecting the response', () => {
  expect(readCustomerListings({ data: { listings: [] } })).toMatchObject({
    mapped: true,
    rows: [],
  });
  expect(readCustomerListings(null).mapped).toBe(false);
});
