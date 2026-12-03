import { EmptyState } from '@/components/molecules/EmptyState/EmptyState';
import { JobStatusBadge } from '@/features/jobs/components/JobStatusBadge/JobStatusBadge';
import { formatJobBudget } from '@/features/jobs/helpers/formatJobPresentation';
import type { LiveJobDetail } from '@/features/jobs/helpers/readJobDetails';
export function LiveJobMilestones({
  milestones,
}: {
  milestones?: LiveJobDetail['milestones'];
}) {
  return (
    <aside
      aria-label="Job milestones"
      className="rounded-xl border border-neutral-200 bg-neutral-50 p-4"
    >
      {!milestones ? (
        <EmptyState
          title="Milestones unavailable"
          description="Milestone details are not available yet."
        />
      ) : !milestones.length ? (
        <EmptyState
          title="No milestones"
          description="No milestones have been supplied for this job."
        />
      ) : (
        milestones.map((milestone, index) => (
          <details
            key={milestone.id}
            open
            className="border-b border-neutral-200 py-4 first:pt-0"
          >
            <summary className="cursor-pointer rounded text-xs focus-visible:outline-2 focus-visible:outline-emerald-600">
              <span className="text-emerald-700">MILESTONE {index + 1}</span>
              <span className="mt-3 block font-medium">
                {milestone.title ?? 'Title unavailable'}
              </span>
            </summary>
            <dl className="mt-4 flex flex-wrap justify-between gap-3 rounded-lg bg-neutral-100 p-3 text-xs">
              <div>
                <dt className="text-neutral-500">Duration</dt>
                <dd>{milestone.duration ?? '—'}</dd>
              </div>
              <div>
                <dt className="text-neutral-500">Payment</dt>
                <dd>
                  {formatJobBudget({
                    budget: milestone.amount,
                    currency: milestone.currency,
                  })}
                </dd>
              </div>
            </dl>
            <div className="mt-4 space-y-3 rounded-lg bg-white p-3 text-xs">
              <h3>Details</h3>
              <p>{milestone.title ?? 'Details unavailable'}</p>
              {milestone.status && <JobStatusBadge status={milestone.status} />}
              {milestone.paymentStatus && (
                <p>Payment: {milestone.paymentStatus}</p>
              )}
            </div>
          </details>
        ))
      )}
    </aside>
  );
}
