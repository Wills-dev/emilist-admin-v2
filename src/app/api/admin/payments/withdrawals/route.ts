import type { NextRequest } from 'next/server';
import { SESSION_COOKIE } from '@/features/auth/server/adminSessionResponse';
import { handleGetWithdrawals } from '@/features/payments/server/getPaymentsHandler';
export function GET(request: NextRequest) {
  return handleGetWithdrawals(
    request,
    request.cookies.get(SESSION_COOKIE)?.value,
  );
}
