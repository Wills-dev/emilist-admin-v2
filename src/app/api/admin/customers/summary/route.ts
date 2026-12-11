import type { NextRequest } from 'next/server';
import { SESSION_COOKIE } from '@/features/auth/server/adminSessionResponse';
import { handleGetCustomerSummary } from '@/features/customers/server/getCustomerSummaryHandler';
export function GET(request: NextRequest) {
  return handleGetCustomerSummary(
    request,
    request.cookies.get(SESSION_COOKIE)?.value,
  );
}
