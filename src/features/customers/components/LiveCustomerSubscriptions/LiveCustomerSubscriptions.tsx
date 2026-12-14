'use client';
import { useGetCustomerSubscriptions } from '@/features/customers/hooks/useGetCustomerSubscriptions/useGetCustomerSubscriptions';
import { CustomerSubscriptionsSkeleton } from '@/features/customers/components/CustomerSubscriptionsSkeleton/CustomerSubscriptionsSkeleton';
import { customerSubscriptionColumns } from '@/features/customers/helpers/customerSubscriptionColumns';
import { readCustomerSubscriptions } from '@/features/customers/helpers/readCustomerSubscriptions';
import { SubscriptionPlans } from '@/components/organisms/SubscriptionPlans/SubscriptionPlans';
import { Pagination } from '@/components/molecules/Pagination/Pagination';
import { DataTable } from '@/components/organisms/DataTable/DataTable';
import { EmptyState } from '@/components/molecules/EmptyState/EmptyState';
import { PageError } from '@/components/molecules/PageError/PageError';
import { TableToolbar } from '@/components/organisms/TableToolbar/TableToolbar';
import { FilterApplyButton } from '@/components/molecules/FilterApplyButton/FilterApplyButton';
import { Button } from '@/components/ui/Button/Button';
export function LiveCustomerSubscriptions({
  customerId,
}: {
  customerId: string;
}) {
  const { query, filters, update, invalidFilters } =
    useGetCustomerSubscriptions(customerId);
  const data = readCustomerSubscriptions(query.data);
  return (
    <>
      {query.isError && (
        <PageError message="Unable to load customer subscriptions." />
      )}
      <section
        aria-label="Customer subscriptions"
        className="min-w-0 space-y-4"
      >
        <TableToolbar
          label="Subscription history"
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
              key={filters.limit}
              onSubmit={(event) => {
                event.preventDefault();
                const form = new FormData(event.currentTarget);
                update({ limit: Number(form.get('limit')) });
              }}
              className="flex flex-wrap items-end gap-3"
            >
              <label className="flex flex-col gap-1.5 text-xs font-medium text-slate-600">
                Subscriptions per page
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
              <FilterApplyButton label="Apply subscription filters" />
            </form>
          }
        />
        {invalidFilters ? (
          <div role="alert" className="space-y-3 rounded-xl bg-white p-4">
            <p>Some subscription filters are invalid.</p>
            <Button onClick={() => update({ page: 1, limit: 10 })}>
              Reset subscription filters
            </Button>
          </div>
        ) : query.isPending ? (
          <CustomerSubscriptionsSkeleton />
        ) : (
          <>
            {data.plans.length ? (
              <SubscriptionPlans plans={data.plans} fixture={false} />
            ) : (
              <div className="rounded-xl bg-white p-4">
                <EmptyState
                  description="No subscription plans are available to display."
                  title={
                    data.plansMapped
                      ? 'No subscription plans'
                      : 'Subscription plans unavailable'
                  }
                />
              </div>
            )}
            <DataTable
              caption="Customer Subscription History"
              rows={data.rows}
              columns={customerSubscriptionColumns}
              rowKey={(row) => row.key}
              fixture={false}
              emptyMessage={
                data.mapped
                  ? 'No subscription history.'
                  : 'Subscription history is not available to display yet.'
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
            Updating customer subscriptions…
          </p>
        )}
      </section>
    </>
  );
}
