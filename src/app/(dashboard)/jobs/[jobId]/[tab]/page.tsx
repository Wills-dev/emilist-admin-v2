import { LiveJobInfo } from '@/features/jobs/components/LiveJobInfo/LiveJobInfo';
import { cookies } from 'next/headers';
import { SESSION_COOKIE } from '@/features/auth/server/adminSessionResponse';
import { Suspense } from 'react';
import { notFound } from 'next/navigation';
import { JOB_TAB_PATHS } from '@/constants/routes';
import { getJobDetail } from '@/features/jobs/fixtures/jobDetailFixtures';
import { JobApplicants } from '@/features/jobs/components/JobApplicants/JobApplicants';
import { JobInvoices } from '@/features/jobs/components/JobInvoices/JobInvoices';
import { JobPayments } from '@/features/jobs/components/JobPayments/JobPayments';
import { JobTabSkeleton } from '@/features/jobs/components/JobTabSkeleton/JobTabSkeleton';
export default async function Page({
  params,
}: {
  params: Promise<{ jobId: string; tab: string }>;
}) {
  const { jobId, tab } = await params;
  const detail = getJobDetail(jobId);
  if (
    !Object.values(JOB_TAB_PATHS).includes(
      tab as (typeof JOB_TAB_PATHS)[keyof typeof JOB_TAB_PATHS],
    ) ||
    !tab
  )
    notFound();
  if (!detail) {
    if (!(await cookies()).get(SESSION_COOKIE)?.value) notFound();
    return (
      <LiveJobInfo
        jobId={jobId}
        tab={tab as 'applicants' | 'invoices' | 'payments'}
      />
    );
  }
  return (
    <Suspense
      fallback={
        <JobTabSkeleton tab={tab as 'applicants' | 'invoices' | 'payments'} />
      }
    >
      {tab === 'applicants' ? (
        <JobApplicants detail={detail} />
      ) : tab === 'invoices' ? (
        <JobInvoices detail={detail} />
      ) : (
        <JobPayments detail={detail} />
      )}
    </Suspense>
  );
}
