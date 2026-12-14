'use client';
import { FilterApplyButton } from '@/components/molecules/FilterApplyButton/FilterApplyButton';
import { PageError } from '@/components/molecules/PageError/PageError';
import { DataTable } from '@/components/organisms/DataTable/DataTable';
import { Pagination } from '@/components/molecules/Pagination/Pagination';
import { readCustomers } from '@/features/customers/helpers/readCustomers';
import { liveCustomerColumns } from '@/features/customers/helpers/liveCustomerColumns';
import { CustomerSummary } from '@/features/customers/components/CustomerSummary/CustomerSummary';
import { CustomerSkeleton } from '@/features/customers/components/CustomerSkeleton/CustomerSkeleton';
import { useGetCustomerSummary } from '@/features/customers/hooks/useGetCustomerSummary/useGetCustomerSummary';
import { useGetCustomers } from '@/features/customers/hooks/useGetCustomers/useGetCustomers';
import { readCustomerSummary } from '@/features/customers/helpers/readCustomerSummary';
import { TableToolbar } from '@/components/organisms/TableToolbar/TableToolbar';
import { Button } from '@/components/ui/Button/Button';
import { EmptyState } from '@/components/molecules/EmptyState/EmptyState';
const FILTERS = [
  { key: 'status', label: 'Status' },
  { key: 'type', label: 'Customer type' },
  { key: 'profileComplete', label: 'Profile complete' },
] as const;
export function CustomersList() {
  const summaryQuery = useGetCustomerSummary();
  const summary = readCustomerSummary(summaryQuery.data);
  const { query, filters, update, invalidFilters } = useGetCustomers();
  const data = readCustomers(query.data);
  return (
    <>
      {query.isError && <PageError message="Unable to load customers." />}
      <div className="space-y-4">
        <h1 className="sr-only">Customers</h1>
        <CustomerSummary query={summaryQuery} />
        <TableToolbar
          label="Customer count"
          count={data.pagination?.total ?? summary.totalCustomers ?? '—'}
          search={filters.search}
          onSearch={(search) => update({ search })}
          status="all"
          statuses={[]}
          onStatus={() => {}}
          hideStatusFilter
          filterControls={
            <form
              key={JSON.stringify(filters)}
              onSubmit={(event) => {
                event.preventDefault();
                const form = new FormData(event.currentTarget);
                update({
                  status: String(form.get('status') ?? ''),
                  kyc: '',
                  type: String(form.get('type') ?? ''),
                  profileComplete: String(form.get('profileComplete') ?? ''),
                  limit: Number(form.get('limit')),
                });
              }}
              className="mt-3 flex flex-wrap items-end gap-3"
            >
              {FILTERS.map(({ key, label }) => (
                <label key={key} className="space-y-1 text-xs text-slate-500">
                  {label}
                  {key === 'type' ? (
                    <input
                      name={key}
                      defaultValue={filters[key]}
                      maxLength={100}
                      className="block rounded-lg border border-slate-200 bg-white p-2 focus-visible:outline-2 focus-visible:outline-emerald-600"
                    />
                  ) : (
                    <select
                      name={key}
                      defaultValue={filters[key]}
                      className="block rounded-lg border border-slate-200 bg-white p-2 focus-visible:outline-2 focus-visible:outline-emerald-600"
                    >
                      <option value="">All</option>
                      {(key === 'status'
                        ? [
                            ['Active', 'Active'],
                            ['Inactive', 'Inactive'],
                            ['Suspended', 'Suspended'],
                          ]
                        : [
                            ['true', 'Complete'],
                            ['false', 'Incomplete'],
                          ]
                      ).map(([value, label]) => (
                        <option key={value} value={value}>
                          {label}
                        </option>
                      ))}
                    </select>
                  )}
                </label>
              ))}
              <label className="space-y-1 text-xs text-slate-500">
                Customers per page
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
              <FilterApplyButton label="Apply customer filters" />
            </form>
          }
          action={
            <Button
              disabled
              title="Customer creation requires backend integration"
              className="h-9 rounded-lg bg-green-500 px-3 text-xs font-medium text-white disabled:cursor-not-allowed"
            >
              + Create new customer
            </Button>
          }
        />
        {invalidFilters ? (
          <div role="alert" className="space-y-3 rounded-xl bg-white p-6">
            <p>Some customer filters are invalid.</p>
            <Button
              onClick={() =>
                update({
                  page: 1,
                  limit: 10,
                  search: '',
                  status: '',
                  kyc: '',
                  type: '',
                  profileComplete: '',
                })
              }
            >
              Reset customer filters
            </Button>
          </div>
        ) : query.isPending ? (
          <CustomerSkeleton tableOnly />
        ) : query.isError ? (
          <div role="alert" className="space-y-3 rounded-xl bg-white p-6">
            <p>Unable to load customers.</p>
            <Button
              variant="outline"
              disabled={query.isFetching}
              onClick={() => void query.refetch()}
            >
              Retry customers
            </Button>
          </div>
        ) : !data.mapped ? (
          <div className="rounded-xl bg-white p-6">
            <EmptyState
              title="Customers unavailable"
              description="Customer information is not available to display yet."
            />
          </div>
        ) : (
          <>
            <DataTable
              caption="Customers"
              rows={data.rows}
              columns={liveCustomerColumns}
              rowKey={(row) => row.key}
              fixture={false}
              emptyMessage="No customers match your search or filters."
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
            Updating customers…
          </p>
        )}
      </div>
    </>
  );
}
