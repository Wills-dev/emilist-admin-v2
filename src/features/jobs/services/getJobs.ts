import { apiClient } from '@/lib/api/apiClient';
import type { JobsFilters } from '@/features/jobs/schemas/jobsApiSchemas';

export async function getJobs(filters: JobsFilters, signal: AbortSignal) {
  const response = await apiClient.get<unknown>('/api/admin/jobs', {
    params: {
      ...filters,
      search: filters.search || undefined,
      status: filters.status || undefined,
    },
    signal,
  });
  return response.data;
}
