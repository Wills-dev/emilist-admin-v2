import { readCollectionPresentation } from '@/lib/table/readCollectionPresentation';
function record(value: unknown): Record<string, unknown> | undefined {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : undefined;
}
function text(value: unknown) {
  return typeof value === 'string' ? value : undefined;
}
function amount(value: unknown) {
  return typeof value === 'number' && Number.isFinite(value) && value >= 0
    ? value
    : undefined;
}
function integer(value: unknown, min: number) {
  return typeof value === 'number' &&
    Number.isSafeInteger(value) &&
    value >= min
    ? value
    : undefined;
}
function person(value: unknown) {
  const data = record(value);
  return {
    id: text(data?._id),
    name:
      [text(data?.firstName), text(data?.lastName)].filter(Boolean).join(' ') ||
      text(data?.uniqueId),
  };
}
// Presentation mapping of supplied order fields; unknown shapes never reject an API response.
export function readMaterialOrders(body: unknown) {
  const collection = readCollectionPresentation(body, 'orders');
  const data = record(record(body)?.data);
  const metadata = record(data?.pagination);
  const summary = record(data?.summary);
  const page = integer(metadata?.page, 1),
    total = integer(metadata?.total, 0),
    pages = integer(metadata?.pages, 0);
  return {
    mapped: collection.mapped,
    summary: summary
      ? {
          totalOrders: integer(summary.totalOrders, 0),
          totalUnits: amount(summary.totalUnits),
          totalSales: amount(summary.totalSales),
          totalDiscount: amount(summary.totalDiscount),
          averageOrderValue: amount(summary.averageOrderValue),
        }
      : undefined,
    rows: collection.rows.map(({ key, value }) => {
      const date = text(value.orderDate);
      const id = text(value.orderId);
      return {
        key: id || key,
        id,
        date: date && Number.isFinite(Date.parse(date)) ? date : undefined,
        buyer: person(value.buyer),
        merchant: person(value.merchant),
        productId: text(value.productId),
        productName: text(value.productName),
        thumbnail: text(value.thumbnail),
        quantity: amount(value.quantity),
        quantityMetric: text(value.quantityMetric),
        salePrice: amount(value.salePrice),
        unitPrice: amount(value.unitPrice),
        currency: text(value.currency)?.trim().toUpperCase() || undefined,
        paymentStatus: text(value.paymentStatus),
        deliveryStatus: text(value.deliveryStatus),
      };
    }),
    pagination:
      page !== undefined && total !== undefined && pages !== undefined
        ? { page, total, pages }
        : undefined,
  };
}
export type LiveMaterialOrder = ReturnType<
  typeof readMaterialOrders
>['rows'][number];
