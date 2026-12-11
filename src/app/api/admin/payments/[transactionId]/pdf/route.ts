import type { NextRequest } from 'next/server';
import { SESSION_COOKIE } from '@/features/auth/server/adminSessionResponse';
import { handlePaymentPdf } from '@/features/payments/server/paymentPdfHandler';
export async function GET(
  request: NextRequest,
  context: { params: Promise<{ transactionId: string }> },
) {
  const { transactionId } = await context.params;
  return handlePaymentPdf(
    request,
    request.cookies.get(SESSION_COOKIE)?.value,
    transactionId,
  );
}
