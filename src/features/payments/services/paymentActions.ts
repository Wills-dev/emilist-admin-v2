import { apiClient } from '@/lib/api/apiClient';
import type { WithdrawalDecision } from '@/features/payments/schemas/withdrawalDecisionSchema';
export async function getPaymentDetails(id: string, signal: AbortSignal) {
  return (
    await apiClient.get<unknown>(
      `/api/admin/payments/${encodeURIComponent(id)}/details`,
      { signal },
    )
  ).data;
}
export async function submitWithdrawalDecision(
  id: string,
  action: WithdrawalDecision,
  reason: string,
) {
  await apiClient.post<unknown>(
    `/api/admin/payments/withdrawals/${encodeURIComponent(id)}/${action}`,
    { reason },
  );
}
