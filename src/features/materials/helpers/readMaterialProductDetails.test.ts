import { expect, it } from 'vitest';
import { readMaterialProductDetails } from './readMaterialProductDetails';
import { materialProductDetailFixture } from '@/features/materials/test/materialProductDetailFixture';

it('maps the direct details object, userId owner, stock, images, and zero ratings', () => {
  const body = materialProductDetailFixture({
    listingStatus: 'pending',
    images: [
      {
        imageUrl: 'https://res.cloudinary.com/dkdmwicti/image/upload/one.png',
        isPrimary: false,
      },
      {
        imageUrl: 'https://res.cloudinary.com/dkdmwicti/image/upload/two.png',
        isPrimary: false,
      },
    ],
  });
  const result = readMaterialProductDetails(body, body.data._id);
  expect(result).toMatchObject({
    id: body.data._id,
    merchant: 'Sample Merchant',
    merchantId: '000000000000000000000001',
    merchantDisplayImage: body.data.userId.displayImage,
    location: 'Sample City, Sample State, Sample Country',
    brand: 'Sample Steelworks',
    stock: 1000,
    quantitySold: 0,
    status: 'pending',
  });
  expect(result?.images).toHaveLength(2);
  expect(result?.description).toEqual(['Sample steel for testing.']);
  expect(result?.ratings).toMatchObject({
    reviewCount: 0,
    merchantRating: 0,
    merchantReviewCount: 0,
    reviewCounts: [0, 0, 0, 0, 0],
    comments: [],
    pagination: { page: 1, total: 0, pages: 0 },
  });
});
it('does not inject description HTML or execute embedded scripts', () => {
  const body = materialProductDetailFixture({
    description:
      '<p>Steel &amp; iron</p><script>alert("secret")</script><img src=x onerror=alert(1)><p>&lt;safe&gt;</p>',
  });
  expect(readMaterialProductDetails(body, body.data._id)?.description).toEqual([
    'Steel & iron',
    '<safe>',
  ]);
});
it('does not borrow another product or turn an unknown shape into a valid product', () => {
  expect(
    readMaterialProductDetails(materialProductDetailFixture(), 'another-id'),
  ).toBeUndefined();
  expect(
    readMaterialProductDetails(
      { message: 'success', data: { details: [] } },
      'id',
    ),
  ).toBeUndefined();
});
it('keeps positive merchant and product rating statistics independent', () => {
  const body = materialProductDetailFixture();
  body.data.ratings = {
    ...body.data.ratings,
    averageRating: 4.5,
    reviewCount: 2,
    merchantRating: 3.2,
    merchantReviewCount: 5,
    ratingDistribution: { '1': 0, '2': 0, '3': 0, '4': 1, '5': 1 },
  };
  const result = readMaterialProductDetails(body, body.data._id);
  expect(result?.ratings.averageRating).toBe(4.5);
  expect(result?.ratings.merchantRating).toBe(3.2);
  expect(result?.ratings.reviewCounts).toEqual([1, 1, 0, 0, 0]);
});
