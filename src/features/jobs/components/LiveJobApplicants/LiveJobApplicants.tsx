'use client';
import { PageError } from '@/components/molecules/PageError/PageError';
import { TableToolbar } from '@/components/organisms/TableToolbar/TableToolbar';
import { JobTabs } from '@/features/jobs/components/JobTabs/JobTabs';
import { readJobApplicants } from '@/features/jobs/helpers/readJobApplicants';
import { LiveJobApplicantCard } from '@/features/jobs/components/LiveJobApplicantCard/LiveJobApplicantCard';
import { LiveJobApplicantProfile } from '@/features/jobs/components/LiveJobApplicantProfile/LiveJobApplicantProfile';
import { Pagination } from '@/components/molecules/Pagination/Pagination';
import { Button } from '@/components/ui/Button/Button';
import { EmptyState } from '@/components/molecules/EmptyState/EmptyState';
import { JobTabSkeleton } from '@/features/jobs/components/JobTabSkeleton/JobTabSkeleton';
import { useGetJobApplicants } from '@/features/jobs/hooks/useGetJobApplicants/useGetJobApplicants';
import { ApiError } from '@/lib/api/apiError';
export function LiveJobApplicants({ jobId }: { jobId: string }) {
  const {
    query,
    filters,
    invalidFilters,
    update,
    select,
    selectedId,
    search,
    setSearch,
  } = useGetJobApplicants(jobId);
  const data = readJobApplicants(query.data);
  const term = search.trim().toLocaleLowerCase();
  const visibleRows = data.rows.filter(
    (row) =>
      !term ||
      [
        row.id,
        row.name,
        row.userId,
        row.username,
        row.businessId,
        row.location,
        ...row.services,
      ]
        .filter(Boolean)
        .join(' ')
        .toLocaleLowerCase()
        .includes(term),
  );
  const hired = data.rows.find((row) => row.id === data.hiredApplicationId);
  const selected =
    visibleRows.find((row) => row.id === selectedId) ??
    visibleRows.find((row) => row.id === data.hiredApplicationId) ??
    visibleRows[0];
  const denied =
    query.error instanceof ApiError &&
    ['unauthorized', 'forbidden'].includes(query.error.code);
  return (
    <>
      {query.isError && <PageError message="Unable to load job applicants." />}
      <section aria-label="Job applicants" className="space-y-4">
        <div className="rounded-xl bg-white">
          <TableToolbar
            leading={<JobTabs jobId={jobId} />}
            label="Applicants on this page"
            count={visibleRows.length}
            search={search}
            onSearch={setSearch}
            searchPlaceholder="Search applicants on this page"
            status={filters.status || 'all'}
            statuses={Array.from(
              new Set([
                'accepted',
                filters.status,
                ...data.rows.map((row) => row.status ?? ''),
              ]),
            ).filter(Boolean)}
            onStatus={(status) =>
              update({ status: status === 'all' ? '' : status })
            }
            filterLabel="Application status"
            filterControls={
              <label className="mt-3 flex items-center gap-3 text-xs text-slate-500">
                Applicants per page
                <select
                  value={filters.limit}
                  onChange={(event) =>
                    update({ limit: Number(event.target.value) })
                  }
                  className="rounded-lg border border-slate-200 bg-white p-2"
                >
                  {Array.from(new Set([10, 20, 50, filters.limit])).map(
                    (limit) => (
                      <option key={limit}>{limit}</option>
                    ),
                  )}
                </select>
              </label>
            }
          />
        </div>
        {query.isPending && !invalidFilters ? (
          <JobTabSkeleton tab="applicants" contentOnly />
        ) : invalidFilters ? (
          <div role="alert" className="space-y-3 rounded-xl bg-white p-4">
            <p>Invalid applicant filters.</p>
            <Button onClick={() => update({ page: 1, limit: 10, status: '' })}>
              Reset applicant filters
            </Button>
          </div>
        ) : query.isError ? (
          <div role="alert" className="space-y-3 rounded-xl bg-white p-4">
            <p>
              {denied
                ? 'You do not have access to these applicants.'
                : 'Unable to load job applicants.'}
            </p>
            <Button
              variant="outline"
              disabled={query.isFetching}
              onClick={() => void query.refetch()}
            >
              Retry applicants
            </Button>
          </div>
        ) : !data.mapped ? (
          <div className="rounded-xl bg-white p-6">
            <EmptyState
              title="Applicants unavailable"
              description="Applicant information is not available to display yet."
            />
          </div>
        ) : (
          <div
            aria-busy={query.isFetching}
            className="grid items-start gap-4 min-[80rem]:grid-cols-[minmax(0,1.8fr)_minmax(16rem,1fr)]"
          >
            <div className="min-w-0 rounded-xl bg-white p-3">
              {visibleRows.length ? (
                <div className="overview-stagger grid gap-4 sm:grid-cols-2">
                  {visibleRows.map((applicant) => (
                    <LiveJobApplicantCard
                      key={applicant.id}
                      applicant={applicant}
                      selected={selected?.id === applicant.id}
                      pending={query.isPlaceholderData}
                      onSelect={() => select(applicant.id)}
                    />
                  ))}
                </div>
              ) : (
                <EmptyState
                  title={
                    term ? 'No applicants match your search' : 'No applicants'
                  }
                  description={
                    term
                      ? 'Try another name, ID, username, location, or service on this page.'
                      : 'No applications match these filters.'
                  }
                />
              )}
              {data.pagination && (
                <fieldset
                  disabled={query.isPlaceholderData}
                  className="mt-4 min-w-0"
                >
                  <legend className="sr-only">Applicant pages</legend>
                  <Pagination
                    page={data.pagination.page}
                    pages={Math.max(1, data.pagination.pages)}
                    count={data.pagination.total}
                    fixture={false}
                    onPageChange={(page) => update({ page })}
                  />
                </fieldset>
              )}
            </div>
            <LiveJobApplicantProfile
              applicant={selected}
              hired={hired}
              total={data.pagination?.total}
              hiredId={data.hiredApplicationId}
              hiredKnown={data.hiredKnown}
            />
          </div>
        )}

        {query.isFetching && !query.isPending && (
          <p role="status" className="text-xs text-slate-500">
            Updating job applicants…
          </p>
        )}
      </section>
    </>
  );
}
