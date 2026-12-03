import { apiClient } from '@/lib/api/apiClient';
export async function getJobDetails(jobId: string, signal: AbortSignal) {
  const response = await apiClient.get<unknown>(
    `/api/admin/jobs/${encodeURIComponent(jobId)}/details`,
    { signal },
  );
  return response.data;
}
