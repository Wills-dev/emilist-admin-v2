import { apiClient } from '@/lib/api/apiClient';
import type { MaterialSummaryFilters } from '@/features/materials/schemas/materialSummaryFilters';
export async function getMaterialSummary(
  filters: MaterialSummaryFilters,
  signal: AbortSignal,
) {
  const response = await apiClient.get<unknown>(
    '/api/admin/materials/summary',
    { params: filters, signal },
  );
  return response.data;
}
