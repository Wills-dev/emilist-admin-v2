'use client';
import { FilterApplyButton } from '@/components/molecules/FilterApplyButton/FilterApplyButton';
import { PageError } from '@/components/molecules/PageError/PageError';
import Link from 'next/link';
import { DataTable } from '@/components/organisms/DataTable/DataTable';
import { Pagination } from '@/components/molecules/Pagination/Pagination';
import { readPayments } from '@/features/payments/helpers/readPayments';
import {
  livePaymentColumns,
  liveWithdrawalColumns,
} from '@/features/payments/helpers/livePaymentColumns';
import { PAYMENT_CURRENCIES } from '@/features/payments/schemas/paymentSummaryFilters';
import { CreditCard } from 'lucide-react';
import { PaymentSummary } from '@/features/payments/components/PaymentSummary/PaymentSummary';
import { PaymentsTableSkeleton } from '@/features/payments/components/PaymentsTableSkeleton/PaymentsTableSkeleton';
import { TableToolbar } from '@/components/organisms/TableToolbar/TableToolbar';
import { DateRangePicker } from '@/components/molecules/DateRangePicker/DateRangePicker';
import { EmptyState } from '@/components/molecules/EmptyState/EmptyState';
import { Button } from '@/components/ui/Button/Button';
import { usePaymentsTable } from '@/features/payments/hooks/usePaymentsTable/usePaymentsTable';
import { ApiError } from '@/lib/api/apiError';
import { ROUTES } from '@/constants/routes';
const SELECT_FILTERS = [
  {
    key: 'status',
    label: 'Status',
    options: [
      ['completed', 'Completed'],
      ['failed', 'Failed'],
      ['pending', 'Pending'],
    ],
  },
  {
    key: 'type',
    label: 'Transaction type',
    options: [
      ['DEBIT', 'Debit'],
      ['CREDIT', 'Credit'],
    ],
  },
  {
    key: 'paymentMethod',
    label: 'Payment method',
    options: [
      ['Card', 'Card'],
      ['BankTransfer', 'Bank Transfer'],
    ],
  },
] as const;
export function PaymentsPage() {
  const { query, filters, update, invalidFilters, withdrawals, setTab } =
    usePaymentsTable();
  const data = readPayments(query.data);
  const unauthorized =
    query.error instanceof ApiError && query.error.code === 'unauthorized';
  const forbidden =
    query.error instanceof ApiError && query.error.code === 'forbidden';
  return (
    <>
      {query.isError && <PageError message="Unable to load payments." />}
      <div className="space-y-4">
        <h1 className="sr-only">Payments</h1>
        <PaymentSummary />
        <TableToolbar
          leading={
            <nav
              aria-label="Payment sections"
              className="flex gap-1 rounded-full bg-neutral-50 p-1"
            >
              {[
                { label: 'All Payments', value: false },
                { label: 'Withdrawal Requests', value: true },
              ].map((tab) => (
                <button
                  key={tab.label}
                  type="button"
                  aria-current={withdrawals === tab.value ? 'page' : undefined}
                  onClick={() => setTab(tab.value)}
                  className={`rounded-full px-3 py-2 text-xs focus-visible:outline-2 focus-visible:outline-emerald-600 ${withdrawals === tab.value ? 'bg-white text-slate-950 ring-1 ring-slate-100' : 'text-slate-500'}`}
                >
                  {tab.label}
                </button>
              ))}
            </nav>
          }
          label={withdrawals ? 'Withdrawals' : 'Payments'}
          icon={CreditCard}
          count={data.pagination?.total ?? '—'}
          search={filters.search}
          onSearch={(search) => update({ search })}
          status="all"
          statuses={[]}
          onStatus={() => {}}
          action={
            <label className="flex items-center gap-2 text-xs text-slate-600">
              Currency
              <select
                aria-label="Payment table currency"
                value={filters.currency ?? 'all'}
                onChange={(event) => {
                  const currency = PAYMENT_CURRENCIES.find(
                    (value) => value === event.target.value,
                  );
                  update({ currency });
                }}
                className="rounded-lg border border-slate-200 bg-white p-2 focus-visible:outline-2 focus-visible:outline-emerald-600"
              >
                <option value="all">All currencies</option>
                {PAYMENT_CURRENCIES.map((currency) => (
                  <option key={currency} value={currency}>
                    {currency}
                  </option>
                ))}
              </select>
            </label>
          }
          hideStatusFilter
          filterControls={
            <form
              key={JSON.stringify(filters)}
              onSubmit={(event) => {
                event.preventDefault();
                const form = new FormData(event.currentTarget);
                update({
                  status: String(form.get('status') ?? ''),
                  type: String(form.get('type') ?? ''),
                  paymentMethod: String(form.get('paymentMethod') ?? ''),
                  serviceType: String(form.get('serviceType') ?? ''),
                  limit: Number(form.get('limit')),
                });
              }}
              className="mt-3 flex flex-wrap items-end gap-3"
            >
              {withdrawals ? (
                <label className="space-y-1 text-xs text-slate-500">
                  Status
                  <select
                    name="status"
                    defaultValue={filters.status}
                    className="block rounded-lg border border-slate-200 bg-white p-2 focus-visible:outline-2 focus-visible:outline-emerald-600"
                  >
                    <option value="">All</option>
                    {filters.status &&
                      !SELECT_FILTERS[0].options.some(
                        ([value]) => value === filters.status,
                      ) && (
                        <option value={filters.status}>{filters.status}</option>
                      )}
                    {SELECT_FILTERS[0].options.map(([value, label]) => (
                      <option key={value} value={value}>
                        {label}
                      </option>
                    ))}
                  </select>
                </label>
              ) : (
                <>
                  {SELECT_FILTERS.map(({ key, label, options }) => (
                    <label
                      key={key}
                      className="space-y-1 text-xs text-slate-500"
                    >
                      {label}
                      <select
                        name={key}
                        defaultValue={filters[key]}
                        className="block rounded-lg border border-slate-200 bg-white p-2 focus-visible:outline-2 focus-visible:outline-emerald-600"
                      >
                        <option value="">All</option>
                        {filters[key] &&
                          !options.some(
                            ([value]) => value === filters[key],
                          ) && (
                            <option value={filters[key]}>{filters[key]}</option>
                          )}
                        {options.map(([value, label]) => (
                          <option key={value} value={value}>
                            {label}
                          </option>
                        ))}
                      </select>
                    </label>
                  ))}
                  <label className="space-y-1 text-xs text-slate-500">
                    Service type
                    <input
                      name="serviceType"
                      defaultValue={filters.serviceType}
                      maxLength={100}
                      className="block rounded-lg border border-slate-200 bg-white p-2"
                    />
                  </label>
                </>
              )}
              <label className="space-y-1 text-xs text-slate-500">
                Payments per page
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
              <DateRangePicker
                label="Payment dates"
                value={{
                  from: filters.startDate ?? '',
                  to: filters.endDate ?? '',
                }}
                caption={
                  filters.startDate || filters.endDate
                    ? `${filters.startDate ?? '…'} – ${filters.endDate ?? '…'}`
                    : 'Payment dates'
                }
                onChange={({ from, to }) =>
                  update({
                    startDate: from || undefined,
                    endDate: to || undefined,
                  })
                }
              />
              <FilterApplyButton label="Apply payment filters" />
            </form>
          }
        />
        {invalidFilters ? (
          <div role="alert" className="space-y-3 rounded-xl bg-white p-6">
            <p>Some payment filters are invalid.</p>
            <Button
              variant="outline"
              onClick={() =>
                update({
                  page: 1,
                  limit: 10,
                  search: '',
                  status: '',
                  type: '',
                  paymentMethod: '',
                  serviceType: '',
                  currency: undefined,
                  startDate: undefined,
                  endDate: undefined,
                })
              }
            >
              Reset payment filters
            </Button>
          </div>
        ) : query.isPending ? (
          <PaymentsTableSkeleton withdrawals={withdrawals} />
        ) : query.isError ? (
          <div role="alert" className="space-y-3 rounded-xl bg-white p-6">
            <p>
              {unauthorized
                ? 'Sign in again to load payments.'
                : forbidden
                  ? 'You do not have permission to view payments.'
                  : withdrawals
                    ? 'Unable to load withdrawal requests.'
                    : 'Unable to load payments.'}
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
                {withdrawals ? 'Retry withdrawals' : 'Retry payments'}
              </Button>
            )}
          </div>
        ) : !data.mapped ? (
          <div className="rounded-xl bg-white p-6">
            <EmptyState
              title={
                withdrawals
                  ? 'Withdrawal requests unavailable'
                  : 'Payments unavailable'
              }
              description={
                withdrawals
                  ? 'Withdrawal information is not available to display yet.'
                  : 'Payment information is not available to display yet.'
              }
            />
          </div>
        ) : (
          <>
            <DataTable
              caption={withdrawals ? 'Withdrawal Requests' : 'Payments'}
              rows={data.rows}
              columns={withdrawals ? liveWithdrawalColumns : livePaymentColumns}
              rowKey={(row) => row.key}
              fixture={false}
              emptyMessage={
                withdrawals
                  ? 'No withdrawal requests match your search or filters.'
                  : 'No payments match your search or filters.'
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
            Updating payments…
          </p>
        )}
      </div>
    </>
  );
}
