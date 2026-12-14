'use client';
import { PageError } from '@/components/molecules/PageError/PageError';
import Link from 'next/link';
import { readJobSummary } from '@/features/jobs/helpers/readJobSummary';
import { SummaryMetrics } from '@/components/molecules/SummaryMetrics/SummaryMetrics';
import { Skeleton } from '@/components/ui/Skeleton/Skeleton';
import { Button } from '@/components/ui/Button/Button';
import { ApiError } from '@/lib/api/apiError';
import { useGetJobSummary } from '@/features/jobs/hooks/useGetJobSummary/useGetJobSummary';

export function JobSummary() {
  const query = useGetJobSummary();
  const metrics = readJobSummary(query.data);
  const unauthorized =
    query.error instanceof ApiError && query.error.code === 'unauthorized';
  const forbidden =
    query.error instanceof ApiError && query.error.code === 'forbidden';
  return (
    <>
      {query.isError && <PageError message="Unable to load job summary." />}
      <section aria-label="Job summary" className="space-y-3">
        {query.isPending ? (
          <div
            role="status"
            aria-label="Loading job summary"
            className="grid gap-3 sm:grid-cols-2 min-[70rem]:grid-cols-5"
          >
            {metrics.map(({ label }) => (
              <div key={label} className="rounded-lg bg-white p-3">
                <Skeleton className="h-4 w-32" />
                <Skeleton className="mt-5 h-7 w-20" />
              </div>
            ))}
          </div>
        ) : (
          <SummaryMetrics metrics={metrics} />
        )}
        {query.isError ? (
          <div
            role="alert"
            className="flex flex-wrap items-center gap-3 text-xs"
          >
            <p>
              {unauthorized
                ? 'Sign in again to load job summary.'
                : forbidden
                  ? 'You do not have permission to view job summary.'
                  : 'Unable to load job summary.'}
            </p>
            {unauthorized ? (
              <Button asChild variant="outline">
                <Link href="/login">Sign In</Link>
              </Button>
            ) : (
              <Button
                variant="outline"
                disabled={query.isFetching}
                onClick={() => void query.refetch()}
              >
                Retry job summary
              </Button>
            )}
          </div>
        ) : query.isFetching && !query.isPending ? (
          <p role="status" className="text-xs text-slate-500">
            Updating job summary…
          </p>
        ) : null}
      </section>
    </>
  );
}
