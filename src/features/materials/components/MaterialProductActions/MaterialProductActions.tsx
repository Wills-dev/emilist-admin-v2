'use client';
import { ProductModerationActions } from '@/features/materials/components/ProductModerationActions/ProductModerationActions';
import { CUSTOMER_ROUTES, MATERIAL_ROUTES } from '@/constants/routes';
import type { MaterialProductListRow } from '@/features/materials/helpers/readMaterialProductsPresentation';

export function MaterialProductActions({
  product,
}: {
  product: MaterialProductListRow;
}) {
  return (
    <ProductModerationActions
      product={product}
      viewHref={product.id ? MATERIAL_ROUTES.listing(product.id) : undefined}
      links={
        product.merchantId
          ? [
              {
                label: 'View Merchant',
                href: CUSTOMER_ROUTES.details(product.merchantId),
              },
            ]
          : []
      }
    />
  );
}
