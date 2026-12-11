import { apiClient } from '@/lib/api/apiClient';
import { ApiError } from '@/lib/api/apiError';
export async function downloadPaymentPdf(
  documentId: string,
  signal: AbortSignal,
) {
  const kind = 'receipt';
  const response = await apiClient.get<Blob>(
    `/api/admin/payments/${encodeURIComponent(documentId)}/pdf`,
    { responseType: 'blob', signal },
  );
  const pdf = response.data;
  if (!pdf.size || (await pdf.slice(0, 5).text()) !== '%PDF-')
    throw new ApiError(`The ${kind} PDF is unavailable.`, 'server');
  return pdf;
}
