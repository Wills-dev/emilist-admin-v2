import type { NextRequest } from 'next/server';
import { SESSION_COOKIE } from '@/features/auth/server/adminSessionResponse';
import { handleGetPaymentDetails } from '@/features/payments/server/getPaymentDetailsHandler';
export async function GET(
  request: NextRequest,
  context: { params: Promise<{ transactionId: string }> },
) {
  const { transactionId } = await context.params;
  return handleGetPaymentDetails(
    request,
    request.cookies.get(SESSION_COOKIE)?.value,
    transactionId,
  );
}
