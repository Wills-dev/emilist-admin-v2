'use client';
import { PageError } from '@/components/molecules/PageError/PageError';
import Link from 'next/link';
import { Button } from '@/components/ui/Button/Button';
import { isMaterialProductImageUrl } from '@/config/materialProductImages';
import { ApiError } from '@/lib/api/apiError';
import { CUSTOMER_ROUTES, MATERIAL_ROUTES, ROUTES } from '@/constants/routes';
import { MaterialProductInfoSkeleton } from '@/features/materials/components/MaterialProductInfoSkeleton/MaterialProductInfoSkeleton';
import { useMaterialProductInfo } from '@/features/materials/hooks/useMaterialProductInfo/useMaterialProductInfo';

import { MaterialProductStatus } from '@/features/materials/components/MaterialProductStatus/MaterialProductStatus';
import { Skeleton } from '@/components/ui/Skeleton/Skeleton';
import { MaterialProductGallery } from '@/features/materials/components/MaterialProductGallery/MaterialProductGallery';
import { MaterialProductInformation } from '@/features/materials/components/MaterialProductInformation/MaterialProductInformation';
import { OrderReviews } from '@/features/materials/components/OrderReviews/OrderReviews';
import { formatMaterialPrice } from '@/features/materials/helpers/formatMaterialPrice';

import { ProfileSummaryCard } from '@/components/molecules/ProfileSummaryCard/ProfileSummaryCard';
import { MaterialDetailLayout } from '@/features/materials/components/MaterialDetailLayout/MaterialDetailLayout';
import { MaterialDetailHeader } from '@/features/materials/components/MaterialDetailHeader/MaterialDetailHeader';
import { MaterialListingAttributes } from '@/features/materials/components/MaterialListingAttributes/MaterialListingAttributes';

export function LiveMaterialProductInfo({ productId }: { productId: string }) {
  const { query, product, filters, setSearch, setPage } =
    useMaterialProductInfo(productId);
  const denied =
    query.error instanceof ApiError &&
    ['unauthorized', 'forbidden'].includes(query.error.code);
  if (denied)
    return (
      <div role="alert" className="space-y-3 bg-white p-6">
        <p>
          Your account cannot load this product information. Sign in or contact
          your administrator.
        </p>
        <Link href={ROUTES.login} className="underline">
          Sign In
        </Link>
      </div>
    );
  if (!product && query.isPending) return <MaterialProductInfoSkeleton />;
  const name = product?.name ?? 'Product Info';
  const initials =
    product?.merchant
      ?.split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0])
      .join('') ?? 'M';
  const status = product?.status;
  return (
    <>
      {query.isError && (
        <PageError message="Unable to load product information." />
      )}
      <MaterialDetailLayout
        back={{ href: ROUTES.materials, label: 'Back to Product Catalog' }}
        related={{
          href: MATERIAL_ROUTES.productOrders(productId),
          label: 'View Product Orders',
        }}
        actions={
          <Button
            disabled
            className="h-9 rounded-xl bg-emerald-500 px-5 text-xs text-white"
            title="Listing and delisting are unavailable."
          >
            {status === 'pending' ? 'List Item' : 'De-List Item'}
          </Button>
        }
        feedback={
          <>
            {query.isError && (
              <div
                role="alert"
                className="flex flex-wrap items-center gap-3 rounded-lg bg-white p-3 text-sm"
              >
                <p>Unable to refresh product information.</p>
                <Button
                  disabled={query.isFetching}
                  variant="outline"
                  onClick={() => void query.refetch()}
                >
                  Retry
                </Button>
              </div>
            )}
            {query.isFetching && !query.isPending && (
              <p role="status" className="text-xs text-slate-500">
                Updating product information…
              </p>
            )}
          </>
        }
        sidebar={
          query.isPending ? (
            <aside
              role="status"
              aria-label="Loading product reviews"
              className="space-y-4"
            >
              <Skeleton className="h-72" />
              <Skeleton className="h-28" />
              <Skeleton className="h-96" />
            </aside>
          ) : (
            <OrderReviews
              unavailable={!product?.ratings.reviewCounts}
              commentsUnavailable={product?.ratings.comments === undefined}
              source="live"
              summary={product?.ratings}
              detail={{
                comments: product?.ratings.comments ?? [],
                reviewCounts: product?.ratings.reviewCounts ?? [],
              }}
              pagination={product?.ratings.pagination}
              onPageChange={setPage}
              search={filters.search}
              onSearch={setSearch}
            />
          )
        }
      >
        <MaterialDetailHeader
          name={name}
          headingLevel={1}
          identifier={productId}
          kind="listing"
          date={
            product?.listedAt
              ? new Intl.DateTimeFormat('en-GB', {
                  dateStyle: 'medium',
                  timeZone: 'UTC',
                }).format(new Date(product.listedAt))
              : 'Listing date unavailable'
          }
          pricePrefix="starts from"
          price={
            <>
              {product?.price === undefined
                ? 'Price unavailable'
                : formatMaterialPrice(product.price, product.currency)}
              {product?.priceMetric ? `/${product.priceMetric}` : ''}
            </>
          }
          secondary={
            <p className="rounded bg-neutral-50 px-2 py-1 text-xs text-slate-500">
              {product?.stock === undefined
                ? 'Stock unavailable'
                : `${product.stock.toLocaleString('en-NG')} ${product.quantityMetric ?? ''} in stock`}
            </p>
          }
        />
        <MaterialListingAttributes
          location={product?.location}
          brand={product?.brand}
          category={product?.category}
          quantitySold={
            product?.quantitySold === undefined
              ? undefined
              : `${product.quantitySold.toLocaleString('en-NG')} ${product.quantityMetric ?? ''} sold`
          }
          status={
            status ? (
              <MaterialProductStatus status={status} />
            ) : (
              <span className="text-xs text-slate-500">Status unavailable</span>
            )
          }
        />
        <MaterialProductGallery name={name} images={product?.images ?? []} />
        <section
          aria-label="Product merchant"
          className="space-y-2 border-b border-slate-100 pb-4"
        >
          <ProfileSummaryCard
            name={product?.merchant ?? 'Merchant unavailable'}
            username={product?.merchantUniqueId}
            initials={initials}
            avatarSrc={
              product?.merchantDisplayImage &&
              isMaterialProductImageUrl(product.merchantDisplayImage)
                ? product.merchantDisplayImage
                : undefined
            }
            role="Merchant"
            nameAsLink
            showRating={
              product?.ratings.merchantRating !== undefined &&
              (product.ratings.merchantReviewCount ?? 0) > 0
            }
            rating={product?.ratings.merchantRating?.toFixed(1)}
            reviews={product?.ratings.merchantReviewCount}
            href={
              product?.merchantId
                ? CUSTOMER_ROUTES.details(product.merchantId)
                : undefined
            }
          />
          <p className="text-[10px] text-neutral-500">
            {product?.ratings.merchantReviewCount === 0
              ? 'No merchant reviews yet.'
              : product?.ratings.merchantRating === undefined
                ? 'Merchant rating unavailable.'
                : ''}
          </p>
        </section>
        <MaterialProductInformation
          detail={{
            description: product?.description ?? [],
            specifications: product?.specifications ?? [],
            comments: product?.ratings.comments ?? [],
          }}
        />
      </MaterialDetailLayout>
    </>
  );
}
