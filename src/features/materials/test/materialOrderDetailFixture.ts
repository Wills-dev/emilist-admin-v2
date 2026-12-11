// Synthetic example of the supplied order-detail contract.
export function materialOrderDetailFixture() {
  const productId = {
    _id: 'sample-product-1',
    name: 'Sample Cement',
    brand: 'Sample Brand',
    description: '<p>Order product description.</p>',
    currency: 'NGN',
    images: [
      {
        imageUrl:
          'https://res.cloudinary.com/dkdmwicti/image/upload/sample-product.png',
        isPrimary: false,
      },
    ],
    quantityMetric: 'bag',
    price: 5000,
    storeName: 'Sample Store',
  };
  const selectedProduct = {
    productId,
    quantity: 1,
    price: 5000,
    currency: 'NGN',
    productName: 'Sample Cement',
    brand: 'Sample Brand',
    categoryName: 'Cement',
    thumbnail: productId.images[0]?.imageUrl,
    quantityMetric: 'bag',
    merchantId: {
      _id: 'sample-merchant',
      uniqueId: 'merchant123',
      firstName: 'Sample',
      lastName: 'Seller',
    },
    merchantName: 'Sample Merchant',
    merchantRating: 0,
    merchantReviewCount: 0,
  };
  return {
    message: 'success',
    data: {
      _id: 'sample-order-1',
      createdAt: '2026-11-25T19:34:42.193Z',
      userId: {
        _id: 'sample-buyer',
        uniqueId: 'buyer123',
        firstName: 'Sample',
        lastName: 'Buyer',
        displayImage:
          'https://res.cloudinary.com/dkdmwicti/image/upload/sample-buyer.png',
      },
      products: [selectedProduct],
      selectedProduct,
      totalAmount: 4000,
      subtotalAmount: 5000,
      discountAmount: 1000,
      paymentStatus: 'paid',
      deliveryStatus: 'received',
      shippingAddress: '123 Sample Street',
      canInitiateReturn: true,
      ratings: {
        averageRating: 0,
        reviewCount: 0,
        ratingDistribution: { '1': 0, '2': 0, '3': 0, '4': 0, '5': 0 },
        merchantRating: 0,
        merchantReviewCount: 0,
        reviews: [],
        pagination: { page: 1, limit: 10, total: 0, pages: 0 },
      },
    },
  };
}
