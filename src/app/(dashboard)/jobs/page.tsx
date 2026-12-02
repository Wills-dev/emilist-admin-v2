import { Suspense } from 'react';
import { cookies } from 'next/headers';
import { SESSION_COOKIE } from '@/features/auth/server/adminSessionResponse';
import { LiveJobsPage } from '@/features/jobs/components/LiveJobsPage/LiveJobsPage';
import { JobsPage } from '@/features/jobs/components/JobsPage/JobsPage';
import { JobsSkeleton } from '@/features/jobs/components/JobsSkeleton/JobsSkeleton';
export default async function Page() {
  const hasSessionCookie = !!(await cookies()).get(SESSION_COOKIE)?.value;
  return (
    <Suspense fallback={<JobsSkeleton />}>
      {hasSessionCookie ? <LiveJobsPage /> : <JobsPage />}
    </Suspense>
  );
}
