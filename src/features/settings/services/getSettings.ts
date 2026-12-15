import { apiClient } from '@/lib/api/apiClient';
import type { SettingsFilters } from '@/features/settings/schemas/settingsFiltersSchema';
export async function getSettings(
  filters: SettingsFilters,
  signal: AbortSignal,
) {
  return (
    await apiClient.get<unknown>('/api/admin/settings', {
      params: filters.search ? { search: filters.search } : {},
      signal,
    })
  ).data;
}
