import { LiveJobApplicantAttributes } from '@/features/jobs/components/LiveJobApplicantAttributes/LiveJobApplicantAttributes';
import { ProfileSummaryCard } from '@/components/molecules/ProfileSummaryCard/ProfileSummaryCard';
import { Button } from '@/components/ui/Button/Button';
import { formatJobBudget } from '@/features/jobs/helpers/formatJobPresentation';
import type { LiveJobApplicant } from '@/features/jobs/helpers/readJobApplicants';
export function LiveJobApplicantCard({
  applicant,
  selected,
  pending,
  onSelect,
}: {
  applicant: LiveJobApplicant;
  selected: boolean;
  pending: boolean;
  onSelect: () => void;
}) {
  return (
    <article className="min-w-0 space-y-4 rounded-2xl border border-slate-100 bg-neutral-50 p-3">
      <ProfileSummaryCard
        name={applicant.name}
        initials={applicant.initials}
        role={applicant.status ?? 'Applicant'}
        roleTone={
          applicant.status?.trim().toLowerCase() === 'accepted'
            ? 'success'
            : 'neutral'
        }
        showRating={
          applicant.rating !== undefined && applicant.reviewCount !== undefined
        }
        rating={applicant.rating?.toFixed(1)}
        reviews={applicant.reviewCount}
        reviewsKind="live"
      />
      <p className="text-xs text-neutral-500 italic">
        budget price{' '}
        <strong className="text-emerald-600 not-italic">
          {formatJobBudget({
            budget: applicant.budget,
            currency: applicant.currency,
          })}
        </strong>
      </p>
      <LiveJobApplicantAttributes applicant={applicant} />
      <Button
        variant="outline"
        disabled={pending}
        onClick={onSelect}
        aria-pressed={selected}
        aria-label={`View Profile: ${applicant.name}`}
        className="h-8 w-full rounded-lg bg-white text-xs"
      >
        View Profile
      </Button>
    </article>
  );
}
