export function materialOrdersFixture(page = 1, limit = 10) {
  const orders = Array.from({ length: 12 }, (_, index) => ({
    orderId: `sample-order-${index + 1}`,
    orderDate: '2026-11-25T19:34:42.193Z',
    buyer: {
      _id: 'sample-buyer',
      firstName: 'Sample',
      lastName: 'Buyer',
      uniqueId: 'sample-buyer-ref',
    },
    productId: `sample-product-${index + 1}`,
    ...(index === 1 ? {} : { productName: `Sample Material ${index + 1}` }),
    merchant:
      index === 1
        ? {}
        : { _id: 'sample-merchant', firstName: 'Sample', lastName: 'Merchant' },
    quantity: 3,
    quantityMetric: 'bag',
    salePrice: 15000,
    unitPrice: 5000,
    currency: ['NGN', 'GBP', 'USD', 'EUR'][index % 4],
    paymentStatus: index === 2 ? 'unpaid' : 'paid',
    ...(index === 1
      ? {}
      : {
          deliveryStatus: ['received', 'orderConfirmed', 'canceled'][index % 3],
        }),
  }));
  return {
    message: 'success',
    data: {
      orders: orders.slice((page - 1) * limit, page * limit),
      pagination: {
        page,
        limit,
        total: orders.length,
        pages: Math.ceil(orders.length / limit),
      },
    },
  };
}
