'use client';
import type { ReactNode } from 'react';
import type { CustomerListingRow } from '@/features/customers/helpers/readCustomerListings';
import { PageError } from '@/components/molecules/PageError/PageError';
import { useGetCustomerListings } from '@/features/customers/hooks/useGetCustomerListings/useGetCustomerListings';
import { TableToolbar } from '@/components/organisms/TableToolbar/TableToolbar';
import { DataTable } from '@/components/organisms/DataTable/DataTable';
import { getCustomerListingColumns } from '@/features/customers/helpers/customerListingColumns';
import { readCustomerListings } from '@/features/customers/helpers/readCustomerListings';
import { Pagination } from '@/components/molecules/Pagination/Pagination';
import { Button } from '@/components/ui/Button/Button';
import { Skeleton } from '@/components/ui/Skeleton/Skeleton';
export function LiveCustomerListings({
  customerId,
  renderActions,
}: {
  customerId: string;
  renderActions?: (row: CustomerListingRow) => ReactNode;
}) {
  const { query, filters, update, invalidFilters } =
    useGetCustomerListings(customerId);
  const data = readCustomerListings(query.data);
  const customerListingColumns = getCustomerListingColumns(renderActions);
  return (
    <>
      {query.isError && (
        <PageError message="Unable to load customer listings." />
      )}
      <section aria-label="Customer listings" className="min-w-0 space-y-3">
        <TableToolbar
          label="Listing count"
          count={data.pagination?.total ?? '—'}
          search={filters.search}
          onSearch={(search) => update({ search })}
          status="all"
          statuses={[]}
          onStatus={() => {}}
          hideStatusFilter
          filterControls={
            <form
              key={`${filters.status}:${filters.limit}`}
              onSubmit={(event) => {
                event.preventDefault();
                const form = new FormData(event.currentTarget);
                update({
                  status: String(form.get('status') ?? ''),
                  limit: Number(form.get('limit')),
                });
              }}
              className="mt-3 flex flex-wrap items-end gap-3"
            >
              <label className="space-y-1 text-xs text-slate-500">
                Status
                <input
                  name="status"
                  defaultValue={filters.status}
                  maxLength={100}
                  className="block rounded-lg border border-slate-200 bg-white p-2"
                />
              </label>
              <label className="space-y-1 text-xs text-slate-500">
                Listings per page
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
              <Button type="submit" variant="outline">
                Apply listing filters
              </Button>
            </form>
          }
        />
        {invalidFilters ? (
          <div role="alert" className="space-y-3 rounded-xl bg-white p-4">
            <p>Some customer listing filters are invalid.</p>
            <Button
              onClick={() =>
                update({ page: 1, limit: 10, search: '', status: '' })
              }
            >
              Reset listing filters
            </Button>
          </div>
        ) : query.isPending ? (
          <div
            role="status"
            aria-label="Loading customer listings"
            className="overflow-x-auto rounded-xl bg-white p-3"
          >
            <div className="min-w-240">
              <div className="grid grid-cols-8 gap-3 py-3">
                {customerListingColumns.map((column) => (
                  <Skeleton key={column.id} className="h-4" />
                ))}
              </div>
              {Array.from({ length: 6 }, (_, index) => (
                <Skeleton key={index} className="my-3 h-12 w-full" />
              ))}
            </div>
          </div>
        ) : query.isError ? (
          <div role="alert" className="space-y-3 rounded-xl bg-white p-4">
            <p>Unable to load customer listings.</p>
            <Button
              variant="outline"
              disabled={query.isFetching}
              onClick={() => void query.refetch()}
            >
              Retry customer listings
            </Button>
          </div>
        ) : (
          <>
            <DataTable
              caption="Customer Listings"
              rows={data.rows}
              columns={customerListingColumns}
              rowKey={(row) => row.key}
              fixture={false}
              emptyMessage={
                data.mapped
                  ? 'No listings match your search or filters.'
                  : 'Customer listing information is not available to display yet.'
              }
            />
            {data.pagination && (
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
            Updating customer listings…
          </p>
        )}
      </section>
    </>
  );
}
