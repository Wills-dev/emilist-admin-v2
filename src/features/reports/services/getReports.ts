import { apiClient } from '@/lib/api/apiClient';
import type { ReportsFilters } from '@/features/reports/schemas/reportsFiltersSchema';
export async function getReports(filters: ReportsFilters, signal: AbortSignal) {
  return (
    await apiClient.get<unknown>('/api/admin/reports', {
      params: filters,
      signal,
    })
  ).data;
}
