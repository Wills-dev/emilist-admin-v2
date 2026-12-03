import type { LiveJobApplicant } from '@/features/jobs/helpers/readJobApplicants';
export function LiveJobApplicantAttributes({
  applicant,
}: {
  applicant: LiveJobApplicant;
}) {
  return (
    <dl className="space-y-2 rounded-lg border border-slate-100 bg-white p-3 text-xs text-neutral-500">
      <div>
        <dt className="sr-only">Location</dt>
        <dd className="text-indigo-500">
          {applicant.location ?? 'Location unavailable'}
        </dd>
      </div>
      <div>
        <dt className="sr-only">Level</dt>
        <dd>
          {applicant.level ? `Level ${applicant.level}` : 'Level unavailable'}
        </dd>
      </div>
      <div>
        <dt className="sr-only">Services</dt>
        <dd>{applicant.services.join(', ') || 'Services unavailable'}</dd>
      </div>
    </dl>
  );
}
