import { apiClient } from '@/lib/api/apiClient';
import { ApiError } from '@/lib/api/apiError';
export async function downloadJobInvoice(
  jobId: string,
  invoiceId: string,
  signal: AbortSignal,
) {
  const response = await apiClient.get<Blob>(
    `/api/admin/jobs/${encodeURIComponent(jobId)}/invoices/${encodeURIComponent(invoiceId)}/download`,
    { responseType: 'blob', signal },
  );
  const pdf = response.data;
  if (!pdf.size || (await pdf.slice(0, 5).text()) !== '%PDF-')
    throw new ApiError('The invoice PDF is unavailable.', 'server');
  return pdf;
}
