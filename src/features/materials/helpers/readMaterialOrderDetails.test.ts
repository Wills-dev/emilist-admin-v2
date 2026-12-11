import { expect, it } from 'vitest';
import { readMaterialOrderDetails } from './readMaterialOrderDetails';
import { materialOrderDetailFixture } from '../test/materialOrderDetailFixture';
it('maps selected product, charged total, buyer, gallery, zero ratings and eligibility', () => {
  const result = readMaterialOrderDetails(
    materialOrderDetailFixture(),
    'sample-order-1',
    'sample-product-1',
  );
  expect(result).toMatchObject({
    id: 'sample-order-1',
    productId: 'sample-product-1',
    productName: 'Sample Cement',
    salePrice: 4000,
    unitPrice: 5000,
    currency: 'NGN',
    quantity: 1,
    merchant: { id: 'sample-merchant', name: 'Sample Merchant' },
    buyer: { id: 'sample-buyer', name: 'Sample Buyer' },
    buyerUsername: 'buyer123',
    shippingAddress: '123 Sample Street',
    canInitiateReturn: true,
    description: ['Order product description.'],
    ratings: { reviewCount: 0, reviewCounts: [0, 0, 0, 0, 0], comments: [] },
  });
  expect(result?.images).toHaveLength(1);
});
it('does not substitute another product or order and tolerates unknown shapes', () => {
  expect(
    readMaterialOrderDetails(materialOrderDetailFixture(), 'other'),
  ).toBeUndefined();
  expect(
    readMaterialOrderDetails(
      materialOrderDetailFixture(),
      'sample-order-1',
      'other',
    ),
  ).toBeUndefined();
  expect(
    readMaterialOrderDetails({ data: [] }, 'sample-order-1'),
  ).toBeUndefined();
});
it('uses a matching products entry when selectedProduct is absent and honors denied returns', () => {
  const body = materialOrderDetailFixture();
  const result = readMaterialOrderDetails(
    {
      data: {
        ...body.data,
        selectedProduct: undefined,
        canInitiateReturn: false,
      },
    },
    'sample-order-1',
  );
  expect(result?.productName).toBe('Sample Cement');
  expect(result?.canInitiateReturn).toBe(false);
});
