import { apiClient } from '@/lib/api/apiClient';
import type { CustomerOrdersFilters } from '@/features/customers/schemas/customerOrdersFilters';
export async function getCustomerOrders(
  id: string,
  filters: CustomerOrdersFilters,
  signal: AbortSignal,
  kind: 'orders' | 'sales' = 'orders',
) {
  return (
    await apiClient.get<unknown>(
      `/api/admin/customers/${encodeURIComponent(id)}/${kind}`,
      {
        params: Object.fromEntries(
          Object.entries(filters).filter(([, value]) => value !== ''),
        ),
        signal,
      },
    )
  ).data;
}
