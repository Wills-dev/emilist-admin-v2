import { descriptionParagraphs } from '@/lib/format/descriptionParagraphs';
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
