// Synthetic test values using the supplied product-details response structure.
const data = {
  _id: 'synthetic-live-product',
  userId: {
    _id: '000000000000000000000001',
    email: 'merchant@example.invalid',
    uniqueId: 'sample',
    displayImage:
      'https://res.cloudinary.com/dkdmwicti/image/upload/sample-merchant.png',
    firstName: 'Sample',
    lastName: 'Merchant',
    city: 'Sample City',
    state: 'Sample State',
    country: 'Sample Country',
  },
  name: 'Demo Steel',
  category: { _id: 'sample-category', name: 'Steel' },
  subCategory: 'Sample grade',
  brand: 'Sample Steelworks',
  description: '<p>Sample steel for testing.</p>',
  images: [] as { imageUrl: string; isPrimary: boolean; _id?: string }[],
  availableQuantity: 1000,
  quantityMetric: 'bag',
  price: 2000,
  currency: 'NGN',
  priceMetric: 'bag',
  merchantName: 'Demo Store Owner',
  storeName: 'Sample Store',
  totalUnitsSold: 0,
  status: 'listed',
  listingStatus: 'listed',
  stock: { available: 1000, metric: 'bag', sold: 0 },
  createdAt: '2026-11-25T21:19:35.927Z',
  updatedAt: '2026-11-25T21:19:35.927Z',
  ratings: {
    averageRating: 0,
    reviewCount: 0,
    ratingDistribution: { '1': 0, '2': 0, '3': 0, '4': 0, '5': 0 },
    merchantRating: 0,
    merchantReviewCount: 0,
    reviews: [],
    pagination: { page: 1, limit: 10, total: 0, pages: 0 },
  },
};
export function materialProductDetailFixture(
  overrides: Partial<typeof data> = {},
) {
  return { message: 'success', data: { ...data, ...overrides } };
}
