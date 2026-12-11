import { apiClient } from '@/lib/api/apiClient';
import type { MaterialOrderDetailsFilters } from '@/features/materials/schemas/materialOrdersApiSchemas';
export async function getMaterialOrderDetails(
  orderId: string,
  filters: MaterialOrderDetailsFilters,
  signal: AbortSignal,
) {
  const params = Object.fromEntries(
    Object.entries(filters).filter(([, value]) => value !== ''),
  );
  const response = await apiClient.get<unknown>(
    `/api/admin/materials/orders/${encodeURIComponent(orderId)}/details`,
    { params, signal },
  );
  return response.data;
}
