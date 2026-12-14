'use client';
import { LiveCustomerListings } from '@/features/customers/components/LiveCustomerListings/LiveCustomerListings';
import { ProductModerationActions } from '@/features/materials/components/ProductModerationActions/ProductModerationActions';
import { MATERIAL_ROUTES } from '@/constants/routes';
export function CustomerListingsScreen({ customerId }: { customerId: string }) {
  return (
    <LiveCustomerListings
      customerId={customerId}
      renderActions={(row) => (
        <ProductModerationActions
          product={row}
          viewHref={row.id ? MATERIAL_ROUTES.listing(row.id) : undefined}
        />
      )}
    />
  );
}
