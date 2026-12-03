import { LiveJobInfo } from '@/features/jobs/components/LiveJobInfo/LiveJobInfo';
import { cookies } from 'next/headers';
import { SESSION_COOKIE } from '@/features/auth/server/adminSessionResponse';
import { notFound } from 'next/navigation';
import { getJobDetail } from '@/features/jobs/fixtures/jobDetailFixtures';
import { JobOverview } from '@/features/jobs/components/JobOverview/JobOverview';
export default async function Page({
  params,
}: {
  params: Promise<{ jobId: string }>;
}) {
  const { jobId } = await params;
  const detail = getJobDetail(jobId);
  if (!detail) {
    if (!(await cookies()).get(SESSION_COOKIE)?.value) notFound();
    return <LiveJobInfo jobId={jobId} />;
  }
  return <JobOverview detail={detail} />;
}
