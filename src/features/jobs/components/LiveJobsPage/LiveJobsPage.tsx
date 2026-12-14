'use client';
import { PageError } from '@/components/molecules/PageError/PageError';
import Link from 'next/link';
import { CUSTOMER_ROUTES } from '@/constants/routes';
import { LiveJobActions } from '@/features/jobs/components/LiveJobActions/LiveJobActions';
import {
  formatJobBudget,
  formatJobDate,
} from '@/features/jobs/helpers/formatJobPresentation';
import { JobSummary } from '@/features/jobs/components/JobSummary/JobSummary';
import { BriefcaseBusiness } from 'lucide-react';
import { Button } from '@/components/ui/Button/Button';
import { JobsSkeleton } from '@/features/jobs/components/JobsSkeleton/JobsSkeleton';
import { TableToolbar } from '@/components/organisms/TableToolbar/TableToolbar';
import {
  DataTable,
  type DataTableColumn,
} from '@/components/organisms/DataTable/DataTable';
import { Pagination } from '@/components/molecules/Pagination/Pagination';
import {
  readJobsPresentation,
  type LiveJobRow,
} from '@/features/jobs/helpers/readJobsPresentation';
import { JobStatusBadge } from '@/features/jobs/components/JobStatusBadge/JobStatusBadge';
import { ApiError } from '@/lib/api/apiError';
import { useGetJobs } from '@/features/jobs/hooks/useGetJobs/useGetJobs';

const columns: DataTableColumn<LiveJobRow>[] = [
  {
    id: 'created',
    header: 'Date Created',
    cell: (row) =>
      row.createdAt ? (
        formatJobDate(row.createdAt)
      ) : (
        <span aria-label="Unavailable">—</span>
      ),
  },
  {
    id: 'id',
    header: 'Job ID',
    cell: (row) => (
      <span className="block max-w-28 truncate" title={row.id}>
        {row.id ?? '—'}
      </span>
    ),
  },
  {
    id: 'title',
    header: 'Job Title',
    cell: (row) =>
      row.title ? <LiveJobActions job={row} variant="title" /> : 'Unavailable',
  },
  {
    id: 'poster',
    header: 'Posted By',
    cell: (row) =>
      row.postedById ? (
        <Link
          href={CUSTOMER_ROUTES.details(row.postedById)}
          className="rounded underline underline-offset-2 hover:text-emerald-700 focus-visible:outline-2 focus-visible:outline-emerald-600"
        >
          {row.postedBy ?? 'View poster'}
        </Link>
      ) : (
        (row.postedBy ?? '—')
      ),
  },
  {
    id: 'duration',
    header: 'Job Duration',
    cell: (row) => row.duration ?? '—',
  },
  {
    id: 'budget',
    header: 'Job Budget',
    cell: formatJobBudget,
  },
  {
    id: 'applicants',
    header: 'Applicants',
    cell: (row) => row.applicants?.toLocaleString('en-NG') ?? '—',
  },
  { id: 'expert', header: 'Expert', cell: (row) => row.expert ?? '—' },
  {
    id: 'status',
    header: 'Job Status',
    cell: (row) => (row.status ? <JobStatusBadge status={row.status} /> : '—'),
  },
  {
    id: 'actions',
    header: 'Actions',
    cell: (row) => <LiveJobActions job={row} />,
  },
];

export function LiveJobsPage() {
  const { query, filters, update } = useGetJobs();
  const data = readJobsPresentation(query.data);
  const unauthorized =
    query.error instanceof ApiError && query.error.code === 'unauthorized';
  return (
    <>
      {query.isError && <PageError message="Unable to load jobs." />}
      <div className="space-y-4">
        <h1 className="text-lg font-semibold">Jobs</h1>
        <JobSummary />
        <TableToolbar
          label="Job count"
          icon={BriefcaseBusiness}
          count={data.pagination?.totalRecords ?? '—'}
          search={filters.search}
          status={filters.status || 'all'}
          statuses={Array.from(
            new Set([
              'active',
              'listed',
              'completed',
              'pending',
              filters.status,
              ...(data.rows.map((job) => job.status || '') ?? []),
            ]),
          ).filter(Boolean)}
          onSearch={(value) => update('search', value)}
          onStatus={(value) => update('status', value)}
        />
        {query.isFetching && !query.isPending && (
          <p role="status" className="text-xs text-slate-500">
            Updating jobs…
          </p>
        )}
        {query.isPending ? (
          <JobsSkeleton tableOnly />
        ) : query.isError ? (
          <div
            role="alert"
            className="space-y-3 rounded-lg border border-slate-200 bg-white p-6"
          >
            <p>
              {unauthorized
                ? 'Sign in again to load jobs.'
                : query.error instanceof ApiError &&
                    query.error.code === 'forbidden'
                  ? 'You do not have permission to view jobs.'
                  : 'Unable to load jobs. Please try again.'}
            </p>
            {unauthorized ? (
              <Button asChild>
                <Link href="/login">Sign In</Link>
              </Button>
            ) : (
              <Button
                disabled={query.isFetching}
                onClick={() => void query.refetch()}
              >
                Retry
              </Button>
            )}
          </div>
        ) : !data.mapped ? (
          <p role="status" className="bg-white p-6 text-sm text-slate-600">
            Data received. Table view is not available yet.
          </p>
        ) : (
          <>
            <DataTable
              rows={data.rows}
              columns={columns}
              rowKey={(row) => row.key}
              caption="Live jobs"
              fixture={false}
              emptyMessage="No jobs match your search or filters."
            />
            {data.pagination && (
              <Pagination
                page={data.pagination.currentPage}
                pages={Math.max(1, data.pagination.totalPages)}
                count={data.pagination.totalRecords}
                onPageChange={(value) => update('page', String(value))}
                fixture={false}
              />
            )}
            {!data.pagination && (
              <p className="text-xs text-slate-500">
                Pagination is unavailable until response fields are confirmed.
              </p>
            )}
          </>
        )}
      </div>
    </>
  );
}
