import { apiClient } from '@/lib/api/apiClient';
import type { JobDocumentKind } from '@/features/jobs/helpers/jobDocumentFilename';
import { ApiError } from '@/lib/api/apiError';
export async function downloadJobDocument(
  jobId: string,
  documentId: string,
  kind: JobDocumentKind,
  signal: AbortSignal,
) {
  const response = await apiClient.get<Blob>(
    `/api/admin/jobs/${encodeURIComponent(jobId)}/${kind === 'invoice' ? 'invoices' : 'payments'}/${encodeURIComponent(documentId)}/${kind === 'invoice' ? 'download' : 'receipt'}`,
    { responseType: 'blob', signal },
  );
  const pdf = response.data;
  if (!pdf.size || (await pdf.slice(0, 5).text()) !== '%PDF-')
    throw new ApiError(`The ${kind} PDF is unavailable.`, 'server');
  return pdf;
}
