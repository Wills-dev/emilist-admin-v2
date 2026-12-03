import { LiveJobApplicantAttributes } from '@/features/jobs/components/LiveJobApplicantAttributes/LiveJobApplicantAttributes';
import Link from 'next/link';
import { ProfileSummaryCard } from '@/components/molecules/ProfileSummaryCard/ProfileSummaryCard';
import { CopyValue } from '@/components/molecules/CopyValue/CopyValue';
import { RemoteImageGallery } from '@/components/organisms/RemoteImageGallery/RemoteImageGallery';
import { EmptyState } from '@/components/molecules/EmptyState/EmptyState';
import { CUSTOMER_ROUTES } from '@/constants/routes';
import {
  formatJobBudget,
  formatJobDate,
} from '@/features/jobs/helpers/formatJobPresentation';
import type { LiveJobApplicant } from '@/features/jobs/helpers/readJobApplicants';
export function LiveJobApplicantProfile({
  applicant,
  hired,
  total,
  hiredId,
  hiredKnown,
}: {
  applicant?: LiveJobApplicant;
  hired?: LiveJobApplicant;
  total?: number;
  hiredId?: string;
  hiredKnown: boolean;
}) {
  return (
    <aside
      aria-label="Application details"
      className="min-w-0 space-y-4 rounded-xl border border-slate-100 bg-neutral-50 p-3"
    >
      <section className="space-y-3 rounded-xl bg-white p-3 text-xs">
        <h2 className="font-semibold">Application Details</h2>
        <p>
          {total === undefined
            ? 'Applicant count unavailable'
            : `${total.toLocaleString('en-NG')} applicant${total === 1 ? '' : 's'}`}
        </p>
        <p>
          Hired:{' '}
          {hired?.name ??
            (hiredId
              ? 'Applicant not on this page'
              : hiredKnown
                ? 'No hired applicant'
                : 'Unavailable')}
        </p>
        {hired?.acceptedAt && <p>Date: {formatJobDate(hired.acceptedAt)}</p>}
      </section>
      {applicant ? (
        <article
          key={applicant.id}
          className="overview-enter space-y-4 rounded-xl bg-white p-3"
        >
          <h2 className="text-lg font-semibold">{applicant.name}</h2>
          {applicant.businessId && (
            <div className="text-xs text-neutral-500">
              Expert ID:{' '}
              <CopyValue value={applicant.businessId} label="expert ID" />
            </div>
          )}
          <p className="text-xs text-neutral-500 italic">
            starts from{' '}
            <strong className="text-emerald-600 not-italic">
              {formatJobBudget({
                budget: applicant.startingPrice,
                currency: applicant.currency,
              })}
              {applicant.rateUnit ? ` ${applicant.rateUnit}` : ''}
            </strong>
          </p>
          <LiveJobApplicantAttributes applicant={applicant} />
          <RemoteImageGallery
            label="Expert"
            name={applicant.name}
            images={applicant.images}
          />
          <ProfileSummaryCard
            name={applicant.name}
            username={applicant.username}
            initials={applicant.initials}
            role="Expert"
            showRating={
              applicant.rating !== undefined &&
              applicant.reviewCount !== undefined
            }
            rating={applicant.rating?.toFixed(1)}
            reviews={applicant.reviewCount}
            reviewsKind="live"
          />
          {applicant.userId && (
            <Link
              href={CUSTOMER_ROUTES.details(applicant.userId)}
              className="block rounded text-xs text-emerald-700 underline focus-visible:outline-2 focus-visible:outline-emerald-600"
            >
              View user profile
            </Link>
          )}
          <p className="text-xs leading-5 whitespace-pre-line text-neutral-500">
            {applicant.description ?? 'Description unavailable.'}
          </p>
        </article>
      ) : (
        <EmptyState
          title="No applicant selected"
          description="Select an applicant to view their profile."
        />
      )}
    </aside>
  );
}
