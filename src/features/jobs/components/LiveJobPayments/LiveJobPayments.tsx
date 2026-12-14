'use client';
import { PageError } from '@/components/molecules/PageError/PageError';
import Link from 'next/link';
import {
  DataTable,
  type DataTableColumn,
} from '@/components/organisms/DataTable/DataTable';
import { StatusBadge } from '@/components/ui/StatusBadge/StatusBadge';
import { DownloadJobPaymentReceipt } from '@/features/jobs/components/DownloadJobPaymentReceipt/DownloadJobPaymentReceipt';
import {
  readJobPayments,
  type LiveJobPayment,
} from '@/features/jobs/helpers/readJobPayments';
import {
  formatJobBudget,
  formatJobDate,
} from '@/features/jobs/helpers/formatJobPresentation';
import { JobTabs } from '@/features/jobs/components/JobTabs/JobTabs';
import { JobTabSkeleton } from '@/features/jobs/components/JobTabSkeleton/JobTabSkeleton';
import { useGetJobPayments } from '@/features/jobs/hooks/useGetJobPayments/useGetJobPayments';
import { EmptyState } from '@/components/molecules/EmptyState/EmptyState';
import { Button } from '@/components/ui/Button/Button';
import { ApiError } from '@/lib/api/apiError';
import { CUSTOMER_ROUTES, ROUTES } from '@/constants/routes';
export function LiveJobPayments({ jobId }: { jobId: string }) {
  const query = useGetJobPayments(jobId);
  const data = readJobPayments(query.data);
  const columns: DataTableColumn<LiveJobPayment>[] = [
    {
      id: 'reference',
      header: 'Reference',
      cell: (row) => (
        <span className="block truncate" title={row.reference}>
          {row.reference ?? '—'}
        </span>
      ),
    },
    {
      id: 'amount',
      header: 'Amount',
      cell: (row) =>
        formatJobBudget({ budget: row.amount, currency: row.currency }),
    },
    {
      id: 'recipient',
      header: 'Recipient',
      cell: (row) =>
        row.recipientId ? (
          <Link
            href={CUSTOMER_ROUTES.details(row.recipientId)}
            className="rounded underline underline-offset-2 focus-visible:outline-2 focus-visible:outline-emerald-600"
          >
            {row.recipient ?? 'View recipient'}
          </Link>
        ) : (
          (row.recipient ?? '—')
        ),
    },
    { id: 'tag', header: 'Tag', cell: (row) => row.tag ?? '—' },
    { id: 'date', header: 'Date', cell: (row) => formatJobDate(row.date) },
    {
      id: 'status',
      header: 'Status',
      cell: (row) => {
        const status = row.status?.toLowerCase();
        return (
          <StatusBadge
            tone={
              status === 'completed' || status === 'paid'
                ? 'success'
                : status === 'pending'
                  ? 'warning'
                  : status === 'failed' || status === 'overdue'
                    ? 'danger'
                    : 'neutral'
            }
          >
            {row.status ?? '—'}
          </StatusBadge>
        );
      },
    },
    {
      id: 'receipt',
      header: 'Receipt',
      cell: (row) => (
        <DownloadJobPaymentReceipt
          jobId={jobId}
          paymentId={row.id}
          label={row.reference ?? row.id}
        />
      ),
    },
  ];
  const unauthorized =
    query.error instanceof ApiError && query.error.code === 'unauthorized';
  const forbidden =
    query.error instanceof ApiError && query.error.code === 'forbidden';
  return (
    <>
      {query.isError && <PageError message="Unable to load job payments." />}
      <section aria-label="Job payments" className="space-y-4">
        <div className="rounded-xl bg-white p-3">
          <JobTabs jobId={jobId} />
        </div>
        {query.isPending ? (
          <JobTabSkeleton tab="payments" contentOnly />
        ) : query.isError ? (
          <div role="alert" className="space-y-3 rounded-xl bg-white p-6">
            <p>
              {unauthorized
                ? 'Sign in again to load job payments.'
                : forbidden
                  ? 'You do not have permission to view job payments.'
                  : 'Unable to load job payments.'}
            </p>
            {unauthorized ? (
              <Button asChild variant="outline">
                <Link href={ROUTES.login}>Sign In</Link>
              </Button>
            ) : (
              <Button
                variant="outline"
                disabled={query.isFetching}
                onClick={() => void query.refetch()}
              >
                Retry payments
              </Button>
            )}
          </div>
        ) : (
          <div className="grid items-start gap-4 min-[80rem]:grid-cols-[minmax(0,3fr)_minmax(12rem,1fr)]">
            <div className="space-y-5 rounded-xl bg-white p-4">
              <div className="grid gap-4 sm:grid-cols-2">
                {['Completed Payments', 'Upcoming Payments'].map(
                  (label, index) => (
                    <section
                      key={label}
                      aria-label={label}
                      className="space-y-5 rounded-xl bg-neutral-50 p-4"
                    >
                      <h2 className="text-sm font-semibold">{label}</h2>
                      <p className="text-2xl font-bold">
                        {formatJobBudget({
                          budget:
                            index === 0
                              ? data.completedAmount
                              : data.upcomingAmount,
                          currency: data.currency,
                        })}
                      </p>
                    </section>
                  ),
                )}
              </div>
              {data.mapped ? (
                <DataTable
                  rows={data.rows}
                  columns={columns}
                  rowKey={(row) => row.id}
                  caption="Job payments"
                  fixture={false}
                  emptyMessage="No payments have been supplied for this job."
                />
              ) : (
                <EmptyState
                  title="Payments unavailable"
                  description="Payment information is not available to display yet."
                />
              )}
            </div>
            <aside
              aria-label="Payment totals"
              className="rounded-xl bg-white p-4"
            >
              <h2 className="text-sm font-semibold">Payments Log</h2>
              <dl className="mt-4 divide-y divide-slate-100 text-xs text-neutral-500">
                {[
                  'Total Payments',
                  'Milestone Payments',
                  'Additional Payments',
                  'Paid',
                  'Pending',
                  'Overdue',
                ].map((label, index) => (
                  <div key={label} className="flex justify-between gap-3 py-3">
                    <dt>{label}</dt>
                    <dd>
                      {data.totals[index]?.toLocaleString('en-NG') ?? '—'}
                    </dd>
                  </div>
                ))}
              </dl>
            </aside>
          </div>
        )}
        {query.isFetching && !query.isPending && (
          <p role="status" className="text-xs text-slate-500">
            Updating job payments…
          </p>
        )}
      </section>
    </>
  );
}
