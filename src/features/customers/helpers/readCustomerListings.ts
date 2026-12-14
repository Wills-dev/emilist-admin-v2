function record(value: unknown): Record<string, unknown> | undefined {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : undefined;
}
function text(value: unknown) {
  return typeof value === 'string' ? value : undefined;
}
function count(value: unknown, min = 0) {
  return typeof value === 'number' &&
    Number.isSafeInteger(value) &&
    value >= min
    ? value
    : undefined;
}
export function readCustomerListings(body: unknown) {
  const data = record(record(body)?.data);
  const page = count(data?.page, 1),
    total = count(data?.total),
    pages = count(data?.totalPages);
  return {
    mapped: Array.isArray(data?.listings),
    rows: (Array.isArray(data?.listings) ? data.listings : []).flatMap(
      (value, index) => {
        const row = record(value);
        if (!row) return [];
        const date = text(row.createdAt);
        const images = Array.isArray(row.images)
          ? row.images.map(record).filter((image) => image !== undefined)
          : [];
        const image =
          images.find((image) => image.isPrimary === true) ?? images[0];
        return [
          {
            key: text(row._id) ?? String(index),
            id: text(row._id),
            name: text(row.name),
            date: date && Number.isFinite(Date.parse(date)) ? date : undefined,
            category: text(record(row.category)?.name),
            price:
              typeof row.price === 'number' &&
              Number.isFinite(row.price) &&
              row.price >= 0
                ? row.price
                : undefined,
            currency: text(row.currency),
            priceMetric: text(row.priceMetric),
            stock: count(row.availableQuantity),
            quantityMetric: text(row.quantityMetric),
            sold: count(row.totalUnitsSold),
            status: text(row.displayStatus) ?? text(row.status),
            image: text(image?.imageUrl),
          },
        ];
      },
    ),
    pagination:
      page !== undefined && total !== undefined && pages !== undefined
        ? { page, total, pages }
        : undefined,
  };
}
export type CustomerListingRow = ReturnType<
  typeof readCustomerListings
>['rows'][number];
