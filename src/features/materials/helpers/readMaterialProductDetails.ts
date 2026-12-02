import { readMaterialProductsPresentation } from './readMaterialProductsPresentation';

function record(value: unknown): Record<string, unknown> | undefined {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : undefined;
}
function text(value: unknown) {
  return typeof value === 'string' ? value : undefined;
}
function count(value: unknown) {
  return typeof value === 'number' && Number.isSafeInteger(value) && value >= 0
    ? value
    : undefined;
}
function rating(value: unknown) {
  return typeof value === 'number' &&
    Number.isFinite(value) &&
    value >= 0 &&
    value <= 5
    ? value
    : undefined;
}

// Render descriptions as React text, never as executable backend HTML.
function descriptionParagraphs(value: unknown): string[] {
  if (typeof value !== 'string') return [];
  const entities: Record<string, string> = {
    amp: '&',
    lt: '<',
    gt: '>',
    quot: '"',
    apos: "'",
    nbsp: ' ',
  };
  return value
    .replace(
      /<(script|style|iframe|object)\b[^>]*>[\s\S]*?(?:<\/\1\s*>|$)/gi,
      '',
    )
    .replace(/<\/?(?:p|div|br|li|h[1-6])\b[^>]*>/gi, '\n')
    .replace(/<[^>]*>/g, '')
    .replace(
      /&(#x[\da-f]+|#\d+|amp|lt|gt|quot|apos|nbsp);/gi,
      (entity, key: string) => {
        if (!key.startsWith('#')) return entities[key.toLowerCase()] ?? entity;
        const code =
          key.slice(0, 2).toLowerCase() === '#x'
            ? Number.parseInt(key.slice(2), 16)
            : Number.parseInt(key.slice(1), 10);
        return code > 0 &&
          code <= 0x10ffff &&
          !(code >= 0xd800 && code <= 0xdfff)
          ? String.fromCodePoint(code)
          : '';
      },
    )
    .split(/\n+/)
    .map((line) => line.trim())
    .filter(Boolean);
}

// Tolerant presentation mapping of the supplied direct data object, without schema rejection.
export function readMaterialProductDetails(body: unknown, productId: string) {
  const data = record(record(body)?.data);
  if (!data || text(data._id) !== productId) return undefined;
  const merchant = record(data.userId);
  const stock = record(data.stock);
  const images = Array.isArray(data.images)
    ? data.images.map(record).filter((image) => image !== undefined)
    : [];
  const urls = [
    ...new Set(
      [
        ...images.filter((image) => image.isPrimary === true),
        ...images.filter((image) => image.isPrimary !== true),
      ].flatMap((image) =>
        typeof image.imageUrl === 'string' ? [image.imageUrl] : [],
      ),
    ),
  ];
  const product = readMaterialProductsPresentation({
    data: {
      products: [
        {
          id: data._id,
          listedAt: data.createdAt,
          name: data.name,
          merchant: data.userId,
          category: data.category,
          price: data.price,
          currency: data.currency,
          priceMetric: data.priceMetric,
          stock: stock?.available ?? data.availableQuantity,
          quantityMetric: stock?.metric ?? data.quantityMetric,
          quantitySold: stock?.sold ?? data.totalUnitsSold,
          status: data.listingStatus ?? data.status,
          image: urls[0],
        },
      ],
    },
  }).rows[0];
  if (!product) return undefined;
  const ratings = record(data.ratings);
  const distribution = record(ratings?.ratingDistribution);
  const counts = ['5', '4', '3', '2', '1'].map((star) =>
    count(distribution?.[star]),
  );
  const reviewCounts = counts.every((value) => value !== undefined)
    ? counts
    : undefined;
  // Nonempty review records need a supplied example before their author/text fields can be mapped.
  const comments =
    Array.isArray(ratings?.reviews) && ratings.reviews.length === 0
      ? []
      : undefined;
  const rawPagination = record(ratings?.pagination);
  const page = count(rawPagination?.page),
    total = count(rawPagination?.total),
    pages = count(rawPagination?.pages);
  const pagination =
    page !== undefined && page > 0 && total !== undefined && pages !== undefined
      ? { page, total, pages }
      : undefined;
  const specifications = [
    { label: 'Subcategory', value: text(data.subCategory) },
    { label: 'Brand', value: text(data.brand) },
    { label: 'Store', value: text(data.storeName) },
    { label: 'Merchant name', value: text(data.merchantName) },
    { label: 'Quantity unit', value: text(data.quantityMetric) },
    { label: 'Price unit', value: text(data.priceMetric) },
  ].flatMap(({ label, value }) => (value ? [{ label, value }] : []));
  return {
    ...product,
    merchantDisplayImage: text(merchant?.displayImage),
    images: urls,
    brand: text(data.brand),
    location:
      [text(merchant?.city), text(merchant?.state), text(merchant?.country)]
        .filter(Boolean)
        .join(', ') || undefined,
    description: descriptionParagraphs(data.description),
    specifications,
    ratings: {
      reviewCounts,
      comments,
      pagination,
      reviewCount: count(ratings?.reviewCount),
      averageRating: rating(ratings?.averageRating),
      merchantRating: rating(ratings?.merchantRating),
      merchantReviewCount: count(ratings?.merchantReviewCount),
    },
  };
}
