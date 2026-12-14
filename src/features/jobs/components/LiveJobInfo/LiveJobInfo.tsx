'use client';
import { JobListingActions } from '@/features/jobs/components/JobListingActions/JobListingActions';
import { PageError } from '@/components/molecules/PageError/PageError';
import { BackNavigation } from '@/components/molecules/BackNavigation/BackNavigation';
import { LiveJobPayments } from '@/features/jobs/components/LiveJobPayments/LiveJobPayments';
import { LiveJobInvoices } from '@/features/jobs/components/LiveJobInvoices/LiveJobInvoices';
import Link from 'next/link';
import { MapPin, Clock, Layers, Users, BriefcaseBusiness } from 'lucide-react';
import { LiveJobApplicants } from '@/features/jobs/components/LiveJobApplicants/LiveJobApplicants';
import { LiveJobMilestones } from '@/features/jobs/components/LiveJobMilestones/LiveJobMilestones';
import { isPublicUploadImageUrl } from '@/config/publicUploadImages';
import { RemoteImageGallery } from '@/components/organisms/RemoteImageGallery/RemoteImageGallery';
import { JobTabs } from '@/features/jobs/components/JobTabs/JobTabs';
import { JobDetailSkeleton } from '@/features/jobs/components/JobDetailSkeleton/JobDetailSkeleton';
import { JobStatusBadge } from '@/features/jobs/components/JobStatusBadge/JobStatusBadge';
import { ProfileSummaryCard } from '@/components/molecules/ProfileSummaryCard/ProfileSummaryCard';
import { CopyValue } from '@/components/molecules/CopyValue/CopyValue';
import { Button } from '@/components/ui/Button/Button';
import { useGetJobDetails } from '@/features/jobs/hooks/useGetJobDetails/useGetJobDetails';
import {
  formatJobBudget,
  formatJobDate,
} from '@/features/jobs/helpers/formatJobPresentation';
import { ROUTES, CUSTOMER_ROUTES } from '@/constants/routes';
import { ApiError } from '@/lib/api/apiError';

