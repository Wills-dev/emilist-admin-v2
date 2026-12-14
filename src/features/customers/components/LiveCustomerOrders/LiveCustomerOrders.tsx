'use client';
import { useGetCustomerOrders } from '@/features/customers/hooks/useGetCustomerOrders/useGetCustomerOrders';
import { customerOrderColumns } from '@/features/customers/helpers/customerOrderColumns';
import { readCustomerOrders } from '@/features/customers/helpers/readCustomerOrders';
import { Pagination } from '@/components/molecules/Pagination/Pagination';
import { TableToolbar } from '@/components/organisms/TableToolbar/TableToolbar';
import { DataTable } from '@/components/organisms/DataTable/DataTable';
import { PageError } from '@/components/molecules/PageError/PageError';
import { Skeleton } from '@/components/ui/Skeleton/Skeleton';
import { Button } from '@/components/ui/Button/Button';
export function LiveCustomerOrders({ customerId }: { customerId: string }) {
  const { query, filters, update, invalidFilters } =
    useGetCustomerOrders(customerId);
  const data = readCustomerOrders(query.data);
  return (
    <>
      {query.isError && <PageError message="Unable to load customer orders." />}
      <section aria-label="Customer orders" className="min-w-0 space-y-3">
        <TableToolbar
          label="Order count"
          count={data.pagination?.total ?? '—'}
          hideSearch
          search=""
          onSearch={() => {}}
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
              <Button type="submit" variant="outline">
                Apply order filters
              </Button>
            </form>
          }
        />
        {invalidFilters ? (
          <div role="alert" className="space-y-3 rounded-xl bg-white p-4">
            <p>Some customer order filters are invalid.</p>
            <Button onClick={() => update({ page: 1, limit: 10, status: '' })}>
              Reset order filters
            </Button>
          </div>
        ) : query.isPending ? (
          <div
            role="status"
            aria-label="Loading customer orders"
            className="overflow-x-auto rounded-xl bg-white p-3"
          >
            <div className="min-w-240">
              <div className="grid grid-cols-10 gap-3 py-3">
                {customerOrderColumns.map((column) => (
                  <Skeleton key={column.id} className="h-4" />
                ))}
              </div>
              {Array.from({ length: 6 }, (_, index) => (
                <Skeleton key={index} className="my-3 h-12 w-full" />
              ))}
            </div>
          </div>
        ) : (
          <>
            <DataTable
              caption="Customer Orders"
              rows={data.rows}
              columns={customerOrderColumns}
              rowKey={(row) => row.key}
              fixture={false}
              emptyMessage={
                data.mapped
                  ? 'No orders match your filters.'
                  : 'Customer order information is not available to display yet.'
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
            Updating customer orders…
          </p>
        )}
      </section>
    </>
  );
}
