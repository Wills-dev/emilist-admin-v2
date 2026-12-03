import type { NextRequest } from 'next/server';
import { SESSION_COOKIE } from '@/features/auth/server/adminSessionResponse';
import { handleGetJobs } from '@/features/jobs/server/getJobsHandler';
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ jobId: string }> },
) {
  const { jobId } = await params;
  return handleGetJobs(
    request,
    request.cookies.get(SESSION_COOKIE)?.value,
    'applicants',
    jobId,
  );
}
