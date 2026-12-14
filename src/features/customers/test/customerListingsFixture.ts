export function customerListingsFixture(page = 1) {
  return {
    message: 'success',
    data: {
      listings: [
        {
          _id: `sample-product-${page}`,
          userId: 'sample-live',
          name: 'Sample steel',
          category: { _id: 'sample-category', name: 'steel & iron' },
          images: [
            {
              imageUrl:
                'https://res.cloudinary.com/dkdmwicti/image/upload/sample-steel.png',
              isPrimary: false,
            },
          ],
          availableQuantity: 1000,
          quantityMetric: 'bag',
          price: 2000,
          currency: 'NGN',
          priceMetric: 'bag',
          totalUnitsSold: 0,
          status: 'active',
          displayStatus: 'pending',
          createdAt: '2026-11-25T21:19:35.927Z',
        },
      ],
      total: 11,
      page,
      limit: 10,
      totalPages: 2,
    },
  };
}
