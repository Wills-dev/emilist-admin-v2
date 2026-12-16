'use client';
import Link from 'next/link';
import { CUSTOMER_ROUTES } from '@/constants/routes';
import { Pagination } from '@/components/molecules/Pagination/Pagination';
import { readAdminProfile } from '@/features/profile/helpers/readAdminProfile';
import type { ReactNode } from 'react';
import { useGetAdminProfile } from '@/features/profile/hooks/useGetAdminProfile/useGetAdminProfile';
import { ProfilePage } from '@/features/profile/components/ProfilePage/ProfilePage';
import { ProfileSkeleton } from '@/features/profile/components/ProfileSkeleton/ProfileSkeleton';
import { PageError } from '@/components/molecules/PageError/PageError';
import { Button } from '@/components/ui/Button/Button';
import { FilterApplyButton } from '@/components/molecules/FilterApplyButton/FilterApplyButton';
export function LiveAdminProfile({
  inviteAction,
}: {
  inviteAction: ReactNode;
}) {
  const { query, filters, update, invalidFilters } = useGetAdminProfile();
  const data = readAdminProfile(query.data);
  if (query.isPending && !invalidFilters) return <ProfileSkeleton />;
  return (
    <>
      {query.isError && <PageError message="Unable to load admin profile." />}
      <ProfilePage
        live
        details={data.profile}
        inviteAction={inviteAction}
        activity={
          <section
            aria-label="Admin activity log"
            className="min-w-0 rounded-xl bg-white p-4"
          >
            <header className="mb-4 border-b border-slate-100 pb-4">
              <h2 className="text-sm font-semibold text-slate-900">
                Admin Activity Log
              </h2>
              {data.pagination && (
                <p className="mt-2 text-[10px] text-slate-500">
                  {data.pagination.total.toLocaleString('en-NG')} event
                  {data.pagination.total === 1 ? '' : 's'}
                </p>
              )}
            </header>
            <form
              key={`${filters.hours}:${filters.limit}`}
              onSubmit={(event) => {
                event.preventDefault();
                const form = new FormData(event.currentTarget);
                const hours = String(form.get('hours') ?? '');
                update({
                  hours: hours ? Number(hours) : undefined,
                  limit: Number(form.get('limit')),
                });
              }}
              className="mb-4 flex flex-wrap items-end gap-3"
            >
              <label className="flex flex-1 flex-col gap-1.5 text-xs text-slate-600">
                Activity period
                <select
                  name="hours"
                  defaultValue={filters.hours ?? ''}
                  className="h-9 rounded-lg border border-slate-200 bg-white px-2 focus-visible:outline-2 focus-visible:outline-emerald-600"
                >
                  <option value="">Last 24 hours (default)</option>
                  {Array.from(
                    new Set([
                      24,
                      48,
                      168,
                      720,
                      ...(filters.hours ? [filters.hours] : []),
                    ]),
                  ).map((hours) => (
                    <option key={hours} value={hours}>
                      Last {hours} hours
                    </option>
                  ))}
                </select>
              </label>
              <label className="flex flex-1 flex-col gap-1.5 text-xs text-slate-600">
                Events per page
                <select
                  name="limit"
                  defaultValue={filters.limit}
                  className="h-9 rounded-lg border border-slate-200 bg-white px-2 focus-visible:outline-2 focus-visible:outline-emerald-600"
                >
                  {Array.from(new Set([10, 20, 50, filters.limit])).map(
                    (limit) => (
                      <option key={limit}>{limit}</option>
                    ),
                  )}
                </select>
              </label>
              <FilterApplyButton label="Apply activity filters" />
            </form>
            {invalidFilters ? (
              <div role="alert" className="space-y-3">
                <p>Profile activity filters are invalid.</p>
                <Button
                  onClick={() =>
                    update({ page: 1, limit: 10, hours: undefined })
                  }
                >
                  Reset activity filters
                </Button>
              </div>
            ) : (
              <>
                <div
                  role="region"
                  aria-label="Activity log scroll area"
                  tabIndex={0}
                  className="max-h-[44rem] min-w-0 overflow-y-auto rounded focus-visible:outline-2 focus-visible:outline-emerald-600"
                >
                  {data.activity.length ? (
                    <ol>
                      {data.activity.map((row) => (
                        <li
                          key={row.key}
                          className="grid min-w-0 grid-cols-[minmax(0,0.9fr)_minmax(0,1.7fr)] items-center gap-3 border-b border-slate-100 py-3 text-[10px]"
                        >
                          <time
                            dateTime={row.date}
                            className="font-mono text-slate-500"
                          >
                            {row.date
                              ? new Intl.DateTimeFormat('en-GB', {
                                  dateStyle: 'short',
                                  timeStyle: 'medium',
                                  timeZone: 'UTC',
                                }).format(new Date(row.date)) + ' UTC'
                              : '—'}
                          </time>
                          <div className="min-w-0 space-y-1 leading-5 break-words text-slate-800">
                            <p>
                              {row.action ===
                              'customer.password_reset_triggered'
                                ? 'Customer password reset triggered'
                                : (row.action?.replaceAll(/[._]/g, ' ') ?? '—')}
                            </p>
                            {row.targetType === 'customer' && row.targetId ? (
                              <Link
                                className="block truncate rounded text-emerald-700 underline underline-offset-2 focus-visible:outline-2 focus-visible:outline-emerald-600"
                                title={row.targetId}
                                href={CUSTOMER_ROUTES.details(row.targetId)}
                              >
                                Customer {row.targetId}
                              </Link>
                            ) : null}
                          </div>
                        </li>
                      ))}
                    </ol>
                  ) : (
                    <p className="py-16 text-center text-xs text-slate-500">
                      {data.mapped
                        ? 'No activity for this period.'
                        : 'Activity information is not available to display yet.'}
                    </p>
                  )}
                </div>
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
                Updating admin profile…
              </p>
            )}
          </section>
        }
      />
    </>
  );
}
