import type { LiveJobRow } from './readJobsPresentation';
export function formatJobBudget(job: Pick<LiveJobRow, 'budget' | 'currency'>) {
  return job.budget === undefined
    ? '—'
    : new Intl.NumberFormat(
        'en-NG',
        job.currency && /^[A-Z]{3}$/.test(job.currency)
          ? {
              style: 'currency',
              currency: job.currency,
              maximumFractionDigits: 2,
            }
          : {},
      ).format(job.budget);
}
export function formatJobDate(createdAt?: string) {
  return createdAt
    ? new Intl.DateTimeFormat('en-GB', {
        timeZone: 'UTC',
        dateStyle: 'medium',
      }).format(new Date(createdAt))
    : '—';
}
