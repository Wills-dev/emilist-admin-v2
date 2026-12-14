'use client';
import { FilterApplyButton } from '@/components/molecules/FilterApplyButton/FilterApplyButton';
import { FilterSelect } from '@/components/molecules/FilterSelect/FilterSelect';
import { useGetCustomerOrders } from '@/features/customers/hooks/useGetCustomerOrders/useGetCustomerOrders';
import {
  customerOrderColumns,
  customerSaleColumns,
} from '@/features/customers/helpers/customerOrderColumns';
import { readCustomerOrders } from '@/features/customers/helpers/readCustomerOrders';
import { Pagination } from '@/components/molecules/Pagination/Pagination';
import { TableToolbar } from '@/components/organisms/TableToolbar/TableToolbar';
import { DataTable } from '@/components/organisms/DataTable/DataTable';
import { PageError } from '@/components/molecules/PageError/PageError';
import { Skeleton } from '@/components/ui/Skeleton/Skeleton';
import { Button } from '@/components/ui/Button/Button';
export function CustomerOrdersTable({
  customerId,
  kind = 'orders',
}: {
  customerId: string;
  kind?: 'orders' | 'sales';
}) {
  const { query, filters, update, invalidFilters } = useGetCustomerOrders(
    customerId,
    kind,
  );
  const data = readCustomerOrders(query.data, kind);
  const columns = kind === 'sales' ? customerSaleColumns : customerOrderColumns;
  const title = kind === 'sales' ? 'Sales' : 'Orders';
  return (
    <>
      {query.isError && (
        <PageError message={`Unable to load customer ${kind}.`} />
      )}
      <section aria-label={`Customer ${kind}`} className="min-w-0 space-y-3">
        <TableToolbar
          label={`${title} count`}
          count={data.pagination?.total ?? '—'}
          hideSearch={kind === 'orders'}
          search={
            'search' in filters && typeof filters.search === 'string'
              ? filters.search
              : ''
          }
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
              <FilterSelect
                label="Status"
                name="status"
                defaultValue={filters.status}
                options={['pending', 'processing', 'completed', 'canceled']}
              />
              <label className="space-y-1 text-xs text-slate-500">
                {title} per page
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
              <FilterApplyButton
                label={`Apply ${kind === 'orders' ? 'order' : 'sales'} filters`}
              />
            </form>
          }
        />
        {invalidFilters ? (
          <div role="alert" className="space-y-3 rounded-xl bg-white p-4">
            <p>Some customer {kind} filters are invalid.</p>
            <Button onClick={() => update({ page: 1, limit: 10, status: '' })}>
              Reset {kind} filters
            </Button>
          </div>
        ) : query.isPending ? (
          <div
            role="status"
            aria-label={`Loading customer ${kind}`}
            className="overflow-x-auto rounded-xl bg-white p-3"
          >
            <div className="min-w-240">
              <div
                className={`grid gap-3 py-3 ${kind === 'sales' ? 'grid-cols-9' : 'grid-cols-10'}`}
              >
                {columns.map((column) => (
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
              caption={`Customer ${title}`}
              rows={data.rows}
              columns={columns}
              rowKey={(row) => row.key}
              fixture={false}
              emptyMessage={
                data.mapped
                  ? `No ${kind} match your filters.`
                  : `Customer ${kind} information is not available to display yet.`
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
            Updating customer {kind}…
          </p>
        )}
      </section>
    </>
  );
}
