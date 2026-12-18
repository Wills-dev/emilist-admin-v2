import { expect, it } from 'vitest';
import { readMaterialOrders } from './readMaterialOrders';
import { materialOrdersFixture } from '@/features/materials/test/materialOrdersFixture';
it('maps supplied order identities, sale totals, statuses, and server pagination', () => {
  const result = readMaterialOrders(materialOrdersFixture());
  expect(result.mapped).toBe(true);
  expect(result.rows[0]).toMatchObject({
    id: 'sample-order-1',
    date: '2026-11-25T19:34:42.193Z',
    buyer: { id: 'sample-buyer', name: 'Sample Buyer' },
    merchant: { id: 'sample-merchant', name: 'Sample Merchant' },
    productId: 'sample-product-1',
    productName: 'Sample Material 1',
    quantity: 3,
    quantityMetric: 'bag',
    salePrice: 15000,
    unitPrice: 5000,
    paymentStatus: 'paid',
    deliveryStatus: 'received',
  });
  expect(result.pagination).toEqual({ page: 1, total: 12, pages: 2 });
  expect(result.rows[0]?.currency).toBe('NGN');
});
it('leaves missing product, merchant and delivery fields unavailable without borrowing values', () => {
  const row = readMaterialOrders(materialOrdersFixture()).rows[1];
  expect(row).toMatchObject({
    productId: 'sample-product-2',
    productName: undefined,
    merchant: { id: undefined, name: undefined },
    deliveryStatus: undefined,
  });
});
it('preserves zero values and distinguishes real empty responses from unknown shapes', () => {
  const result = readMaterialOrders({
    data: {
      orders: [
        {
          orderId: 'zero-order',
          quantity: 0,
          salePrice: 0,
          orderDate: 'invalid',
        },
      ],
      pagination: { page: 1, total: 1, pages: 1 },
    },
  });
  expect(result.rows[0]).toMatchObject({
    quantity: 0,
    salePrice: 0,
    date: undefined,
    currency: undefined,
  });
  expect(
    readMaterialOrders({
      data: { orders: [], pagination: { page: 1, total: 0, pages: 0 } },
    }),
  ).toMatchObject({
    mapped: true,
    rows: [],
    pagination: { page: 1, total: 0, pages: 0 },
  });
  expect(readMaterialOrders({ data: { unknown: [] } }).mapped).toBe(false);
});
it('maps product-order summary totals without deriving missing totals or losing zero', () => {
  expect(
    readMaterialOrders({
      data: {
        orders: [],
        summary: {
          totalOrders: 1,
          totalUnits: 1,
          totalSales: 5000,
          totalDiscount: 1000,
          averageOrderValue: 5000,
        },
      },
    }).summary,
  ).toEqual({
    totalOrders: 1,
    totalUnits: 1,
    totalSales: 5000,
    totalDiscount: 1000,
    averageOrderValue: 5000,
  });
  expect(
    readMaterialOrders({
      data: {
        orders: [],
        summary: { totalOrders: 0, totalSales: 0, totalDiscount: -1 },
      },
    }).summary,
  ).toMatchObject({
    totalOrders: 0,
    totalSales: 0,
    totalDiscount: undefined,
    averageOrderValue: undefined,
  });
  expect(readMaterialOrders({ data: { orders: [] } }).summary).toBeUndefined();
});
