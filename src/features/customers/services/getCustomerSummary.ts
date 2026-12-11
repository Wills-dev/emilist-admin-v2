import { apiClient } from '@/lib/api/apiClient';
export async function getCustomerSummary(signal: AbortSignal) {
  const response = await apiClient.get<unknown>(
    '/api/admin/customers/summary',
    {
      signal,
    },
  );
  return response.data;
}
