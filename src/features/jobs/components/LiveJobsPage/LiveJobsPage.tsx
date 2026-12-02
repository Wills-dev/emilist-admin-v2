'use client';
import Link from 'next/link';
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
  readCollectionPresentation,
  collectionText,
  collectionDate,
  type CollectionRow,
} from '@/lib/table/readCollectionPresentation';
import { ApiError } from '@/lib/api/apiError';
import { useGetJobs } from '@/features/jobs/hooks/useGetJobs/useGetJobs';

const columns: DataTableColumn<CollectionRow>[] = [
  {
    id: 'id',
    header: 'Job ID',
    cell: (row) => collectionText(row, '_id') ?? '—',
  },
  {
    id: 'name',
    header: 'Job name',
    cell: (row) => collectionText(row, 'name') ?? 'Unavailable',
  },
  {
    id: 'status',
    header: 'Status',
    cell: (row) => collectionText(row, 'status') ?? '—',
  },
  {
    id: 'created',
    header: 'Created',
    cell: (row) =>
      collectionDate(row) ? (
        new Intl.DateTimeFormat('en-GB', {
          timeZone: 'UTC',
          dateStyle: 'medium',
        }).format(new Date(collectionDate(row) ?? ''))
      ) : (
        <span aria-label="Unavailable">—</span>
      ),
  },
];

export function LiveJobsPage() {
  const { query, filters, update } = useGetJobs();
  const data = readCollectionPresentation(query.data, 'jobs');
  const unauthorized =
    query.error instanceof ApiError && query.error.code === 'unauthorized';
  return (
    <div className="space-y-4">
      <h1 className="text-lg font-semibold">Jobs</h1>
      <TableToolbar
        label="Job count"
        icon={BriefcaseBusiness}
        count={data.pagination?.totalRecords ?? '—'}
        search={filters.search}
        status={filters.status || 'all'}
        statuses={Array.from(
          new Set([
            'active',
            filters.status,
            ...(data.rows.map((job) => collectionText(job, 'status') || '') ??
              []),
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
  );
}
