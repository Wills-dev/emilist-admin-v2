import { apiClient } from '@/lib/api/apiClient';
import type { AdminProfileFilters } from '@/features/profile/schemas/adminProfileFiltersSchema';
export async function getAdminProfile(
  filters: AdminProfileFilters,
  signal: AbortSignal,
) {
  return (
    await apiClient.get<unknown>('/api/admin/profile', {
      params: filters,
      signal,
    })
  ).data;
}
