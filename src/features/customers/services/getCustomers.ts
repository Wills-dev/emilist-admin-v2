import { apiClient } from '@/lib/api/apiClient';
import type { CustomerFilters } from '@/features/customers/schemas/customerFilters';
export async function getCustomers(
  filters: CustomerFilters,
  signal: AbortSignal,
) {
  return (
    await apiClient.get<unknown>('/api/admin/customers', {
      params: Object.fromEntries(
        Object.entries(filters).filter(([, value]) => value !== ''),
      ),
      signal,
    })
  ).data;
}
