import { readCollectionPresentation } from '@/lib/table/readCollectionPresentation';

function record(value: unknown): Record<string, unknown> | null {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : null;
}
function text(value: unknown) {
  return typeof value === 'string' ? value : undefined;
}
function quantity(value: unknown) {
  return typeof value === 'number' && Number.isFinite(value) && value >= 0
    ? value
    : undefined;
}
function integer(value: unknown, minimum: number) {
  return typeof value === 'number' &&
    Number.isSafeInteger(value) &&
    value >= minimum
    ? value
    : null;
}

// Presentation mapping for the supplied live response. This never rejects an API response.
export function readMaterialProductsPresentation(body: unknown) {
  const collection = readCollectionPresentation(body, 'products');
  const root = record(body);
  const data = record(root?.data) ?? root;
  const metadata = record(data?.pagination);
  const currentPage = integer(metadata?.page, 1);
  const totalRecords = integer(metadata?.total, 0);
  const totalPages = integer(metadata?.pages, 0);
  return {
    mapped: collection.mapped,
    rows: collection.rows.map(({ key, value }) => {
      const merchant = record(value.merchant);
      const category = record(value.category);
      const id = text(value.id);
      const listedAt = text(value.listedAt);
      return {
        key: id || key,
        id,
        listedAt:
          listedAt && Number.isFinite(Date.parse(listedAt))
            ? listedAt
            : undefined,
        name: text(value.name),
        image: text(value.image),
        merchant:
          [text(merchant?.firstName), text(merchant?.lastName)]
            .filter(Boolean)
            .join(' ') || undefined,
        merchantId: text(merchant?._id),
        merchantEmail: text(merchant?.email),
        merchantUniqueId: text(merchant?.uniqueId),
        category: text(category?.name),
        price: quantity(value.price),
        currency: text(value.currency),
        priceMetric: text(value.priceMetric),
        stock: quantity(value.stock),
        quantityMetric: text(value.quantityMetric),
        quantitySold: quantity(value.quantitySold),
        status: text(value.status),
      };
    }),
    pagination:
      currentPage !== null && totalRecords !== null && totalPages !== null
        ? { currentPage, totalRecords, totalPages }
        : null,
  };
}
export type MaterialProductListRow = ReturnType<
  typeof readMaterialProductsPresentation
>['rows'][number];