export function LiveJobInfo({
  jobId,
  tab = 'details',
}: {
  jobId: string;
  tab?: 'details' | 'applicants' | 'invoices' | 'payments';
}) {
  const { query, job, detail } = useGetJobDetails(jobId, tab === 'details');
  const denied =
    query.error instanceof ApiError &&
    ['unauthorized', 'forbidden'].includes(query.error.code);
  if (tab === 'details' && query.isPending) return <JobDetailSkeleton />;
  if (denied && tab === 'details')
    return (
      <div role="alert" className="space-y-3 rounded-xl bg-white p-6">
        <p>
          You do not have access to this job. Sign in or contact your
          administrator.
        </p>
        <Link href={ROUTES.login} className="underline">
          Sign In
        </Link>
      </div>
    );
  const attributes = [
    { label: 'Location', value: detail?.location ?? '—', icon: MapPin },
    { label: 'Duration', value: job?.duration ?? '—', icon: Clock },
    {
      label: 'Experience level',
      value: detail?.level ?? '—',
      icon: BriefcaseBusiness,
    },
    {
      label: 'Milestones',
      value: detail?.milestones
        ? `${detail.milestones.length} milestone${detail.milestones.length === 1 ? '' : 's'}`
        : '—',
      icon: Layers,
    },
    {
      label: 'Applicants',
      value:
        job?.applicants === undefined
          ? '—'
          : `${job.applicants.toLocaleString('en-NG')} applicant${job.applicants === 1 ? '' : 's'}`,
      icon: Users,
    },
  ];
  const initials =
    job?.postedBy
      ?.split(/\s+/)
      .slice(0, 2)
      .map((name) => name[0])
      .join('') ?? '—';
  return (
    <>
      {query.isError && <PageError message="Unable to load job details." />}
      <div key={tab} className="overview-enter space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <BackNavigation
            href={ROUTES.jobs}
            label="Jobs"
            className="inline-flex items-center gap-1 rounded-lg bg-white px-3 py-2 text-xs text-neutral-500 focus-visible:outline-2 focus-visible:outline-emerald-600"
          />
          <div className="flex flex-wrap gap-2">
            {job && (
              <JobListingActions
                job={{ ...job, availableActions: detail?.availableActions }}
                variant="buttons"
              />
            )}
            {detail?.actions
              .filter((action) =>
                ['pause', 'cancel', 'resume'].includes(action),
              )
              .map((action) => (
                <Button
                  key={action}
                  disabled
                  variant={action === 'cancel' ? 'outline' : 'default'}
                  className={
                    action === 'cancel'
                      ? 'h-9 rounded-xl border-rose-100 bg-rose-50 text-xs text-rose-500 disabled:opacity-100'
                      : 'h-9 rounded-xl bg-[#20c46b] text-xs text-white hover:bg-emerald-600 disabled:opacity-100'
                  }
                  title="This job action is not connected yet."
                >
                  {action.charAt(0).toUpperCase()}
                  {action.slice(1)} Job
                </Button>
              ))}
          </div>
        </div>
        {query.isError && tab === 'details' && (
          <div
            role="alert"
            className="flex flex-wrap items-center gap-3 rounded-xl bg-white p-4 text-sm"
          >
            <p>Unable to load job details.</p>
            <Button
              disabled={query.isFetching}
              variant="outline"
              onClick={() => void query.refetch()}
            >
              Retry job details
            </Button>
          </div>
        )}
        {tab === 'details' && query.isFetching && !query.isPending && (
          <p role="status" className="text-xs text-slate-500">
            Updating job details…
          </p>
        )}
        {tab === 'applicants' ? (
          <LiveJobApplicants jobId={jobId} />
        ) : tab === 'invoices' ? (
          <LiveJobInvoices jobId={jobId} />
        ) : tab === 'payments' ? (
          <LiveJobPayments jobId={jobId} />
        ) : (
          <div className="grid min-w-0 items-start gap-4 min-[80rem]:grid-cols-[minmax(0,1.8fr)_minmax(16rem,1fr)]">
            <div className="min-w-0 space-y-4">
              <div className="rounded-xl bg-white p-3">
                <JobTabs jobId={jobId} />
              </div>
              <article className="min-w-0 space-y-4 rounded-xl bg-white p-4">
                <header className="flex flex-wrap justify-between gap-3 border-b border-slate-100 pb-4">
                  <div className="min-w-0">
                    <p className="text-[10px] text-neutral-500 italic">
                      {job?.createdAt
                        ? `Listed on ${formatJobDate(job.createdAt)}`
                        : 'Listing date unavailable'}
                    </p>
                    <h1 className="mt-2 text-lg font-semibold">
                      {job?.title ?? 'Job Details'}
                    </h1>
                    <div className="mt-2 text-xs break-all text-neutral-500">
                      Job ID: <CopyValue value={jobId} label="job ID" />
                    </div>
                  </div>
                  <div className="text-right">
                    {job?.status && <JobStatusBadge status={job.status} />}
                    <p className="mt-2 text-xs text-neutral-500">
                      budget starts from{' '}
                      <strong className="text-emerald-600">
                        {job ? formatJobBudget(job) : '—'}
                      </strong>
                    </p>
                  </div>
                </header>
                <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-4">
                  <dl className="grid gap-3 rounded-lg border border-slate-100 p-3 text-xs sm:grid-cols-2">
                    {attributes.map(({ label, value, icon: Icon }) => (
                      <div key={label} className="flex items-center gap-2">
                        <Icon className="size-3 text-neutral-500" />
                        <dt className="sr-only">{label}</dt>
                        <dd>{value}</dd>
                      </div>
                    ))}
                  </dl>
                  <ProfileSummaryCard
                    name={job?.postedBy ?? 'Owner unavailable'}
                    initials={initials}
                    username={detail?.ownerUsername}
                    avatarSrc={
                      detail?.ownerImage &&
                      isPublicUploadImageUrl(detail.ownerImage)
                        ? detail.ownerImage
                        : undefined
                    }
                    role="Job Owner"
                    showRating={false}
                    nameAsLink
                    href={
                      job?.postedById
                        ? CUSTOMER_ROUTES.details(job.postedById)
                        : undefined
                    }
                  />
                </div>
                <section aria-label="Job media">
                  <RemoteImageGallery
                    label="Job"
                    name={job?.title ?? 'Job'}
                    images={[]}
                    emptyNotice={
                      detail?.mediaEmpty
                        ? 'No job images supplied'
                        : 'Images unavailable'
                    }
                    attachmentsNotice={
                      detail?.filesEmpty
                        ? 'No attachments supplied.'
                        : 'Attachments unavailable.'
                    }
                  />
                </section>
                <section
                  aria-label="Job expert"
                  className="border-b border-slate-100 pb-4"
                >
                  <ProfileSummaryCard
                    name={
                      detail?.expertName ?? job?.expert ?? 'Expert unavailable'
                    }
                    initials={job?.expert?.slice(0, 2).toUpperCase() ?? '—'}
                    username={detail?.expertUsername}
                    nameAsLink
                    href={
                      detail?.expertUserId
                        ? CUSTOMER_ROUTES.details(detail.expertUserId)
                        : undefined
                    }
                    role="Expert"
                    showRating={false}
                  />
                </section>
                <section
                  aria-label="Job description"
                  className="space-y-4 rounded-lg bg-neutral-50 p-4 text-xs leading-5 text-neutral-500"
                >
                  <h2 className="w-fit rounded-full bg-white px-3 py-1 text-slate-950">
                    Job Description
                  </h2>
                  <p className="whitespace-pre-line">
                    {detail?.description ?? 'Description unavailable.'}
                  </p>
                </section>
              </article>
            </div>
            {tab === 'details' && (
              <LiveJobMilestones milestones={detail?.milestones} />
            )}
          </div>
        )}
      </div>
    </>
  );
}
