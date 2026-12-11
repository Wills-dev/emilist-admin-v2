import type { NextRequest } from 'next/server';
import { SESSION_COOKIE } from '@/features/auth/server/adminSessionResponse';
import { handleGetPaymentSummary } from '@/features/payments/server/getPaymentSummaryHandler';
export function GET(request: NextRequest) {
  return handleGetPaymentSummary(
    request,
    request.cookies.get(SESSION_COOKIE)?.value,
  );
}
