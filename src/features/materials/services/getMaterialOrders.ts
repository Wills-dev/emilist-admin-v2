import { apiClient } from '@/lib/api/apiClient';
import type { MaterialOrdersFilters } from '@/features/materials/schemas/materialOrdersApiSchemas';
export async function getMaterialOrders(
  filters: MaterialOrdersFilters,
  signal: AbortSignal,
  productId?: string,
) {
  const params = Object.fromEntries(
    Object.entries(filters).filter(
      ([key, value]) =>
        value !== '' && (!productId || !['page', 'limit'].includes(key)),
    ),
  );
  const response = await apiClient.get<unknown>(
    productId
      ? `/api/admin/materials/products/${encodeURIComponent(productId)}/orders`
      : '/api/admin/materials/orders',
    {
      params,
      signal,
    },
  );
  return response.data;
}
