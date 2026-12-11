import { readMaterialOrders } from './readMaterialOrders';
import { readMaterialProductDetails } from './readMaterialProductDetails';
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
// Tolerant mapping of the supplied order-detail contract; no response-schema rejection.
export function readMaterialOrderDetails(
  body: unknown,
  orderId: string,
  productId?: string,
) {
  const data = record(record(body)?.data);
  if (!data || data._id !== orderId) return undefined;
  const selected = record(data.selectedProduct);
  const products = Array.isArray(data.products)
    ? data.products.map(record)
    : [];
  const matches = (item: Record<string, unknown> | undefined) =>
    !!item && (!productId || record(item.productId)?._id === productId);
  const item = matches(selected) ? selected : products.find(matches);
  if (!item) return undefined;
  const product = record(item.productId);
  const buyer = record(data.userId);
  const merchant = record(item.merchantId);
  const id = text(product?._id);
  const presentation = id
    ? readMaterialProductDetails(
        { data: { ...product, userId: merchant, ratings: data.ratings } },
        id,
      )
    : undefined;
  const row = readMaterialOrders({
    data: {
      orders: [
        {
          orderId: data._id,
          orderDate: data.createdAt,
          buyer,
          merchant: {
            ...merchant,
            firstName: text(item.merchantName) || text(merchant?.firstName),
            lastName: text(item.merchantName) ? '' : text(merchant?.lastName),
          },
          productId: id,
          productName: item.productName ?? product?.name,
          thumbnail: item.thumbnail ?? presentation?.images[0],
          quantity: item.quantity,
          quantityMetric: item.quantityMetric ?? product?.quantityMetric,
          salePrice: data.totalAmount,
          unitPrice: item.price,
          paymentStatus: data.paymentStatus,
          deliveryStatus: data.deliveryStatus,
        },
      ],
    },
  }).rows[0];
  if (!row) return undefined;
  return {
    ...row,
    currency: text(item.currency) ?? text(product?.currency),
    // totalAmount is the charged order total, including the supplied discount.
    totalAmount: amount(data.totalAmount),
    canInitiateReturn: data.canInitiateReturn === true,
    buyerUsername: text(buyer?.uniqueId),
    buyerImage: text(buyer?.displayImage),
    shippingAddress: text(data.shippingAddress),
    merchantUsername: text(merchant?.uniqueId),
    merchantImage: text(merchant?.displayImage),
    images: presentation?.images ?? [],
    description: presentation?.description ?? [],
    specifications: [
      { label: 'Brand', value: text(item.brand) ?? text(product?.brand) },
      { label: 'Category', value: text(item.categoryName) },
      { label: 'Store', value: text(product?.storeName) },
      { label: 'Quantity unit', value: text(item.quantityMetric) },
    ].flatMap(({ label, value }) => (value ? [{ label, value }] : [])),
    ratings: presentation?.ratings,
  };
}
export type LiveMaterialOrderDetails = NonNullable<
  ReturnType<typeof readMaterialOrderDetails>
>;
