import { apiClient } from '@/lib/api/apiClient';
import type { MaterialOrdersFilters } from '@/features/materials/schemas/materialOrdersApiSchemas';
export async function getMaterialOrders(
  filters: MaterialOrdersFilters,
  signal: AbortSignal,
) {
  const params = Object.fromEntries(
    Object.entries(filters).filter(([, value]) => value !== ''),
  );
  const response = await apiClient.get<unknown>('/api/admin/materials/orders', {
    params,
    signal,
  });
  return response.data;
}
