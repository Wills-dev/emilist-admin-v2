import { apiClient } from '@/lib/api/apiClient';
export async function getOverview(
  signal: AbortSignal,
  range = '',
): Promise<unknown> {
  const response = await apiClient.get<unknown>('/api/admin/overview', {
    signal,
    params: range ? { range } : undefined,
  });
  return response.data;
}
