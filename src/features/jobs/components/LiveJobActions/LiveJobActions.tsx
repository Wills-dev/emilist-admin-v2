'use client';
import Link from 'next/link';
import { JobListingActions } from '@/features/jobs/components/JobListingActions/JobListingActions';
import { JOB_ROUTES } from '@/constants/routes';
import type { LiveJobRow } from '@/features/jobs/helpers/readJobsPresentation';
export function LiveJobActions({
  job,
  variant = 'menu',
}: {
  job: LiveJobRow;
  variant?: 'title' | 'menu';
}) {
  const status = job.status?.trim().toLowerCase();
  const terminal = ['cancel', 'canceled', 'cancelled', 'completed'].includes(
    status ?? '',
  );
  const href = job.id ? JOB_ROUTES.details(job.id) : undefined;
  if (variant === 'title')
    return href ? (
      <Link
        href={href}
        className="rounded text-left text-slate-950 underline underline-offset-2 hover:text-emerald-700 focus-visible:outline-2 focus-visible:outline-emerald-600"
      >
        {job.title ?? 'View job'}
      </Link>
    ) : (
      <span>{job.title ?? 'Unavailable'}</span>
    );
  return (
    <JobListingActions
      job={job}
      viewHref={href}
      otherActions={terminal ? [] : ['Cancel']}
    />
  );
}
