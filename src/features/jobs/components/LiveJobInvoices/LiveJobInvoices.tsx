'use client';
import { PageError } from '@/components/molecules/PageError/PageError';
import Link from 'next/link';
import { DownloadJobInvoice } from '@/features/jobs/components/DownloadJobInvoice/DownloadJobInvoice';
import { readJobInvoices } from '@/features/jobs/helpers/readJobInvoices';
import {
  formatJobBudget,
  formatJobDate,
} from '@/features/jobs/helpers/formatJobPresentation';
import { JobInvoicePresentation } from '@/features/jobs/components/JobInvoicePresentation/JobInvoicePresentation';
import { JobTabs } from '@/features/jobs/components/JobTabs/JobTabs';
import { JobTabSkeleton } from '@/features/jobs/components/JobTabSkeleton/JobTabSkeleton';
import { useGetJobInvoices } from '@/features/jobs/hooks/useGetJobInvoices/useGetJobInvoices';
import { EmptyState } from '@/components/molecules/EmptyState/EmptyState';
import { Button } from '@/components/ui/Button/Button';
import { ApiError } from '@/lib/api/apiError';
import { ROUTES } from '@/constants/routes';
export function LiveJobInvoices({ jobId }: { jobId: string }) {
  const query = useGetJobInvoices(jobId);
  const data = readJobInvoices(query.data);
  const unauthorized =
    query.error instanceof ApiError && query.error.code === 'unauthorized';
  const forbidden =
    query.error instanceof ApiError && query.error.code === 'forbidden';
  return (
    <>
      {query.isError && <PageError message="Unable to load job invoices." />}
      <section aria-label="Job invoices" className="space-y-4">
        <div className="rounded-xl bg-white p-3">
          <JobTabs jobId={jobId} />
        </div>
        {query.isPending ? (
          <JobTabSkeleton tab="invoices" contentOnly />
        ) : query.isError ? (
          <div role="alert" className="space-y-3 rounded-xl bg-white p-6">
            <p>
              {unauthorized
                ? 'Sign in again to load job invoices.'
                : forbidden
                  ? 'You do not have permission to view job invoices.'
                  : 'Unable to load job invoices.'}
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
                Retry invoices
              </Button>
            )}
          </div>
        ) : (
          <div className="grid items-start gap-4 min-[80rem]:grid-cols-[minmax(0,3fr)_minmax(12rem,1fr)]">
            <div className="rounded-xl bg-white p-3">
              {!data.mapped ? (
                <EmptyState
                  title="Invoices unavailable"
                  description="Invoice information is not available to display yet."
                />
              ) : !data.rows.length ? (
                <EmptyState
                  title="No invoices"
                  description="No invoices have been supplied for this job."
                />
              ) : (
                <div className="overview-stagger grid gap-4 sm:grid-cols-2">
                  {data.rows.map((invoice, index) => (
                    <JobInvoicePresentation
                      key={invoice.id}
                      title={invoice.title ?? `Invoice ${index + 1}`}
                      number={invoice.number}
                      tag={invoice.tag}
                      issued={formatJobDate(invoice.issuedAt)}
                      due={formatJobDate(invoice.dueAt)}
                      subtotal={formatJobBudget({
                        budget: invoice.subtotal,
                        currency: invoice.currency,
                      })}
                      status={invoice.status}
                      downloadControl={
                        <DownloadJobInvoice
                          jobId={jobId}
                          invoiceId={invoice.id}
                        />
                      }
                    />
                  ))}
                </div>
              )}
            </div>
            <aside
              aria-label="Invoice totals"
              className="rounded-xl bg-white p-4"
            >
              <h2 className="text-sm font-semibold">Invoice Log</h2>
              <dl className="mt-4 divide-y divide-slate-100 text-xs text-neutral-500">
                {[
                  'Total Invoices',
                  'Milestone Invoices',
                  'Additional Invoices',
                  'Paid Invoices',
                  'Pending Invoices',
                  'Overdue Invoices',
                  'Total Payable',
                ].map((label, index) => (
                  <div key={label} className="flex justify-between gap-3 py-3">
                    <dt>{label}</dt>
                    <dd>
                      {(index === 6
                        ? data.totalPayable
                        : data.totals[index]
                      )?.toLocaleString('en-NG') ?? '—'}
                    </dd>
                  </div>
                ))}
              </dl>
            </aside>
          </div>
        )}
        {query.isFetching && !query.isPending && (
          <p role="status" className="text-xs text-slate-500">
            Updating job invoices…
          </p>
        )}
      </section>
    </>
  );
}
