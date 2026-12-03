import type { NextRequest } from 'next/server';
import { SESSION_COOKIE } from '@/features/auth/server/adminSessionResponse';
import { handleGetJobs } from '@/features/jobs/server/getJobsHandler';
export function GET(request: NextRequest) {
  return handleGetJobs(
    request,
    request.cookies.get(SESSION_COOKIE)?.value,
    'summary',
  );
}
