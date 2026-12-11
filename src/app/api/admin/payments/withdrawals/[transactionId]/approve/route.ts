import type { NextRequest } from 'next/server';
import { SESSION_COOKIE } from '@/features/auth/server/adminSessionResponse';
import { handleWithdrawalDecision } from '@/features/payments/server/withdrawalDecisionHandler';
export async function POST(
  request: NextRequest,
  context: { params: Promise<{ transactionId: string }> },
) {
  const { transactionId } = await context.params;
  return handleWithdrawalDecision(
    request,
    request.cookies.get(SESSION_COOKIE)?.value,
    transactionId,
    'approve',
  );
}
