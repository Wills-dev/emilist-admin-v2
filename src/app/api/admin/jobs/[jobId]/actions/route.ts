import type { NextRequest } from 'next/server';
import { SESSION_COOKIE } from '@/features/auth/server/adminSessionResponse';
import { handleJobListingAction } from '@/features/jobs/server/jobListingActionHandler';
export async function POST(
  request: NextRequest,
  context: { params: Promise<{ jobId: string }> },
) {
  const { jobId } = await context.params;
  return handleJobListingAction(
    request,
    request.cookies.get(SESSION_COOKIE)?.value,
    jobId,
  );
}
