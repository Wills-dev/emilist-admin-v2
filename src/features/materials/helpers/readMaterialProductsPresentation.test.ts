import { expect, it } from 'vitest';
import { readMaterialProductsPresentation } from './readMaterialProductsPresentation';

// Synthetic values using the supplied response's field names and nesting.
const body = {
  message: 'success',
  data: {
    products: [
      {
        id: 'sample-product',
        listedAt: '2026-11-25T21:19:35.927Z',
        name: 'Sample steel',
        image: null,
        merchant: {
          _id: 'sample-merchant',
          firstName: 'Sample',
          lastName: 'Merchant',
          email: 'merchant@example.invalid',
        },
        category: { _id: 'sample-category', name: 'Steel' },
        price: 2000,
        currency: 'NGN',
        priceMetric: 'bag',
        stock: 1000,
        quantityMetric: 'bag',
        quantitySold: 0,
        status: 'pending',
      },
    ],
    pagination: { page: 1, limit: 10, total: 8, pages: 1 },
  },
};
it('maps supplied product fields, nested names, zero sales, and actual pagination keys', () => {
  const result = readMaterialProductsPresentation(body);
  expect(result.mapped).toBe(true);
  expect(result.pagination).toEqual({
    currentPage: 1,
    totalRecords: 8,
    totalPages: 1,
  });
  expect(result.rows[0]).toMatchObject({
    key: 'sample-product',
    id: 'sample-product',
    merchant: 'Sample Merchant',
    category: 'Steel',
    price: 2000,
    stock: 1000,
    quantitySold: 0,
    status: 'pending',
  });
  expect(result.rows[0]?.merchantEmail).toBe('merchant@example.invalid');
  expect(result.rows[0]?.merchantId).toBe('sample-merchant');
});
it('keeps unknown or missing fields safe without rejecting the response', () => {
  const result = readMaterialProductsPresentation({
    data: {
      products: [
        {
          id: 'sample',
          listedAt: 'invalid',
          merchant: null,
          category: null,
          price: null,
          stock: 0,
          quantitySold: 0,
        },
      ],
      pagination: { page: 1, total: 1, pages: 1 },
    },
  });
  expect(result.mapped).toBe(true);
  expect(result.rows[0]).toMatchObject({ stock: 0, quantitySold: 0 });
  expect(result.rows[0]?.listedAt).toBeUndefined();
  expect(result.rows[0]?.merchant).toBeUndefined();
});
