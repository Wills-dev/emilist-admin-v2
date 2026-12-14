'use client';
import { PageError } from '@/components/molecules/PageError/PageError';
import Link from 'next/link';
import { formatMaterialPrice } from '@/features/materials/helpers/formatMaterialPrice';
import { isPublicUploadImageUrl } from '@/config/publicUploadImages';
import { LiveOrderReturnDialog } from '@/features/materials/components/LiveOrderReturnDialog/LiveOrderReturnDialog';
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
  const { query, order, details, filters, setSearch, setPage, invalidFilters } =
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
    <>
      {query.isError && <PageError message="Unable to load order details." />}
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
          <LiveOrderReturnDialog
            orderId={orderId}
            order={order}
            details={details}
            disabled={
              query.isError ||
              query.isFetching ||
              details?.canInitiateReturn === false
            }
          />
        }
        sidebar={
          <OrderReviews
            source="live"
            unavailable={!details?.ratings?.reviewCounts}
            commentsUnavailable={details?.ratings?.comments === undefined}
            summary={details?.ratings}
            pagination={details?.ratings?.pagination}
            onPageChange={setPage}
            detail={{
              comments: details?.ratings?.comments ?? [],
              reviewCounts: details?.ratings?.reviewCounts ?? [],
            }}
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
          price={
            order?.salePrice === undefined
              ? '—'
              : formatMaterialPrice(order.salePrice, details?.currency)
          }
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
            username={details?.merchantUsername}
            avatarSrc={
              details?.merchantImage &&
              isPublicUploadImageUrl(details.merchantImage)
                ? details.merchantImage
                : undefined
            }
            role="Merchant"
            showRating={details?.ratings?.merchantRating !== undefined}
            rating={details?.ratings?.merchantRating?.toFixed(1)}
            reviews={details?.ratings?.merchantReviewCount}
            reviewsKind="live"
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
          images={details?.images ?? []}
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
            username={details?.buyerUsername}
            avatarSrc={
              details?.buyerImage && isPublicUploadImageUrl(details.buyerImage)
                ? details.buyerImage
                : undefined
            }
            address={details?.shippingAddress}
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
          detail={{
            description: details?.description ?? [],
            specifications: details?.specifications ?? [],
            comments: [],
          }}
        />
      </MaterialDetailLayout>
    </>
  );
}
