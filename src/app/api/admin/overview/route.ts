import type { NextRequest } from 'next/server';
import { SESSION_COOKIE } from '@/features/auth/server/adminSessionResponse';
import { handleGetOverview } from '@/features/dashboard/server/getOverviewHandler';
export function GET(request: NextRequest) {
  return handleGetOverview(request, request.cookies.get(SESSION_COOKIE)?.value);
}
