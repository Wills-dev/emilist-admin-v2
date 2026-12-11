import { withdrawalFiltersSchema } from '@/features/payments/schemas/paymentFilters';
import { apiClient } from '@/lib/api/apiClient';
import type { PaymentFilters } from '@/features/payments/schemas/paymentFilters';
export async function getPayments(
  filters: PaymentFilters,
  signal: AbortSignal,
  withdrawals = false,
) {
  const params = Object.fromEntries(
    Object.entries(
      withdrawals ? withdrawalFiltersSchema.parse(filters) : filters,
    ).filter(([, value]) => value !== undefined && value !== ''),
  );
  const response = await apiClient.get<unknown>(
    withdrawals ? '/api/admin/payments/withdrawals' : '/api/admin/payments',
    {
      params,
      signal,
    },
  );
  return response.data;
}
