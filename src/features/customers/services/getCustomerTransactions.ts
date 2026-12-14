import { apiClient } from '@/lib/api/apiClient';
import type { CustomerTransactionsFilters } from '@/features/customers/schemas/customerTransactionsFilters';
export async function getCustomerTransactions(
  id: string,
  filters: CustomerTransactionsFilters,
  signal: AbortSignal,
) {
  return (
    await apiClient.get<unknown>(
      `/api/admin/customers/${encodeURIComponent(id)}/transactions`,
      {
        params: Object.fromEntries(
          Object.entries(filters).filter(([, value]) => value !== ''),
        ),
        signal,
      },
    )
  ).data;
}
