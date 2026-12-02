import { apiClient } from '@/lib/api/apiClient';
import type { MaterialProductsFilters } from '@/features/materials/schemas/materialProductsApiSchemas';

export async function getMaterialProducts(
  filters: MaterialProductsFilters,
  signal: AbortSignal,
) {
  const params = Object.fromEntries(
    Object.entries(filters).filter(([, value]) => value !== ''),
  );
  const response = await apiClient.get<unknown>(
    '/api/admin/materials/products',
    { params, signal },
  );
  return response.data;
}

export async function getMaterialProductDetails(
  productId: string,
  signal: AbortSignal,
  filters: { page: number; limit: number; search: string } = {
    page: 1,
    limit: 10,
    search: '',
  },
) {
  const response = await apiClient.get<unknown>(
    `/api/admin/materials/products/${encodeURIComponent(productId)}/details`,
    { signal, params: { ...filters, search: filters.search || undefined } },
  );
  return response.data;
}
