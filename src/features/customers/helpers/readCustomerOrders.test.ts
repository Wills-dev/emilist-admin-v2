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
it('reads sales from its own collection and preserves merchant-sale buyer and shipping data', () => {
  const result = readCustomerOrders(
    {
      data: {
        orders: [{ _id: 'wrong' }],
        sales: [
          {
            _id: 'sale',
            userId: 'buyer',
            shippingAddress: 'Example delivery address',
            products: [{ productId: 'product', price: 10, currency: 'USD' }],
          },
        ],
        page: 2,
        total: 12,
        totalPages: 2,
      },
    },
    'sales',
  );
  expect(result.rows[0]).toMatchObject({
    id: 'sale',
    buyerId: 'buyer',
    buyerName: undefined,
    address: 'Example delivery address',
    currency: 'USD',
    productId: 'product',
  });
  expect(result.pagination).toEqual({ page: 2, total: 12, pages: 2 });
});

it('maps the confirmed single-product sales shape, missing currency and canceled deliveries', () => {
  const result = readCustomerOrders(
    {
      data: {
        sales: [
          {
            _id: 'sale-one',
            userId: 'buyer-one',
            totalAmount: 4000,
            shippingAddress: 'Example address',
            deliveryStatus: 'received',
            products: {
              _id: 'item-one',
              productId: 'product-one',
              productName: 'Sample Cement',
              thumbnail: 'https://example.invalid/cement.png',
              quantity: 1,
              quantityMetric: 'bag',
              price: 5000,
              currency: 'NGN',
            },
          },
          {
            _id: 'sale-two',
            userId: 'buyer-two',
            deliveryStatus: 'canceled',
            paymentStatus: 'unpaid',
            products: {
              _id: 'item-two',
              productId: 'product-two',
              productName: 'Second Cement',
              quantity: 1,
              price: 5000,
            },
          },
        ],
        total: 2,
        page: 1,
        limit: 10,
        totalPages: 1,
      },
    },
    'sales',
  );
  expect(result.rows).toHaveLength(2);
  expect(result.rows[0]).toMatchObject({
    key: 'sale-one:item-one',
    id: 'sale-one',
    productId: 'product-one',
    name: 'Sample Cement',
    price: 5000,
    currency: 'NGN',
    metric: 'bag',
    image: 'https://example.invalid/cement.png',
    buyerId: 'buyer-one',
    address: 'Example address',
    delivery: 'received',
  });
  expect(result.rows[1]).toMatchObject({
    id: 'sale-two',
    name: 'Second Cement',
    price: 5000,
    currency: undefined,
    address: undefined,
    delivery: 'canceled',
    payment: 'unpaid',
  });
  expect(result.pagination).toEqual({ page: 1, total: 2, pages: 1 });
});
