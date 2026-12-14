import { apiClient } from '@/lib/api/apiClient';
import type { CustomerSubscriptionsFilters } from '@/features/customers/schemas/customerSubscriptionsFilters';
export async function getCustomerSubscriptions(
  id: string,
  filters: CustomerSubscriptionsFilters,
  signal: AbortSignal,
) {
  return (
    await apiClient.get<unknown>(
      `/api/admin/customers/${encodeURIComponent(id)}/subscriptions`,
      {
        params: filters,
        signal,
      },
    )
  ).data;
}
