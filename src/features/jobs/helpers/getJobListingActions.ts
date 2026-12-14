import type { JobListingAction } from '@/features/jobs/schemas/jobListingActionSchema';
export interface JobListingTarget {
  id?: string;
  title?: string;
  status?: string;
  availableActions?: readonly string[];
}
export function getJobListingActions(
  job: JobListingTarget,
): JobListingAction[] {
  const status = job.status?.trim().toLowerCase();
  if (['completed', 'cancel', 'cancelled', 'canceled'].includes(status ?? ''))
    return [];
  if (job.availableActions !== undefined)
    return (
      [
        ['approve_listing', ['approve_listing', 'approve', 'list']],
        ['remove_listing', ['remove_listing', 'remove', 'reject', 'delist']],
      ] as const
    ).flatMap(([action, aliases]) =>
      aliases.some((value) => job.availableActions?.includes(value))
        ? [action]
        : [],
    );
  if (['pending', 'in-review', 'in_review'].includes(status ?? ''))
    return ['approve_listing', 'remove_listing'];
  if (['draft', 'unlisted'].includes(status ?? '')) return ['approve_listing'];
  if (status === 'listed') return ['remove_listing'];
  return [];
}
