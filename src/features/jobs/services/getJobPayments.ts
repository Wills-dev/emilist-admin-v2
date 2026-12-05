import { apiClient } from '@/lib/api/apiClient';
export async function getJobPayments(jobId: string, signal: AbortSignal) {
  const response = await apiClient.get<unknown>(
    `/api/admin/jobs/${encodeURIComponent(jobId)}/payments`,
    { signal },
  );
  return response.data;
}
