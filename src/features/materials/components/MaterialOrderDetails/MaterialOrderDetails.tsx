'use client';
import { Minus, Plus } from 'lucide-react';
import { ROUTES, MATERIAL_ROUTES, CUSTOMER_ROUTES } from '@/constants/routes';
import { ProfileSummaryCard } from '@/components/molecules/ProfileSummaryCard/ProfileSummaryCard';
import { RecordStatus } from '@/components/molecules/RecordStatus/RecordStatus';
import { MediaGallery } from '@/components/organisms/MediaGallery/MediaGallery';
import { OrderReturnDialog } from '@/features/materials/components/OrderReturnDialog/OrderReturnDialog';
import { OrderReviews } from '@/features/materials/components/OrderReviews/OrderReviews';
import { MaterialProductInformation } from '@/features/materials/components/MaterialProductInformation/MaterialProductInformation';
import { materialReviewSummary } from '@/features/materials/helpers/materialOrderDetailHelpers';
import { formatNaira } from '@/lib/format/formatNaira';
import type { MaterialOrderDetail } from '@/features/materials/types/materialOrderDetailTypes';
import { MaterialDetailLayout } from '@/features/materials/components/MaterialDetailLayout/MaterialDetailLayout';
import { MaterialDetailHeader } from '@/features/materials/components/MaterialDetailHeader/MaterialDetailHeader';
export function MaterialOrderDetails({
  detail,
}: {
  detail: MaterialOrderDetail;
}) {
  const { order } = detail;
  const reviews = materialReviewSummary(detail.reviewCounts);
  return (
    <MaterialDetailLayout
      title={`${order.product.name} — Order Details`}
      back={{ href: ROUTES.materialOrders, label: 'Back to Orders' }}
      related={{
        href: MATERIAL_ROUTES.stock(order.product.id),
        label: 'View Product Stock',
      }}
      actions={<OrderReturnDialog detail={detail} />}
      sidebar={<OrderReviews detail={detail} />}
      feedback={
        <p role="note" className="text-xs text-slate-500">
          Order preview · Synthetic records. Returns, downloads, and quantity
          changes are unavailable.
        </p>
      }
    >
      <MaterialDetailHeader
        name={order.product.name}
        date={order.date}
        identifier={order.id}
        kind="order"
        pricePrefix="costs"
        price={formatNaira(order.product.price * order.quantity)}
        secondary={
          <div className="flex items-center justify-end gap-3">
            <button
              type="button"
              disabled
              aria-label="Decrease order quantity"
              title="Order quantities are read-only"
              className="text-neutral-300 transition-colors duration-200 disabled:cursor-not-allowed motion-reduce:transition-none"
            >
              <Minus className="size-4 rounded-full border" />
            </button>
            <span
              aria-label={`Ordered quantity: ${order.quantity} ${detail.unit}`}
              className="rounded bg-neutral-50 px-2 text-sm text-slate-600"
            >
              {order.quantity.toLocaleString('en-NG')}
            </span>
            <button
              type="button"
              disabled
              aria-label="Increase order quantity"
              title="Order quantities are read-only"
              className="text-neutral-300 transition-colors duration-200 disabled:cursor-not-allowed motion-reduce:transition-none"
            >
              <Plus className="size-4 rounded-full border" />
            </button>
          </div>
        }
      />

      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 pb-4">
        <ProfileSummaryCard
          name="Demo Merchant"
          username={order.product.merchant}
          initials="DM"
          role="Merchant"
          rating={reviews.average.toFixed(1)}
          reviews={reviews.total}
          showRating={reviews.total > 0}
          href={CUSTOMER_ROUTES.details(order.product.customerId)}
        />
        <RecordStatus status={order.payment} />
      </div>
      <MediaGallery
        label="product"
        items={[
          `${order.product.name} overview`,
          'Packaging details',
          'Product detail',
        ]}
        wide
      />
      <div className="flex flex-wrap items-end justify-between gap-3 border-b border-slate-100 pb-4">
        <ProfileSummaryCard
          name="Demo Buyer"
          username={order.buyer}
          initials="DB"
          role="Buyer"
          href={CUSTOMER_ROUTES.details(order.buyerId)}
          showRating={false}
        />
        <RecordStatus status={order.delivery} />
      </div>
      <MaterialProductInformation detail={detail} />
    </MaterialDetailLayout>
  );
}
