function record(value: unknown): Record<string, unknown> | undefined {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : undefined;
}
function text(value: unknown) {
  return typeof value === 'string' ? value : undefined;
}
function number(value: unknown) {
  return typeof value === 'number' && Number.isFinite(value) && value >= 0
    ? value
    : undefined;
}
export function readCustomerOrders(
  body: unknown,
  kind: 'orders' | 'sales' = 'orders',
) {
  const data = record(record(body)?.data);
  const page = number(data?.page),
    total = number(data?.total),
    pages = number(data?.totalPages);
  return {
    mapped: Array.isArray(data?.[kind]),
    rows: (Array.isArray(data?.[kind]) ? data[kind] : []).flatMap(
      (value, orderIndex) => {
        const order = record(value);
        if (!order) return [];
        const products =
          Array.isArray(order.products) && order.products.length
            ? order.products
            : [record(order.products)];
        const date = text(order.createdAt);
        return products.map((value, productIndex) => {
          const product = record(value);
          return {
            key: `${text(order._id) ?? orderIndex}:${text(product?._id) ?? productIndex}`,
            id: text(order._id),
            productId: text(product?.productId),
            name: text(product?.productName),
            image: text(product?.thumbnail),
            category: text(product?.categoryName),
            price: number(product?.price),
            currency: text(product?.currency),
            quantity: number(product?.quantity),
            metric: text(product?.quantityMetric),
            date: date && Number.isFinite(Date.parse(date)) ? date : undefined,
            buyerId: text(record(order.userId)?._id) ?? text(order.userId),
            buyerName:
              text(record(order.userId)?.fullName) ??
              ([
                text(record(order.userId)?.firstName),
                text(record(order.userId)?.lastName),
              ]
                .filter(Boolean)
                .join(' ') ||
                undefined),
            address: text(order.shippingAddress),
            payment: text(order.paymentStatus),
            status: text(order.status),
            delivery: text(order.deliveryStatus),
          };
        });
      },
    ),
    pagination:
      page !== undefined &&
      Number.isSafeInteger(page) &&
      page >= 1 &&
      total !== undefined &&
      Number.isSafeInteger(total) &&
      pages !== undefined &&
      Number.isSafeInteger(pages)
        ? { page, total, pages }
        : undefined,
  };
}
export type CustomerOrderRow = ReturnType<
  typeof readCustomerOrders
>['rows'][number];
