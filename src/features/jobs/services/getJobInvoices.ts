import { apiClient } from '@/lib/api/apiClient';
export async function getJobInvoices(jobId: string, signal: AbortSignal) {
  const response = await apiClient.get<unknown>(
    `/api/admin/jobs/${encodeURIComponent(jobId)}/invoices`,
    { signal },
  );
  return response.data;
}
