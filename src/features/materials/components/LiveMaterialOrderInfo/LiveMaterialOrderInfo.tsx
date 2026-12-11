'use client';
import Link from 'next/link';
import { MaterialDetailLayout } from '@/features/materials/components/MaterialDetailLayout/MaterialDetailLayout';
import { MaterialDetailHeader } from '@/features/materials/components/MaterialDetailHeader/MaterialDetailHeader';
import { MaterialOrderSkeleton } from '@/features/materials/components/MaterialOrderSkeleton/MaterialOrderSkeleton';
import { MaterialOrderStatus } from '@/features/materials/components/MaterialOrderStatus/MaterialOrderStatus';
import { MaterialProductInformation } from '@/features/materials/components/MaterialProductInformation/MaterialProductInformation';
import { OrderReviews } from '@/features/materials/components/OrderReviews/OrderReviews';
import { ProfileSummaryCard } from '@/components/molecules/ProfileSummaryCard/ProfileSummaryCard';
import { RemoteImageGallery } from '@/components/organisms/RemoteImageGallery/RemoteImageGallery';
import { Button } from '@/components/ui/Button/Button';
import { useMaterialOrderInfo } from '@/features/materials/hooks/useMaterialOrderInfo/useMaterialOrderInfo';
import { ApiError } from '@/lib/api/apiError';
import { CUSTOMER_ROUTES, MATERIAL_ROUTES, ROUTES } from '@/constants/routes';
export function LiveMaterialOrderInfo({ orderId }: { orderId: string }) {
  const { query, order, filters, setSearch, invalidFilters } =
    useMaterialOrderInfo(orderId);
  const denied =
    query.error instanceof ApiError &&
    ['unauthorized', 'forbidden'].includes(query.error.code);
  if (invalidFilters)
    return (
      <div role="alert" className="space-y-3 rounded-xl bg-white p-6">
        <p>Some order-detail filters are invalid.</p>
        <Button
          variant="outline"
          onClick={() =>
            window.history.replaceState(
              null,
              '',
              MATERIAL_ROUTES.order(orderId),
            )
          }
        >
          Reset order filters
        </Button>
      </div>
    );
  if (query.isPending) return <MaterialOrderSkeleton />;
  if (denied)
    return (
      <div role="alert" className="space-y-3 rounded-xl bg-white p-6">
        <p>
          You do not have access to this order. Sign in or contact your
          administrator.
        </p>
        <Link href={ROUTES.login} className="underline">
          Sign In
        </Link>
      </div>
    );
  const productId = filters.productId || order?.productId;
  return (
    <MaterialDetailLayout
      back={{ href: ROUTES.materialOrders, label: 'Back to Orders' }}
      related={
        productId
          ? {
              href: MATERIAL_ROUTES.stock(productId),
              label: 'View Product Stock',
            }
          : undefined
      }
      actions={
        <Button
          disabled
          className="h-9 rounded-xl bg-[#20c46b] text-xs text-white"
          title="Returns are not connected yet."
        >
          Initiate Return
        </Button>
      }
      sidebar={
        <OrderReviews
          source="live"
          unavailable
          commentsUnavailable
          detail={{ comments: [], reviewCounts: [] }}
          search={filters.search}
          onSearch={setSearch}
        />
      }
      feedback={
        <>
          {query.isError && (
            <div
              role="alert"
              className="flex flex-wrap items-center gap-3 rounded-xl bg-white p-4"
            >
              <p>Unable to load order details.</p>
              <Button
                disabled={query.isFetching}
                variant="outline"
                onClick={() => void query.refetch()}
              >
                Retry order details
              </Button>
            </div>
          )}
          {query.isFetching && !query.isPending && (
            <p role="status" className="text-xs text-slate-500">
              Updating order details…
            </p>
          )}
        </>
      }
    >
      <MaterialDetailHeader
        name={order?.productName ?? 'Order Info'}
        headingLevel={1}
        identifier={orderId}
        kind="order"
        date={
          order?.date
            ? new Intl.DateTimeFormat('en-GB', {
                dateStyle: 'medium',
                timeZone: 'UTC',
              }).format(new Date(order.date))
            : 'Order date unavailable'
        }
        pricePrefix="costs"
        price={order?.salePrice?.toLocaleString('en-NG') ?? '—'}
        secondary={
          <span
            className="rounded bg-neutral-50 px-2 text-sm text-slate-600"
            aria-label="Ordered quantity"
          >
            {order?.quantity?.toLocaleString('en-NG') ?? '—'}{' '}
            {order?.quantityMetric}
          </span>
        }
      />
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
        <ProfileSummaryCard
          name={order?.merchant.name ?? 'Merchant unavailable'}
          initials={
            order?.merchant.name
              ?.split(/\s+/)
              .slice(0, 2)
              .map((part) => part[0])
              .join('') ?? '—'
          }
          role="Merchant"
          showRating={false}
          nameAsLink
          href={
            order?.merchant.id
              ? CUSTOMER_ROUTES.details(order.merchant.id)
              : undefined
          }
        />
        <MaterialOrderStatus kind="payment" status={order?.paymentStatus} />
      </div>
      <RemoteImageGallery
        label="Order"
        name={order?.productName ?? 'Order'}
        images={[]}
        emptyNotice="Images unavailable"
      />
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
        <ProfileSummaryCard
          name={order?.buyer.name ?? 'Buyer unavailable'}
          initials={
            order?.buyer.name
              ?.split(/\s+/)
              .slice(0, 2)
              .map((part) => part[0])
              .join('') ?? '—'
          }
          role="Buyer"
          showRating={false}
          nameAsLink
          href={
            order?.buyer.id
              ? CUSTOMER_ROUTES.details(order.buyer.id)
              : undefined
          }
        />
        <MaterialOrderStatus kind="delivery" status={order?.deliveryStatus} />
      </div>
      <MaterialProductInformation
        detail={{ description: [], specifications: [], comments: [] }}
      />
    </MaterialDetailLayout>
  );
}
