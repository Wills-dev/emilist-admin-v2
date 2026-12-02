'use client';
import Link from 'next/link';
import { Button } from '@/components/ui/Button/Button';
import { Skeleton } from '@/components/ui/Skeleton/Skeleton';
import { ApiError } from '@/lib/api/apiError';
import { ROUTES } from '@/constants/routes';
import { useMaterialMerchantInfo } from '@/features/materials/hooks/useMaterialMerchantInfo/useMaterialMerchantInfo';

export function LiveMaterialMerchantInfo({
  merchantId,
}: {
  merchantId: string;
}) {
  const query = useMaterialMerchantInfo(merchantId);
  const denied =
    query.error instanceof ApiError &&
    ['unauthorized', 'forbidden'].includes(query.error.code);
  return (
    <div className="space-y-4">
      <Link
        href={ROUTES.materials}
        className="rounded text-sm underline focus-visible:outline-2 focus-visible:outline-emerald-600"
      >
        Back to Product Catalog
      </Link>
      <article className="space-y-4 rounded-xl bg-white p-5">
        <h1 className="text-lg font-semibold">Merchant Info</h1>
        {query.isPending ? (
          <div
            role="status"
            aria-label="Loading merchant information"
            className="space-y-4"
          >
            <Skeleton className="h-6 w-48" />
            <Skeleton className="h-4 w-64" />
            <Skeleton className="h-24 w-full" />
          </div>
        ) : denied ? (
          <div role="alert">
            <p>Your account cannot load this merchant information.</p>
            <Link href={ROUTES.login} className="underline">
              Sign In
            </Link>
          </div>
        ) : (
          <>
            {query.isFetching && (
              <p role="status" className="text-xs text-slate-500">
                Updating merchant information…
              </p>
            )}
            {query.isError && (
              <div role="alert" className="space-y-2">
                <p>Unable to refresh merchant information.</p>
                <Button onClick={() => void query.refetch()}>Retry</Button>
              </div>
            )}
            {query.data ? (
              <>
                <h2 className="text-base font-medium">
                  {query.data.merchant ?? 'Merchant'}
                </h2>
                <dl className="grid gap-4 text-sm sm:grid-cols-2">
                  {[
                    ['Merchant ID', merchantId],
                    ['Email', query.data.merchantEmail],
                    ['Reference', query.data.merchantUniqueId],
                  ].map(([label, value]) => (
                    <div key={label}>
                      <dt className="text-slate-500">{label}</dt>
                      <dd className="mt-1 break-all">
                        {value ?? 'Unavailable'}
                      </dd>
                    </div>
                  ))}
                </dl>
                <Link
                  href={`${ROUTES.materials}?merchantId=${encodeURIComponent(merchantId)}`}
                  className="inline-block rounded text-sm underline focus-visible:outline-2 focus-visible:outline-emerald-600"
                >
                  View Merchant Products
                </Link>
              </>
            ) : !query.isError ? (
              <p>
                No merchant information is available from current product
                listings.
              </p>
            ) : null}
            <p className="text-xs text-slate-500">
              Merchant information supplied with product listings. Other
              customer profile details are not connected.
            </p>
          </>
        )}
      </article>
    </div>
  );
}
