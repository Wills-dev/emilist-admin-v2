import type { NextRequest } from 'next/server';
import { SESSION_COOKIE } from '@/features/auth/server/adminSessionResponse';
import { handleGetPayments } from '@/features/payments/server/getPaymentsHandler';
export function GET(request: NextRequest) {
  return handleGetPayments(request, request.cookies.get(SESSION_COOKIE)?.value);
}
