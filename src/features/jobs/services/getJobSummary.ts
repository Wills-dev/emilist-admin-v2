import { apiClient } from '@/lib/api/apiClient';
export async function getJobSummary(signal: AbortSignal) {
  const response = await apiClient.get<unknown>('/api/admin/jobs/summary', {
    signal,
  });
  return response.data;
}
