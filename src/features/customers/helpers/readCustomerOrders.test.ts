import { expect, it } from 'vitest';
import { readCustomerOrders } from './readCustomerOrders';
it('maps each purchased product without substituting discounted order totals for unit prices', () => {
  const result = readCustomerOrders({
    data: {
      orders: [
        {
          _id: 'order',
          createdAt: '2026-11-25T19:34:42.193Z',
          status: 'completed',
          paymentStatus: 'paid',
          deliveryStatus: 'received',
          totalAmount: 4000,
          products: [
            {
              _id: 'item',
              productId: 'product',
              productName: 'Sample cement',
              price: 5000,
              currency: 'NGN',
              quantity: 1,
              quantityMetric: 'bag',
              categoryName: 'cement',
            },
            { productId: 'second', price: 0, quantity: 0 },
          ],
        },
      ],
      total: 1,
      page: 1,
      totalPages: 1,
    },
  });
  expect(result.rows).toHaveLength(2);
  expect(result.rows[0]).toMatchObject({
    id: 'order',
    productId: 'product',
    price: 5000,
    quantity: 1,
    metric: 'bag',
    payment: 'paid',
    status: 'completed',
    delivery: 'received',
  });
  expect(result.rows[1]).toMatchObject({
    price: 0,
    quantity: 0,
    currency: undefined,
  });
  expect(result.rows[0]?.key).not.toBe(result.rows[1]?.key);
  expect(result.pagination).toEqual({ page: 1, total: 1, pages: 1 });
});
it('handles empty and incomplete responses without rejecting or inventing values', () => {
  expect(readCustomerOrders(null)).toMatchObject({ mapped: false, rows: [] });
  expect(readCustomerOrders({ data: { orders: [] } })).toMatchObject({
    mapped: true,
    rows: [],
  });
  expect(
    readCustomerOrders({
      data: { orders: [{ _id: 'empty', createdAt: 'invalid' }] },
    }).rows[0],
  ).toMatchObject({ id: 'empty', price: undefined, date: undefined });
});
