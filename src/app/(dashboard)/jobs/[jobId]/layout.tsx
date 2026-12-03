import { cookies } from 'next/headers';
import { SESSION_COOKIE } from '@/features/auth/server/adminSessionResponse';
import { Suspense, type ReactNode } from 'react';
import { notFound } from 'next/navigation';
import { getJobDetail } from '@/features/jobs/fixtures/jobDetailFixtures';
import { JobWorkspace } from '@/features/jobs/components/JobWorkspace/JobWorkspace';
import { JobRouteSkeleton } from '@/features/jobs/components/JobRouteSkeleton/JobRouteSkeleton';
export default async function Layout({
  children,
  params,
}: {
  children: ReactNode;
  params: Promise<{ jobId: string }>;
}) {
  const { jobId } = await params;
  const detail = getJobDetail(jobId);
  if (!detail) {
    if (!(await cookies()).get(SESSION_COOKIE)?.value) notFound();
    return <>{children}</>;
  }
  return (
    <Suspense fallback={<JobRouteSkeleton />}>
      <JobWorkspace key={jobId} detail={detail}>
        {children}
      </JobWorkspace>
    </Suspense>
  );
}
