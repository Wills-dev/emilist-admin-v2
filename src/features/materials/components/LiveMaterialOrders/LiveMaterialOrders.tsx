'use client';
import { ProductOrdersSummary } from '@/features/materials/components/ProductOrdersSummary/ProductOrdersSummary';
import { MaterialSummarySkeleton } from '@/features/materials/components/MaterialSummarySkeleton/MaterialSummarySkeleton';
import { FilterApplyButton } from '@/components/molecules/FilterApplyButton/FilterApplyButton';
import { FilterSelect } from '@/components/molecules/FilterSelect/FilterSelect';
import { PageError } from '@/components/molecules/PageError/PageError';
import Link from 'next/link';
import { readMaterialOrders } from '@/features/materials/helpers/readMaterialOrders';
import { liveMaterialOrderColumns } from '@/features/materials/helpers/liveMaterialOrderColumns';
import { DataTable } from '@/components/organisms/DataTable/DataTable';
import { Pagination } from '@/components/molecules/Pagination/Pagination';
import { MaterialOrdersSkeleton } from '@/features/materials/components/MaterialOrdersSkeleton/MaterialOrdersSkeleton';
import { MaterialsTabs } from '@/features/materials/components/MaterialsTabs/MaterialsTabs';
import { useGetMaterialOrders } from '@/features/materials/hooks/useGetMaterialOrders/useGetMaterialOrders';
import { TableToolbar } from '@/components/organisms/TableToolbar/TableToolbar';
import { EmptyState } from '@/components/molecules/EmptyState/EmptyState';
import { Button } from '@/components/ui/Button/Button';
import { ApiError } from '@/lib/api/apiError';
import { ROUTES } from '@/constants/routes';
export function LiveMaterialOrders({ productId }: { productId?: string }) {
  const { query, filters, update, invalidFilters } =
    useGetMaterialOrders(productId);
  const data = readMaterialOrders(query.data);
  const unauthorized =
    query.error instanceof ApiError && query.error.code === 'unauthorized';
  const forbidden =
    query.error instanceof ApiError && query.error.code === 'forbidden';
  return (
    <>
      {query.isError && <PageError message="Unable to load material orders." />}
      <div className="space-y-4">
        <h2 className="sr-only">Material Orders</h2>
        {productId &&
          !invalidFilters &&
          !query.isError &&
          (query.isPending ? (
            <MaterialSummarySkeleton label="Loading product order summary" />
          ) : (
            <ProductOrdersSummary summary={data.summary} />
          ))}
        <TableToolbar
          leading={<MaterialsTabs productId={productId} />}
          label="Orders"
          count={data.pagination?.total ?? data.summary?.totalOrders ?? '—'}
          search={filters.search}
          onSearch={(search) => update({ search })}
          status="all"
          statuses={[]}
          onStatus={() => {}}
          hideStatusFilter
          filterControls={
            <form
              key={`${filters.deliveryStatus}:${filters.paymentStatus}:${filters.limit}`}
              onSubmit={(event) => {
                event.preventDefault();
                const form = new FormData(event.currentTarget);
                update({
                  deliveryStatus: String(
                    form.get('deliveryStatus') ?? '',
                  ).trim(),
                  paymentStatus: String(form.get('paymentStatus') ?? '').trim(),
                  ...(productId ? {} : { limit: Number(form.get('limit')) }),
                });
              }}
              className="mt-3 flex flex-wrap items-end gap-3"
            >
              <FilterSelect
                label="Delivery status"
                name="deliveryStatus"
                defaultValue={filters.deliveryStatus}
                options={[
                  'orderConfirmed',
                  'outForDelivery',
                  'delivered',
                  'received',
                  'returned',
                  'canceled',
                ]}
              />
              <FilterSelect
                label="Payment status"
                name="paymentStatus"
                defaultValue={filters.paymentStatus}
                options={['paid', 'unpaid', 'pending', 'failed']}
              />
              {!productId && (
                <label className="space-y-1 text-xs text-slate-500">
                  Orders per page
                  <select
                    name="limit"
                    defaultValue={filters.limit}
                    className="block rounded-lg border border-slate-200 bg-white p-2"
                  >
                    {Array.from(new Set([10, 20, 50, filters.limit])).map(
                      (limit) => (
                        <option key={limit}>{limit}</option>
                      ),
                    )}
                  </select>
                </label>
              )}
              <FilterApplyButton label="Apply order filters" />
            </form>
          }
        />
        {invalidFilters ? (
          <div role="alert" className="space-y-3 rounded-xl bg-white p-6">
            <p>Some order filters are invalid. Reset them to continue.</p>
            <Button
              onClick={() =>
                update({
                  page: 1,
                  limit: 10,
                  search: '',
                  deliveryStatus: '',
                  paymentStatus: '',
                })
              }
            >
              Reset order filters
            </Button>
          </div>
        ) : query.isPending ? (
          <MaterialOrdersSkeleton tableOnly />
        ) : query.isError ? (
          <div role="alert" className="space-y-3 rounded-xl bg-white p-6">
            <p>
              {unauthorized
                ? 'Sign in again to load material orders.'
                : forbidden
                  ? 'You do not have permission to view material orders.'
                  : 'Unable to load material orders.'}
            </p>
            {unauthorized ? (
              <Button asChild>
                <Link href={ROUTES.login}>Sign In</Link>
              </Button>
            ) : (
              <Button
                variant="outline"
                disabled={query.isFetching}
                onClick={() => void query.refetch()}
              >
                Retry orders
              </Button>
            )}
          </div>
        ) : !data.mapped ? (
          <div className="rounded-xl bg-white p-6">
            <EmptyState
              title="Orders unavailable"
              description="Order information is not available to display yet."
            />
          </div>
        ) : (
          <>
            <DataTable
              rows={data.rows}
              columns={liveMaterialOrderColumns}
              rowKey={(row) => row.key}
              caption="Material Orders"
              fixture={false}
              emptyMessage="No orders match your search or filters."
            />
            {productId && data.pagination && (
              <div className="flex flex-wrap justify-between gap-3 border-t border-slate-100 bg-white p-3 text-xs text-slate-500">
                <span>
                  {data.pagination.total.toLocaleString('en-NG')}{' '}
                  {data.pagination.total === 1 ? 'order' : 'orders'}
                </span>
                <span>
                  Page {data.pagination.page.toLocaleString('en-NG')} of{' '}
                  {Math.max(1, data.pagination.pages).toLocaleString('en-NG')}
                </span>
              </div>
            )}
            {!productId && data.pagination && (
              <Pagination
                page={data.pagination.page}
                pages={Math.max(1, data.pagination.pages)}
                count={data.pagination.total}
                fixture={false}
                onPageChange={(page) => update({ page })}
              />
            )}
          </>
        )}
        {query.isFetching && !query.isPending && (
          <p role="status" className="text-xs text-slate-500">
            Updating material orders…
          </p>
        )}
      </div>
    </>
  );
}
