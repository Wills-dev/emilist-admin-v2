'use client';
import { FilterApplyButton } from '@/components/molecules/FilterApplyButton/FilterApplyButton';
import { FilterSelect } from '@/components/molecules/FilterSelect/FilterSelect';
import { PageError } from '@/components/molecules/PageError/PageError';
import { useGetCustomerJobs } from '@/features/customers/hooks/useGetCustomerJobs/useGetCustomerJobs';
import { TableToolbar } from '@/components/organisms/TableToolbar/TableToolbar';
import { DataTable } from '@/components/organisms/DataTable/DataTable';
import type { ReactNode } from 'react';
import type { CustomerJobRow } from '@/features/customers/helpers/readCustomerJobs';
import { customerJobColumns } from '@/features/customers/helpers/customerJobColumns';
import { readCustomerJobs } from '@/features/customers/helpers/readCustomerJobs';
import { Pagination } from '@/components/molecules/Pagination/Pagination';
import { Button } from '@/components/ui/Button/Button';
import { Skeleton } from '@/components/ui/Skeleton/Skeleton';
export function LiveCustomerJobs({
  customerId,
  renderActions,
}: {
  customerId: string;
  renderActions?: (row: CustomerJobRow) => ReactNode;
}) {
  const { query, filters, update, invalidFilters } =
    useGetCustomerJobs(customerId);
  const data = readCustomerJobs(query.data);
  const columns = customerJobColumns.map((column) =>
    column.id === 'actions' && renderActions
      ? { ...column, cell: renderActions }
      : column,
  );
  return (
    <>
      {query.isError && <PageError message="Unable to load customer jobs." />}
      <section aria-label="Customer jobs" className="min-w-0 space-y-3">
        <TableToolbar
          label="Job count"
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
              <FilterSelect
                label="Status"
                name="status"
                defaultValue={filters.status}
                options={[
                  'pending',
                  'listed',
                  'active',
                  'paused',
                  'overdue',
                  'completed',
                  'canceled',
                ]}
              />
              <label className="space-y-1 text-xs text-slate-500">
                Jobs per page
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
              <FilterApplyButton label="Apply job filters" />
            </form>
          }
        />
        {invalidFilters ? (
          <div role="alert" className="space-y-3 rounded-xl bg-white p-4">
            <p>Some customer job filters are invalid.</p>
            <Button
              onClick={() =>
                update({ page: 1, limit: 10, search: '', status: '' })
              }
            >
              Reset job filters
            </Button>
          </div>
        ) : query.isPending ? (
          <div
            role="status"
            aria-label="Loading customer jobs"
            className="overflow-x-auto rounded-xl bg-white p-3"
          >
            <div className="min-w-240">
              <div className="grid grid-cols-8 gap-3 py-3">
                {columns.map((column) => (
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
            <p>Unable to load customer jobs.</p>
            <Button
              variant="outline"
              disabled={query.isFetching}
              onClick={() => void query.refetch()}
            >
              Retry customer jobs
            </Button>
          </div>
        ) : (
          <>
            <DataTable
              caption="Customer Jobs"
              rows={data.rows}
              columns={columns}
              rowKey={(row) => row.key}
              fixture={false}
              emptyMessage={
                data.mapped
                  ? 'No jobs match your search or filters.'
                  : 'Customer job information is not available to display yet.'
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
            Updating customer jobs…
          </p>
        )}
      </section>
    </>
  );
}
