import { apiClient } from '@/lib/api/apiClient';
export async function getCustomerServices(id: string, signal: AbortSignal) {
  return (
    await apiClient.get<unknown>(
      `/api/admin/customers/${encodeURIComponent(id)}/services`,
      { signal },
    )
  ).data;
}
