import { apiClient } from '@/lib/api/apiClient';
import type { CustomerJobsFilters } from '@/features/customers/schemas/customerJobsFilters';
export async function getCustomerJobs(
  id: string,
  filters: CustomerJobsFilters,
  signal: AbortSignal,
) {
  return (
    await apiClient.get<unknown>(
      `/api/admin/customers/${encodeURIComponent(id)}/jobs`,
      {
        params: Object.fromEntries(
          Object.entries(filters).filter(([, value]) => value !== ''),
        ),
        signal,
      },
    )
  ).data;
}
