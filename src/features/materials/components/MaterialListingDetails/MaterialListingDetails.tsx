'use client';
import { ROUTES, MATERIAL_ROUTES, CUSTOMER_ROUTES } from '@/constants/routes';
import { ProfileSummaryCard } from '@/components/molecules/ProfileSummaryCard/ProfileSummaryCard';
import { MaterialProductStatus } from '@/features/materials/components/MaterialProductStatus/MaterialProductStatus';
import { MediaGallery } from '@/components/organisms/MediaGallery/MediaGallery';
import { OrderReviews } from '@/features/materials/components/OrderReviews/OrderReviews';
import { MaterialProductInformation } from '@/features/materials/components/MaterialProductInformation/MaterialProductInformation';
import { MaterialActionDialog } from '@/features/materials/components/MaterialActionDialog/MaterialActionDialog';
import { materialReviewSummary } from '@/features/materials/helpers/materialOrderDetailHelpers';
import { formatNaira } from '@/lib/format/formatNaira';
import type { MaterialListingDetail } from '@/features/materials/types/materialListingDetailTypes';
import { MaterialDetailLayout } from '@/features/materials/components/MaterialDetailLayout/MaterialDetailLayout';
import { MaterialDetailHeader } from '@/features/materials/components/MaterialDetailHeader/MaterialDetailHeader';
import { MaterialListingAttributes } from '@/features/materials/components/MaterialListingAttributes/MaterialListingAttributes';
export function MaterialListingDetails({
  detail,
}: {
  detail: MaterialListingDetail;
}) {
  const { product } = detail;
  const reviews = materialReviewSummary(detail.reviewCounts);
  return (
    <MaterialDetailLayout
      title={`${product.name} — Listing Details`}
      back={{ href: ROUTES.materials, label: 'Back to Product Catalog' }}
      related={{
        href: MATERIAL_ROUTES.productOrders(product.id),
        label: 'View Product Orders',
      }}
      actions={
        <MaterialActionDialog
          product={product}
          variant="delist"
          quantity={0}
          unit={detail.unit.replace(/s$/, '')}
        />
      }
      sidebar={<OrderReviews detail={detail} />}
    >
      <MaterialDetailHeader
        name={product.name}
        date={product.date}
        identifier={product.id}
        kind="listing"
        pricePrefix="starts from"
        price={
          <>
            {formatNaira(product.price)}/{detail.unit}
          </>
        }
        secondary={
          <p className="rounded bg-neutral-50 px-2 py-1 text-xs text-slate-500">
            {product.stock} in stock
          </p>
        }
      />
      <MaterialListingAttributes
        location={detail.location}
        brand={detail.brand}
        category={product.category}
        quantitySold={`${product.sold.toLocaleString('en-NG')} ${detail.unit} sold`}
        status={<MaterialProductStatus status={product.status} />}
      />
      <MediaGallery
        label="product"
        items={[
          `${product.name} overview`,
          'Packaging details',
          'Product detail',
        ]}
        wide
      />
      <div className="border-b border-slate-100 pb-4">
        <ProfileSummaryCard
          name="Demo Merchant"
          username={product.merchant}
          initials="DM"
          role="Merchant"
          href={CUSTOMER_ROUTES.details(product.customerId)}
          rating={reviews.average.toFixed(1)}
          reviews={reviews.total}
          showRating={reviews.total > 0}
        />
      </div>
      <MaterialProductInformation detail={detail} />
    </MaterialDetailLayout>
  );
}
