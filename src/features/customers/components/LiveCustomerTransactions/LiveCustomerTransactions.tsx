'use client';
import { useGetCustomerTransactions } from '@/features/customers/hooks/useGetCustomerTransactions/useGetCustomerTransactions';
import type { ReactNode } from 'react';
import {
  readCustomerTransactions,
  type CustomerTransactionRow,
} from '@/features/customers/helpers/readCustomerTransactions';
import { getCustomerTransactionColumns } from '@/features/customers/helpers/customerTransactionColumns';
import { Pagination } from '@/components/molecules/Pagination/Pagination';
import { TableToolbar } from '@/components/organisms/TableToolbar/TableToolbar';
import { DataTable } from '@/components/organisms/DataTable/DataTable';
import { PageError } from '@/components/molecules/PageError/PageError';
import { FilterSelect } from '@/components/molecules/FilterSelect/FilterSelect';
import { FilterApplyButton } from '@/components/molecules/FilterApplyButton/FilterApplyButton';
import { Skeleton } from '@/components/ui/Skeleton/Skeleton';
import { Button } from '@/components/ui/Button/Button';
export function LiveCustomerTransactions({
  customerId,
  renderActions,
}: {
  customerId: string;
  renderActions?: (row: CustomerTransactionRow) => ReactNode;
}) {
  const { query, filters, update, invalidFilters } =
    useGetCustomerTransactions(customerId);
  const data = readCustomerTransactions(query.data);
  const transactionColumns = getCustomerTransactionColumns(renderActions);
  return (
    <>
      {query.isError && (
        <PageError message="Unable to load customer transactions." />
      )}
      <section aria-label="Customer transactions" className="min-w-0 space-y-3">
        <TableToolbar
          label="Transaction count"
          count={data.pagination?.total ?? '—'}
          search={filters.search}
          onSearch={(search) => update({ search })}
          status="all"
          statuses={[]}
          onStatus={() => {}}
          hideStatusFilter
          filterControls={
            <form
              key={`${filters.status}:${filters.type}:${filters.limit}`}
              onSubmit={(event) => {
                event.preventDefault();
                const form = new FormData(event.currentTarget);
                update({
                  status: String(form.get('status') ?? ''),
                  type: String(form.get('type') ?? ''),
                  limit: Number(form.get('limit')),
                });
              }}
              className="flex flex-wrap items-end gap-3"
            >
              <FilterSelect
                label="Status"
                name="status"
                defaultValue={filters.status}
                options={['completed', 'pending', 'failed']}
              />
              <FilterSelect
                label="Transaction type"
                name="type"
                defaultValue={filters.type}
                options={['CREDIT', 'DEBIT']}
              />
              <label className="flex flex-col gap-1.5 text-xs font-medium text-slate-600">
                Transactions per page
                <select
                  name="limit"
                  defaultValue={filters.limit}
                  className="h-9 rounded-lg border border-slate-200 bg-white px-3 focus-visible:outline-2 focus-visible:outline-emerald-600"
                >
                  {Array.from(new Set([10, 20, 50, filters.limit])).map(
                    (limit) => (
                      <option key={limit}>{limit}</option>
                    ),
                  )}
                </select>
              </label>
              <FilterApplyButton label="Apply transaction filters" />
            </form>
          }
        />
        {invalidFilters ? (
          <div role="alert" className="space-y-3 rounded-xl bg-white p-4">
            <p>Some customer transaction filters are invalid.</p>
            <Button
              onClick={() =>
                update({ page: 1, limit: 10, search: '', status: '', type: '' })
              }
            >
              Reset transaction filters
            </Button>
          </div>
        ) : query.isPending ? (
          <div
            role="status"
            aria-label="Loading customer transactions"
            className="overflow-x-auto rounded-xl bg-white p-3"
          >
            <div className="min-w-240">
              <div className="grid grid-cols-8 gap-3 py-3">
                {transactionColumns.map((column) => (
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
              caption="Customer Transactions"
              rows={data.rows}
              columns={transactionColumns}
              rowKey={(row) => row.key}
              fixture={false}
              emptyMessage={
                data.mapped
                  ? 'No transactions match your search or filters.'
                  : 'Customer transaction information is not available to display yet.'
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
            Updating customer transactions…
          </p>
        )}
      </section>
    </>
  );
}
