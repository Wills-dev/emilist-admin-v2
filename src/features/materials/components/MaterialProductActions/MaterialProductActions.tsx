'use client';
import { RecordActions } from '@/components/molecules/RecordActions/RecordActions';
import { CUSTOMER_ROUTES, MATERIAL_ROUTES } from '@/constants/routes';
import type { MaterialProductListRow } from '@/features/materials/helpers/readMaterialProductsPresentation';

export function MaterialProductActions({
  product,
}: {
  product: MaterialProductListRow;
}) {
  return (
    <RecordActions
      portal
      name={product.name ?? product.id ?? 'product'}
      viewHref={product.id ? MATERIAL_ROUTES.listing(product.id) : undefined}
      viewLabel="View Info"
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
      actions={
        product.status === 'pending'
          ? ['List Product']
          : product.status === 'listed'
            ? ['Delist Product']
            : []
      }
      notice="Listing and delisting are unavailable."
    />
  );
}
