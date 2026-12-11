import { apiClient } from '@/lib/api/apiClient';
export async function getCustomerDetails(id: string, signal: AbortSignal) {
  return (
    await apiClient.get<unknown>(
      `/api/admin/customers/${encodeURIComponent(id)}/details`,
      { signal },
    )
  ).data;
}
