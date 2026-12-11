import { apiClient } from '@/lib/api/apiClient';
import type { PaymentSummaryFilters } from '@/features/payments/schemas/paymentSummaryFilters';
export async function getPaymentSummary(
  filters: PaymentSummaryFilters,
  signal: AbortSignal,
) {
  const response = await apiClient.get<unknown>('/api/admin/payments/summary', {
    params: filters,
    signal,
  });
  return response.data;
}
